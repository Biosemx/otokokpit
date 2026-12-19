package com.otokokpit.bridge

import android.Manifest
import android.app.*
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.media.AudioManager
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.SystemClock
import android.provider.MediaStore
import android.view.KeyEvent
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStream
import java.net.InetAddress
import java.net.ServerSocket
import java.net.URLDecoder
import java.util.Locale
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.math.roundToInt

class BridgeService : Service() {

    companion object {
        @Volatile var activeInstance: BridgeService? = null
        @Volatile var carUiInvalidator: (() -> Unit)? = null
        @Volatile var isRunning = false
        @Volatile var obdStatusText = "Bekleniyor"
        @Volatile var coolantTemp = 0
        @Volatile var speed = 0
        @Volatile var rpm = 0
        @Volatile var voltage = 0.0
        @Volatile var throttle = 0
        @Volatile var mapKpa = 0
        @Volatile var railBar = 0
        @Volatile var mafGs = 0.0
        @Volatile var milOn = false
        @Volatile var diagMessageText = "Hazır"
        @Volatile var dtcListSnapshot: List<ObdEngine.DtcItem> = emptyList()
        @Volatile var radioPlayingFlag = false
        @Volatile var activeRadioIdText = ""
        @Volatile var activeRadioNameText = "Seçilmedi"
        @Volatile var radioStationsSnapshot: List<RadioDirectory.RadioStation> = emptyList()
        @Volatile var cityName = "Konum aranıyor..."

        fun notifyCarUiChanged() {
            carUiInvalidator?.invoke()
        }

        fun triggerScanFromCar() {
            activeInstance?.obd?.requestDiag("SCAN", false)
        }

        fun clearDtcFromCar() {
            activeInstance?.obd?.requestDiag("CLEAR", false)
        }

        fun playRadioFromCar(id: String) {
            activeInstance?.mwv?.playRadio(id)
        }

        fun stopRadioFromCar() {
            activeInstance?.mwv?.stopRadio()
        }

        fun toggleYtMusicPlayPause() {
            activeInstance?.sendMediaKey(KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE)
        fun toggleDemoFromCar() {
            val srv = activeInstance ?: return
            srv.obd.demoMode = !srv.obd.demoMode
            srv.obd.statusText = if (srv.obd.demoMode) "Demo Modu Aktif" else "Bağlanıyor..."
            srv.syncStats()
            notifyCarUiChanged()
        }    
        }
    }

    private val channelId = "otokokpit_srv"
    private val notifId = 1001
    private lateinit var prefs: SharedPreferences
    private val mainHandler = Handler(Looper.getMainLooper())
    private val pool = Executors.newCachedThreadPool()
    private val alive = AtomicBoolean(false)

    private var serverSocket: ServerSocket? = null
    private lateinit var obd: ObdEngine
    private lateinit var aiBrain: AiBrain
    private lateinit var radioDir: RadioDirectory
    private lateinit var ytEngine: YouTubeEngine
    private lateinit var mwv: MediaWeatherVoice

    @Volatile private var voiceAlertsEnabled = true
    @Volatile private var maxTemp = 102
    @Volatile private var maxSpeed = 120
    @Volatile private var lastAlertSpeechMs = 0L

