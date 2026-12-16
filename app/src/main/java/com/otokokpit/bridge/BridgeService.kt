package com.otokokpit.bridge

import android.Manifest
import android.annotation.SuppressLint
import android.app.*
import android.bluetooth.BluetoothManager
import android.bluetooth.BluetoothSocket
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaPlayer
import android.os.*
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStream
import java.net.HttpURLConnection
import java.net.InetAddress
import java.net.ServerSocket
import java.net.URL
import java.net.URLDecoder
import java.util.*
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.math.roundToInt

class BridgeService : Service(), TextToSpeech.OnInitListener {

    companion object {
        @Volatile var isRunning = false
        @Volatile var obdStatusText = "Bekleniyor"
        @Volatile var coolantTemp = 0
        @Volatile var speed = 0
        @Volatile var rpm = 0
        @Volatile var throttle = 0
        @Volatile var voltage = 0.0
        @Volatile var cityName = "Konum aranıyor..."
    }

    private val channelId = "otokokpit_srv"
    private val notifId = 1001
    private val sppUuid = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB")

    private lateinit var prefs: SharedPreferences
    private val mainHandler = Handler(Looper.getMainLooper())
    private val pool = Executors.newCachedThreadPool()
    private val alive = AtomicBoolean(false)

    private var serverSocket: ServerSocket? = null
    private var obdSocket: BluetoothSocket? = null
    private var tts: TextToSpeech? = null
    private var ttsReady = false
    private var mediaPlayer: MediaPlayer? = null
    private var audioFocusReq: AudioFocusRequest? = null
    private var speechRecognizer: SpeechRecognizer? = null

    @Volatile private var demoMode = false
    @Volatile private var voiceAlertsEnabled = true
    @Volatile private var maxTemp = 102
    @Volatile private var maxSpeed = 120
    @Volatile private var lastAlertSpeechMs = 0L

    @Volatile private var activeRadioId = ""
    @Volatile private var activeRadioName = "Seçilmedi"
    @Volatile private var radioPlaying = false

    @Volatile private var lat = 41.0082
    @Volatile private var lon = 28.9784
    @Volatile private var weatherTemp = "--"
    @Volatile private var weatherFeels = "--"
    @Volatile private var weatherHumidity = "--"
    @Volatile private var weatherWind = "--"
    @Volatile private var weatherCode = 0
    @Volatile private var weatherDesc = "Güncelleniyor..."
    @Volatile private var lastWeatherFetch = 0L

    @Volatile private var voiceState = "idle"
    @Volatile private var lastTranscript = ""
    @Volatile private var pendingTab = 0
    @Volatile private var pendingUrl = ""
    @Volatile private var pendingActionId = 0L

    data class RadioStation(val id: String, val name: String, val url: String, val color: String)

    private val stations = listOf(
        RadioStation("powerturk", "PowerTürk", "https://listen.powerapp.com.tr/powerturk/abr/powerturk/128/playlist.m3u8", "#E11D48"),
        RadioStation("superfm", "Süper FM", "https://playerservices.streamtheworld.com/api/livestream-redirect/SUPER_FM.mp3", "#DC2626"),
        RadioStation("joyturk", "JoyTürk", "https://playerservices.streamtheworld.com/api/livestream-redirect/JOY_TURK.mp3", "#F59E0B"),
        RadioStation("metrofm", "Metro FM", "https://playerservices.streamtheworld.com/api/livestream-redirect/METRO_FM.mp3", "#2563EB"),
        RadioStation("slowturk", "Slow Türk", "https://radyo.duhnet.tv/slowturk", "#7C3AED"),
        RadioStation("trtfm", "TRT FM", "https://radio-trtfm.live.trt.com.tr/master.m3u8", "#0284C7"),
        RadioStation("kafaradyo", "Kafa Radyo", "https://moondigitalmaster.radyotvonline.net/kafaradyo/playlist.m3u8", "#059669"),
        RadioStation("powerfm", "Power FM", "https://listen.powerapp.com.tr/powerfm/abr/powerfm/128/playlist.m3u8", "#DB2777")
    )

    private val locationListener = LocationListener { loc ->
        updateLocation(loc)
    }

    override fun onCreate() {
        super.onCreate()
        prefs = getSharedPreferences("otokokpit", MODE_PRIVATE)
        maxTemp = prefs.getInt("max_temp", 102)
        maxSpeed = prefs.getInt("max_speed", 120)
        voiceAlertsEnabled = prefs.getBoolean("voice_alerts", true)

        createNotificationChannel()
        startForegroundCompat("OtoKokpit hazır (Port 8765)")
        tts = TextToSpeech(this, this)

        alive.set(true)
        isRunning = true

        startHttpServer()
        startObdLoop()
        startLocationUpdates()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        startForegroundCompat("OtoKokpit aktif • $obdStatusText")
        return START_STICKY
    }

