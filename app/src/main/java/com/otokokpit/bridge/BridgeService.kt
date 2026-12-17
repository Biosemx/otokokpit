package com.otokokpit.bridge

import android.Manifest
import android.app.*
import android.content.Intent
import android.content.SharedPreferences
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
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

class BridgeService : Service() {

    companion object {
        @Volatile var isRunning = false
        @Volatile var obdStatusText = "Bekleniyor"
        @Volatile var coolantTemp = 0
        @Volatile var speed = 0
        @Volatile var cityName = "Konum aranıyor..."
    }

    private val channelId = "otokokpit_srv"
    private val notifId = 1001
    private lateinit var prefs: SharedPreferences
    private val mainHandler = Handler(Looper.getMainLooper())
    private val pool = Executors.newCachedThreadPool()
    private val alive = AtomicBoolean(false)

    private var serverSocket: ServerSocket? = null
    private lateinit var obd: ObdEngine
    private lateinit var mwv: MediaWeatherVoice

    @Volatile private var voiceAlertsEnabled = true
    @Volatile private var maxTemp = 102
    @Volatile private var maxSpeed = 120
    @Volatile private var lastAlertSpeechMs = 0L

    override fun onCreate() {
        super.onCreate()
        prefs = getSharedPreferences("otokokpit", MODE_PRIVATE)
        maxTemp = prefs.getInt("max_temp", 102)
        maxSpeed = prefs.getInt("max_speed", 120)
        voiceAlertsEnabled = prefs.getBoolean("voice_alerts", true)

        createNotificationChannel()
        startForegroundCompat("OtoKokpit hazır (Port 8765)")

        obd = ObdEngine(this, prefs) {
            syncStats()
            checkAndSpeakAlerts()
        }
        mwv = MediaWeatherVoice(this, mainHandler, pool) {
            Pair(obd.coolantTemp, obd.speed)
        }

        alive.set(true)
        isRunning = true

        startHttpServer()
        obd.start(pool, alive)
        mwv.startLocationUpdates()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        syncStats()
        startForegroundCompat("OtoKokpit aktif • $obdStatusText")
        return START_STICKY
    }

    override fun onDestroy() {
        alive.set(false)
        isRunning = false
        try { serverSocket?.close() } catch (_: Exception) {}
        obd.stop()
        mwv.destroy()
        pool.shutdownNow()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun syncStats() {
        obdStatusText = obd.statusText
        coolantTemp = obd.coolantTemp
        speed = obd.speed
        cityName = mwv.cityName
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

    private fun checkAndSpeakAlerts() {
        if (!voiceAlertsEnabled) return
        val now = System.currentTimeMillis()
        if (now - lastAlertSpeechMs < 15000) return
        if (obd.coolantTemp >= maxTemp && obd.coolantTemp > 0) {
            lastAlertSpeechMs = now
            mwv.speak("Dikkat! Motor suyu sıcaklığı ${obd.coolantTemp} derece!")
        } else if (obd.speed >= maxSpeed && obd.speed > 0) {
            lastAlertSpeechMs = now
            mwv.speak("Dikkat! Hız sınırı aşıldı, ${obd.speed} kilometre.")
        }
    }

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
                        syncStats()
                        val json = buildStateJson().toString().toByteArray(Charsets.UTF_8)
                        writeResponse(s.getOutputStream(), "200 OK", "application/json; charset=utf-8", json)
                    }
                    "/api/limits" -> {
                        query["maxTemp"]?.toIntOrNull()?.let {
                            maxTemp = it.coerceIn(70, 130); prefs.edit().putInt("max_temp", maxTemp).apply()
                        }
                        query["maxSpeed"]?.toIntOrNull()?.let {
                            maxSpeed = it.coerceIn(40, 240); prefs.edit().putInt("max_speed", maxSpeed).apply()
                        }
                        query["alerts"]?.let {
                            voiceAlertsEnabled = (it == "1" || it == "true"); prefs.edit().putBoolean("voice_alerts", voiceAlertsEnabled).apply()
                        }
                        writeJsonOk(s.getOutputStream())
                    }
                    "/api/demo" -> {
                        obd.demoMode = query["on"] == "1"
                        obd.statusText = if (obd.demoMode) "Demo Modu Aktif" else "Bağlanıyor..."
                        writeJsonOk(s.getOutputStream())
                    }
                    "/api/radio/play" -> {
                        mwv.playRadio(query["id"] ?: "")
                        writeJsonOk(s.getOutputStream())
                    }
                    "/api/radio/stop" -> {
                        mwv.stopRadio()
                        writeJsonOk(s.getOutputStream())
                    }
                    "/api/weather/refresh" -> {
                        pool.execute { mwv.fetchWeatherAndCity(true) }
                        writeJsonOk(s.getOutputStream())
                    }
                    "/api/voice/start" -> {
                        mwv.startVoiceRecognition()
                        writeJsonOk(s.getOutputStream())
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

    private fun writeJsonOk(out: OutputStream) =
        writeResponse(out, "200 OK", "application/json; charset=utf-8", "{\"ok\":true}".toByteArray())

    private fun writeResponse(out: OutputStream, status: String, contentType: String, body: ByteArray) {
        val headers = "HTTP/1.1 $status\r\nContent-Type: $contentType\r\nContent-Length: ${body.size}\r\nCache-Control: no-store\r\nAccess-Control-Allow-Origin: *\r\nConnection: close\r\n\r\n"
        out.write(headers.toByteArray(Charsets.US_ASCII))
        out.write(body)
        out.flush()
    }

    private fun buildStateJson(): JSONObject {
        val alerts = JSONArray()
        if (obd.coolantTemp >= maxTemp && obd.coolantTemp > 0) alerts.put("HARARET UYARISI: ${obd.coolantTemp} °C!")
        if (obd.speed >= maxSpeed && obd.speed > 0) alerts.put("HIZ LİMİTİ AŞILDI: ${obd.speed} km/s!")
        if (obd.voltage in 0.1..11.6) alerts.put("DÜŞÜK AKÜ VOLTAJI: ${"%.1f".format(Locale.US, obd.voltage)} V!")

        val stationsArr = JSONArray()
        for (st in mwv.stations) {
            stationsArr.put(JSONObject().apply {
                put("id", st.id); put("name", st.name); put("color", st.color)
            })
        }

        return JSONObject().apply {
            put("obdStatus", obd.statusText)
            put("demoMode", obd.demoMode)
            put("speed", obd.speed)
            put("rpm", obd.rpm)
            put("coolantTemp", obd.coolantTemp)
            put("throttle", obd.throttle)
            put("voltage", "%.1f".format(Locale.US, obd.voltage))
            put("maxTemp", maxTemp)
            put("maxSpeed", maxSpeed)
            put("voiceAlerts", voiceAlertsEnabled)
            put("alerts", alerts)
            put("radioPlaying", mwv.radioPlaying)
            put("activeRadioId", mwv.activeRadioId)
            put("activeRadioName", mwv.activeRadioName)
            put("stations", stationsArr)
            put("city", mwv.cityName)
            put("weatherTemp", mwv.weatherTemp)
            put("weatherFeels", mwv.weatherFeels)
            put("weatherHumidity", mwv.weatherHumidity)
            put("weatherWind", mwv.weatherWind)
            put("weatherCode", mwv.weatherCode)
            put("weatherDesc", mwv.weatherDesc)
            put("voiceState", mwv.voiceState)
            put("lastTranscript", mwv.lastTranscript)
            put("pendingTab", mwv.pendingTab)
            put("pendingUrl", mwv.pendingUrl)
            put("pendingActionId", mwv.pendingActionId)
        }
    }
}