    override fun onCreate() {
        super.onCreate()
        activeInstance = this
        prefs = getSharedPreferences("otokokpit", MODE_PRIVATE)
        maxTemp = prefs.getInt("max_temp", 102)
        maxSpeed = prefs.getInt("max_speed", 120)
        voiceAlertsEnabled = prefs.getBoolean("voice_alerts", true)

        createNotificationChannel()
        startForegroundCompat("OtoKokpit v5 Hibrit hazır")

        aiBrain = AiBrain(prefs)
        radioDir = RadioDirectory(prefs)
        radioStationsSnapshot = radioDir.stations
        ytEngine = YouTubeEngine()
        obd = ObdEngine(
            context = this, prefs = prefs,
            onAlertCheck = { syncStats(); checkAndSpeakAlerts() },
            onDiagComplete = { type, summary ->
                syncStats()
                mwv.onObdDiagComplete(type, summary)
                notifyCarUiChanged()
            }
        )
        mwv = MediaWeatherVoice(
            context = this, mainHandler = mainHandler, pool = pool,
            aiBrain = aiBrain, radioDir = radioDir, obd = obd, ytEngine = ytEngine,
            getObdStats = {
                val am = getSystemService(Context.AUDIO_SERVICE) as AudioManager
                val maxV = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC).coerceAtLeast(1)
                val volPct = ((am.getStreamVolume(AudioManager.STREAM_MUSIC) * 100.0) / maxV).roundToInt()
                val dtcsStr = if (obd.dtcList.isEmpty()) "Yok" else obd.dtcList.joinToString(", ") { "${it.code} (${it.desc})" }
                val ctx = "Araç: 2006 Hyundai Getz 1.5 CRDi VGT | Hız: ${obd.speed} km/s, Su: ${obd.coolantTemp} °C, Devir: ${obd.rpm} RPM, Akü: ${"%.1f".format(Locale.US, obd.voltage)} V, Turbo MAP: ${obd.mapKpa} kPa, Yakıt Rayı: ${obd.railBar} bar, MAF: ${"%.1f".format(Locale.US, obd.mafGs)} g/s, Emme: ${obd.iatTemp} °C, MIL: ${if (obd.milOn) "YANIK" else "Sönük"}, Kodlar: $dtcsStr | Ayarlar: MaxHız=$maxSpeed km/s, MaxSu=$maxTemp °C, Uyarılar=${if (voiceAlertsEnabled) "Açık" else "Kapalı"}, Demo=${if (obd.demoMode) "Açık" else "Kapalı"}, Ses=%$volPct | Konum: ${mwv.cityName}, Hava: ${mwv.weatherTemp} °C (${mwv.weatherDesc}), Çalan: ${mwv.activeRadioName}"
                Triple(obd.coolantTemp, obd.speed, ctx)
            },
            onAppControl = { cmd, value -> handleAppControl(cmd, value) }
        )