    override fun onDestroy() {
        alive.set(false)
        isRunning = false
        try { serverSocket?.close() } catch (_: Exception) {}
        try { obdSocket?.close() } catch (_: Exception) {}
        stopRadio()
        try {
            val lm = getSystemService(Context.LOCATION_SERVICE) as LocationManager
            lm.removeUpdates(locationListener)
        } catch (_: Exception) {}
        try { speechRecognizer?.destroy() } catch (_: Exception) {}
        try { tts?.shutdown() } catch (_: Exception) {}
        pool.shutdownNow()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            tts?.language = Locale("tr", "TR")
            ttsReady = true
        }
    }

    private fun speak(text: String) {
        if (ttsReady) {
            tts?.speak(text, TextToSpeech.QUEUE_FLUSH, null, "oto_${System.currentTimeMillis()}")
        }
    }

    private fun hasPerm(p: String) = checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED

    private fun createNotificationChannel() {
        val nm = getSystemService(NotificationManager::class.java)
        val ch = NotificationChannel(channelId, "OtoKokpit Arka Plan", NotificationManager.IMPORTANCE_LOW)
        nm.createNotificationChannel(ch)
    }

    private fun startForegroundCompat(text: String) {
        val openIntent = PendingIntent.getActivity(
            this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE
        )
        val notif = Notification.Builder(this, channelId)
            .setContentTitle("OtoKokpit Çalışıyor")
            .setContentText(text)
            .setSmallIcon(android.R.drawable.ic_media_play)
            .setContentIntent(openIntent)
            .setOngoing(true)
            .build()

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            var types = ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC or
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
            if (hasPerm(Manifest.permission.ACCESS_FINE_LOCATION) || hasPerm(Manifest.permission.ACCESS_COARSE_LOCATION)) {
                types = types or ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                if (Build.VERSION.SDK_INT < 31 || hasPerm(Manifest.permission.BLUETOOTH_CONNECT)) {
                    types = types or ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE
                }
                if (hasPerm(Manifest.permission.RECORD_AUDIO)) {
                    types = types or ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE
                }
            }
            startForeground(notifId, notif, types)
        } else {
            startForeground(notifId, notif)
        }
    }

    // ================= HTTP SERVER =================
    private fun startHttpServer() {
        pool.execute {
            try {
                serverSocket = ServerSocket(8765, 32, InetAddress.getByName("127.0.0.1")).apply {
                    reuseAddress = true
                }
                while (alive.get()) {
                    val client = serverSocket?.accept() ?: break
                    pool.execute { handleHttp(client) }
                }
            } catch (_: Exception) {}
        }
    }

    private fun handleHttp(socket: java.net.Socket) {
        socket.use { s ->
            try {
                s.soTimeout = 5000
                val reader = BufferedReader(InputStreamReader(s.getInputStream()))
                val reqLine = reader.readLine() ?: return
                while (true) {
                    val line = reader.readLine() ?: break
                    if (line.isEmpty()) break
                }
                val parts = reqLine.split(" ")
                if (parts.size < 2) return
                val fullPath = parts[1]
                val qIdx = fullPath.indexOf('?')
                val path = if (qIdx >= 0) fullPath.substring(0, qIdx) else fullPath
                val query = if (qIdx >= 0) parseQuery(fullPath.substring(qIdx + 1)) else emptyMap()

                when (path) {
                    "/", "/index.html" -> {
                        val html = assets.open("index.html").readBytes()
                        writeResponse(s.getOutputStream(), "200 OK", "text/html; charset=utf-8", html)
                    }
                    "/api/state" -> {
                        val json = buildStateJson().toString().toByteArray(Charsets.UTF_8)
                        writeResponse(s.getOutputStream(), "200 OK", "application/json; charset=utf-8", json)
                    }
                    "/api/limits" -> {
                        query["maxTemp"]?.toIntOrNull()?.let { maxTemp = it.coerceIn(70, 130); prefs.edit().putInt("max_temp", maxTemp).apply() }
                        query["maxSpeed"]?.toIntOrNull()?.let { maxSpeed = it.coerceIn(40, 240); prefs.edit().putInt("max_speed", maxSpeed).apply() }
                        query["alerts"]?.let { voiceAlertsEnabled = (it == "1" || it == "true"); prefs.edit().putBoolean("voice_alerts", voiceAlertsEnabled).apply() }
                        writeJsonOk(s.getOutputStream())
                    }
                    "/api/demo" -> {
                        demoMode = query["on"] == "1"
                        if (demoMode) obdStatusText = "Demo Modu Aktif" else obdStatusText = "Bağlanıyor..."
                        writeJsonOk(s.getOutputStream())
                    }
                    "/api/radio/play" -> {
                        val id = query["id"] ?: ""
                        playRadio(id)
                        writeJsonOk(s.getOutputStream())
                    }
                    "/api/radio/stop" -> {
                        stopRadio()
                        writeJsonOk(s.getOutputStream())
                    }
                    "/api/weather/refresh" -> {
                        lastWeatherFetch = 0L
                        pool.execute { fetchWeatherAndCity() }
                        writeJsonOk(s.getOutputStream())
                    }
                    "/api/voice/start" -> {
                        startVoiceRecognition()
                        writeJsonOk(s.getOutputStream())
                    }
                    else -> {
                        writeResponse(s.getOutputStream(), "404 Not Found", "text/plain", "Not Found".toByteArray())
                    }
                }
            } catch (_: Exception) {}
        }
    }

    private fun parseQuery(q: String): Map<String, String> {
        val map = mutableMapOf<String, String>()
        for (pair in q.split("&")) {
            val kv = pair.split("=", limit = 2)
            if (kv.size == 2) {
                map[URLDecoder.decode(kv[0], "UTF-8")] = URLDecoder.decode(kv[1], "UTF-8")
            }
        }
        return map
    }

    private fun writeJsonOk(out: OutputStream) {
        writeResponse(out, "200 OK", "application/json; charset=utf-8", "{\"ok\":true}".toByteArray())
    }

    private fun writeResponse(out: OutputStream, status: String, contentType: String, body: ByteArray) {
        val headers = "HTTP/1.1 $status\r\n" +
                "Content-Type: $contentType\r\n" +
                "Content-Length: ${body.size}\r\n" +
                "Cache-Control: no-store\r\n" +
                "Access-Control-Allow-Origin: *\r\n" +
                "Connection: close\r\n\r\n"
        out.write(headers.toByteArray(Charsets.US_ASCII))
        out.write(body)
        out.flush()
    }

    private fun buildStateJson(): JSONObject {
        val alerts = JSONArray()
        if (coolantTemp >= maxTemp && coolantTemp > 0) alerts.put("HARARET UYARISI: $coolantTemp °C!")
        if (speed >= maxSpeed && speed > 0) alerts.put("HIZ LİMİTİ AŞILDI: $speed km/s!")
        if (voltage in 0.1..11.6) alerts.put("DÜŞÜK AKÜ VOLTAJI: ${"%.1f".format(Locale.US, voltage)} V!")

        val stationsArr = JSONArray()
        for (st in stations) {
            stationsArr.put(JSONObject().apply {
                put("id", st.id)
                put("name", st.name)
                put("color", st.color)
            })
        }

        return JSONObject().apply {
            put("obdStatus", obdStatusText)
            put("demoMode", demoMode)
            put("speed", speed)
            put("rpm", rpm)
            put("coolantTemp", coolantTemp)
            put("throttle", throttle)
            put("voltage", "%.1f".format(Locale.US, voltage))
            put("maxTemp", maxTemp)
            put("maxSpeed", maxSpeed)
            put("voiceAlerts", voiceAlertsEnabled)
            put("alerts", alerts)
            put("radioPlaying", radioPlaying)
            put("activeRadioId", activeRadioId)
            put("activeRadioName", activeRadioName)
            put("stations", stationsArr)
            put("city", cityName)
            put("weatherTemp", weatherTemp)
            put("weatherFeels", weatherFeels)
            put("weatherHumidity", weatherHumidity)
            put("weatherWind", weatherWind)
            put("weatherCode", weatherCode)
            put("weatherDesc", weatherDesc)
            put("voiceState", voiceState)
            put("lastTranscript", lastTranscript)
            put("pendingTab", pendingTab)
            put("pendingUrl", pendingUrl)
            put("pendingActionId", pendingActionId)
        }
    }

    // ================= OBD2 BLUETOOTH ENGINE =================
    @SuppressLint("MissingPermission")
    private fun startObdLoop() {
        pool.execute {
            var demoTick = 0
            while (alive.get()) {
                if (demoMode) {
                    demoTick++
                    rpm = 1800 + ((demoTick * 170) % 2400)
                    speed = 65 + ((demoTick * 7) % 68)
                    coolantTemp = 86 + ((demoTick * 2) % 22)
                    throttle = 22 + ((demoTick * 5) % 45)
                    voltage = 14.1
                    obdStatusText = "Demo Modu Aktif"
                    checkAndSpeakAlerts()
                    Thread.sleep(1000)
                    continue
                }

                if (Build.VERSION.SDK_INT >= 31 && !hasPerm(Manifest.permission.BLUETOOTH_CONNECT)) {
                    obdStatusText = "Bluetooth İzni Yok"
                    Thread.sleep(3000)
                    continue
                }

                val bm = getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager
                val adapter = bm.adapter
                if (adapter == null || !adapter.isEnabled) {
                    obdStatusText = "Bluetooth Kapalı"
                    Thread.sleep(3000)
                    continue
                }

                var mac = prefs.getString("obd_mac", "") ?: ""
                if (mac.isEmpty()) {
                    val auto = adapter.bondedDevices?.firstOrNull {
                        val n = it.name ?: ""
                        n.contains("vlink", true) || n.contains("vgate", true) || n.contains("icar", true) || n.contains("obd", true)
                    }
                    if (auto != null) mac = auto.address
                }

                if (mac.isEmpty()) {
                    obdStatusText = "Cihaz Seçilmedi (Android-Vlink eşleştirin)"
                    Thread.sleep(3000)
                    continue
                }

                try {
                    obdStatusText = "Vgate'e bağlanılıyor..."
                    val device = adapter.getRemoteDevice(mac)
                    try { adapter.cancelDiscovery() } catch (_: Exception) {}
                    val sock = device.createRfcommSocketToServiceRecord(sppUuid)
                    sock.connect()
                    obdSocket = sock

                    val out = sock.outputStream
                    val inp = sock.inputStream

                    sendAt(out, inp, "ATZ", 1200)
                    sendAt(out, inp, "ATE0", 600)
                    sendAt(out, inp, "ATL0", 600)
                    sendAt(out, inp, "ATS0", 600)
                    sendAt(out, inp, "ATH0", 600)
                    sendAt(out, inp, "ATSP0", 1000)

                    obdStatusText = "Bağlı (${device.name ?: "Vgate"})"

                    while (alive.get() && !demoMode && sock.isConnected) {
                        val rRpm = sendAt(out, inp, "010C", 800)
                        parseHexBytes(rRpm, "410C", 2)?.let { rpm = ((it[0] * 256) + it[1]) / 4 }

                        val rSpd = sendAt(out, inp, "010D", 800)
                        parseHexBytes(rSpd, "410D", 1)?.let { speed = it[0] }

                        val rTmp = sendAt(out, inp, "0105", 800)
                        parseHexBytes(rTmp, "4105", 1)?.let { coolantTemp = it[0] - 40 }

                        val rThr = sendAt(out, inp, "0111", 800)
                        parseHexBytes(rThr, "4111", 1)?.let { throttle = (it[0] * 100) / 255 }

                        val rVolt = sendAt(out, inp, "ATRV", 800)
                        Regex("(\\d+\\.\\d+|\\d+)").find(rVolt)?.value?.toDoubleOrNull()?.let { voltage = it }

                        checkAndSpeakAlerts()
                        Thread.sleep(250)
                    }
                } catch (_: Exception) {
                    obdStatusText = "Vgate bekleniyor..."
                    try { obdSocket?.close() } catch (_: Exception) {}
                    obdSocket = null
                    Thread.sleep(4000)
                }
            }
        }
    }

    private fun sendAt(out: OutputStream, inp: java.io.InputStream, cmd: String, timeoutMs: Long): String {
        while (inp.available() > 0) inp.read()
        out.write((cmd + "\r").toByteArray(Charsets.US_ASCII))
        out.flush()
        val sb = StringBuilder()
        val deadline = System.currentTimeMillis() + timeoutMs
        while (System.currentTimeMillis() < deadline) {
            if (inp.available() > 0) {
                val b = inp.read()
                if (b == -1) break
                val ch = b.toChar()
                if (ch == '>') break
                sb.append(ch)
            } else {
                Thread.sleep(15)
            }
        }
        return sb.toString().replace("\\s+".toRegex(), "").uppercase(Locale.US)
    }

    private fun parseHexBytes(raw: String, prefix: String, count: Int): List<Int>? {
        val idx = raw.indexOf(prefix)
        if (idx < 0) return null
        val start = idx + prefix.length
        if (raw.length < start + count * 2) return null
        return try {
            (0 until
