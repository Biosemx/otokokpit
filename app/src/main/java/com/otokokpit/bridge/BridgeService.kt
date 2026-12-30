package com.otokokpit.bridge

import android.Manifest
import android.annotation.SuppressLint
import android.app.*
import android.bluetooth.BluetoothManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.SharedPreferences
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.content.res.Configuration
import android.database.ContentObserver
import android.location.Location
import android.media.AudioManager
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.os.SystemClock
import android.provider.MediaStore
import android.provider.Settings
import android.view.KeyEvent
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.io.InputStream
import java.io.OutputStream
import java.net.InetAddress
import java.net.ServerSocket
import java.net.URLDecoder
import java.net.URLEncoder
import java.util.Locale
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.math.roundToInt

class BridgeService : Service() {

    companion object {
        const val ACTION_AA_CONNECTED = "com.otokokpit.bridge.ACTION_AA_CONNECTED"
        const val ACTION_AA_DISCONNECTED = "com.otokokpit.bridge.ACTION_AA_DISCONNECTED"
        const val ACTION_KRAL_HOST_OPEN = "com.otokokpit.bridge.ACTION_KRAL_HOST_OPEN"
        const val ACTION_KRAL_HOST_CLOSE = "com.otokokpit.bridge.ACTION_KRAL_HOST_CLOSE"
        private val CAR_CONN_URI: Uri = Uri.parse("content://androidx.car.app.connection")

        @Volatile var activeInstance: BridgeService? = null
        @Volatile var carUiInvalidator: (() -> Unit)? = null
        @Volatile var isRunning = false
        @Volatile var uiForeground = false
        @Volatile var phoneExtBgActive = false
        @Volatile var aaCarConnected = false
        @Volatile var kralHostActive = false
        @Volatile var lastKralHostOpenMs = 0L
        @Volatile var lastCockpitBeatMs = 0L
        @Volatile var lastAaSeenMs = 0L
        @Volatile var lastPhoneSeenMs = 0L

        fun isAaConnectedRecent(): Boolean = (System.currentTimeMillis() - lastAaSeenMs) < 25_000L

        fun isCarModeNow(ctx: Context): Boolean {
            try {
                val uim = ctx.getSystemService(Context.UI_MODE_SERVICE) as? UiModeManager
                if (uim?.currentModeType == Configuration.UI_MODE_TYPE_CAR) return true
            } catch (_: Exception) {}
            try {
                ctx.contentResolver.query(CAR_CONN_URI, arrayOf("CarConnectionState"), null, null, null)?.use { c ->
                    if (c.moveToFirst()) {
                        val state = c.getInt(0)
                        if (state == 1 || state == 2) return true
                    }
                }
            } catch (_: Exception) {}
            return false
        }
        @Volatile var aaCurrentUrl = ""
        @Volatile var aaAutoSyncEnabled = true
        @Volatile var extMediaJson = "{\"active\":false}"
        @Volatile var extMediaSource = ""
        @Volatile var extMediaUpdatedMs = 0L
        @Volatile var musicVolumePct = -1
        @Volatile var lastEmittedVolPct = -1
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
        @Volatile var cityName = "Konum alınıyor..."
        @Volatile var weatherTempText = "--"
        @Volatile var weatherFeelsText = "--"
        @Volatile var weatherWindText = "--"
        @Volatile var weatherDescText = "Bekleniyor..."

        data class SyncEvent(
            val seq: Long,
            val ts: Long,
            val src: String,
            val target: String,
            val kind: String,
            val payload: JSONObject
        )

        private val syncLock = Any()
        private val syncSeqCounter = java.util.concurrent.atomic.AtomicLong(0L)
        private val prefsVersionCounter = java.util.concurrent.atomic.AtomicLong(1L)
        private val syncBuffer = ArrayDeque<SyncEvent>()

        fun markCockpitBeat() {
            lastCockpitBeatMs = System.currentTimeMillis()
        }

        fun markClientBeat(client: String?, url: String? = null) {
            val now = System.currentTimeMillis()
            lastCockpitBeatMs = now
            when (client) {
                "phone" -> {
                    lastPhoneSeenMs = now
                    activeInstance?.let { srv -> notifyVolumeChanged(srv, "phone") }
                }
                "aa" -> {
                    lastAaSeenMs = now
                    if (!url.isNullOrBlank()) aaCurrentUrl = url
                }
            }
        }

        fun updateExtMedia(src: String, jsonStr: String) {
            try {
                val obj = JSONObject(jsonStr)
                val now = System.currentTimeMillis()
                extMediaJson = obj.toString()
                extMediaSource = src
                extMediaUpdatedMs = now
                if (src == "phone") lastPhoneSeenMs = now
                else if (src == "aa") {
                    lastAaSeenMs = now
                    val u = obj.optString("url", "")
                    if (u.startsWith("http")) aaCurrentUrl = u
                }
            } catch (_: Exception) {}
        }

        fun isExtMediaPlaying(): Boolean {
            return try {
                val o = JSONObject(extMediaJson)
                o.optBoolean("active", false) && o.optBoolean("playing", false)
            } catch (_: Exception) {
                false
            }
        }

        fun isAnyMediaPlaying(ctx: Context): Boolean {
            if (radioPlayingFlag || isExtMediaPlaying()) return true
            return try {
                val am = ctx.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
                am?.isMusicActive == true
            } catch (_: Exception) {
                false
            }
        }

        fun guessExtType(url: String): String {
            val u = url.lowercase(Locale.US)
            return when {
                u.contains("music.youtube.com") -> "ytm"
                u.contains("youtube.com") || u.contains("youtu.be") -> "yt"
                u.contains("spotify.com") -> "spotify"
                else -> "web"
            }
        }

        fun currentMusicVolumePct(ctx: Context): Int {
            return try {
                val am = ctx.getSystemService(Context.AUDIO_SERVICE) as AudioManager
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && am.isStreamMute(AudioManager.STREAM_MUSIC)) return 0
                val maxV = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC).coerceAtLeast(1)
                ((am.getStreamVolume(AudioManager.STREAM_MUSIC) * 100.0) / maxV).roundToInt().coerceIn(0, 100)
            } catch (_: Exception) {
                if (musicVolumePct >= 0) musicVolumePct else 80
            }
        }

        fun notifyVolumeChanged(ctx: Context, src: String = "phone", forceEmit: Boolean = false) {
            val pct = currentMusicVolumePct(ctx)
            musicVolumePct = pct
            activeInstance?.mwv?.setUserVolumePct(pct)
            if (forceEmit || pct != lastEmittedVolPct) {
                lastEmittedVolPct = pct
                emitSyncEvent(src, "aa", "volume", JSONObject().put("pct", pct))
            }
        }

        fun isAaConnected(): Boolean = (System.currentTimeMillis() - lastAaSeenMs) < 7500L
        fun isPhoneConnected(): Boolean = (System.currentTimeMillis() - lastPhoneSeenMs) < 7500L
        fun currentSyncSeq(): Long = syncSeqCounter.get()
        fun currentPrefsVersion(): Long = prefsVersionCounter.get()
        fun bumpPrefsVersion(): Long = prefsVersionCounter.incrementAndGet()

        fun emitSyncEvent(src: String, target: String, kind: String, payload: JSONObject = JSONObject()): Long {
            val now = System.currentTimeMillis()
            if (src == "phone") lastPhoneSeenMs = now
            else if (src == "aa") lastAaSeenMs = now
            lastCockpitBeatMs = now
            val seq = syncSeqCounter.incrementAndGet()
            synchronized(syncLock) {
                syncBuffer.addLast(SyncEvent(seq, now, src, target, kind, payload))
                while (syncBuffer.size > 36) syncBuffer.removeFirst()
            }
            return seq
        }

        fun getSyncEventsSince(sinceSeq: Long, client: String): JSONArray {
            val arr = JSONArray()
            if (sinceSeq < 0L) return arr
            val cutoff = System.currentTimeMillis() - 60_000L
            synchronized(syncLock) {
                for (ev in syncBuffer) {
                    if (ev.seq <= sinceSeq || ev.ts < cutoff) continue
                    if (ev.src == client) continue
                    if (ev.target != "all" && ev.target != client) continue
                    arr.put(JSONObject().apply {
                        put("seq", ev.seq)
                        put("ts", ev.ts)
                        put("src", ev.src)
                        put("target", ev.target)
                        put("kind", ev.kind)
                        put("payload", ev.payload)
                    })
                }
            }
            return arr
        }

        fun shouldListenForWakeWord(ctx: Context): Boolean {
            try {
                val am = ctx.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
                if (am != null) {
                    val mode = am.mode
                    if (mode == AudioManager.MODE_RINGTONE ||
                        mode == AudioManager.MODE_IN_CALL ||
                        mode == AudioManager.MODE_IN_COMMUNICATION
                    ) {
                        return false
                    }
                }
            } catch (_: Exception) {}

            // 1) KRAL telefon uygulaması ön planda açıkken
            if (uiForeground) return true

            // 2) Android Auto (KRAL Tam Ekran) veya web kokpiti aktifken (/api/state nabzı)
            if (System.currentTimeMillis() - lastCockpitBeatMs < 15_000L) return true

            // 3) Android Auto araç modu aktifken
            try {
                val uim = ctx.getSystemService(Context.UI_MODE_SERVICE) as? UiModeManager
                if (uim?.currentModeType == Configuration.UI_MODE_TYPE_CAR) return true
            } catch (_: Exception) {}

            // 4) OBD2 (Vgate) aktif bağlıyken (demo modu hariç)
            val st = obdStatusText.lowercase(Locale("tr", "TR"))
            if (st.contains("bağlı") && !st.contains("değil") && !st.contains("demo")) return true

            return false
        }

        fun notifyCarUiChanged() { carUiInvalidator?.invoke() }
        fun triggerScanFromCar() { DiagLogger.log("OBD", "Arıza tarama istendi"); activeInstance?.obd?.requestDiag("SCAN", false) }
        fun clearDtcFromCar() { DiagLogger.log("OBD", "Arıza silme istendi"); activeInstance?.obd?.requestDiag("CLEAR", false) }
        fun runHealthFromCar() { DiagLogger.log("OBD", "VGT sağlık testi istendi"); activeInstance?.obd?.requestDiag("HEALTH", false) }
        fun explainFromCar() { DiagLogger.log("AI", "Arıza açıklaması istendi"); activeInstance?.mwv?.explainWithAi("dtc") }
        fun playRadioFromCar(id: String) { DiagLogger.log("RADYO", "Oynat: $id"); activeInstance?.mwv?.playRadio(id) }
        fun stopRadioFromCar() { DiagLogger.log("RADYO", "Durdur"); activeInstance?.mwv?.stopRadio() }
        fun toggleYtMusicPlayPause() { activeInstance?.sendMediaKey(KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE) }

        fun toggleDemoFromCar() {
            val srv = activeInstance ?: return
            srv.obd.setDemoModeEnabled(!srv.obd.demoMode)
            DiagLogger.log("OBD", "Demo modu: ${srv.obd.demoMode}")
            srv.syncStats(); notifyCarUiChanged()
        }

        fun refreshLocationFromApp() { activeInstance?.mwv?.refreshLocationNow(null) }

        fun refreshWeatherFromCar() {
            val srv = activeInstance ?: return
            srv.mwv.refreshLocationNow { _, _ ->
                srv.pool.execute { srv.mwv.fetchWeatherAndCity(true); srv.syncStats(); notifyCarUiChanged() }
            }
        }
    }

    private val channelId = "otokokpit_srv"
    private val notifId = 1001
    private lateinit var prefs: SharedPreferences
    private val mainHandler = Handler(Looper.getMainLooper())
    private val pool = Executors.newCachedThreadPool()
    private val alive = AtomicBoolean(false)
    private val obdStreamLock = Object()
    @Volatile private var obdStreamSeq = 0L
    private val obdStreamClients = java.util.concurrent.atomic.AtomicInteger(0)

    private var serverSocket: ServerSocket? = null
    private lateinit var diagLogger: DiagLogger
    private lateinit var repairHelper: SystemRepairHelper
    private lateinit var drivingCoach: DrivingCoach
    private lateinit var obd: ObdEngine
    private lateinit var aiBrain: AiBrain
    private lateinit var radioDir: RadioDirectory
    private lateinit var tvDir: TvDirectory
    private lateinit var eqManager: AudioEqManager
    private lateinit var localMedia: LocalMediaProvider
    private lateinit var ytEngine: YouTubeEngine
    private lateinit var dashcam: DashcamManager
    private lateinit var mwv: MediaWeatherVoice

    @Volatile private var voiceAlertsEnabled = true
    @Volatile private var maxTemp = 102
    @Volatile private var maxSpeed = 120
    @Volatile private var lastAlertSpeechMs = 0L
    private var serviceStartedMs = 0L
    private var volumeReceiver: BroadcastReceiver? = null
    private var volumeObserver: ContentObserver? = null
    private var carModeReceiver: BroadcastReceiver? = null
    private var carConnObserver: ContentObserver? = null
    private val volumeCheckTask = Runnable { notifyVolumeChanged(this, "phone") }
    private val autoStopRunnable = Runnable { evaluateAutoStopNow() }
    private val watchdogRunnable: Runnable = object : Runnable {
        override fun run() {
            if (!alive.get()) return
            aaCarConnected = isCarModeNow(this@BridgeService)
            val now = System.currentTimeMillis()
            if (kralHostActive && (now - lastKralHostOpenMs > 45_000L) && (now - lastAaSeenMs > 45_000L)) {
                kralHostActive = false
            }
            evaluateAutoStopNow()
            if (alive.get()) mainHandler.postDelayed(this, 10_000L)
        }
    }

    private fun shouldStayAlive(): Boolean {
        return uiForeground || phoneExtBgActive || aaCarConnected || kralHostActive || isAaConnectedRecent()
    }

    private fun scheduleAutoStop(delayMs: Long = 8_000L) {
        mainHandler.removeCallbacks(autoStopRunnable)
        mainHandler.postDelayed(autoStopRunnable, delayMs)
    }

    private fun evaluateAutoStopNow() {
        if (!alive.get()) return
        aaCarConnected = isCarModeNow(this)
        if (!shouldStayAlive()) {
            diagLogger.write("SERVİS", "AA bağlantısı kesildi ve KRAL Tam Ekran kapalı — arka plan durduruluyor")
            try { stopForeground(STOP_FOREGROUND_REMOVE) } catch (_: Exception) {}
            stopSelf()
        }
    }

    fun onPhoneUiChanged(foreground: Boolean, finishing: Boolean = false) {
        uiForeground = foreground
        if (foreground) {
            mainHandler.removeCallbacks(autoStopRunnable)
        } else {
            aaCarConnected = isCarModeNow(this)
            if (!shouldStayAlive()) {
                scheduleAutoStop(if (finishing) 1_500L else 12_000L)
            }
        }
    }

    private fun registerCarConnectionWatchers() {
        aaCarConnected = isCarModeNow(this)
        if (carModeReceiver == null) {
            carModeReceiver = object : BroadcastReceiver() {
                override fun onReceive(context: Context?, intent: Intent?) {
                    when (intent?.action) {
                        "android.app.action.ENTER_CAR_MODE" -> {
                            aaCarConnected = true
                            mainHandler.removeCallbacks(autoStopRunnable)
                        }
                        "android.app.action.EXIT_CAR_MODE" -> {
                            aaCarConnected = isCarModeNow(this@BridgeService)
                            if (!shouldStayAlive()) scheduleAutoStop(5_000L)
                        }
                    }
                }
            }
            try {
                val filter = IntentFilter().apply {
                    addAction("android.app.action.ENTER_CAR_MODE")
                    addAction("android.app.action.EXIT_CAR_MODE")
                }
                if (Build.VERSION.SDK_INT >= 33) registerReceiver(carModeReceiver, filter, Context.RECEIVER_EXPORTED)
                else registerReceiver(carModeReceiver, filter)
            } catch (_: Exception) {
                carModeReceiver = null
            }
        }
        if (carConnObserver == null) {
            carConnObserver = object : ContentObserver(mainHandler) {
                override fun onChange(selfChange: Boolean) {
                    val nowCar = isCarModeNow(this@BridgeService)
                    aaCarConnected = nowCar
                    if (nowCar) mainHandler.removeCallbacks(autoStopRunnable)
                    else if (!shouldStayAlive()) scheduleAutoStop(6_000L)
                }
            }
            try {
                contentResolver.registerContentObserver(CAR_CONN_URI, true, carConnObserver!!)
            } catch (_: Exception) {
                carConnObserver = null
            }
        }
        mainHandler.removeCallbacks(watchdogRunnable)
        mainHandler.postDelayed(watchdogRunnable, 10_000L)
    }

    private fun unregisterCarConnectionWatchers() {
        mainHandler.removeCallbacks(autoStopRunnable)
        mainHandler.removeCallbacks(watchdogRunnable)
        carModeReceiver?.let { try { unregisterReceiver(it) } catch (_: Exception) {} }
        carModeReceiver = null
        carConnObserver?.let { try { contentResolver.unregisterContentObserver(it) } catch (_: Exception) {} }
        carConnObserver = null
    }

    private fun registerVolumeWatchers() {
        try {
            val initPct = currentMusicVolumePct(this)
            musicVolumePct = initPct
            lastEmittedVolPct = initPct
        } catch (_: Exception) {}
        if (volumeReceiver == null) {
            volumeReceiver = object : BroadcastReceiver() {
                override fun onReceive(context: Context?, intent: Intent?) {
                    if (intent?.action == "android.media.VOLUME_CHANGED_ACTION") {
                        val stream = intent.getIntExtra("android.media.EXTRA_VOLUME_STREAM_TYPE", -1)
                        if (stream == AudioManager.STREAM_MUSIC || stream == -1) {
                            mainHandler.removeCallbacks(volumeCheckTask)
                            mainHandler.postDelayed(volumeCheckTask, 60L)
                        }
                    }
                }
            }
            try {
                val filter = IntentFilter("android.media.VOLUME_CHANGED_ACTION")
                if (Build.VERSION.SDK_INT >= 33) {
                    registerReceiver(volumeReceiver, filter, Context.RECEIVER_EXPORTED)
                } else {
                    registerReceiver(volumeReceiver, filter)
                }
            } catch (_: Exception) {
                volumeReceiver = null
            }
        }
        if (volumeObserver == null) {
            volumeObserver = object : ContentObserver(mainHandler) {
                override fun onChange(selfChange: Boolean) {
                    mainHandler.removeCallbacks(volumeCheckTask)
                    mainHandler.postDelayed(volumeCheckTask, 80L)
                }
            }
            try {
                contentResolver.registerContentObserver(Settings.System.CONTENT_URI, true, volumeObserver!!)
            } catch (_: Exception) {
                volumeObserver = null
            }
        }
    }

    private fun unregisterVolumeWatchers() {
        mainHandler.removeCallbacks(volumeCheckTask)
        volumeReceiver?.let { try { unregisterReceiver(it) } catch (_: Exception) {} }
        volumeReceiver = null
        volumeObserver?.let { try { contentResolver.unregisterContentObserver(it) } catch (_: Exception) {} }
        volumeObserver = null
    }

    override fun onCreate() {
        super.onCreate()
        activeInstance = this
        serviceStartedMs = System.currentTimeMillis()
        prefs = getSharedPreferences("otokokpit", MODE_PRIVATE)
        diagLogger = DiagLogger(this, prefs)
        repairHelper = SystemRepairHelper(this)
        maxTemp = prefs.getInt("max_temp", 102)
        maxSpeed = prefs.getInt("max_speed", 120)
        voiceAlertsEnabled = prefs.getBoolean("voice_alerts", true)
        try {
            val ext = JSONObject(prefs.getString("extra_cfg", "{}") ?: "{}")
            aaAutoSyncEnabled = ext.optBoolean("aaAutoSync", true)
        } catch (_: Exception) {
            aaAutoSyncEnabled = true
        }

        createNotificationChannel()
        startForegroundCompat("KRAL hazır")
        diagLogger.write("SERVİS", "KRAL arka plan servisi başlatıldı")

        aiBrain = AiBrain(prefs, java.io.File(cacheDir, "tts_cache"))
        radioDir = RadioDirectory(prefs)
        radioStationsSnapshot = radioDir.stations
        tvDir = TvDirectory(prefs)
        eqManager = AudioEqManager(prefs)
        localMedia = LocalMediaProvider(this)
        ytEngine = YouTubeEngine()
        dashcam = DashcamManager(this, prefs, pool)

        drivingCoach = DrivingCoach(this, prefs, { obd.speed }) { msg -> mwv.speak(msg) }

        obd = ObdEngine(
            context = this, prefs = prefs,
            onAlertCheck = {
                syncStats()
                checkAndSpeakAlerts()
                drivingCoach.onSpeedTick(obd.speed)
            },
            onDiagComplete = { type, summary ->
                diagLogger.write("OBD_SONUÇ", "$type: $summary")
                syncStats(); mwv.onObdDiagComplete(type, summary); notifyCarUiChanged()
            },
            onLog = { msg -> diagLogger.write("OBD_PROBE", msg) },
            onFastUpdate = {
                synchronized(obdStreamLock) {
                    obdStreamSeq++
                    obdStreamLock.notifyAll()
                }
            }
        )
        mwv = MediaWeatherVoice(
            context = this, mainHandler = mainHandler, pool = pool,
            aiBrain = aiBrain, radioDir = radioDir, tvDir = tvDir, eqManager = eqManager,
            obd = obd, ytEngine = ytEngine,
            getObdStats = {
                val am = getSystemService(Context.AUDIO_SERVICE) as AudioManager
                val maxV = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC).coerceAtLeast(1)
                val volPct = ((am.getStreamVolume(AudioManager.STREAM_MUSIC) * 100.0) / maxV).roundToInt()
                val dtcsStr = if (obd.dtcList.isEmpty()) "Yok" else obd.dtcList.joinToString(", ") { "${it.code} (${it.desc})" }
                val tvSample = try { tvDir.loadChannels(false).take(35).joinToString(", ") { it.name } } catch (_: Exception) { "" }
                val ctx = "Araç: 2006 Hyundai Getz 1.5 CRDi VGT | Hız: ${obd.speed} km/s, Su: ${obd.coolantTemp} °C, Devir: ${obd.rpm} RPM, Akü: ${"%.1f".format(Locale.US, obd.voltage)} V, Turbo MAP: ${obd.mapKpa} kPa, Yakıt Rayı: ${obd.railBar} bar, MAF: ${"%.1f".format(Locale.US, obd.mafGs)} g/s, Emme: ${obd.iatTemp} °C, MIL: ${if (obd.milOn) "YANIK" else "Sönük"}, Kodlar: $dtcsStr | Ayarlar: MaxHız=$maxSpeed km/s, MaxSu=$maxTemp °C, Uyarılar=${if (voiceAlertsEnabled) "Açık" else "Kapalı"}, Demo=${if (obd.demoMode) "Açık" else "Kapalı"}, Ses=%$volPct, EQ=${eqManager.presetName} (Bas=${if (eqManager.bassEnabled) "Açık" else "Kapalı"}) | Konum: ${mwv.cityName}, Hava: ${mwv.weatherTemp} °C (${mwv.weatherDesc}) | Aktif Medya: Tür=${mwv.activeMediaType}, Ad=${mwv.activeRadioName}, Çalıyor=${mwv.radioPlaying} | TV Kanalları: $tvSample"
                Triple(obd.coolantTemp, obd.speed, ctx)
            },
            onAppControl = { cmd, value -> handleAppControl(cmd, value) }
        )

        alive.set(true); isRunning = true
        registerVolumeWatchers()
        registerCarConnectionWatchers()
        startHttpServer()
        obd.start(pool, alive)
        drivingCoach.start()
        mwv.startLocationUpdates()
        pool.execute { tvDir.loadChannels(false) }
    }

    fun reconnectObd() {
        diagLogger.write("OBD", "Vgate bağlantısı elle yeniden başlatılıyor...")
        obd.stop()
        obd.statusText = "Vgate'e yeniden bağlanılıyor..."
        syncStats()
        notifyCarUiChanged()
    }

    fun sendMediaKey(keyCode: Int) {
        diagLogger.write("TUŞ", "Medya tuşu: $keyCode")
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
            startActivity(intent); true
        } catch (_: Exception) { false }
    }

    private fun launchAppByVoice(query: String) {
        val q = query.trim().lowercase(Locale("tr", "TR"))
        if (q.isEmpty()) return
        try {
            val apps = repairHelper.getInstalledAppsJson()
            for (i in 0 until apps.length()) {
                val obj = apps.getJSONObject(i)
                val name = obj.optString("name", "")
                val pkg = obj.optString("pkg", "")
                if (name.lowercase(Locale("tr", "TR")).contains(q) && pkg.isNotEmpty()) {
                    packageManager.getLaunchIntentForPackage(pkg)?.let {
                        it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                        startActivity(it)
                        return
                    }
                }
            }
        } catch (_: Exception) {}
    }

    private fun launchUriPlan(plan: JSONObject) {
        val primaryUri = plan.optString("primaryUri", "")
        val fallbackUri = plan.optString("fallbackUri", "")
        val webUri = plan.optString("webUri", "")
        val pkg = plan.optString("pkg", "")
        mainHandler.post {
            val tries = mutableListOf<Intent>()
            if (primaryUri.isNotBlank()) {
                if (pkg.isNotBlank()) {
                    tries.add(Intent(Intent.ACTION_VIEW, Uri.parse(primaryUri)).apply {
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); setPackage(pkg)
                    })
                }
                tries.add(Intent(Intent.ACTION_VIEW, Uri.parse(primaryUri)).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                })
            }
            if (fallbackUri.isNotBlank()) {
                if (pkg.isNotBlank()) {
                    tries.add(Intent(Intent.ACTION_VIEW, Uri.parse(fallbackUri)).apply {
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); setPackage(pkg)
                    })
                }
                tries.add(Intent(Intent.ACTION_VIEW, Uri.parse(fallbackUri)).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                })
            }
            if (webUri.isNotBlank()) {
                tries.add(Intent(Intent.ACTION_VIEW, Uri.parse(webUri)).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                })
            }
            for (i in tries) {
                try { startActivity(i); return@post } catch (_: Exception) {}
            }
        }
    }

    private fun buildNavLaunchPlan(dest: String, customQuery: String = "", customLat: String = "", customLon: String = ""): JSONObject {
        val navApp = prefs.getString("nav_app", "auto") ?: "auto"
        val isPoi = dest in listOf("benzinlik", "otopark", "dinlenme", "sarj")
        val savedCoord = when (dest) {
            "home" -> prefs.getString("nav_home_coord", "") ?: ""
            "work" -> prefs.getString("nav_work_coord", "") ?: ""
            else -> if (customLat.isNotBlank() && customLon.isNotBlank()) "${customLat.trim()},${customLon.trim()}" else ""
        }.trim()
        val q = when (dest) {
            "home" -> (prefs.getString("nav_home", "") ?: "").ifBlank { "Ev" }
            "work" -> (prefs.getString("nav_work", "") ?: "").ifBlank { "İş" }
            "benzinlik" -> "benzinlik"
            "otopark" -> "otopark"
            "dinlenme" -> "dinlenme tesisi"
            "sarj" -> "elektrikli araç şarj istasyonu"
            else -> customQuery.ifBlank { dest }
        }.trim()

        val coordRegex = Regex("^-?\\d+\\.\\d+,\\s*-?\\d+\\.\\d+$")
        val targetCoord = when {
            coordRegex.matches(savedCoord) -> savedCoord.replace(" ", "")
            coordRegex.matches(q) -> q.replace(" ", "")
            else -> ""
        }
        val encQ = URLEncoder.encode(q, "UTF-8")
        val geoBase = if (mwv.hasRealGps) "${mwv.lat},${mwv.lon}" else "0,0"
        val pkg = when (navApp) {
            "yandex" -> "ru.yandex.yandexnavi"
            "maps", "auto" -> "com.google.android.apps.maps"
            else -> ""
        }

        val primaryUri: String
        val fallbackUri: String
        val webUri: String
        if (navApp == "yandex") {
            if (targetCoord.isNotEmpty() && !isPoi) {
                val parts = targetCoord.split(",")
                primaryUri = "yandexnavi://build_route_on_map?lat_to=${parts[0]}&lon_to=${parts[1]}"
                fallbackUri = "yandexnavi://map_search?text=$encQ"
            } else {
                primaryUri = "yandexnavi://map_search?text=$encQ"
                fallbackUri = "geo:$geoBase?q=$encQ"
            }
            webUri = if (targetCoord.isNotEmpty() && !isPoi) "https://www.google.com/maps/dir/?api=1&destination=$targetCoord&travelmode=driving"
            else "https://www.google.com/maps/search/?api=1&query=$encQ"
        } else if (isPoi) {
            primaryUri = "geo:$geoBase?q=$encQ"
            fallbackUri = "geo:0,0?q=$encQ"
            webUri = "https://www.google.com/maps/search/?api=1&query=$encQ"
        } else if (targetCoord.isNotEmpty()) {
            primaryUri = "google.navigation:q=$targetCoord&mode=d"
            fallbackUri = "geo:$targetCoord?q=$targetCoord(${URLEncoder.encode(q, "UTF-8")})"
            webUri = "https://www.google.com/maps/dir/?api=1&destination=$targetCoord&travelmode=driving"
        } else {
            primaryUri = "google.navigation:q=$encQ&mode=d"
            fallbackUri = "geo:$geoBase?q=$encQ"
            webUri = "https://www.google.com/maps/dir/?api=1&destination=$encQ&travelmode=driving"
        }
        return JSONObject().apply {
            put("ok", true)
            put("query", q)
            put("primaryUri", primaryUri)
            put("fallbackUri", fallbackUri)
            put("webUri", webUri)
            put("pkg", pkg)
        }
    }

    private fun openNavigation(dest: String, customQuery: String = "", customLat: String = "", customLon: String = "", doLaunch: Boolean = true): JSONObject {
        diagLogger.write("NAV", "Yol tarifi: $dest $customQuery $customLat,$customLon")
        val plan = buildNavLaunchPlan(dest, customQuery, customLat, customLon)
        if (doLaunch) launchUriPlan(plan)
        return plan
    }

    private fun saveParkingLocation(manualLat: String = "", manualLon: String = "", manualAddr: String = "", note: String? = null): Boolean {
        if (manualLat.isNotBlank() && manualLon.isNotBlank()) {
            val ed = prefs.edit()
                .putString("park_lat", manualLat.trim())
                .putString("park_lon", manualLon.trim())
                .putLong("park_time", System.currentTimeMillis())
                .putString("park_addr", manualAddr.trim())
            if (note != null) ed.putString("park_note", note.trim())
            ed.apply()
            diagLogger.write("PARK", "Park konumu kaydedildi: $manualLat,$manualLon")
            return true
        }
        if (!mwv.hasRealGps) {
            val latch = java.util.concurrent.CountDownLatch(1)
            mwv.refreshLocationNow { _, _ -> latch.countDown() }
            try { latch.await(2200L, java.util.concurrent.TimeUnit.MILLISECONDS) } catch (_: Exception) {}
        }
        if (!mwv.hasRealGps) {
            mwv.refreshLocationNow { lat, lon ->
                prefs.edit()
                    .putString("park_lat", lat.toString())
                    .putString("park_lon", lon.toString())
                    .putLong("park_time", System.currentTimeMillis())
                    .apply()
                pool.execute {
                    val addr = mwv.reverseGeocodeDetailed(lat, lon)
                    prefs.edit().putString("park_addr", addr).apply()
                }
                diagLogger.write("PARK", "Gecikmeli konum kaydedildi: $lat,$lon")
            }
            return false
        }
        val curLat = mwv.lat
        val curLon = mwv.lon
        val initAddr = manualAddr.ifBlank {
            mwv.cityName.takeIf { it.isNotBlank() && !it.contains("alınıyor") && !it.contains("aranıyor") } ?: ""
        }
        val ed = prefs.edit()
            .putString("park_lat", curLat.toString())
            .putString("park_lon", curLon.toString())
            .putLong("park_time", System.currentTimeMillis())
            .putString("park_addr", initAddr)
        if (note != null) ed.putString("park_note", note.trim())
        ed.apply()
        pool.execute {
            val detailed = mwv.reverseGeocodeDetailed(curLat, curLon)
            if (detailed.isNotBlank()) prefs.edit().putString("park_addr", detailed).apply()
        }
        diagLogger.write("PARK", "Park konumu kaydedildi: $curLat,$curLon")
        return true
    }

    private fun buildParkLaunchPlan(mode: String): JSONObject {
        val pLat = prefs.getString("park_lat", "") ?: ""
        val pLon = prefs.getString("park_lon", "") ?: ""
        if (pLat.isEmpty() || pLon.isEmpty()) return JSONObject().put("ok", false).put("error", "Kayıtlı park konumu yok")
        val navApp = prefs.getString("nav_app", "auto") ?: "auto"
        val pkg = when (navApp) {
            "yandex" -> "ru.yandex.yandexnavi"
            "maps", "auto" -> "com.google.android.apps.maps"
            else -> ""
        }
        val label = URLEncoder.encode("Arabam", "UTF-8")
        val primaryUri: String
        val fallbackUri: String
        val webUri: String
        when (mode) {
            "walk" -> {
                primaryUri = "google.navigation:q=$pLat,$pLon&mode=w"
                fallbackUri = "geo:$pLat,$pLon?q=$pLat,$pLon($label)"
                webUri = "https://www.google.com/maps/dir/?api=1&destination=$pLat,$pLon&travelmode=walking"
            }
            "drive" -> {
                primaryUri = if (navApp == "yandex") "yandexnavi://build_route_on_map?lat_to=$pLat&lon_to=$pLon" else "google.navigation:q=$pLat,$pLon&mode=d"
                fallbackUri = "geo:$pLat,$pLon?q=$pLat,$pLon($label)"
                webUri = "https://www.google.com/maps/dir/?api=1&destination=$pLat,$pLon&travelmode=driving"
            }
            else -> {
                primaryUri = "geo:$pLat,$pLon?q=$pLat,$pLon($label)"
                fallbackUri = "geo:0,0?q=$pLat,$pLon($label)"
                webUri = "https://www.google.com/maps/search/?api=1&query=$pLat,$pLon"
            }
        }
        return JSONObject().apply {
            put("ok", true)
            put("primaryUri", primaryUri)
            put("fallbackUri", fallbackUri)
            put("webUri", webUri)
            put("pkg", if (mode == "walk") "com.google.android.apps.maps" else pkg)
        }
    }

    private fun openParkingInMap(mode: String, doLaunch: Boolean = true): JSONObject {
        val plan = buildParkLaunchPlan(mode)
        if (doLaunch && plan.optBoolean("ok", false)) launchUriPlan(plan)
        return plan
    }

    private fun sendFarewellNotification() {
        try {
            if (Build.VERSION.SDK_INT >= 33 && !hasPerm(Manifest.permission.POST_NOTIFICATIONS)) return
            val mins = ((System.currentTimeMillis() - serviceStartedMs) / 60_000L).coerceAtLeast(1L)
            val parkTxt = if (mwv.hasRealGps) "Park yeri (${mwv.cityName}) kaydedildi." else "İyi günler dileriz."
            val openIntent = PendingIntent.getActivity(this, 1, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
            val nm = getSystemService(NotificationManager::class.java)
            val n = Notification.Builder(this, channelId).setContentTitle("KRAL • Yolculuk Özeti ($mins dk)").setContentText(parkTxt).setSmallIcon(android.R.drawable.ic_media_play).setContentIntent(openIntent).setAutoCancel(true).build()
            nm.notify(1002, n)
        } catch (_: Exception) {}
    }

    private fun handleAppControl(cmd: String, value: String) {
        diagLogger.write("KONTROL", "$cmd=$value")
        when (cmd) {
            "set_max_speed" -> value.toIntOrNull()?.let { maxSpeed = it.coerceIn(40, 240); prefs.edit().putInt("max_speed", maxSpeed).apply() }
            "set_max_temp" -> value.toIntOrNull()?.let { maxTemp = it.coerceIn(70, 130); prefs.edit().putInt("max_temp", maxTemp).apply() }
            "set_alerts" -> { voiceAlertsEnabled = (value == "1" || value == "true" || value == "on"); prefs.edit().putBoolean("voice_alerts", voiceAlertsEnabled).apply() }
            "set_demo" -> { val on = (value == "1" || value == "true" || value == "on"); obd.setDemoModeEnabled(on) }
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
                am.setStreamVolume(AudioManager.STREAM_MUSIC, targetV, if (uiForeground) AudioManager.FLAG_SHOW_UI else 0)
                notifyVolumeChanged(this, "phone", forceEmit = true)
            }
            "media_pause" -> {
                mwv.cancelVoiceAutoResume()
                if (mwv.activeMediaType == "tv") {
                    mwv.radioPlaying = false
                    emitSyncEvent("phone", "all", "video_cmd", JSONObject().put("action", "pause"))
                } else if (mwv.radioPlaying && mwv.activeMediaType in listOf("radio", "local", "yt")) {
                    mwv.pauseNativeMedia()
                } else if (MainActivity.hostExtIsActive?.invoke() == true || isAaConnected()) {
                    if (MainActivity.hostExtIsActive?.invoke() == true) MainActivity.hostExtMediaCtrl?.invoke("pause")
                    if (isAaConnected()) emitSyncEvent("phone", "aa", "ext_media_cmd", JSONObject().put("cmd", "pause"))
                } else {
                    sendMediaKey(KeyEvent.KEYCODE_MEDIA_PAUSE)
                }
            }
            "media_play" -> {
                mwv.cancelVoiceAutoResume()
                if (mwv.activeMediaType == "tv") {
                    mwv.radioPlaying = true
                    emitSyncEvent("phone", "all", "video_cmd", JSONObject().put("action", "play"))
                } else if (mwv.activeMediaType in listOf("radio", "yt", "local")) {
                    mwv.resumeNativeMedia()
                } else if (MainActivity.hostExtIsActive?.invoke() == true || isAaConnected()) {
                    if (MainActivity.hostExtIsActive?.invoke() == true) MainActivity.hostExtMediaCtrl?.invoke("play")
                    if (isAaConnected()) emitSyncEvent("phone", "aa", "ext_media_cmd", JSONObject().put("cmd", "play"))
                } else {
                    sendMediaKey(KeyEvent.KEYCODE_MEDIA_PLAY)
                }
            }
            "media_next" -> when {
                mwv.activeMediaType == "tv" -> { mwv.cancelVoiceAutoResume(); mwv.skipTv(1) }
                mwv.activeMediaType == "radio" -> { mwv.cancelVoiceAutoResume(); mwv.skipRadio(1) }
                MainActivity.hostExtIsActive?.invoke() == true || isAaConnected() -> {
                    mwv.cancelVoiceAutoResume()
                    if (MainActivity.hostExtIsActive?.invoke() == true) MainActivity.hostExtMediaCtrl?.invoke("next")
                    if (isAaConnected()) emitSyncEvent("phone", "aa", "ext_media_cmd", JSONObject().put("cmd", "next"))
                }
                else -> sendMediaKey(KeyEvent.KEYCODE_MEDIA_NEXT)
            }
            "media_prev" -> when {
                mwv.activeMediaType == "tv" -> { mwv.cancelVoiceAutoResume(); mwv.skipTv(-1) }
                mwv.activeMediaType == "radio" -> { mwv.cancelVoiceAutoResume(); mwv.skipRadio(-1) }
                MainActivity.hostExtIsActive?.invoke() == true || isAaConnected() -> {
                    mwv.cancelVoiceAutoResume()
                    if (MainActivity.hostExtIsActive?.invoke() == true) MainActivity.hostExtMediaCtrl?.invoke("prev")
                    if (isAaConnected()) emitSyncEvent("phone", "aa", "ext_media_cmd", JSONObject().put("cmd", "prev"))
                }
                else -> sendMediaKey(KeyEvent.KEYCODE_MEDIA_PREVIOUS)
            }
            "close_app" -> {
                mwv.cancelVoiceAutoResume()
                mwv.stopRadio()
                MainActivity.hostExtCloser?.invoke(true)
                mwv.pendingUiCmd = "close_app"; mwv.pendingUiCmdId = System.currentTimeMillis()
                emitSyncEvent("phone", "aa", "media_stop", JSONObject().put("stopExt", true))
                emitSyncEvent("phone", "aa", "return_cockpit", JSONObject().put("goHome", true).put("force", true))
            }
            "eq_preset" -> {
                eqManager.updateSettings(true, value.ifBlank { "Düz" }, null, eqManager.preampDb, eqManager.bassEnabled, eqManager.bassPct, eqManager.boostEnabled, eqManager.boostPct)
            }
            "eq_bass" -> {
                val on = (value == "1" || value == "true" || value == "on")
                eqManager.updateSettings(true, eqManager.presetName, null, eqManager.preampDb, on, if (on && eqManager.bassPct < 30) 65 else eqManager.bassPct, eqManager.boostEnabled, eqManager.boostPct)
            }
            "launch_app" -> launchAppByVoice(value)
            "nav_go" -> openNavigation(value)
            "park_save" -> saveParkingLocation()
        }
        syncStats(); notifyCarUiChanged()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val action = intent?.action ?: ""
        when (action) {
            "ACTION_START_VOICE" -> {
                mainHandler.removeCallbacks(autoStopRunnable)
                syncStats(); startForegroundCompat("KRAL aktif • $obdStatusText")
                mwv.startVoiceRecognition(false)
                return if (aaCarConnected || kralHostActive) START_STICKY else START_NOT_STICKY
            }
            ACTION_AA_CONNECTED -> {
                aaCarConnected = true
                mainHandler.removeCallbacks(autoStopRunnable)
                diagLogger.write("SERVİS", "Android Auto bağlandı — arka plan aktif")
            }
            ACTION_AA_DISCONNECTED -> {
                aaCarConnected = isCarModeNow(this)
                if (!shouldStayAlive()) {
                    startForegroundCompat("KRAL kapatılıyor...")
                    scheduleAutoStop(4_000L)
                    return START_NOT_STICKY
                }
            }
            ACTION_KRAL_HOST_OPEN -> {
                kralHostActive = true
                lastKralHostOpenMs = System.currentTimeMillis()
                mainHandler.removeCallbacks(autoStopRunnable)
                diagLogger.write("SERVİS", "KRAL Tam Ekran açıldı — arka plan aktif")
            }
            ACTION_KRAL_HOST_CLOSE -> {
                kralHostActive = false
                if (!shouldStayAlive()) {
                    startForegroundCompat("KRAL kapatılıyor...")
                    scheduleAutoStop(4_000L)
                    return START_NOT_STICKY
                }
            }
        }
        syncStats(); startForegroundCompat("KRAL aktif • $obdStatusText")
        return if (aaCarConnected || kralHostActive) START_STICKY else START_NOT_STICKY
    }

    override fun onTaskRemoved(rootIntent: Intent?) {
        uiForeground = false
        aaCarConnected = isCarModeNow(this)
        if (!shouldStayAlive()) {
            diagLogger.write("SERVİS", "Telefon uygulaması kapatıldı (AA/KRAL yok) — arka plan durduruluyor")
            scheduleAutoStop(1_500L)
        } else {
            diagLogger.write("SERVİS", "Telefon uygulaması kapatıldı — AA/KRAL aktif olduğu için arka planda devam ediyor")
        }
        super.onTaskRemoved(rootIntent)
    }

    override fun onDestroy() {
        diagLogger.write("SERVİS", "KRAL servisi durduruldu")
        unregisterCarConnectionWatchers()
        unregisterVolumeWatchers()
        if (prefs.getBoolean("auto_park", true) && mwv.hasRealGps) saveParkingLocation()
        if (prefs.getBoolean("farewell_notif", false)) sendFarewellNotification()
        uiForeground = false; phoneExtBgActive = false; aaCarConnected = false; kralHostActive = false; lastCockpitBeatMs = 0L
        activeInstance = null; alive.set(false); isRunning = false
        synchronized(obdStreamLock) { obdStreamLock.notifyAll() }
        try { serverSocket?.close() } catch (_: Exception) {}
        drivingCoach.stop(); eqManager.release(); obd.stop(); mwv.destroy(); pool.shutdownNow()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun syncStats() {
        obdStatusText = obd.statusText; coolantTemp = obd.coolantTemp; speed = obd.speed; rpm = obd.rpm
        voltage = obd.voltage; throttle = obd.throttle; mapKpa = obd.mapKpa; railBar = obd.railBar
        mafGs = obd.mafGs; milOn = obd.milOn; diagMessageText = obd.diagMessage; dtcListSnapshot = obd.dtcList
        radioPlayingFlag = mwv.radioPlaying; activeRadioIdText = mwv.activeRadioId; activeRadioNameText = mwv.activeRadioName
        cityName = mwv.cityName; weatherTempText = mwv.weatherTemp; weatherFeelsText = mwv.weatherFeels
        weatherWindText = mwv.weatherWind; weatherDescText = mwv.weatherDesc
    }

    private fun hasPerm(p: String) = checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED
    private fun createNotificationChannel() { getSystemService(NotificationManager::class.java).createNotificationChannel(NotificationChannel(channelId, "KRAL Arka Plan", NotificationManager.IMPORTANCE_LOW)) }

    private fun startForegroundCompat(text: String) {
        val openIntent = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
        val notif = Notification.Builder(this, channelId).setContentTitle("KRAL Çalışıyor").setContentText(text).setSmallIcon(android.R.drawable.ic_media_play).setContentIntent(openIntent).setOngoing(true).build()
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
            lastAlertSpeechMs = now; diagLogger.write("UYARI", "Hararet: ${obd.coolantTemp} °C"); mwv.speak("Dikkat! Motor suyu sıcaklığı ${obd.coolantTemp} derece!")
        } else if (obd.speed >= maxSpeed && obd.speed > 0) {
            lastAlertSpeechMs = now; diagLogger.write("UYARI", "Hız: ${obd.speed} km/s"); mwv.speak("Dikkat! Hız sınırı aşıldı, ${obd.speed} kilometre.")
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

    private fun readRequest(inp: InputStream): Triple<String, Map<String, String>, String>? {
        val headerBuf = ByteArrayOutputStream()
        var matched = 0
        while (headerBuf.size() < 32768) {
            val b = inp.read(); if (b == -1) return null
            headerBuf.write(b)
            matched = when { matched == 0 && b == 13 -> 1; matched == 1 && b == 10 -> 2; matched == 2 && b == 13 -> 3; matched == 3 && b == 10 -> 4; else -> 0 }
            if (matched == 4) break
        }
        val lines = headerBuf.toString("UTF-8").split("\r\n")
        if (lines.isEmpty()) return null
        val reqLine = lines[0]
        val headers = HashMap<String, String>()
        for (i in 1 until lines.size) {
            val idx = lines[i].indexOf(':')
            if (idx > 0) headers[lines[i].substring(0, idx).trim().lowercase(Locale.US)] = lines[i].substring(idx + 1).trim()
        }
        val len = (headers["content-length"]?.toIntOrNull() ?: 0).coerceIn(0, 524288)
        var body = ""
        if (len > 0) {
            val arr = ByteArray(len); var got = 0
            while (got < len) { val n = inp.read(arr, got, len - got); if (n <= 0) break; got += n }
            body = String(arr, 0, got, Charsets.UTF_8)
        }
        return Triple(reqLine, headers, body)
    }

    private fun buildFullDiagReport(): String {
        val sys = buildSystemCheckJson(); val rep = repairHelper.getRepairStatusJson(); val logs = diagLogger.readRecent(300)
        val selectedMac = (prefs.getString("obd_mac", "") ?: "").ifEmpty { "Seçilmedi" }
        return "=== KRAL TANILAMA RAPORU ===\nCihaz: ${Build.MANUFACTURER} ${Build.MODEL} (Android ${Build.VERSION.RELEASE}) | Sürüm: ${rep.optString("versionName")}\nKurulum: Installed by=${rep.optString("installedBy")} | Requested by=${rep.optString("requestedBy")}\nVgate Bluetooth MAC: $selectedMac | Durum: ${obd.statusText}\nGeliştirici=${rep.optBoolean("devEnabled")} | KablosuzADB=${rep.optBoolean("adbWifi")} | Wi-Fi=${rep.optBoolean("wifiOn")} | Port5555=${rep.optBoolean("port5555")} | Shizuku=${rep.optBoolean("shizukuInstalled")}\nServis: ${sys.optBoolean("serviceRunning")} | Hız: ${obd.speed} km/s | Su: ${obd.coolantTemp} °C | Volt: ${"%.1f".format(Locale.US, obd.voltage)} V | Devir: ${obd.rpm} RPM\nKonum: ${mwv.cityName} (GPS: ${mwv.hasRealGps})\nİzinler: Konum=${sys.optBoolean("location")} Mik=${sys.optBoolean("mic")} BT=${sys.optBoolean("bluetooth")} Medya=${sys.optBoolean("media")} Bildirim=${sys.optBoolean("notifications")} PilKısıtsız=${sys.optBoolean("batteryIgnored")}\nTTS: ${aiBrain.lastTtsStatus.ifBlank { "-" }} | AI Son Hata: ${aiBrain.lastError.ifBlank { "Yok" }}\n\n=== SON 48 SAAT GÜNLÜKLER ===\n${if (logs.isBlank()) "(Kayıtlı günlük yok)" else logs}"
    }

    private fun handleHttp(socket: java.net.Socket) {
        socket.use { s ->
            try {
                s.tcpNoDelay = true
                s.soTimeout = 25000
                val parsed = readRequest(s.getInputStream()) ?: return
                val (reqLine, headers, bodyStr) = parsed
                val parts = reqLine.split(" "); if (parts.size < 2) return
                val fullPath = parts[1]; val qIdx = fullPath.indexOf('?')
                val path = if (qIdx >= 0) fullPath.substring(0, qIdx) else fullPath
                val query = if (qIdx >= 0) parseQuery(fullPath.substring(qIdx + 1)) else emptyMap()
                val out = s.getOutputStream()

                if (path.startsWith("/sounds/")) {
                    val name = URLDecoder.decode(path.removePrefix("/sounds/"), "UTF-8")
                    if (!name.contains("..") && !name.startsWith("/")) {
                        val mime = when {
                            name.endsWith(".json", true) -> "application/json; charset=utf-8"
                            name.endsWith(".wav", true) -> "audio/wav"
                            name.endsWith(".ogg", true) -> "audio/ogg"
                            name.endsWith(".opus", true) -> "audio/ogg; codecs=opus"
                            name.endsWith(".m4a", true) -> "audio/mp4"
                            else -> "audio/mpeg"
                        }
                        try {
                            writeResponse(out, "200 OK", mime, assets.open("sounds/$name").readBytes())
                        } catch (_: Exception) {
                            writeResponse(out, "404 Not Found", "text/plain", "Not Found".toByteArray())
                        }
                    } else {
                        writeResponse(out, "403 Forbidden", "text/plain", "Forbidden".toByteArray())
                    }
                } else if (path.startsWith("/wallpapers/")) {
                    val name = path.removePrefix("/wallpapers/")
                    if (name.matches(Regex("[a-zA-Z0-9_\\-]+\\.(jpg|jpeg|png|webp)", RegexOption.IGNORE_CASE))) {
                        val mime = when {
                            name.endsWith(".png", true) -> "image/png"
                            name.endsWith(".webp", true) -> "image/webp"
                            else -> "image/jpeg"
                        }
                        try {
                            writeResponse(out, "200 OK", mime, assets.open("wallpapers/$name").readBytes())
                        } catch (_: Exception) {
                            writeResponse(out, "404 Not Found", "text/plain", "Not Found".toByteArray())
                        }
                    } else {
                        writeResponse(out, "403 Forbidden", "text/plain", "Forbidden".toByteArray())
                    }
                } else when (path) {
                    "/", "/index.html" -> { markCockpitBeat(); writeResponse(out, "200 OK", "text/html; charset=utf-8", assets.open("index.html").readBytes()) }
                    "/style.css" -> writeResponse(out, "200 OK", "text/css; charset=utf-8", assets.open("style.css").readBytes())
                    "/settings.js" -> writeResponse(out, "200 OK", "application/javascript; charset=utf-8", assets.open("settings.js").readBytes())
                    "/app.js" -> writeResponse(out, "200 OK", "application/javascript; charset=utf-8", assets.open("app.js").readBytes())
                    "/tod-logo.png" -> writeResponse(out, "200 OK", "image/png", assets.open("tod-logo.png").readBytes())
                    "/api/obd/fast" -> writeJson(out, buildFastObdJson())
                    "/api/obd/stream" -> {
                        if (obdStreamClients.incrementAndGet() > 10) {
                            obdStreamClients.decrementAndGet()
                            writeResponse(out, "503 Service Unavailable", "text/plain", "Too many streams".toByteArray())
                        } else {
                            try {
                                s.soTimeout = 0
                                val headersStr = "HTTP/1.1 200 OK\r\nContent-Type: text/event-stream; charset=utf-8\r\nCache-Control: no-cache, no-store\r\nConnection: keep-alive\r\nX-Accel-Buffering: no\r\nAccess-Control-Allow-Origin: *\r\n\r\n"
                                out.write(headersStr.toByteArray(Charsets.US_ASCII))
                                out.flush()
                                var lastSent = -1L
                                while (alive.get()) {
                                    val curSeq = obdStreamSeq
                                    if (curSeq != lastSent) {
                                        lastSent = curSeq
                                        val payload = "data: ${buildFastObdJson()}\n\n"
                                        out.write(payload.toByteArray(Charsets.UTF_8))
                                        out.flush()
                                    }
                                    synchronized(obdStreamLock) {
                                        if (obdStreamSeq == lastSent && alive.get()) {
                                            try { obdStreamLock.wait(2000L) } catch (_: InterruptedException) { return }
                                        }
                                    }
                                    if (obdStreamSeq == lastSent && alive.get()) {
                                        out.write(": ping\n\n".toByteArray(Charsets.US_ASCII))
                                        out.flush()
                                    }
                                }
                            } catch (_: Exception) {
                            } finally {
                                obdStreamClients.decrementAndGet()
                            }
                        }
                    }
                    "/api/state" -> {
                        val client = query["client"] ?: "aa"
                        val sinceSeq = query["since"]?.toLongOrNull() ?: -1L
                        markClientBeat(client, query["url"])
                        syncStats()
                        writeJson(out, buildStateJson(client, sinceSeq))
                    }
                    "/api/ext/state" -> {
                        val src = query["src"] ?: "aa"
                        val raw = if (bodyStr.isNotBlank()) bodyStr else (query["json"] ?: "{\"active\":false}")
                        try {
                            val obj = JSONObject(raw)
                            updateExtMedia(src, obj.toString())
                            if (obj.optBoolean("active", false) && obj.optBoolean("playing", false) && mwv.radioPlaying) {
                                mwv.stopRadio()
                            }
                        } catch (_: Exception) {}
                        writeJsonOk(out)
                    }
                    "/api/volume/get" -> {
                        val pct = currentMusicVolumePct(this)
                        musicVolumePct = pct
                        writeJson(out, JSONObject().put("ok", true).put("pct", pct).put("muted", pct == 0))
                    }
                    "/api/volume/set" -> {
                        val pct = query["pct"]?.toIntOrNull()?.coerceIn(0, 100)
                        if (pct != null) {
                            val am = getSystemService(Context.AUDIO_SERVICE) as AudioManager
                            val maxV = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC).coerceAtLeast(1)
                            val targetV = ((pct * maxV) / 100.0).roundToInt().coerceIn(0, maxV)
                            am.setStreamVolume(AudioManager.STREAM_MUSIC, targetV, 0)
                            notifyVolumeChanged(this, query["src"] ?: "phone", forceEmit = true)
                            writeJson(out, JSONObject().put("ok", true).put("pct", musicVolumePct))
                        } else {
                            writeJson(out, JSONObject().put("ok", false).put("error", "pct missing"))
                        }
                    }
                    "/api/media/state" -> {
                        val playing = query["playing"] == "1" || query["playing"] == "true"
                        if (mwv.activeMediaType == "tv") {
                            mwv.radioPlaying = playing
                            notifyCarUiChanged()
                        }
                        writeJsonOk(out)
                    }
                    "/api/sync/emit" -> {
                        val j = try { if (bodyStr.isNotBlank()) JSONObject(bodyStr) else JSONObject() } catch (_: Exception) { JSONObject() }
                        val src = j.optString("src", query["src"] ?: "phone").ifBlank { "phone" }
                        val target = j.optString("target", query["target"] ?: "aa").ifBlank { "aa" }
                        val kind = j.optString("kind", query["kind"] ?: "").trim()
                        val payload = j.optJSONObject("payload") ?: JSONObject()
                        if (kind.isEmpty()) {
                            writeJson(out, JSONObject().put("ok", false).put("error", "kind missing"))
                        } else {
                            if (src == "phone") lastPhoneSeenMs = System.currentTimeMillis()
                            else if (src == "aa") lastAaSeenMs = System.currentTimeMillis()
                            if (kind == "ext_url" && payload.optString("url").isNotBlank()) {
                                val u = payload.optString("url")
                                diagLogger.write("SYNC", "URL ($src->$target): $u")
                                if (target == "aa" || target == "all") aaCurrentUrl = u
                                if (mwv.radioPlaying || mwv.activeMediaType != "none") mwv.stopRadio()
                                val t = payload.optString("type").ifBlank { guessExtType(u) }
                                val lbl = payload.optString("label").ifBlank {
                                    when (t) {
                                        "ytm" -> "YouTube Music"
                                        "yt" -> "YouTube"
                                        "spotify" -> "Spotify"
                                        else -> "Web"
                                    }
                                }
                                updateExtMedia(src, JSONObject().apply {
                                    put("active", true)
                                    put("type", t)
                                    put("title", lbl)
                                    put("sub", if (t == "ytm") "YouTube Music" else if (t == "yt") "YouTube" else if (t == "spotify") "Spotify" else "Yükleniyor...")
                                    put("playing", payload.optBoolean("autoPlay", true))
                                    put("url", u)
                                }.toString())
                            } else if (kind == "media_stop") {
                                mwv.stopRadio()
                                if (payload.optBoolean("stopExt", false)) {
                                    updateExtMedia(src, "{\"active\":false}")
                                }
                            }
                            val seq = emitSyncEvent(src, target, kind, payload)
                            writeJson(out, JSONObject().put("ok", true).put("seq", seq))
                        }
                    }
                    "/api/sync/poll" -> {
                        val client = query["client"] ?: "aa"
                        val sinceSeq = query["since"]?.toLongOrNull() ?: -1L
                        markClientBeat(client, query["url"])
                        writeJson(out, JSONObject().apply {
                            put("ok", true)
                            put("seq", currentSyncSeq())
                            put("prefsVersion", currentPrefsVersion())
                            put("aaConnected", isAaConnected())
                            put("phoneConnected", isPhoneConnected())
                            put("aaAutoSync", aaAutoSyncEnabled)
                            put("events", getSyncEventsSince(sinceSeq, client))
                        })
                    }
                    "/api/action/ack" -> {
                        if (!isAaConnected() || !isPhoneConnected()) mwv.clearPendingActions()
                        writeJsonOk(out)
                    }
                    "/api/prefs/get" -> writeJson(out, buildPrefsJson())
                    "/api/prefs/set" -> { applyPrefsJson(bodyStr); writeJson(out, JSONObject().put("ok", true).put("prefsVersion", currentPrefsVersion())) }
                    "/api/backup/export" -> writeJson(out, buildPrefsJson())
                    "/api/backup/import" -> { applyPrefsJson(bodyStr); writeJson(out, JSONObject().put("ok", true).put("prefsVersion", currentPrefsVersion())) }
                    "/api/apps/list" -> writeJson(out, JSONObject().put("ok", true).put("items", repairHelper.getInstalledAppsJson()))
                    "/api/repair/status" -> writeJson(out, repairHelper.getRepairStatusJson())
                    "/api/voice/model/download" -> { mwv.downloadVoskModelManual(); writeJsonOk(out) }
                    "/api/voice/model/delete" -> { mwv.deleteVoskModel(repairHelper); writeJsonOk(out) }
                    "/api/ai/onboard" -> writeJson(out, JSONObject().put("ok", true).put("msg", mwv.runOnboardingIntro()))
                    "/api/diag/get" -> {
                        val (cnt, sz) = diagLogger.stats()
                        val selectedMac = (prefs.getString("obd_mac", "") ?: "").ifEmpty { "Seçilmedi" }
                        writeJson(out, JSONObject().apply {
                            put("enabled", diagLogger.isEnabled()); put("count", cnt); put("sizeBytes", sz)
                            put("log", diagLogger.readRecent(120)); put("ttsStatus", aiBrain.lastTtsStatus)
                            put("aiError", aiBrain.lastError); put("obdStatus", obd.statusText); put("obdMac", selectedMac)
                            put("coolantTemp", obd.coolantTemp); put("voltage", "%.1f".format(Locale.US, obd.voltage))
                        })
                    }
                    "/api/diag/toggle" -> { val on = query["on"] == "1"; diagLogger.setEnabled(on); writeJson(out, JSONObject().put("ok", true).put("enabled", on)) }
                    "/api/diag/clear" -> { diagLogger.clear(); writeJsonOk(out) }
                    "/api/diag/export" -> {
                        val reportBytes = buildFullDiagReport().toByteArray(Charsets.UTF_8)
                        val hdr = "HTTP/1.1 200 OK\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Disposition: attachment; filename=\"kral_tanilama_raporu.txt\"\r\nContent-Length: ${reportBytes.size}\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n"
                        out.write(hdr.toByteArray(Charsets.US_ASCII)); out.write(reportBytes); out.flush()
                    }
                    "/api/limits" -> {
                        query["maxTemp"]?.toIntOrNull()?.let { maxTemp = it.coerceIn(70, 130); prefs.edit().putInt("max_temp", maxTemp).apply() }
                        query["maxSpeed"]?.toIntOrNull()?.let { maxSpeed = it.coerceIn(40, 240); prefs.edit().putInt("max_speed", maxSpeed).apply() }
                        query["alerts"]?.let { voiceAlertsEnabled = (it == "1" || it == "true"); prefs.edit().putBoolean("voice_alerts", voiceAlertsEnabled).apply() }
                        bumpPrefsVersion()
                        writeJsonOk(out)
                    }
                    "/api/demo" -> { obd.setDemoModeEnabled(query["on"] == "1"); syncStats(); diagLogger.write("OBD", "Demo=${obd.demoMode}"); notifyCarUiChanged(); writeJsonOk(out) }
                    "/api/obd/scan" -> { diagLogger.write("OBD", "Arıza tara"); obd.requestDiag("SCAN", false); writeJsonOk(out) }
                    "/api/obd/clear" -> {
                        val codes = (query["codes"] ?: "").split(",").map { it.trim() }.filter { it.isNotEmpty() }
                        diagLogger.write("OBD", if (codes.isEmpty()) "Tüm arızaları sil" else "Seçili arızaları sil: ${codes.joinToString(",")}")
                        obd.requestDiag("CLEAR", false, codes)
                        writeJsonOk(out)
                    }
                    "/api/obd/health" -> { diagLogger.write("OBD", "Getz sağlık testi"); obd.requestDiag("HEALTH", false); writeJsonOk(out) }
                    "/api/obd/explain" -> { diagLogger.write("AI", "OBD açıklama: ${query["mode"]}"); mwv.explainWithAi(query["mode"] ?: "dtc"); writeJsonOk(out) }
                    "/api/obd/reconnect" -> { reconnectObd(); writeJsonOk(out) }
                    "/api/tv/proxy" -> HlsProxy.stream(out, query["u"] ?: "")
                    "/api/tv/list" -> {
                        val list = tvDir.loadChannels(false)
                        val m3uArr = JSONArray(); tvDir.getCustomM3uUrls().forEach { m3uArr.put(it) }
                        writeJson(out, JSONObject().put("ok", true).put("count", list.size).put("channels", tvDir.toJsonArray()).put("customM3u", m3uArr))
                    }
                    "/api/tv/refresh" -> { tvDir.loadChannels(true); diagLogger.write("TV", "Liste yenilendi"); writeJson(out, JSONObject().put("ok", true).put("channels", tvDir.toJsonArray())) }
                    "/api/tv/m3u/add" -> { tvDir.addCustomM3u(query["url"] ?: ""); tvDir.loadChannels(true); bumpPrefsVersion(); writeJsonOk(out) }
                    "/api/tv/m3u/del" -> { tvDir.removeCustomM3u(query["url"] ?: ""); tvDir.loadChannels(true); bumpPrefsVersion(); writeJsonOk(out) }
                    "/api/tv/play" -> {
                        val nm = query["name"] ?: "TV"; diagLogger.write("TV", "Kanal: $nm")
                        updateExtMedia("phone", "{\"active\":false}")
                        mwv.markTvPlaying(query["id"] ?: "", nm, query["url"] ?: "", query["logo"] ?: "", query["audioOnly"] == "1")
                        writeJsonOk(out)
                    }
                    "/api/radio/play" -> {
                        diagLogger.write("RADYO", "Radyo: ${query["id"]}")
                        updateExtMedia("phone", "{\"active\":false}")
                        mwv.playRadio(query["id"] ?: "")
                        if (aaAutoSyncEnabled && aaCurrentUrl.isNotEmpty() && !aaCurrentUrl.startsWith("http://127.0.0.1")) {
                            emitSyncEvent("phone", "aa", "return_cockpit", JSONObject().put("reason", "radio"))
                        }
                        writeJsonOk(out)
                    }
                    "/api/radio/playUrl" -> {
                        diagLogger.write("RADYO", "Radio-Browser: ${query["name"]}")
                        updateExtMedia("phone", "{\"active\":false}")
                        mwv.playRadioUrl(query["id"] ?: "rb", query["name"] ?: "Radyo", query["url"] ?: "", query["logo"] ?: "", query["sub"] ?: "İnternet Radyosu")
                        if (aaAutoSyncEnabled && aaCurrentUrl.isNotEmpty() && !aaCurrentUrl.startsWith("http://127.0.0.1")) {
                            emitSyncEvent("phone", "aa", "return_cockpit", JSONObject().put("reason", "radio"))
                        }
                        writeJsonOk(out)
                    }
                    "/api/radio/browse" -> writeJson(out, JSONObject().put("ok", true).put("items", radioDir.browseCategory(query["cat"] ?: "tr", query["q"] ?: "")))
                    "/api/radio/countries" -> writeJson(out, JSONObject().put("ok", true).put("items", radioDir.listCountries()))
                    "/api/radio/tags" -> writeJson(out, JSONObject().put("ok", true).put("items", radioDir.listTags()))
                    "/api/radio/stop" -> {
                        diagLogger.write("MEDYA", "Durduruldu")
                        mwv.cancelVoiceAutoResume()
                        val wasTv = mwv.activeMediaType == "tv"
                        mwv.stopRadio()
                        if (query["fromExt"] != "1") {
                            if (wasTv) emitSyncEvent("phone", "aa", "video_cmd", JSONObject().put("action", "close"))
                            emitSyncEvent("phone", "aa", "media_stop", JSONObject().put("stopExt", false))
                        }
                        writeJsonOk(out)
                    }
                    "/api/radio/refresh" -> { mwv.refreshAllRadios(); writeJsonOk(out) }
                    "/api/media/toggle" -> {
                        mwv.cancelVoiceAutoResume()
                        if (mwv.activeMediaType == "tv") {
                            val nextPlay = !mwv.radioPlaying
                            mwv.radioPlaying = nextPlay
                            emitSyncEvent("phone", "all", "video_cmd", JSONObject().put("action", if (nextPlay) "play" else "pause"))
                        } else {
                            mwv.togglePlayPause()
                        }
                        writeJsonOk(out)
                    }
                    "/api/media/skip" -> {
                        val dir = query["dir"]?.toIntOrNull() ?: 1
                        if (mwv.activeMediaType == "tv") mwv.skipTv(dir) else mwv.skipRadio(dir)
                        writeJsonOk(out)
                    }
                    "/api/media/seek" -> { mwv.seekBySeconds(query["sec"]?.toIntOrNull() ?: 10); writeJsonOk(out) }
                    "/api/media/list" -> writeJson(out, JSONObject().put("ok", true).put("items", localMedia.listToJson(query["type"] ?: "audio")))
                    "/api/media/playAudio" -> {
                        updateExtMedia("phone", "{\"active\":false}")
                        mwv.playLocalMedia(localMedia.getContentUri("audio", query["id"]?.toLongOrNull() ?: 0L).toString(), query["title"] ?: "Müzik")
                        if (aaAutoSyncEnabled && aaCurrentUrl.isNotEmpty() && !aaCurrentUrl.startsWith("http://127.0.0.1")) {
                            emitSyncEvent("phone", "aa", "return_cockpit", JSONObject().put("reason", "local_audio"))
                        }
                        writeJsonOk(out)
                    }
                    "/api/media/stream" -> streamLocalMedia(out, query["type"] ?: "video", query["id"]?.toLongOrNull() ?: 0L, headers["range"])
                    "/api/dashcam/status" -> writeJson(out, dashcam.getStatusJson(query["probe"] == "1"))
                    "/api/dashcam/config" -> {
                        query["ip"]?.let { if (it.isNotBlank()) dashcam.setIp(it) }
                        writeJson(out, dashcam.getStatusJson(true))
                    }
                    "/api/dashcam/files" -> writeJson(out, dashcam.listFilesJson(query["cat"] ?: "all", query["refresh"] == "1"))
                    "/api/dashcam/video" -> dashcam.streamFile(out, query["path"] ?: "", headers["range"])
                    "/api/dashcam/mjpeg" -> dashcam.streamMjpeg(out, query["cam"] ?: "front")
                    "/api/dashcam/download" -> writeJson(out, dashcam.startDownload(query["path"] ?: "", query["name"] ?: ""))
                    "/api/dashcam/cmd" -> writeJson(out, dashcam.sendCommand(query["cmd"] ?: "", query["path"] ?: ""))
                    "/api/eq/get" -> writeJson(out, eqManager.toJson())
                    "/api/eq/set" -> { applyEqJson(bodyStr); bumpPrefsVersion(); writeJson(out, eqManager.toJson()) }
                    "/api/nav/go" -> {
                        val doLaunch = query["launch"] != "0"
                        val plan = openNavigation(query["dest"] ?: "custom", query["q"] ?: "", query["lat"] ?: "", query["lon"] ?: "", doLaunch)
                        writeJson(out, plan)
                    }
                    "/api/nav/currentLoc" -> {
                        if (!mwv.hasRealGps) {
                            val latch = java.util.concurrent.CountDownLatch(1)
                            mwv.refreshLocationNow { _, _ -> latch.countDown() }
                            try { latch.await(2500L, java.util.concurrent.TimeUnit.MILLISECONDS) } catch (_: Exception) {}
                        }
                        if (mwv.hasRealGps) {
                            val addr = mwv.reverseGeocodeDetailed(mwv.lat, mwv.lon)
                            writeJson(out, JSONObject().put("ok", true).put("lat", mwv.lat).put("lon", mwv.lon).put("addr", addr).put("city", mwv.cityName))
                        } else {
                            writeJson(out, JSONObject().put("ok", false).put("error", "Konum alınamadı. Konum izninin ve GPS'in açık olduğundan emin olun."))
                        }
                    }
                    "/api/nav/search" -> {
                        val items = mwv.searchPlaces(query["q"] ?: "")
                        writeJson(out, JSONObject().put("ok", true).put("items", items))
                    }
                    "/api/nav/reverse" -> {
                        val rLat = query["lat"]?.toDoubleOrNull()
                        val rLon = query["lon"]?.toDoubleOrNull()
                        if (rLat != null && rLon != null) {
                            val addr = mwv.reverseGeocodeDetailed(rLat, rLon)
                            writeJson(out, JSONObject().put("ok", true).put("lat", rLat).put("lon", rLon).put("addr", addr).put("city", mwv.cityName))
                        } else {
                            writeJson(out, JSONObject().put("ok", false).put("error", "Geçersiz koordinat"))
                        }
                    }
                    "/api/park/save" -> {
                        val ok = saveParkingLocation(query["lat"] ?: "", query["lon"] ?: "", query["addr"] ?: "", query["note"])
                        if (ok) {
                            bumpPrefsVersion()
                            writeJson(out, JSONObject().put("ok", true).put("lat", prefs.getString("park_lat", "")).put("lon", prefs.getString("park_lon", "")).put("addr", prefs.getString("park_addr", "")).put("city", mwv.cityName))
                        } else writeJson(out, JSONObject().put("ok", false).put("error", "GPS sinyali aranıyor... Konum iznini kontrol edin veya adres arayarak kaydedin."))
                    }
                    "/api/park/note" -> {
                        prefs.edit().putString("park_note", (query["note"] ?: "").trim()).apply()
                        bumpPrefsVersion()
                        writeJsonOk(out)
                    }
                    "/api/park/forget" -> { prefs.edit().remove("park_lat").remove("park_lon").remove("park_time").remove("park_addr").remove("park_note").apply(); bumpPrefsVersion(); diagLogger.write("PARK", "Park yeri silindi"); writeJsonOk(out) }
                    "/api/park/open" -> {
                        val doLaunch = query["launch"] != "0"
                        val plan = openParkingInMap(query["mode"] ?: "map", doLaunch)
                        writeJson(out, plan)
                    }
                    "/api/greet/test" -> writeJson(out, JSONObject().put("ok", true).put("msg", mwv.speakGreeting(true)))
                    "/api/greet/auto" -> writeJson(out, JSONObject().put("ok", true).put("msg", mwv.speakGreeting(false)))
                    "/api/ai/clear" -> { aiBrain.clearMemory(); diagLogger.write("AI", "Hafıza temizlendi"); writeJsonOk(out) }
                    "/api/ai/test" -> { diagLogger.write("AI", "Test başlatıldı"); writeJson(out, JSONObject().put("ok", true).put("msg", mwv.testAiAssistant())) }
                    "/api/ai/voice/status" -> writeJson(out, JSONObject().put("ok", true).put("status", aiBrain.lastTtsStatus).put("level", aiBrain.lastTtsLevel).put("llmProvider", aiBrain.lastLlmProvider).put("error", aiBrain.lastError).put("speaking", aiBrain.isNaturalSpeaking))
                    "/api/ai/voice/stop" -> { mwv.stopPreview(); writeJsonOk(out) }
                    "/api/ai/voice/preview" -> {
                        val j = try { if (bodyStr.isNotBlank()) JSONObject(bodyStr) else JSONObject() } catch (_: Exception) { JSONObject() }
                        val res = mwv.previewVoice(
                            text = j.optString("text", query["text"] ?: ""),
                            model = j.optString("model", query["model"] ?: ""),
                            voice = j.optString("voice", query["voice"] ?: ""),
                            style = j.optString("style", query["style"] ?: ""),
                            styleCustom = j.optString("styleCustom", query["styleCustom"] ?: ""),
                            speed = j.optString("speed", query["speed"] ?: "")
                        )
                        writeJson(out, res)
                    }
                    "/api/bt/paired" -> writeJson(out, getPairedBtJson())
                    "/api/bt/select" -> { prefs.edit().putString("obd_mac", query["mac"] ?: "").apply(); bumpPrefsVersion(); diagLogger.write("BT", "OBD seçildi: ${query["mac"]}"); writeJsonOk(out) }
                    "/api/sys/check" -> writeJson(out, buildSystemCheckJson())
                    "/api/weather/refresh" -> { mwv.refreshLocationNow { _, _ -> pool.execute { mwv.fetchWeatherAndCity(true) } }; writeJsonOk(out) }
                    "/api/voice/start" -> { diagLogger.write("SES", "Mikrofon butonuna basıldı"); mwv.startVoiceRecognition(false); writeJsonOk(out) }
                    "/api/voice/auto" -> { diagLogger.write("SES", "Kral oto dinle=${query["on"]}"); mwv.setAutoListenMode(query["on"] == "1"); writeJsonOk(out) }
                    "/api/yt/search" -> {
                        val q = query["q"] ?: ""
                        val resJson = try {
                            val items = if (q.isNotBlank()) ytEngine.search(q) else emptyList()
                            val arr = JSONArray()
                            for (it in items) arr.put(JSONObject().apply { put("id", it.id); put("title", it.title); put("channel", it.channel); put("url", it.url); put("thumb", it.thumb); put("dur", it.durationSec) })
                            JSONObject().put("ok", true).put("items", arr)
                        } catch (e: Exception) {
                            diagLogger.write("YT_HATA", e.message ?: "Arama hatası"); JSONObject().put("ok", false).put("error", e.message ?: "Arama hatası")
                        }
                        writeJson(out, resJson)
                    }
                    "/api/yt/play" -> {
                        val url = query["url"] ?: ""; val type = query["type"] ?: "audio"; val logo = query["logo"] ?: ""
                        val resJson = try {
                            val stream = ytEngine.extractStream(url)
                            diagLogger.write("YT", "Oynat ($type): ${stream.title}")
                            if (type == "audio") {
                                mwv.playDirectAudio(stream.title, stream.audioUrl, logo, "YouTube Music")
                                if (aaAutoSyncEnabled && aaCurrentUrl.isNotEmpty() && !aaCurrentUrl.startsWith("http://127.0.0.1")) {
                                    emitSyncEvent("phone", "aa", "return_cockpit", JSONObject().put("reason", "yt_audio"))
                                }
                            } else mwv.stopRadio()
                            JSONObject().apply { put("ok", true); put("id", stream.id); put("title", stream.title); put("audioUrl", stream.audioUrl); put("videoUrl", stream.videoUrl) }
                        } catch (e: Exception) {
                            diagLogger.write("YT_HATA", e.message ?: "Oynatma hatası"); JSONObject().put("ok", false).put("error", e.message ?: "Oynatma hatası")
                        }
                        writeJson(out, resJson)
                    }
                    else -> writeResponse(out, "404 Not Found", "text/plain", "Not Found".toByteArray())
                }
            } catch (_: Exception) {}
        }
    }

    private fun streamLocalMedia(out: OutputStream, type: String, id: Long, rangeHeader: String?) {
        try {
            val uri = localMedia.getContentUri(type, id)
            val mime = contentResolver.getType(uri) ?: if (type == "video") "video/mp4" else "audio/mpeg"
            val pfd = contentResolver.openFileDescriptor(uri, "r") ?: return
            val total = pfd.statSize; pfd.close()
            var start = 0L; var end = (total - 1L).coerceAtLeast(0L); var status = "200 OK"
            if (rangeHeader != null && rangeHeader.startsWith("bytes=")) {
                val r = rangeHeader.removePrefix("bytes=").split("-")
                start = r[0].toLongOrNull() ?: 0L
                if (r.size > 1 && r[1].isNotEmpty()) end = r[1].toLongOrNull()?.coerceAtMost(total - 1L) ?: (total - 1L)
                status = "206 Partial Content"
            }
            val len = (end - start + 1L).coerceAtLeast(0L)
            val headers = "HTTP/1.1 $status\r\nContent-Type: $mime\r\nAccept-Ranges: bytes\r\n" + (if (status.startsWith("206")) "Content-Range: bytes $start-$end/$total\r\n" else "") + "Content-Length: $len\r\nConnection: close\r\n\r\n"
            out.write(headers.toByteArray(Charsets.US_ASCII))
            contentResolver.openInputStream(uri)?.use { inp ->
                if (start > 0) inp.skip(start)
                val buf = ByteArray(32768); var rem = len
                while (rem > 0) { val n = inp.read(buf, 0, minOf(buf.size.toLong(), rem).toInt()); if (n <= 0) break; out.write(buf, 0, n); rem -= n }
            }
            out.flush()
        } catch (_: Exception) {}
    }

    private fun applyEqJson(body: String) {
        try {
            val j = JSONObject(body); val bArr = j.optJSONArray("bands")
            val bands = if (bArr != null && bArr.length() == 10) IntArray(10) { bArr.optInt(it, 0) } else null
            eqManager.updateSettings(j.optBoolean("enabled", eqManager.enabled), j.optString("preset", eqManager.presetName), bands, j.optInt("preamp", eqManager.preampDb), j.optBoolean("bassEnabled", eqManager.bassEnabled), j.optInt("bassPct", eqManager.bassPct), j.optBoolean("boostEnabled", eqManager.boostEnabled), j.optInt("boostPct", eqManager.boostPct))
        } catch (_: Exception) {}
    }

    private fun buildPrefsJson(): JSONObject = JSONObject().apply {
        put("theme", prefs.getString("ui_theme", "Kokpit")); put("pattern", prefs.getString("ui_pattern", "gold")); put("scale", prefs.getString("ui_scale", "1.0"))
        put("drivingWarn", prefs.getBoolean("drv_warn", true)); put("hideVideoSpeed", prefs.getBoolean("drv_hide_vid", false))
        put("radarAlert", prefs.getBoolean("drv_radar", true)); put("trafficAlert", prefs.getBoolean("drv_traffic", true))
        put("autoPark", prefs.getBoolean("auto_park", true)); put("farewellNotif", prefs.getBoolean("farewell_notif", false)); put("longDriveWarn", prefs.getBoolean("long_drive_warn", false))
        put("greetName", prefs.getString("greet_name", "")); put("greetCustom", prefs.getString("greet_custom", "")); put("greetBday", prefs.getString("greet_birthday", ""))
        put("greetOnce", prefs.getBoolean("greet_once_day", false)); put("greetSmartAi", prefs.getBoolean("greet_smart_ai", true)); put("greetFarewell", prefs.getBoolean("greet_farewell", true))
        put("aiProvider", prefs.getString("ai_provider", "auto")); put("aiKey", prefs.getString("ai_key", "")); put("aiKeyGroq", prefs.getString("ai_key_groq", "")); put("aiKeyOpenRouter", prefs.getString("ai_key_openrouter", "")); put("aiKeyAzure", prefs.getString("ai_key_azure", "")); put("aiAzureRegion", prefs.getString("ai_azure_region", AzureTtsClient.DEFAULT_REGION)); put("aiModel", prefs.getString("ai_model", "")); put("aiCustomUrl", prefs.getString("ai_custom_url", ""))
        put("aiNaturalVoice", prefs.getBoolean("ai_natural_voice", true)); put("aiVoiceName", prefs.getString("ai_voice_name", "Sulafat")); put("aiAzureVoice", prefs.getString("ai_azure_voice", prefs.getString("ai_edge_voice", AzureTtsClient.VOICE_FEMALE))); put("aiFollowUp", prefs.getBoolean("ai_followup", true))
        put("aiTtsModel", prefs.getString("ai_tts_model", "auto")); put("aiVoiceStyle", prefs.getString("ai_voice_style", "natural")); put("aiVoiceStyleCustom", prefs.getString("ai_voice_style_custom", "")); put("aiVoiceSpeed", prefs.getString("ai_voice_speed", "normal"))
        put("navHome", prefs.getString("nav_home", "")); put("navWork", prefs.getString("nav_work", "")); put("navHomeCoord", prefs.getString("nav_home_coord", "")); put("navWorkCoord", prefs.getString("nav_work_coord", "")); put("navApp", prefs.getString("nav_app", "auto")); put("navPlaces", prefs.getString("nav_places", "[]"))
        put("favorites", prefs.getString("favorites_json", "[]")); put("shortcuts", prefs.getString("shortcuts_json", "[]"))
        put("dashOrder", prefs.getString("dash_order_json", "[]")); put("dashHidden", prefs.getString("dash_hidden_json", "[]"))
        put("extraCfg", prefs.getString("extra_cfg", "{}")); put("obdMac", prefs.getString("obd_mac", "")); put("eq", eqManager.toJson())
        put("prefsVersion", currentPrefsVersion())
    }

    private fun applyPrefsJson(body: String) {
        try {
            val j = JSONObject(body); val ed = prefs.edit()
            fun str(jk: String, pk: String) { if (j.has(jk)) ed.putString(pk, j.optString(jk, "")) }
            fun bool(jk: String, pk: String) { if (j.has(jk)) ed.putBoolean(pk, j.optBoolean(jk, false)) }
            str("theme", "ui_theme"); str("pattern", "ui_pattern"); str("scale", "ui_scale")
            bool("drivingWarn", "drv_warn"); bool("hideVideoSpeed", "drv_hide_vid"); bool("radarAlert", "drv_radar"); bool("trafficAlert", "drv_traffic"); bool("autoPark", "auto_park")
            bool("farewellNotif", "farewell_notif"); bool("longDriveWarn", "long_drive_warn")
            str("greetName", "greet_name"); str("greetCustom", "greet_custom"); str("greetBday", "greet_birthday")
            bool("greetOnce", "greet_once_day"); bool("greetSmartAi", "greet_smart_ai"); bool("greetFarewell", "greet_farewell")
            str("aiProvider", "ai_provider"); str("aiKey", "ai_key"); str("aiKeyGroq", "ai_key_groq"); str("aiKeyOpenRouter", "ai_key_openrouter"); str("aiKeyAzure", "ai_key_azure"); str("aiAzureRegion", "ai_azure_region"); str("aiModel", "ai_model"); str("aiCustomUrl", "ai_custom_url")
            bool("aiNaturalVoice", "ai_natural_voice"); str("aiVoiceName", "ai_voice_name"); str("aiAzureVoice", "ai_azure_voice"); bool("aiFollowUp", "ai_followup")
            str("aiTtsModel", "ai_tts_model"); str("aiVoiceStyle", "ai_voice_style"); str("aiVoiceStyleCustom", "ai_voice_style_custom"); str("aiVoiceSpeed", "ai_voice_speed")
            str("navHome", "nav_home"); str("navWork", "nav_work"); str("navHomeCoord", "nav_home_coord"); str("navWorkCoord", "nav_work_coord"); str("navApp", "nav_app"); str("navPlaces", "nav_places")
            str("favorites", "favorites_json"); str("shortcuts", "shortcuts_json"); str("dashOrder", "dash_order_json"); str("dashHidden", "dash_hidden_json")
            str("extraCfg", "extra_cfg"); str("obdMac", "obd_mac"); ed.apply()
            if (j.has("extraCfg")) {
                try {
                    val ext = JSONObject(j.optString("extraCfg", "{}"))
                    if (ext.has("aaAutoSync")) aaAutoSyncEnabled = ext.optBoolean("aaAutoSync", true)
                } catch (_: Exception) {}
            }
            if (j.has("eq")) applyEqJson(j.getJSONObject("eq").toString())
            bumpPrefsVersion()
        } catch (_: Exception) {}
    }

    @SuppressLint("MissingPermission")
    private fun getPairedBtJson(): JSONObject {
        val arr = JSONArray(); val ok = Build.VERSION.SDK_INT < 31 || hasPerm(Manifest.permission.BLUETOOTH_CONNECT)
        if (ok) {
            try {
                val bm = getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager
                for (d in bm.adapter?.bondedDevices ?: emptySet()) arr.put(JSONObject().put("name", d.name ?: "Cihaz").put("mac", d.address))
            } catch (_: Exception) {}
        }
        return JSONObject().put("ok", ok).put("selected", prefs.getString("obd_mac", "")).put("devices", arr)
    }

    private fun buildSystemCheckJson(): JSONObject {
        val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
        val mediaOk = if (Build.VERSION.SDK_INT >= 33) hasPerm(Manifest.permission.READ_MEDIA_AUDIO) || hasPerm(Manifest.permission.READ_MEDIA_VIDEO) else hasPerm(Manifest.permission.READ_EXTERNAL_STORAGE)
        val btOk = Build.VERSION.SDK_INT < 31 || hasPerm(Manifest.permission.BLUETOOTH_CONNECT)
        val notifOk = Build.VERSION.SDK_INT < 33 || hasPerm(Manifest.permission.POST_NOTIFICATIONS)
        return JSONObject().apply {
            put("serviceRunning", isRunning); put("obdStatus", obd.statusText)
            put("location", hasPerm(Manifest.permission.ACCESS_FINE_LOCATION) || hasPerm(Manifest.permission.ACCESS_COARSE_LOCATION))
            put("mic", hasPerm(Manifest.permission.RECORD_AUDIO)); put("bluetooth", btOk); put("notifications", notifOk); put("media", mediaOk)
            put("batteryIgnored", pm.isIgnoringBatteryOptimizations(packageName))
        }
    }

    private fun parseQuery(q: String): Map<String, String> {
        val map = mutableMapOf<String, String>()
        for (pair in q.split("&")) { val kv = pair.split("=", limit = 2); if (kv.size == 2) map[URLDecoder.decode(kv[0], "UTF-8")] = URLDecoder.decode(kv[1], "UTF-8") }
        return map
    }

    private fun writeJsonOk(out: OutputStream) = writeResponse(out, "200 OK", "application/json; charset=utf-8", "{\"ok\":true}".toByteArray())
    private fun writeJson(out: OutputStream, j: JSONObject) = writeResponse(out, "200 OK", "application/json; charset=utf-8", j.toString().toByteArray(Charsets.UTF_8))

    private fun writeResponse(out: OutputStream, status: String, contentType: String, body: ByteArray) {
        val headers = "HTTP/1.1 $status\r\nContent-Type: $contentType\r\nContent-Length: ${body.size}\r\nCache-Control: no-store\r\nAccess-Control-Allow-Origin: *\r\nConnection: close\r\n\r\n"
        out.write(headers.toByteArray(Charsets.US_ASCII)); out.write(body); out.flush()
    }

    private fun buildFastObdJson(): JSONObject = JSONObject().apply {
        put("obdSeq", obd.obdSeq)
        put("ecuLive", obd.ecuLive)
        put("demoMode", obd.demoMode)
        put("obdStatus", obd.statusText)
        put("rpm", obd.rpm)
        put("speed", obd.speed)
        put("throttle", obd.throttle)
        put("coolantTemp", obd.coolantTemp)
        put("voltage", "%.1f".format(Locale.US, obd.voltage))
        put("mapKpa", obd.mapKpa)
        put("mafGs", "%.1f".format(Locale.US, obd.mafGs))
        put("railBar", obd.railBar)
        put("iatTemp", obd.iatTemp)
        put("milOn", obd.milOn)
        put("rttMs", obd.ecuRttMs)
        put("hz", "%.1f".format(Locale.US, obd.ecuHz))
        put("ts", obd.lastEcuOkMs)
    }

    private fun buildStateJson(client: String = "aa", sinceSeq: Long = -1L): JSONObject {
        val alerts = JSONArray()
        if (obd.coolantTemp >= maxTemp && obd.coolantTemp > 0) alerts.put("HARARET UYARISI: ${obd.coolantTemp} °C!")
        if (obd.speed >= maxSpeed && obd.speed > 0) alerts.put("HIZ LİMİTİ AŞILDI: ${obd.speed} km/s!")
        if (obd.voltage in 0.1..11.6) alerts.put("DÜŞÜK AKÜ VOLTAJI: ${"%.1f".format(Locale.US, obd.voltage)} V!")

        val stationsArr = JSONArray(); for (st in radioDir.stations) stationsArr.put(JSONObject().apply { put("id", st.id); put("name", st.name); put("color", st.color) })
        val dtcsArr = JSONArray(); for (d in obd.dtcList) dtcsArr.put(JSONObject().apply { put("code", d.code); put("desc", d.desc); put("pending", d.pending); put("permanent", d.permanent) })

        val pLat = prefs.getString("park_lat", "") ?: ""; val pLon = prefs.getString("park_lon", "") ?: ""; val pTime = prefs.getLong("park_time", 0L)
        val pAddr = prefs.getString("park_addr", "") ?: ""; val pNote = prefs.getString("park_note", "") ?: ""
        var parkDist = -1
        if (pLat.isNotEmpty() && pLon.isNotEmpty() && mwv.hasRealGps) {
            try { val res = FloatArray(1); Location.distanceBetween(mwv.lat, mwv.lon, pLat.toDouble(), pLon.toDouble(), res); parkDist = res[0].roundToInt() } catch (_: Exception) {}
        }

        return JSONObject().apply {
            put("obdStatus", obd.statusText); put("obdSeq", obd.obdSeq); put("ecuLive", obd.ecuLive); put("obdRttMs", obd.ecuRttMs); put("obdHz", "%.1f".format(Locale.US, obd.ecuHz)); put("demoMode", obd.demoMode); put("speed", obd.speed); put("rpm", obd.rpm)
            put("coolantTemp", obd.coolantTemp); put("throttle", obd.throttle); put("voltage", "%.1f".format(Locale.US, obd.voltage))
            put("mapKpa", obd.mapKpa); put("mafGs", "%.1f".format(Locale.US, obd.mafGs)); put("railBar", obd.railBar); put("iatTemp", obd.iatTemp)
            put("milOn", obd.milOn); put("protocolName", obd.protocolName); put("adapterId", obd.adapterId); put("diagBusy", obd.diagBusy); put("diagMessage", obd.diagMessage); put("dtcs", dtcsArr)
            put("healthReport", if (!obd.demoMode && obd.healthReportJson.optBoolean("isDemo", false)) JSONObject() else obd.healthReportJson)
            put("maxTemp", maxTemp); put("maxSpeed", maxSpeed); put("voiceAlerts", voiceAlertsEnabled); put("alerts", alerts)
            put("activeMediaType", mwv.activeMediaType); put("radioPlaying", mwv.radioPlaying); put("activeRadioId", mwv.activeRadioId)
            put("activeRadioName", mwv.activeRadioName); put("activeMediaSub", mwv.activeMediaSub); put("activeMediaLogo", mwv.activeMediaLogo); put("activeMediaUrl", mwv.activeMediaUrl)
            put("stations", stationsArr); put("lat", mwv.lat); put("lon", mwv.lon); put("hasRealGps", mwv.hasRealGps)
            put("parkSaved", pLat.isNotEmpty()); put("parkTime", pTime); put("parkDistM", parkDist)
            put("parkLat", pLat); put("parkLon", pLon); put("parkAddr", pAddr); put("parkNote", pNote)
            put("city", mwv.cityName); put("weatherTemp", mwv.weatherTemp); put("weatherFeels", mwv.weatherFeels)
            put("weatherHumidity", mwv.weatherHumidity); put("weatherWind", mwv.weatherWind); put("weatherCode", mwv.weatherCode); put("weatherDesc", mwv.weatherDesc)
            put("voiceState", mwv.voiceState); put("autoListen", mwv.autoListen); put("lastTranscript", mwv.lastTranscript); put("lastAiReply", mwv.lastAiReply)
            put("pendingTab", mwv.pendingTab); put("pendingUrl", mwv.pendingUrl); put("pendingActionId", mwv.pendingActionId)
            put("pendingUiCmd", mwv.pendingUiCmd); put("pendingUiCmdId", mwv.pendingUiCmdId)
            put("ytPlayVideoId", mwv.ytPlayVideoId); put("ytPlayVideoUrl", mwv.ytPlayVideoUrl); put("ytPlayTitle", mwv.ytPlayTitle); put("ytPlayActionId", mwv.ytPlayActionId)
            put("ytCloseActionId", mwv.ytCloseActionId); put("tvPlayId", mwv.tvPlayId); put("tvPlayName", mwv.tvPlayName)
            put("tvPlayUrl", mwv.tvPlayUrl); put("tvPlayLogo", mwv.tvPlayLogo); put("tvPlayActionId", mwv.tvPlayActionId)
            put("aaConnected", isAaConnected()); put("phoneConnected", isPhoneConnected())
            put("aaCurrentUrl", aaCurrentUrl); put("aaAutoSync", aaAutoSyncEnabled)
            put("extMedia", try { JSONObject(extMediaJson) } catch (_: Exception) { JSONObject().put("active", false) })
            put("extMediaSource", extMediaSource); put("extMediaTs", extMediaUpdatedMs)
            put("volumePct", if (musicVolumePct >= 0) musicVolumePct else currentMusicVolumePct(this@BridgeService))
            put("prefsVersion", currentPrefsVersion()); put("syncSeq", currentSyncSeq())
            put("syncEvents", getSyncEventsSince(sinceSeq, client))
        }
    }
}
