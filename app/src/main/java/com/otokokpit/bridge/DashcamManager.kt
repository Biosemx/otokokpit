package com.otokokpit.bridge

import android.content.ContentValues
import android.content.Context
import android.content.SharedPreferences
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.wifi.WifiManager
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.io.OutputStream
import java.net.InetSocketAddress
import java.net.Socket
import java.net.URLDecoder
import java.net.URLEncoder
import java.util.Locale
import java.util.concurrent.ExecutorService
import java.util.concurrent.TimeUnit

class DashcamManager(
    private val context: Context,
    private val prefs: SharedPreferences,
    private val pool: ExecutorService
) {
    data class MediaFile(
        val name: String,
        val path: String,
        val url: String,
        val size: Long,
        val time: String,
        val cam: String,     // "front" | "rear" | "unknown"
        val locked: Boolean,
        val type: String,    // "video" | "photo"
        val thumbPath: String
    )

    @Volatile var cameraIp: String = prefs.getString("dashcam_ip", "192.168.1.1")?.ifBlank { "192.168.1.1" } ?: "192.168.1.1"
    @Volatile var connected: Boolean = false
    @Volatile var apiStyle: String = "unknown"
    @Volatile var baseUrl: String = "http://$cameraIp"
    @Volatile var deviceName: String = "Torima V85x DVR"
    @Volatile var frontRtspUrl: String = ""
    @Volatile var rearRtspUrl: String = ""
    @Volatile var mjpegUrl: String = ""
    @Volatile var sdInfo: String = ""
    @Volatile var statusMessage: String = "Kamera bekleniyor"
    @Volatile var lastProbeMs: Long = 0L

    @Volatile var downloadBusy: Boolean = false
    @Volatile var downloadName: String = ""
    @Volatile var downloadProgress: Int = 0
    @Volatile var downloadMessage: String = ""

    @Volatile private var cachedFiles: List<MediaFile> = emptyList()
    @Volatile private var lastFilesMs: Long = 0L

    fun setIp(ip: String) {
        val clean = ip.trim().removePrefix("http://").removePrefix("https://").substringBefore("/").ifBlank { "192.168.1.1" }
        cameraIp = clean
        baseUrl = "http://$clean"
        prefs.edit().putString("dashcam_ip", clean).apply()
        connected = false
        frontRtspUrl = ""
        rearRtspUrl = ""
        mjpegUrl = ""
        lastProbeMs = 0L
        lastFilesMs = 0L
        cachedFiles = emptyList()
    }

    private fun findWifiNetwork(): Network? {
        return try {
            val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
            val nets = cm.allNetworks
            // Öncelik: dashcam SSID veya interneti olmayan (captive/local) Wi-Fi ağı
            var anyWifi: Network? = null
            for (net in nets) {
                val caps = cm.getNetworkCapabilities(net) ?: continue
                if (caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)) {
                    if (anyWifi == null) anyWifi = net
                    if (!caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)) {
                        return net
                    }
                }
            }
            anyWifi
        } catch (_: Exception) {
            null
        }
    }

    private fun detectWifiGatewayIp(wifiNet: Network?): String {
        if (wifiNet == null) return ""
        return try {
            val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
            val lp = cm.getLinkProperties(wifiNet) ?: return ""
            for (route in lp.routes) {
                val gw = route.gateway
                if (route.isDefaultRoute && gw is java.net.Inet4Address && !gw.isLoopbackAddress) {
                    return gw.hostAddress ?: ""
                }
            }
            for (route in lp.routes) {
                val gw = route.gateway
                if (gw is java.net.Inet4Address && !gw.isLoopbackAddress && gw.hostAddress != "0.0.0.0") {
                    return gw.hostAddress ?: ""
                }
            }
            ""
        } catch (_: Exception) {
            ""
        }
    }

    private val scanPool: ExecutorService = java.util.concurrent.Executors.newFixedThreadPool(64)

    private fun detectWifiLocalIp(wifiNet: Network?): String {
        if (wifiNet == null) return ""
        return try {
            val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
            val lp = cm.getLinkProperties(wifiNet) ?: return ""
            lp.linkAddresses.map { it.address }.firstOrNull { it is java.net.Inet4Address && !it.isLoopbackAddress }?.hostAddress ?: ""
        } catch (_: Exception) {
            ""
        }
    }

    @Suppress("DEPRECATION")
    private fun detectDhcpServerIp(): String {
        return try {
            val wm = context.applicationContext.getSystemService(Context.WIFI_SERVICE) as WifiManager
            val s = wm.dhcpInfo?.serverAddress ?: 0
            if (s == 0) "" else "${s and 0xFF}.${(s shr 8) and 0xFF}.${(s shr 16) and 0xFF}.${(s shr 24) and 0xFF}"
        } catch (_: Exception) {
            ""
        }
    }

    /** 1 = port açık, 0 = bağlantı reddedildi (cihaz ağda), -1 = yanıt yok. Yalnızca Wi-Fi ağına bağlı soket kullanır. */
    private fun tcpState(host: String, port: Int, timeoutMs: Int): Int {
        val wifi = findWifiNetwork() ?: return -1
        return try {
            val sock = wifi.socketFactory.createSocket()
            try {
                sock.soTimeout = timeoutMs
                sock.connect(InetSocketAddress(host, port), timeoutMs)
                1
            } finally {
                try { sock.close() } catch (_: Exception) {}
            }
        } catch (e: Exception) {
            val msg = (e.message ?: "") + " " + (e.cause?.message ?: "")
            if (msg.contains("ECONNREFUSED", true) || msg.contains("refused", true)) 0 else -1
        }
    }

    /** Cihazın tüm TCP portlarını (1-65535) paralel tarar; en fazla ~15 sn sürer. */
    private fun deepPortScan(host: String): List<Int> {
        val found = java.util.Collections.synchronizedList(ArrayList<Int>())
        val next = java.util.concurrent.atomic.AtomicInteger(1)
        val deadline = System.currentTimeMillis() + 15000L
        val workers = 64
        val done = java.util.concurrent.CountDownLatch(workers)
        repeat(workers) {
            scanPool.execute {
                try {
                    while (System.currentTimeMillis() < deadline && found.size < 20) {
                        val p = next.getAndIncrement()
                        if (p > 65535) break
                        if (tcpState(host, p, 350) == 1) found.add(p)
                    }
                } finally {
                    done.countDown()
                }
            }
        }
        try { done.await(16000, TimeUnit.MILLISECONDS) } catch (_: Exception) {}
        return found.toList().sorted()
    }

    @Suppress("DEPRECATION")
    private fun currentWifiSsid(): String {
        return try {
            val wm = context.applicationContext.getSystemService(Context.WIFI_SERVICE) as WifiManager
            val raw = wm.connectionInfo?.ssid ?: ""
            val clean = raw.removePrefix("\"").removeSuffix("\"")
            if (clean.equals("<unknown ssid>", true)) "" else clean
        } catch (_: Exception) {
            ""
        }
    }

    private fun isDashcamSsid(ssid: String): Boolean {
        val s = ssid.lowercase(Locale.US)
        return s.startsWith("v85") || s.contains("dvr") || s.contains("cardv") ||
            s.contains("viidure") || s.contains("golook") || s.contains("carcam") || s.contains("torima")
    }

    private fun buildClient(readTimeoutSec: Long = 12L): OkHttpClient {
        val b = OkHttpClient.Builder()
            .connectTimeout(2500, TimeUnit.MILLISECONDS)
            .readTimeout(readTimeoutSec, TimeUnit.SECONDS)
            .writeTimeout(10, TimeUnit.SECONDS)
            .followRedirects(true)
        findWifiNetwork()?.let { net ->
            try { b.socketFactory(net.socketFactory) } catch (_: Exception) {}
        }
        return b.build()
    }

    private fun httpGetString(client: OkHttpClient, url: String): Pair<Int, String> {
        return try {
            val req = Request.Builder().url(url).get().build()
            client.newCall(req).execute().use { resp ->
                val body = resp.body?.string() ?: ""
                resp.code to body
            }
        } catch (_: Exception) {
            -1 to ""
        }
    }

    private fun openBoundSocket(host: String, port: Int, timeoutMs: Int = 1200): Socket {
        val wifi = findWifiNetwork()
        if (wifi != null) {
            try {
                val sock = wifi.socketFactory.createSocket()
                sock.soTimeout = timeoutMs
                sock.connect(InetSocketAddress(host, port), timeoutMs)
                return sock
            } catch (_: Exception) {}
        }
        val sock = Socket()
        sock.soTimeout = timeoutMs
        sock.connect(InetSocketAddress(host, port), timeoutMs)
        return sock
    }

    private fun isTcpPortOpen(host: String, port: Int, timeoutMs: Int = 750): Boolean {
        return try {
            openBoundSocket(host, port, timeoutMs).use { true }
        } catch (_: Exception) {
            false
        }
    }

    private fun probeRtspPath(host: String, port: Int, path: String): Boolean {
        return try {
            openBoundSocket(host, port, 900).use { sock ->
                val url = if (port == 554) "rtsp://$host$path" else "rtsp://$host:$port$path"
                val req = "OPTIONS $url RTSP/1.0\r\nCSeq: 1\r\nUser-Agent: KRAL-Dashcam/1.0\r\n\r\n"
                sock.getOutputStream().write(req.toByteArray(Charsets.US_ASCII))
                sock.getOutputStream().flush()
                val buf = ByteArray(512)
                val n = sock.getInputStream().read(buf)
                if (n <= 0) return false
                val head = String(buf, 0, n, Charsets.US_ASCII)
                if (!head.contains("RTSP/1.0 200")) return false
                val descReq = "DESCRIBE $url RTSP/1.0\r\nCSeq: 2\r\nAccept: application/sdp\r\nUser-Agent: KRAL-Dashcam/1.0\r\n\r\n"
                sock.getOutputStream().write(descReq.toByteArray(Charsets.US_ASCII))
                sock.getOutputStream().flush()
                val n2 = sock.getInputStream().read(buf)
                if (n2 <= 0) return true
                val dHead = String(buf, 0, n2, Charsets.US_ASCII)
                dHead.contains("RTSP/1.0 200") || dHead.contains("v=0")
            }
        } catch (_: Exception) {
            false
        }
    }

    @Synchronized
    fun probe(force: Boolean = false) {
        val now = System.currentTimeMillis()
        if (!force && now - lastProbeMs < 3000L && connected) return
        lastProbeMs = now

        val wifiNet = findWifiNetwork()
        val ssid = currentWifiSsid()
        val gwIp = detectWifiGatewayIp(wifiNet)
        val phoneIp = detectWifiLocalIp(wifiNet)
        val dhcpIp = detectDhcpServerIp()

        if (wifiNet == null) {
            connected = false
            statusMessage = "Telefon Wi-Fi'a bağlı değil — v85x_893500 ağına bağlanın"
            return
        }

        // Aday IP listesi: kullanıcı IP'si, ağ geçidi, DHCP sunucusu, telefon alt ağı .1 ve yaygın DVR varsayılanları
        val candidates = LinkedHashSet<String>()
        fun addCand(s: String) { if (s.isNotBlank() && s != "0.0.0.0" && s != phoneIp) candidates.add(s) }
        addCand(cameraIp)
        addCand(gwIp)
        addCand(dhcpIp)
        if (phoneIp.count { it == '.' } == 3) addCand(phoneIp.substringBeforeLast('.') + ".1")
        listOf("192.168.169.1", "192.168.1.1", "192.168.0.1", "192.168.42.1", "192.168.100.1",
            "192.168.25.1", "192.168.10.1", "192.168.1.254", "192.168.43.1", "192.168.8.1").forEach { addCand(it) }
        val candList = candidates.toList()

        // Paralel TCP taraması (tüm aday IP × portlar)
        val portsToCheck = intArrayOf(80, 8080, 8000, 8888, 8081, 8090, 9000, 5000, 8192, 3333, 554, 8554)
        val openMap = java.util.concurrent.ConcurrentHashMap<String, MutableList<Int>>()
        val aliveHosts = java.util.Collections.synchronizedSet(HashSet<String>())
        val total = candList.size * portsToCheck.size
        val latch = java.util.concurrent.CountDownLatch(total)
        for (host in candList) {
            for (p in portsToCheck) {
                scanPool.execute {
                    try {
                        when (tcpState(host, p, 1200)) {
                            1 -> { openMap.getOrPut(host) { java.util.Collections.synchronizedList(ArrayList()) }.add(p); aliveHosts.add(host) }
                            0 -> aliveHosts.add(host) // bağlantı reddedildi: cihaz ağda ama port kapalı
                        }
                    } finally {
                        latch.countDown()
                    }
                }
            }
        }
        try { latch.await(5000, TimeUnit.MILLISECONDS) } catch (_: Exception) {}

        // Cihaz ağda (RST) ama bilinen portların hiçbiri açık değilse: tüm portları (1-65535) derin tara
        var deepScanned = ""
        if (openMap.values.all { it.isEmpty() }) {
            val aliveFirst = candList.firstOrNull { it in aliveHosts }
            if (aliveFirst != null) {
                deepScanned = aliveFirst
                val found = deepPortScan(aliveFirst)
                if (found.isNotEmpty()) {
                    openMap[aliveFirst] = java.util.Collections.synchronizedList(ArrayList(found))
                }
            }
        }

        val ip = candList.firstOrNull { !openMap[it].isNullOrEmpty() } ?: cameraIp
        val openPorts: List<Int> = openMap[ip]?.toList()?.sorted() ?: emptyList()
        if (openPorts.isNotEmpty() && ip != cameraIp) {
            cameraIp = ip
            baseUrl = "http://$ip"
            prefs.edit().putString("dashcam_ip", ip).apply()
        }

        val client = buildClient(4L)
        var detectedBase = ""
        val knownHttp = listOf(80, 8080, 8000, 8888, 8081, 8090, 9000, 5000)
        val httpCands = knownHttp.filter { it in openPorts } +
            openPorts.filter { it !in knownHttp && it != 554 && it != 8554 && it != 3333 }.take(6)
        for (port in httpCands) {
            val candBase = if (port == 80) "http://$ip" else "http://$ip:$port"
            val (code, _) = httpGetString(client, "$candBase/")
            if (code in 100..599) {
                detectedBase = candBase
                break
            }
            for (ep in listOf("/app/getdeviceattr", "/cgi-bin/hisnet/getdeviceattr.cgi", "/app/getfilelist", "/?custom=1&cmd=3015")) {
                val (c2, _) = httpGetString(client, "$candBase$ep")
                if (c2 in 100..599) {
                    detectedBase = candBase
                    break
                }
            }
            if (detectedBase.isNotEmpty()) break
        }

        val rtspPort = when {
            554 in openPorts -> 554
            8554 in openPorts -> 8554
            else -> 0
        }

        if (detectedBase.isEmpty() && rtspPort == 0) {
            connected = false
            val ssidLabel = if (ssid.isNotBlank()) "Wi-Fi: $ssid" else "Wi-Fi bağlı"
            val phoneNote = if (phoneIp.isNotBlank()) " • Telefon: $phoneIp" else ""
            val gwNote = if (gwIp.isNotBlank()) " • Ağ geçidi: $gwIp" else ""
            val openNote = if (openPorts.isNotEmpty()) " • $ip açık port: ${openPorts.joinToString(",")} (tanınmayan servis)" else ""
            val alive = candList.filter { it in aliveHosts }
            val hint = when {
                openPorts.isNotEmpty() -> ""
                alive.isNotEmpty() -> {
                    val deepNote = if (deepScanned.isNotBlank()) " ($deepScanned üzerinde 65535 port tarandı, hiçbiri açık değil)" else ""
                    " • ${alive.joinToString(",")} ağda yanıt veriyor ama kamera dosya servisi kapalı$deepNote. Torima ekranında 'Telefon Bağlantısı / Mobile Link' menüsünden 'WiFi Bilgisi (WiFi Info)' modunu seçin; cihaz kayıt servisini yalnızca bu modda açıyor. Sonra tekrar Bağlan'a dokunun."
                }
                else -> " • Hiçbir adres yanıt vermedi (${candList.size} adres tarandı). Telefonun 'İnternet yok' uyarısında 'Bu ağda kal' seçin ve Mobil veri/VPN/Özel DNS'i kapatıp tekrar deneyin."
            }
            statusMessage = "$ssidLabel$phoneNote$gwNote$openNote$hint"
            return
        }

        if (detectedBase.isNotEmpty()) {
            baseUrl = detectedBase
            connected = true

            // Cihaz bilgisi ve API tipi tespiti (Allwinner V85x / Viidure / GoLook / Hisnet / Novatek)
            val (cAttr, bAttr) = httpGetString(client, "$baseUrl/app/getdeviceattr")
            if (cAttr == 200 && bAttr.isNotBlank()) {
                apiStyle = "allwinner_app"
                parseDeviceInfo(bAttr)
                // RTSP sunucusu bu çağrıdan sonra açılıyor (Allwinner/eeasytech firmware)
                httpGetString(client, "$baseUrl/app/enterrecorder")
            } else {
                val (cHis, bHis) = httpGetString(client, "$baseUrl/cgi-bin/hisnet/getdeviceattr.cgi")
                if (cHis == 200 && bHis.isNotBlank()) {
                    apiStyle = "hisnet"
                    parseDeviceInfo(bHis)
                } else {
                    val (cNvt, bNvt) = httpGetString(client, "$baseUrl/?custom=1&cmd=3012")
                    if (cNvt == 200 && bNvt.contains("<Function", true)) {
                        apiStyle = "novatek"
                    } else {
                        apiStyle = "http_dir"
                    }
                }
            }

            val (cSd, bSd) = httpGetString(client, "$baseUrl/app/getsdinfo")
            if (cSd == 200 && bSd.isNotBlank()) {
                sdInfo = parseSdInfo(bSd)
            }
        } else {
            connected = true
            apiStyle = "rtsp_only"
        }

        // RTSP Canlı Akış Keşfi (port 554 veya 8554)
        var fRtsp = ""
        var rRtsp = ""
        val rtspPortsToTry = if (rtspPort > 0) intArrayOf(rtspPort) else intArrayOf(554, 8554)
        for (rPort in rtspPortsToTry) {
            if (rPort !in openPorts && !isTcpPortOpen(ip, rPort, 700)) continue
            val frontCands = listOf("/live/0", "/ch0", "/livestream/11", "/stream0", "/0", "/h264", "/")
            val rearCands = listOf("/live/1", "/ch1", "/livestream/12", "/livestream/21", "/stream1", "/1")
            for (p in frontCands) {
                if (probeRtspPath(ip, rPort, p)) {
                    fRtsp = if (rPort == 554) "rtsp://$ip$p" else "rtsp://$ip:$rPort$p"
                    break
                }
            }
            for (p in rearCands) {
                if (probeRtspPath(ip, rPort, p)) {
                    rRtsp = if (rPort == 554) "rtsp://$ip$p" else "rtsp://$ip:$rPort$p"
                    break
                }
            }
            if (fRtsp.isEmpty()) fRtsp = if (rPort == 554) "rtsp://$ip/live/0" else "rtsp://$ip:$rPort/live/0"
            if (rRtsp.isEmpty()) rRtsp = if (rPort == 554) "rtsp://$ip/live/1" else "rtsp://$ip:$rPort/live/1"
            break
        }
        frontRtspUrl = fRtsp
        rearRtspUrl = rRtsp

        // HTTP MJPEG yedeği
        var mjpeg = ""
        val mjpegCands = buildList {
            if (8192 in openPorts) add("http://$ip:8192/")
            if (detectedBase.isNotEmpty()) {
                add("$baseUrl/live")
                add("$baseUrl/mjpeg")
                add("$baseUrl/stream.mjpg")
            }
        }
        for (mUrl in mjpegCands) {
            try {
                val req = Request.Builder().url(mUrl).get().build()
                client.newCall(req).execute().use { resp ->
                    val ct = resp.header("Content-Type") ?: ""
                    if (resp.isSuccessful && (ct.contains("multipart", true) || ct.contains("jpeg", true))) {
                        mjpeg = mUrl
                    }
                }
            } catch (_: Exception) {}
            if (mjpeg.isNotEmpty()) break
        }
        mjpegUrl = mjpeg

        statusMessage = buildString {
            append("Bağlı: $deviceName ($ip)")
            if (ssid.isNotBlank()) append(" • $ssid")
            if (sdInfo.isNotBlank()) append(" • $sdInfo")
        }
    }

    private fun parseDeviceInfo(raw: String) {
        try {
            if (raw.trim().startsWith("{")) {
                val j = JSONObject(raw)
                val model = j.optString("model").ifBlank { j.optString("devname") }.ifBlank { j.optString("name") }
                if (model.isNotBlank()) deviceName = model
                return
            }
            val modelMatch = Regex("(?:model|devname|product)\\s*[=:]\\s*([^\\r\\n;&]+)", RegexOption.IGNORE_CASE).find(raw)
            if (modelMatch != null) deviceName = modelMatch.groupValues[1].trim()
        } catch (_: Exception) {}
    }

    private fun parseSdInfo(raw: String): String {
        return try {
            if (raw.trim().startsWith("{")) {
                val j = JSONObject(raw)
                val totalMb = j.optLong("total", j.optLong("totalSpace", 0L))
                val freeMb = j.optLong("free", j.optLong("freeSpace", 0L))
                if (totalMb > 0) {
                    val totGb = if (totalMb > 1024 * 1024) totalMb / (1024.0 * 1024 * 1024) else totalMb / 1024.0
                    val freeGb = if (freeMb > 1024 * 1024) freeMb / (1024.0 * 1024 * 1024) else freeMb / 1024.0
                    return "SD %.1f/%.1f GB boş".format(Locale.US, freeGb, totGb)
                }
            }
            ""
        } catch (_: Exception) {
            ""
        }
    }

    fun getStatusJson(forceProbe: Boolean = false): JSONObject {
        if (forceProbe || !connected) {
            probe(forceProbe)
        }
        val ssid = currentWifiSsid()
        return JSONObject().apply {
            put("ok", true)
            put("connected", connected)
            put("ip", cameraIp)
            put("baseUrl", baseUrl)
            put("ssid", ssid)
            put("isDashcamSsid", isDashcamSsid(ssid))
            put("apiStyle", apiStyle)
            put("deviceName", deviceName)
            put("frontRtspUrl", frontRtspUrl)
            put("rearRtspUrl", rearRtspUrl)
            put("mjpegUrl", mjpegUrl)
            put("sdInfo", sdInfo)
            put("statusMessage", statusMessage)
            put("downloadBusy", downloadBusy)
            put("downloadName", downloadName)
            put("downloadProgress", downloadProgress)
            put("downloadMessage", downloadMessage)
            put("fileCount", cachedFiles.size)
        }
    }

    fun listFilesJson(cat: String = "all", refresh: Boolean = false): JSONObject {
        if (!connected) probe(true)
        if (!connected) {
            return JSONObject().apply {
                put("ok", false)
                put("error", statusMessage)
                put("items", JSONArray())
            }
        }
        if (apiStyle == "rtsp_only" || baseUrl.isBlank()) {
            return JSONObject().apply {
                put("ok", true)
                put("rtspOnly", true)
                put("total", 0)
                put("items", JSONArray())
            }
        }
        val now = System.currentTimeMillis()
        if (refresh || cachedFiles.isEmpty() || now - lastFilesMs > 12000L) {
            cachedFiles = fetchAllFiles()
            lastFilesMs = now
        }
        val filtered = when (cat.lowercase(Locale.US)) {
            "front" -> cachedFiles.filter { it.type == "video" && it.cam != "rear" }
            "rear" -> cachedFiles.filter { it.type == "video" && it.cam == "rear" }
            "locked" -> cachedFiles.filter { it.locked }
            "photo" -> cachedFiles.filter { it.type == "photo" }
            else -> cachedFiles
        }
        val arr = JSONArray()
        for (f in filtered) {
            arr.put(JSONObject().apply {
                put("name", f.name)
                put("path", f.path)
                put("url", f.url)
                put("size", f.size)
                put("sizeText", formatSize(f.size))
                put("time", f.time)
                put("cam", f.cam)
                put("locked", f.locked)
                put("type", f.type)
                put("thumbPath", f.thumbPath)
            })
        }
        return JSONObject().apply {
            put("ok", true)
            put("total", cachedFiles.size)
            put("items", arr)
        }
    }

    private fun fetchAllFiles(): List<MediaFile> {
        val client = buildClient(8L)
        val map = LinkedHashMap<String, MediaFile>()

        fun addPath(rawPath: String, size: Long = 0L, timeStr: String = "", camHint: String = "", lockedHint: Boolean = false) {
            var p = rawPath.trim().replace("\\", "/")
            if (p.isEmpty()) return
            if (p.startsWith("http://", true) || p.startsWith("https://", true)) {
                val idx = p.indexOf("/", 8)
                p = if (idx >= 0) p.substring(idx) else "/$p"
            }
            if (!p.startsWith("/")) p = "/$p"
            val low = p.lowercase(Locale.US)
            val isVid = low.endsWith(".mp4") || low.endsWith(".ts") || low.endsWith(".mov") || low.endsWith(".avi") || low.endsWith(".mkv")
            val isPic = low.endsWith(".jpg") || low.endsWith(".jpeg") || low.endsWith(".png")
            if (!isVid && !isPic) return
            if (low.contains("thumb") || low.endsWith(".thm")) return

            val name = p.substringAfterLast("/")
            val cam = when {
                camHint == "rear" || low.contains("/rear") || low.contains("/back") || low.contains("_b.") ||
                    low.contains("_r.") || low.contains("_rear") || low.contains("ch1") || low.contains("_2.") -> "rear"
                camHint == "front" || low.contains("/front") || low.contains("_f.") || low.contains("_a.") ||
                    low.contains("_front") || low.contains("ch0") || low.contains("_1.") -> "front"
                else -> "front"
            }
            val locked = lockedHint || low.contains("/lock") || low.contains("/event") || low.contains("/emr") ||
                low.contains("/sos") || low.contains("/ro/") || low.contains("_lock")
            val t = timeStr.ifBlank { inferTimeFromName(name) }
            val mf = MediaFile(
                name = name,
                path = p,
                url = "$baseUrl$p",
                size = size,
                time = t,
                cam = cam,
                locked = locked,
                type = if (isVid) "video" else "photo",
                thumbPath = if (isPic) p else ""
            )
            val existing = map[p]
            if (existing == null || (existing.size == 0L && size > 0L)) {
                map[p] = mf
            }
        }

        // 1) Allwinner / Viidure / GoLook / ELooK CGI file list endpoints
        if (apiStyle == "allwinner_app") httpGetString(client, "$baseUrl/app/playback?param=enter")
        val apiEndpoints = listOf(
            "/app/getfilelist?folder=loop&start=0&end=299",
            "/app/getfilelist?folder=event&start=0&end=199",
            "/app/getfilelist?folder=emr&start=0&end=199",
            "/app/getfilelist?folder=park&start=0&end=199",
            "/app/getfilelist?folder=photo&start=0&end=199",
            "/app/getfilelist",
            "/app/getfilelist?type=0&start=0&end=200",
            "/app/getfilelist?type=1&start=0&end=200",
            "/cgi-bin/hisnet/getfilelist.cgi",
            "/cgi-bin/hisnet/getcamfile.cgi?cam=0&type=0&start=0&end=150",
            "/cgi-bin/hisnet/getcamfile.cgi?cam=1&type=0&start=0&end=150",
            "/cgi-bin/hisnet/getcamfile.cgi?cam=0&type=1&start=0&end=150",
            "/cgi-bin/Config.cgi?action=dir&property=Normal&format=all&count=150&from=0",
            "/cgi-bin/Config.cgi?action=dir&property=Event&format=all&count=100&from=0",
            "/cgi-bin/Config.cgi?action=dir&property=Photo&format=all&count=100&from=0",
            "/?custom=1&cmd=3015"
        )
        for (ep in apiEndpoints) {
            val (code, body) = httpGetString(client, "$baseUrl$ep")
            if (code != 200 || body.isBlank()) continue
            val camHint = if (ep.contains("cam=1")) "rear" else ""
            val lockHint = ep.contains("Event", true) || ep.contains("type=1") || ep.contains("folder=emr")
            parseApiFileList(body, camHint, lockHint) { p, sz, tm, cH, lH ->
                addPath(p, sz, tm, cH, lH)
            }
        }
        // Kaydın kesintisiz sürmesi için oynatma modundan çık
        if (apiStyle == "allwinner_app") httpGetString(client, "$baseUrl/app/playback?param=exit")

        // 2) HTTP Autoindex dizin taraması (özellikle Allwinner V85x web kökü /DCIM/... için)
        val dirRoots = listOf(
            "/", "/DCIM/", "/DCIM/Movie/", "/DCIM/Front/", "/DCIM/Rear/", "/DCIM/Lock/", "/DCIM/Event/",
            "/DCIM/Photo/", "/sd/", "/mnt/extsd/", "/video/", "/normal/", "/event/", "/lock/", "/front/", "/rear/", "/photo/"
        )
        val visitedDirs = HashSet<String>()
        val queue = ArrayDeque<Pair<String, Int>>()
        dirRoots.forEach { queue.add(it to 0) }

        while (queue.isNotEmpty() && visitedDirs.size < 45) {
            val (dir, depth) = queue.removeFirst()
            val normDir = if (dir.endsWith("/")) dir else "$dir/"
            if (!visitedDirs.add(normDir)) continue
            val (code, html) = httpGetString(client, "$baseUrl$normDir")
            if (code != 200 || html.isBlank() || !html.contains("<a ", true)) continue
            val hrefRegex = Regex("""href\s*=\s*["']([^"']+)["']""", RegexOption.IGNORE_CASE)
            for (m in hrefRegex.findAll(html)) {
                var href = m.groupValues[1].trim()
                if (href.isEmpty() || href.startsWith("?") || href.startsWith("#") || href == "../" || href == "./" || href == "/") continue
                if (href.startsWith("http://", true) || href.startsWith("https://", true)) continue
                href = try { URLDecoder.decode(href, "UTF-8") } catch (_: Exception) { href }
                val full = if (href.startsWith("/")) href else "$normDir$href"
                if (full.endsWith("/")) {
                    if (depth < 2 && !full.contains("..", true)) {
                        queue.add(full to (depth + 1))
                    }
                } else {
                    addPath(full)
                }
            }
        }

        return map.values.sortedWith(compareByDescending<MediaFile> { it.time }.thenByDescending { it.name })
    }

    private fun parseApiFileList(
        body: String,
        camHint: String,
        lockHint: Boolean,
        emit: (String, Long, String, String, Boolean) -> Unit
    ) {
        val t = body.trim()
        // JSON format
        if (t.startsWith("{") || t.startsWith("[")) {
            try {
                val arr = if (t.startsWith("[")) JSONArray(t) else {
                    val o = JSONObject(t)
                    o.optJSONArray("files") ?: o.optJSONArray("filelist") ?: o.optJSONArray("list")
                        ?: o.optJSONArray("data") ?: JSONArray()
                }
                for (i in 0 until arr.length()) {
                    val item = arr.opt(i)
                    if (item is String) {
                        emit(item, 0L, "", camHint, lockHint)
                    } else if (item is JSONObject) {
                        val p = item.optString("path").ifBlank { item.optString("fpath") }.ifBlank { item.optString("file") }.ifBlank { item.optString("name") }
                        val sz = item.optLong("size", 0L)
                        val tm = item.optString("time").ifBlank { item.optString("creattime") }.ifBlank { item.optString("date") }
                        emit(p, sz, tm, camHint, lockHint)
                    }
                }
                return
            } catch (_: Exception) {}
        }

        // XML format (Novatek / Config.cgi)
        if (t.startsWith("<") && (t.contains("<file", true) || t.contains("<FPATH", true))) {
            val fileBlock = Regex("""<file[^>]*>([\s\S]*?)</file>""", RegexOption.IGNORE_CASE)
            for (fb in fileBlock.findAll(t)) {
                val blk = fb.groupValues[1]
                val fpath = Regex("""<(?:FPATH|path|name)>([^<]+)</""", RegexOption.IGNORE_CASE).find(blk)?.groupValues?.get(1)?.trim() ?: ""
                val sz = Regex("""<SIZE>(\d+)</""", RegexOption.IGNORE_CASE).find(blk)?.groupValues?.get(1)?.toLongOrNull() ?: 0L
                val tm = Regex("""<TIME>([^<]+)</""", RegexOption.IGNORE_CASE).find(blk)?.groupValues?.get(1)?.trim() ?: ""
                if (fpath.isNotEmpty()) emit(fpath, sz, tm, camHint, lockHint)
            }
            return
        }

        // Plain newline/semicolon path list (Allwinner /app/getfilelist)
        for (line in t.split('\n', '\r', ';')) {
            val clean = line.trim()
            if (clean.isEmpty()) continue
            val firstTok = clean.split(',', '\t')[0].trim()
            emit(firstTok, 0L, "", camHint, lockHint)
        }
    }

    private fun inferTimeFromName(name: String): String {
        val m = Regex("""(20\d{2})[_-]?(\d{2})[_-]?(\d{2})[_-]?(\d{2})[_:]?(\d{2})[_:]?(\d{2})""").find(name)
        if (m != null) {
            return "${m.groupValues[1]}-${m.groupValues[2]}-${m.groupValues[3]} ${m.groupValues[4]}:${m.groupValues[5]}:${m.groupValues[6]}"
        }
        return ""
    }

    private fun formatSize(bytes: Long): String {
        if (bytes <= 0L) return ""
        val mb = bytes / (1024.0 * 1024.0)
        return if (mb >= 1024.0) "%.2f GB".format(Locale.US, mb / 1024.0) else "%.1f MB".format(Locale.US, mb)
    }

    fun streamFile(out: OutputStream, rawPath: String, rangeHeader: String?) {
        val path = normalizeMediaPath(rawPath)
        if (path.isEmpty()) {
            writeErr(out, "400 Bad Request", "Invalid path")
            return
        }
        val client = buildClient(25L)
        val reqB = Request.Builder().url("$baseUrl$path").get()
        if (!rangeHeader.isNullOrBlank()) reqB.header("Range", rangeHeader)
        try {
            client.newCall(reqB.build()).execute().use { resp ->
                if (!resp.isSuccessful && resp.code != 206) {
                    writeErr(out, "404 Not Found", "Camera returned ${resp.code}")
                    return
                }
                val body = resp.body ?: run {
                    writeErr(out, "502 Bad Gateway", "Empty body")
                    return
                }
                val mime = guessMime(path, resp.header("Content-Type"))
                val status = if (resp.code == 206) "206 Partial Content" else "200 OK"
                val contentLen = resp.header("Content-Length") ?: body.contentLength().takeIf { it >= 0 }?.toString()
                val contentRange = resp.header("Content-Range")
                val hdr = buildString {
                    append("HTTP/1.1 $status\r\n")
                    append("Content-Type: $mime\r\n")
                    append("Accept-Ranges: bytes\r\n")
                    if (!contentRange.isNullOrBlank()) append("Content-Range: $contentRange\r\n")
                    if (!contentLen.isNullOrBlank()) append("Content-Length: $contentLen\r\n")
                    append("Access-Control-Allow-Origin: *\r\n")
                    append("Connection: close\r\n\r\n")
                }
                out.write(hdr.toByteArray(Charsets.US_ASCII))
                val buf = ByteArray(32768)
                val inp = body.byteStream()
                while (true) {
                    val n = inp.read(buf)
                    if (n <= 0) break
                    out.write(buf, 0, n)
                }
                out.flush()
            }
        } catch (_: Exception) {
            try { writeErr(out, "502 Bad Gateway", "Stream error") } catch (_: Exception) {}
        }
    }

    fun streamMjpeg(out: OutputStream, cam: String = "front") {
        if (!connected) probe(true)
        val url = mjpegUrl.ifBlank { "http://$cameraIp:8192/" }
        val client = buildClient(20L)
        try {
            val req = Request.Builder().url(url).get().build()
            client.newCall(req).execute().use { resp ->
                if (!resp.isSuccessful) {
                    writeErr(out, "502 Bad Gateway", "MJPEG stream unavailable (${resp.code})")
                    return
                }
                val body = resp.body ?: return
                val ct = resp.header("Content-Type") ?: "multipart/x-mixed-replace; boundary=frame"
                val hdr = "HTTP/1.1 200 OK\r\nContent-Type: $ct\r\nCache-Control: no-store\r\nAccess-Control-Allow-Origin: *\r\nConnection: close\r\n\r\n"
                out.write(hdr.toByteArray(Charsets.US_ASCII))
                val buf = ByteArray(16384)
                val inp = body.byteStream()
                while (true) {
                    val n = inp.read(buf)
                    if (n <= 0) break
                    out.write(buf, 0, n)
                    out.flush()
                }
            }
        } catch (_: Exception) {}
    }

    fun startDownload(rawPath: String, requestedName: String): JSONObject {
        val path = normalizeMediaPath(rawPath)
        if (path.isEmpty()) return JSONObject().put("ok", false).put("error", "Geçersiz dosya yolu")
        if (downloadBusy) return JSONObject().put("ok", false).put("error", "Zaten bir indirme devam ediyor: $downloadName")

        val fileName = requestedName.ifBlank { path.substringAfterLast("/") }.replace(Regex("[^a-zA-Z0-9._-]"), "_")
        downloadBusy = true
        downloadName = fileName
        downloadProgress = 0
        downloadMessage = "İndiriliyor: $fileName"

        pool.execute {
            try {
                val client = buildClient(60L)
                val req = Request.Builder().url("$baseUrl$path").get().build()
                client.newCall(req).execute().use { resp ->
                    if (!resp.isSuccessful) throw IllegalStateException("HTTP ${resp.code}")
                    val body = resp.body ?: throw IllegalStateException("Boş yanıt")
                    val total = body.contentLength()
                    val mime = guessMime(path, resp.header("Content-Type"))

                    if (Build.VERSION.SDK_INT >= 29) {
                        val cv = ContentValues().apply {
                            put(MediaStore.Downloads.DISPLAY_NAME, fileName)
                            put(MediaStore.Downloads.MIME_TYPE, mime)
                            put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/KRAL_Kamera")
                            put(MediaStore.Downloads.IS_PENDING, 1)
                        }
                        val resolver = context.contentResolver
                        val uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv)
                            ?: throw IllegalStateException("MediaStore oluşturulamadı")
                        resolver.openOutputStream(uri)?.use { dst ->
                            copyWithProgress(body.byteStream(), dst, total)
                        }
                        cv.clear()
                        cv.put(MediaStore.Downloads.IS_PENDING, 0)
                        resolver.update(uri, cv, null, null)
                    } else {
                        @Suppress("DEPRECATION")
                        val dir = File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "KRAL_Kamera")
                        if (!dir.exists()) dir.mkdirs()
                        val outFile = File(dir, fileName)
                        FileOutputStream(outFile).use { dst ->
                            copyWithProgress(body.byteStream(), dst, total)
                        }
                    }
                    downloadProgress = 100
                    downloadMessage = "İndirildi: Downloads/KRAL_Kamera/$fileName ✓"
                }
            } catch (e: Exception) {
                downloadMessage = "İndirme hatası: ${e.message ?: "bağlantı kesildi"}"
            } finally {
                downloadBusy = false
            }
        }
        return JSONObject().put("ok", true).put("name", fileName)
    }

    private fun copyWithProgress(inp: java.io.InputStream, out: OutputStream, total: Long) {
        val buf = ByteArray(32768)
        var done = 0L
        while (true) {
            val n = inp.read(buf)
            if (n <= 0) break
            out.write(buf, 0, n)
            done += n
            if (total > 0) {
                downloadProgress = ((done * 100) / total).toInt().coerceIn(0, 99)
            }
        }
        out.flush()
    }

    fun sendCommand(cmd: String, rawPath: String = ""): JSONObject {
        if (!connected) probe(true)
        if (!connected) return JSONObject().put("ok", false).put("error", "Kamera bağlı değil")
        val client = buildClient(5L)
        val endpoints = when (cmd) {
            "rec_start" -> listOf("/app/setrec?rec=1", "/cgi-bin/hisnet/workmodecmd.cgi?cmd=start", "/?custom=1&cmd=2001&par=1")
            "rec_stop" -> listOf("/app/setrec?rec=0", "/cgi-bin/hisnet/workmodecmd.cgi?cmd=stop", "/?custom=1&cmd=2001&par=0")
            "snap" -> listOf("/app/takesnap", "/cgi-bin/hisnet/workmodecmd.cgi?cmd=snap", "/?custom=1&cmd=1001")
            "delete" -> {
                val p = normalizeMediaPath(rawPath)
                if (p.isEmpty()) return JSONObject().put("ok", false).put("error", "Dosya yolu boş")
                val enc = URLEncoder.encode(p, "UTF-8")
                listOf("/app/deletefile?file=$enc", "/cgi-bin/hisnet/deletefile.cgi?file=$enc", "/?custom=1&cmd=4003&str=$enc")
            }
            else -> return JSONObject().put("ok", false).put("error", "Bilinmeyen komut")
        }
        for (ep in endpoints) {
            val (code, body) = httpGetString(client, "$baseUrl$ep")
            if (code == 200 && !body.contains("error", true) && !body.contains("404", true)) {
                if (cmd == "delete") lastFilesMs = 0L
                return JSONObject().put("ok", true).put("cmd", cmd).put("reply", body.take(120))
            }
        }
        return JSONObject().put("ok", false).put("error", "Cihaz bu komutu desteklemiyor olabilir")
    }

    private fun normalizeMediaPath(raw: String): String {
        val clean = raw.trim().replace("\\", "/")
        if (clean.isEmpty() || clean.contains("..")) return ""
        return if (clean.startsWith("/")) clean else "/$clean"
    }

    private fun guessMime(path: String, fallback: String?): String {
        val low = path.lowercase(Locale.US)
        return when {
            low.endsWith(".mp4") -> "video/mp4"
            low.endsWith(".mov") -> "video/quicktime"
            low.endsWith(".ts") -> "video/mp2t"
            low.endsWith(".avi") -> "video/x-msvideo"
            low.endsWith(".jpg") || low.endsWith(".jpeg") -> "image/jpeg"
            low.endsWith(".png") -> "image/png"
            !fallback.isNullOrBlank() -> fallback
            else -> "application/octet-stream"
        }
    }

    private fun writeErr(out: OutputStream, status: String, msg: String) {
        val b = msg.toByteArray(Charsets.UTF_8)
        val hdr = "HTTP/1.1 $status\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: ${b.size}\r\nConnection: close\r\n\r\n"
        out.write(hdr.toByteArray(Charsets.US_ASCII))
        out.write(b)
        out.flush()
    }
}