        alive.set(true); isRunning = true
        startHttpServer()
        obd.start(pool, alive)
        mwv.startLocationUpdates()
    }

    fun sendMediaKey(keyCode: Int) {
        val am = getSystemService(Context.AUDIO_SERVICE) as AudioManager
        val now = SystemClock.uptimeMillis()
        am.dispatchMediaKeyEvent(KeyEvent(now, now, KeyEvent.ACTION_DOWN, keyCode, 0))
        am.dispatchMediaKeyEvent(KeyEvent(now, now, KeyEvent.ACTION_UP, keyCode, 0))
    }

    fun launchYtMusicSearch(query: String): Boolean {
        return try {
            mwv.stopRadio()
            val intent = Intent(MediaStore.INTENT_ACTION_MEDIA_PLAY_FROM_SEARCH).apply {
                setPackage("com.google.android.apps.youtube.music")
                putExtra(SearchManager.QUERY, query)
                putExtra(MediaStore.EXTRA_MEDIA_FOCUS, "vnd.android.cursor.item/*")
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            startActivity(intent)
            true
        } catch (_: Exception) {
            false
        }
    }

    private fun handleAppControl(cmd: String, value: String) {
        when (cmd) {
            "set_max_speed" -> value.toIntOrNull()?.let {
                maxSpeed = it.coerceIn(40, 240); prefs.edit().putInt("max_speed", maxSpeed).apply()
            }
            "set_max_temp" -> value.toIntOrNull()?.let {
                maxTemp = it.coerceIn(70, 130); prefs.edit().putInt("max_temp", maxTemp).apply()
            }
            "set_alerts" -> {
                voiceAlertsEnabled = (value == "1" || value == "true" || value == "on")
                prefs.edit().putBoolean("voice_alerts", voiceAlertsEnabled).apply()
            }
            "set_demo" -> {
                val on = (value == "1" || value == "true" || value == "on")
                obd.demoMode = on
                obd.statusText = if (on) "Demo Modu Aktif" else "Bağlanıyor..."
            }
            "set_volume" -> {
                val am = getSystemService(Context.AUDIO_SERVICE) as AudioManager
                val maxV = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC).coerceAtLeast(1)
                val curV = am.getStreamVolume(AudioManager.STREAM_MUSIC)
                val targetV = when (value.lowercase(Locale.US)) {
                    "up" -> (curV + (maxV / 5).coerceAtLeast(1)).coerceAtMost(maxV)
                    "down" -> (curV - (maxV / 5).coerceAtLeast(1)).coerceAtLeast(0)
                    "mute" -> 0
                    else -> value.toIntOrNull()?.let { ((it.coerceIn(0, 100) * maxV) / 100.0).roundToInt() } ?: curV
                }
                am.setStreamVolume(AudioManager.STREAM_MUSIC, targetV, 0)
            }
            "media_pause" -> {
                if (mwv.radioPlaying) mwv.stopRadio() else sendMediaKey(KeyEvent.KEYCODE_MEDIA_PAUSE)
            }
            "media_play" -> sendMediaKey(KeyEvent.KEYCODE_MEDIA_PLAY)
            "media_next" -> sendMediaKey(KeyEvent.KEYCODE_MEDIA_NEXT)
            "media_prev" -> sendMediaKey(KeyEvent.KEYCODE_MEDIA_PREVIOUS)
        }
        syncStats()
        notifyCarUiChanged()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        syncStats(); startForegroundCompat("OtoKokpit aktif • $obdStatusText")
        return START_STICKY
    }

    override fun onDestroy() {
        activeInstance = null
        alive.set(false); isRunning = false
        try { serverSocket?.close() } catch (_: Exception) {}
        obd.stop(); mwv.destroy(); pool.shutdownNow()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun syncStats() {
        obdStatusText = obd.statusText; coolantTemp = obd.coolantTemp
        speed = obd.speed; rpm = obd.rpm; voltage = obd.voltage
        throttle = obd.throttle; mapKpa = obd.mapKpa; railBar = obd.railBar
        mafGs = obd.mafGs; milOn = obd.milOn; diagMessageText = obd.diagMessage
        dtcListSnapshot = obd.dtcList
        radioPlayingFlag = mwv.radioPlaying; activeRadioIdText = mwv.activeRadioId
        activeRadioNameText = mwv.activeRadioName; cityName = mwv.cityName
    }

    private fun hasPerm(p: String) = checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED

    private fun createNotificationChannel() {
        val nm = getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(NotificationChannel(channelId, "OtoKokpit Arka Plan", NotificationManager.IMPORTANCE_LOW))
    }

    private fun startForegroundCompat(text: String) {
        val openIntent = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
        val notif = Notification.Builder(this, channelId)
            .setContentTitle("OtoKokpit Çalışıyor").setContentText(text)
            .setSmallIcon(android.R.drawable.ic_media_play).setContentIntent(openIntent).setOngoing(true).build()

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            var types = ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                if (Build.VERSION.SDK_INT < 31 || hasPerm(Manifest.permission.BLUETOOTH_CONNECT)) types = types or ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE
                if (hasPerm(Manifest.permission.RECORD_AUDIO)) types = types or ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE
            }
            startForeground(notifId, notif, types)
        } else startForeground(notifId, notif)
    }

    private fun checkAndSpeakAlerts() {
        if (!voiceAlertsEnabled) return
        val now = System.currentTimeMillis()
        if (now - lastAlertSpeechMs < 15000) return
        if (obd.coolantTemp >= maxTemp && obd.coolantTemp > 0) {
            lastAlertSpeechMs = now; mwv.speak("Dikkat! Motor suyu sıcaklığı ${obd.coolantTemp} derece!")
        } else if (obd.speed >= maxSpeed && obd.speed > 0) {
            lastAlertSpeechMs = now; mwv.speak("Dikkat! Hız sınırı aşıldı, ${obd.speed} kilometre.")
        }
    }

    private fun startHttpServer() {
        pool.execute {
            try {
                serverSocket = ServerSocket(8765, 32, InetAddress.getByName("127.0.0.1")).apply { reuseAddress = true }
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
                s.soTimeout = 20000
                val reader = BufferedReader(InputStreamReader(s.getInputStream()))
                val reqLine = reader.readLine() ?: return
                while (true) { val line = reader.readLine() ?: break; if (line.isEmpty()) break }
                val parts = reqLine.split(" ")
                if (parts.size < 2) return
                val fullPath = parts[1]
                val qIdx = fullPath.indexOf('?')
                val path = if (qIdx >= 0) fullPath.substring(0, qIdx) else fullPath
                val query = if (qIdx >= 0) parseQuery(fullPath.substring(qIdx + 1)) else emptyMap()

                when (path) {
                    "/", "/index.html" -> writeResponse(s.getOutputStream(), "200 OK", "text/html; charset=utf-8", assets.open("index.html").readBytes())
                    "/style.css" -> writeResponse(s.getOutputStream(), "200 OK", "text/css; charset=utf-8", assets.open("style.css").readBytes())
                    "/app.js" -> writeResponse(s.getOutputStream(), "200 OK", "application/javascript; charset=utf-8", assets.open("app.js").readBytes())
                    "/api/state" -> { syncStats(); writeResponse(s.getOutputStream(), "200 OK", "application/json; charset=utf-8", buildStateJson().toString().toByteArray(Charsets.UTF_8)) }
                    "/api/limits" -> {
                        query["maxTemp"]?.toIntOrNull()?.let { maxTemp = it.coerceIn(70, 130); prefs.edit().putInt("max_temp", maxTemp).apply() }
                        query["maxSpeed"]?.toIntOrNull()?.let { maxSpeed = it.coerceIn(40, 240); prefs.edit().putInt("max_speed", maxSpeed).apply() }
                        query["alerts"]?.let { voiceAlertsEnabled = (it == "1" || it == "true"); prefs.edit().putBoolean("voice_alerts", voiceAlertsEnabled).apply() }
                        writeJsonOk(s.getOutputStream())
                    }
                    "/api/demo" -> { obd.demoMode = query["on"] == "1"; obd.statusText = if (obd.demoMode) "Demo Modu Aktif" else "Bağlanıyor..."; notifyCarUiChanged(); writeJsonOk(s.getOutputStream()) }
                    "/api/obd/scan" -> { obd.requestDiag("SCAN", false); writeJsonOk(s.getOutputStream()) }
                    "/api/obd/clear" -> { obd.requestDiag("CLEAR", false); writeJsonOk(s.getOutputStream()) }
                    "/api/obd/health" -> { obd.requestDiag("HEALTH", false); writeJsonOk(s.getOutputStream()) }
                    "/api/obd/explain" -> { mwv.explainWithAi(query["mode"] ?: "dtc"); writeJsonOk(s.getOutputStream()) }
                    "/api/radio/play" -> { mwv.playRadio(query["id"] ?: ""); writeJsonOk(s.getOutputStream()) }
                    "/api/radio/stop" -> { mwv.stopRadio(); writeJsonOk(s.getOutputStream()) }
                    "/api/radio/refresh" -> { mwv.refreshAllRadios(); writeJsonOk(s.getOutputStream()) }
                    "/api/weather/refresh" -> { pool.execute { mwv.fetchWeatherAndCity(true) }; writeJsonOk(s.getOutputStream()) }
                    "/api/voice/start" -> { mwv.startVoiceRecognition(false); writeJsonOk(s.getOutputStream()) }
                    "/api/voice/auto" -> { mwv.setAutoListenMode(query["on"] == "1"); writeJsonOk(s.getOutputStream()) }
                    "/api/yt/search" -> {
                        val q = query["q"] ?: ""
                        val resJson = try {
                            val items = if (q.isNotBlank()) ytEngine.search(q) else emptyList()
                            val arr = JSONArray()
                            for (it in items) {
                                arr.put(JSONObject().apply {
                                    put("id", it.id); put("title", it.title); put("channel", it.channel)
                                    put("url", it.url); put("thumb", it.thumb); put("dur", it.durationSec)
                                })
                            }
                            JSONObject().put("ok", true).put("items", arr)
                        } catch (e: Exception) {
                            JSONObject().put("ok", false).put("error", e.message ?: "Arama hatası")
                        }
                        writeResponse(s.getOutputStream(), "200 OK", "application/json; charset=utf-8", resJson.toString().toByteArray(Charsets.UTF_8))
                    }
                    "/api/yt/play" -> {
                        val url = query["url"] ?: ""
                        val type = query["type"] ?: "audio"
                        val resJson = try {
                            val stream = ytEngine.extractStream(url)
                            if (type == "audio") mwv.playDirectAudio(stream.title, stream.audioUrl)
                            else mwv.stopRadio()
                            JSONObject().apply {
                                put("ok", true); put("id", stream.id); put("title", stream.title)
                                put("audioUrl", stream.audioUrl); put("videoUrl", stream.videoUrl)
                            }
                        } catch (e: Exception) {
                            JSONObject().put("ok", false).put("error", e.message ?: "Oynatma hatası")
                        }
                        writeResponse(s.getOutputStream(), "200 OK", "application/json; charset=utf-8", resJson.toString().toByteArray(Charsets.UTF_8))
                    }
                    else -> writeResponse(s.getOutputStream(), "404 Not Found", "text/plain", "Not Found".toByteArray())
                }
            } catch (_: Exception) {}
        }
    }

    private fun parseQuery(q: String): Map<String, String> {
        val map = mutableMapOf<String, String>()
        for (pair in q.split("&")) {
            val kv = pair.split("=", limit = 2)
            if (kv.size == 2) map[URLDecoder.decode(kv[0], "UTF-8")] = URLDecoder.decode(kv[1], "UTF-8")
        }
        return map
    }

    private fun writeJsonOk(out: OutputStream) = writeResponse(out, "200 OK", "application/json; charset=utf-8", "{\"ok\":true}".toByteArray())

    private fun writeResponse(out: OutputStream, status: String, contentType: String, body: ByteArray) {
        val headers = "HTTP/1.1 $status\r\nContent-Type: $contentType\r\nContent-Length: ${body.size}\r\nCache-Control: no-store\r\nAccess-Control-Allow-Origin: *\r\nConnection: close\r\n\r\n"
        out.write(headers.toByteArray(Charsets.US_ASCII)); out.write(body); out.flush()
    }

    private fun buildStateJson(): JSONObject {
        val alerts = JSONArray()
        if (obd.coolantTemp >= maxTemp && obd.coolantTemp > 0) alerts.put("HARARET UYARISI: ${obd.coolantTemp} °C!")
        if (obd.speed >= maxSpeed && obd.speed > 0) alerts.put("HIZ LİMİTİ AŞILDI: ${obd.speed} km/s!")
        if (obd.voltage in 0.1..11.6) alerts.put("DÜŞÜK AKÜ VOLTAJI: ${"%.1f".format(Locale.US, obd.voltage)} V!")

        val stationsArr = JSONArray()
        for (st in radioDir.stations) stationsArr.put(JSONObject().apply { put("id", st.id); put("name", st.name); put("color", st.color) })

        val dtcsArr = JSONArray()
        for (d in obd.dtcList) dtcsArr.put(JSONObject().apply { put("code", d.code); put("desc", d.desc); put("pending", d.pending) })

        return JSONObject().apply {
            put("obdStatus", obd.statusText); put("demoMode", obd.demoMode)
            put("speed", obd.speed); put("rpm", obd.rpm)
            put("coolantTemp", obd.coolantTemp); put("throttle", obd.throttle)
            put("voltage", "%.1f".format(Locale.US, obd.voltage))
            put("mapKpa", obd.mapKpa); put("mafGs", "%.1f".format(Locale.US, obd.mafGs))
            put("railBar", obd.railBar); put("iatTemp", obd.iatTemp)
            put("milOn", obd.milOn); put("protocolName", obd.protocolName)
            put("diagBusy", obd.diagBusy); put("diagMessage", obd.diagMessage); put("dtcs", dtcsArr)
            put("maxTemp", maxTemp); put("maxSpeed", maxSpeed)
            put("voiceAlerts", voiceAlertsEnabled); put("alerts", alerts)
            put("radioPlaying", mwv.radioPlaying); put("activeRadioId", mwv.activeRadioId)
            put("activeRadioName", mwv.activeRadioName); put("stations", stationsArr)
            put("city", mwv.cityName); put("weatherTemp", mwv.weatherTemp)
            put("weatherFeels", mwv.weatherFeels); put("weatherHumidity", mwv.weatherHumidity)
            put("weatherWind", mwv.weatherWind); put("weatherCode", mwv.weatherCode)
            put("weatherDesc", mwv.weatherDesc); put("voiceState", mwv.voiceState)
            put("autoListen", mwv.autoListen); put("lastTranscript", mwv.lastTranscript)
            put("lastAiReply", mwv.lastAiReply); put("pendingTab", mwv.pendingTab)
            put("pendingUrl", mwv.pendingUrl); put("pendingActionId", mwv.pendingActionId)
            put("ytPlayVideoId", mwv.ytPlayVideoId); put("ytPlayVideoUrl", mwv.ytPlayVideoUrl)
            put("ytPlayTitle", mwv.ytPlayTitle); put("ytPlayActionId", mwv.ytPlayActionId)
            put("ytCloseActionId", mwv.ytCloseActionId)
        }
    }
}
