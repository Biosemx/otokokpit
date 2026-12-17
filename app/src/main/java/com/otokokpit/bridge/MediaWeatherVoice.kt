package com.otokokpit.bridge

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.datasource.DefaultHttpDataSource
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale
import java.util.concurrent.ExecutorService
import kotlin.math.roundToInt

class MediaWeatherVoice(
    private val context: Context,
    private val mainHandler: Handler,
    private val pool: ExecutorService,
    private val aiBrain: AiBrain,
    private val getObdStats: () -> Triple<Int, Int, String>
) : TextToSpeech.OnInitListener {

    data class RadioStation(val id: String, val name: String, val urls: List<String>, val color: String)

    val stations = listOf(
        RadioStation("powerturk", "PowerTürk", listOf(
            "https://listen.powerapp.com.tr/powerturk/mpeg/icecast.audio",
            "https://listen.powerapp.com.tr/powerturk/abr/powerturk/128/playlist.m3u8"
        ), "#E11D48"),
        RadioStation("powerfm", "Power FM", listOf(
            "https://listen.powerapp.com.tr/powerfm/mpeg/icecast.audio",
            "https://listen.powerapp.com.tr/powerfm/abr/powerfm/128/playlist.m3u8"
        ), "#DB2777"),
        RadioStation("superfm", "Süper FM", listOf(
            "https://playerservices.streamtheworld.com/api/livestream-redirect/SUPER_FM.mp3",
            "https://playerservices.streamtheworld.com/api/livestream-redirect/SUPER_FMAAC.aac"
        ), "#DC2626"),
        RadioStation("joyturk", "JoyTürk", listOf(
            "https://playerservices.streamtheworld.com/api/livestream-redirect/JOY_TURK.mp3",
            "https://playerservices.streamtheworld.com/api/livestream-redirect/JOY_TURKAAC.aac"
        ), "#F59E0B"),
        RadioStation("metrofm", "Metro FM", listOf(
            "https://playerservices.streamtheworld.com/api/livestream-redirect/METRO_FM.mp3",
            "https://playerservices.streamtheworld.com/api/livestream-redirect/METRO_FMAAC.aac"
        ), "#2563EB"),
        RadioStation("slowturk", "Slow Türk", listOf(
            "https://r3.rocketcdn.com/slowturk/abr/playlist.m3u8",
            "https://radyo.dogannet.tv/slowturk",
            "https://radyo.duhnet.tv/slowturk"
        ), "#7C3AED"),
        RadioStation("trtfm", "TRT FM", listOf(
            "https://trt.radyotvonline.net/trtfm",
            "https://radio-trtfm.live.trt.com.tr/master.m3u8"
        ), "#0284C7"),
        RadioStation("kafaradyo", "Kafa Radyo", listOf(
            "https://moondigitalmaster.radyotvonline.net/kafaradyo/playlist.m3u8",
            "http://37.247.98.17/;stream.mp3"
        ), "#059669"),
        RadioStation("voyage", "Radyo Voyage", listOf(
            "https://ssldyg.radyotvonline.com/pozitif/smil:voyage.smil/playlist.m3u8",
            "http://voyagewmp.radyotvonline.com/"
        ), "#0D9488"),
        RadioStation("radyo2000", "Radyo 2000", listOf(
            "http://stream.taksimbilisim.com:8004/;stream.mp3",
            "https://vofile.ru/turkey/radyo2000_90_6/icecast.audio",
            "https://vofile.ru/turkey/radyo2000_90_6/playlist.m3u8"
        ), "#B45309"),
        RadioStation("istanbulfm", "İstanbul FM", listOf(
            "https://stream2.rtvtakip.com:7000/stream?icy=http",
            "http://45.32.154.169:9300/;"
        ), "#4F46E5")
    )

    @Volatile var activeRadioId = ""
    @Volatile var activeRadioName = "Seçilmedi"
    @Volatile var radioPlaying = false

    @Volatile var cityName = "Konum aranıyor..."
    @Volatile var weatherTemp = "--"
    @Volatile var weatherFeels = "--"
    @Volatile var weatherHumidity = "--"
    @Volatile var weatherWind = "--"
    @Volatile var weatherCode = 0
    @Volatile var weatherDesc = "Güncelleniyor..."

    @Volatile var voiceState = "idle"
    @Volatile var autoListen = false
    @Volatile var lastTranscript = ""
    @Volatile var lastAiReply = ""
    @Volatile var pendingTab = 0
    @Volatile var pendingUrl = ""
    @Volatile var pendingActionId = 0L

    private var tts: TextToSpeech? = TextToSpeech(context, this)
    private var ttsReady = false
    private var exoPlayer: ExoPlayer? = null
    private var currentStation: RadioStation? = null
    private var currentUrlIdx = 0
    private var speechRecognizer: SpeechRecognizer? = null
    private var isAutoSession = false

    @Volatile private var lat = 41.0082
    @Volatile private var lon = 28.9784
    @Volatile private var lastWeatherFetch = 0L
    private val locationListener = LocationListener { loc -> updateLocation(loc) }

    private fun hasPerm(p: String) = context.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            tts?.language = Locale("tr", "TR")
            ttsReady = true
        }
    }

    fun speak(text: String) {
        if (ttsReady && text.isNotEmpty()) {
            tts?.speak(text, TextToSpeech.QUEUE_FLUSH, null, "oto_${System.currentTimeMillis()}")
        }
    }

    @OptIn(UnstableApi::class)
    private fun ensurePlayer(): ExoPlayer {
        exoPlayer?.let { return it }
        val httpFactory = DefaultHttpDataSource.Factory()
            .setUserAgent("Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36")
            .setConnectTimeoutMs(10000)
            .setReadTimeoutMs(15000)
            .setAllowCrossProtocolRedirects(true)
        val audioAttrs = AudioAttributes.Builder()
            .setUsage(C.USAGE_MEDIA)
            .setContentType(C.AUDIO_CONTENT_TYPE_MUSIC)
            .build()
        val player = ExoPlayer.Builder(context)
            .setMediaSourceFactory(DefaultMediaSourceFactory(context).setDataSourceFactory(httpFactory))
            .setAudioAttributes(audioAttrs, true)
            .setHandleAudioBecomingNoisy(true)
            .setWakeMode(C.WAKE_MODE_NETWORK)
            .build()
        player.addListener(object : Player.Listener {
            override fun onPlaybackStateChanged(playbackState: Int) {
                if (playbackState == Player.STATE_READY && player.playWhenReady) {
                    activeRadioName = currentStation?.name ?: "Çalıyor"
                    radioPlaying = true
                }
            }
            override fun onPlayerError(error: PlaybackException) {
                val st = currentStation
                if (st != null && currentUrlIdx + 1 < st.urls.size) {
                    currentUrlIdx++
                    activeRadioName = "${st.name} (Yedek deneniyor...)"
                    startCurrentUrl()
                } else {
                    activeRadioName = "${st?.name ?: "Radyo"} (Yayın hatası)"
                    radioPlaying = false
                }
            }
        })
        exoPlayer = player
        return player
    }

    fun playRadio(id: String) {
        val station = stations.firstOrNull { it.id == id } ?: stations.first()
        mainHandler.post {
            currentStation = station
            currentUrlIdx = 0
            activeRadioId = station.id
            activeRadioName = "${station.name} (Bağlanıyor...)"
            radioPlaying = true
            startCurrentUrl()
        }
    }

    private fun startCurrentUrl() {
        val st = currentStation ?: return
        val url = st.urls.getOrNull(currentUrlIdx) ?: return
        try {
            val player = ensurePlayer()
            player.volume = 1.0f
            player.setMediaItem(MediaItem.fromUri(url))
            player.prepare()
            player.playWhenReady = true
        } catch (_: Exception) {
            activeRadioName = "${st.name} (Açılamadı)"
            radioPlaying = false
        }
    }

    fun stopRadio() {
        mainHandler.post {
            try {
                exoPlayer?.stop()
                exoPlayer?.clearMediaItems()
            } catch (_: Exception) {}
            radioPlaying = false
            activeRadioId = ""
            activeRadioName = "Durduruldu"
        }
    }

    @SuppressLint("MissingPermission")
    fun startLocationUpdates() {
        mainHandler.post {
            try {
                if (!hasPerm(Manifest.permission.ACCESS_FINE_LOCATION) && !hasPerm(Manifest.permission.ACCESS_COARSE_LOCATION)) {
                    cityName = "Konum İzni Yok"
                    pool.execute { fetchWeatherAndCity(true) }
                    return@post
                }
                val lm = context.getSystemService(Context.LOCATION_SERVICE) as LocationManager
                val last = lm.getLastKnownLocation(LocationManager.GPS_PROVIDER)
                    ?: lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER)
                if (last != null) updateLocation(last) else pool.execute { fetchWeatherAndCity(true) }
                if (lm.isProviderEnabled(LocationManager.GPS_PROVIDER)) {
                    lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 45000L, 250f, locationListener, Looper.getMainLooper())
                }
                if (lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER)) {
                    lm.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 60000L, 400f, locationListener, Looper.getMainLooper())
                }
            } catch (_: Exception) {
                pool.execute { fetchWeatherAndCity(true) }
            }
        }
    }

    private fun updateLocation(loc: Location) {
        lat = loc.latitude; lon = loc.longitude
        if (System.currentTimeMillis() - lastWeatherFetch > 120000L) pool.execute { fetchWeatherAndCity(false) }
    }

    fun fetchWeatherAndCity(force: Boolean) {
        if (!force && System.currentTimeMillis() - lastWeatherFetch < 60000L) return
        lastWeatherFetch = System.currentTimeMillis()
        try {
            val wUrl = "https://api.open-meteo.com/v1/forecast?latitude=$lat&longitude=$lon&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto"
            val cur = JSONObject(httpGet(wUrl)).getJSONObject("current")
            weatherTemp = cur.getDouble("temperature_2m").roundToInt().toString()
            weatherFeels = cur.getDouble("apparent_temperature").roundToInt().toString()
            weatherHumidity = cur.getInt("relative_humidity_2m").toString()
            weatherWind = cur.getDouble("wind_speed_10m").roundToInt().toString()
            weatherCode = cur.getInt("weather_code")
            weatherDesc = decodeWmoTr(weatherCode)
        } catch (_: Exception) {}
        try {
            val gUrl = "https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=$lat&longitude=$lon&localityLanguage=tr"
            val gJson = JSONObject(httpGet(gUrl))
            val loc = gJson.optString("locality", "")
            val city = gJson.optString("city", "").ifEmpty { gJson.optString("principalSubdivision", "") }
            val parts = ArrayList<String>()
            if (loc.isNotEmpty()) parts.add(loc)
            if (city.isNotEmpty() && city != loc) parts.add(city)
            if (parts.isNotEmpty()) cityName = parts.joinToString(", ")
        } catch (_: Exception) {}
    }

    private fun httpGet(urlStr: String): String {
        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply { connectTimeout = 6000; readTimeout = 6000 }
        return conn.inputStream.bufferedReader().use { it.readText() }
    }

    private fun decodeWmoTr(code: Int): String = when (code) {
        0 -> "Açık / Güneşli"; 1, 2 -> "Az Bulutlu"; 3 -> "Çok Bulutlu"; 45, 48 -> "Sisli"
        51, 53, 55 -> "Çiseleyen Yağmur"; 61, 63, 65 -> "Yağmurlu"; 71, 73, 75 -> "Kar Yağışlı"
        80, 81, 82 -> "Sağanak Yağışlı"; 95, 96, 99 -> "Fırtınalı"; else -> "Parçalı Bulutlu"
    }

    fun setAutoListenMode(enabled: Boolean) {
        autoListen = enabled
        mainHandler.post {
            if (enabled) startVoiceRecognition(true)
            else {
                try { speechRecognizer?.cancel() } catch (_: Exception) {}
                exoPlayer?.volume = 1.0f
                voiceState = "idle"
            }
        }
    }

    fun startVoiceRecognition(fromAuto: Boolean = false) {
        mainHandler.post {
            if (!hasPerm(Manifest.permission.RECORD_AUDIO) || !SpeechRecognizer.isRecognitionAvailable(context)) {
                voiceState = "error"; autoListen = false
                lastTranscript = "Mikrofon veya Google ses servisi yok"
                return@post
            }
            if (fromAuto && !autoListen) return@post
            isAutoSession = fromAuto
            if (!fromAuto && radioPlaying) exoPlayer?.volume = 0.08f
            try {
                speechRecognizer?.destroy()
                speechRecognizer = SpeechRecognizer.createSpeechRecognizer(context).apply {
                    setRecognitionListener(object : RecognitionListener {
                        override fun onReadyForSpeech(params: Bundle?) { voiceState = if (fromAuto) "auto" else "listening" }
                        override fun onBeginningOfSpeech() {}
                        override fun onRmsChanged(rmsdB: Float) {}
                        override fun onBufferReceived(buffer: ByteArray?) {}
                        override fun onEndOfSpeech() { if (!fromAuto) voiceState = "processing" }
                        override fun onError(error: Int) {
                            exoPlayer?.volume = 1.0f
                            voiceState = "idle"
                            if (autoListen) {
                                mainHandler.postDelayed({ if (autoListen) startVoiceRecognition(true) }, 900L)
                            } else {
                                lastTranscript = "Anlaşılamadı (Kod: $error)"
                            }
                        }
                        override fun onResults(results: Bundle?) {
                            exoPlayer?.volume = 1.0f
                            voiceState = "idle"
                            val spoken = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull() ?: ""
                            if (isAutoSession) {
                                val low = spoken.lowercase(Locale("tr", "TR"))
                                if (low.contains("kral") || low.contains("kıral")) {
                                    val cleaned = low.replace("kıral", "").replace("kral", "").trim()
                                    lastTranscript = spoken
                                    if (cleaned.isEmpty()) {
                                        lastAiReply = "Efendim, dinliyorum..."
                                        speak("Efendim")
                                        mainHandler.postDelayed({ if (autoListen) startVoiceRecognition(true) }, 1800L)
                                    } else {
                                        handleSpokenCommand(cleaned)
                                        mainHandler.postDelayed({ if (autoListen) startVoiceRecognition(true) }, 4500L)
                                    }
                                } else if (autoListen) {
                                    mainHandler.postDelayed({ if (autoListen) startVoiceRecognition(true) }, 600L)
                                }
                            } else {
                                lastTranscript = spoken
                                handleSpokenCommand(spoken)
                            }
                        }
                        override fun onPartialResults(partialResults: Bundle?) {}
                        override fun onEvent(eventType: Int, params: Bundle?) {}
                    })
                }
                val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE, "tr-TR")
                    putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
                }
                voiceState = if (fromAuto) "auto" else "listening"
                speechRecognizer?.startListening(intent)
            } catch (_: Exception) {
                exoPlayer?.volume = 1.0f
                voiceState = "idle"
            }
        }
    }

    private fun handleSpokenCommand(text: String) {
        if (text.isBlank()) return
        pool.execute {
            if (aiBrain.hasKey()) {
                val ctx = getObdStats().third
                val res = aiBrain.ask(text, ctx)
                if (res != null) {
                    executeAction(res.action, res.target)
                    lastAiReply = res.reply
                    speak(res.reply)
                    return@execute
                }
            }
            processKeywordCommand(text)
        }
    }

    private fun executeAction(action: String, target: String) {
        when (action) {
            "play_radio" -> {
                pendingTab = 2; pendingUrl = ""; pendingActionId = System.currentTimeMillis()
                playRadio(target)
            }
            "stop_radio" -> stopRadio()
            "tab_obd" -> { pendingTab = 1; pendingUrl = ""; pendingActionId = System.currentTimeMillis() }
            "tab_radio" -> { pendingTab = 2; pendingUrl = ""; pendingActionId = System.currentTimeMillis() }
            "open_youtube" -> { pendingTab = 3; pendingUrl = "https://m.youtube.com"; pendingActionId = System.currentTimeMillis() }
            "open_yt_music" -> { pendingTab = 3; pendingUrl = "https://music.youtube.com"; pendingActionId = System.currentTimeMillis() }
        }
    }

    private fun processKeywordCommand(raw: String) {
        val cmd = raw.lowercase(Locale("tr", "TR"))
        var reply = ""
        when {
            cmd.contains("youtube music") || cmd.contains("müzik") -> { executeAction("open_yt_music", ""); reply = "YouTube Music açılıyor" }
            cmd.contains("youtube") -> { executeAction("open_youtube", ""); reply = "YouTube açılıyor" }
            cmd.contains("kapat") || cmd.contains("durdur") || cmd.contains("sus") -> { stopRadio(); reply = "Radyo durduruldu" }
            cmd.contains("power türk") || cmd.contains("powertürk") -> { executeAction("play_radio", "powerturk"); reply = "PowerTürk açılıyor" }
            cmd.contains("power") -> { executeAction("play_radio", "powerfm"); reply = "Power FM açılıyor" }
            cmd.contains("süper") -> { executeAction("play_radio", "superfm"); reply = "Süper FM açılıyor" }
            cmd.contains("joy") -> { executeAction("play_radio", "joyturk"); reply = "JoyTürk açılıyor" }
            cmd.contains("metro") -> { executeAction("play_radio", "metrofm"); reply = "Metro FM açılıyor" }
            cmd.contains("slow") -> { executeAction("play_radio", "slowturk"); reply = "Slow Türk açılıyor" }
            cmd.contains("trt") -> { executeAction("play_radio", "trtfm"); reply = "TRT FM açılıyor" }
            cmd.contains("kafa") -> { executeAction("play_radio", "kafaradyo"); reply = "Kafa Radyo açılıyor" }
            cmd.contains("voyage") || cmd.contains("voyager") -> { executeAction("play_radio", "voyage"); reply = "Radyo Voyage açılıyor" }
            cmd.contains("2000") || cmd.contains("iki bin") -> { executeAction("play_radio", "radyo2000"); reply = "Radyo 2000 açılıyor" }
            cmd.contains("istanbul") -> { executeAction("play_radio", "istanbulfm"); reply = "İstanbul FM açılıyor" }
            cmd.contains("radyo") -> { executeAction("play_radio", "powerturk"); reply = "Radyo açılıyor" }
            cmd.contains("hava") -> { executeAction("tab_radio", ""); reply = "$cityName hava durumu $weatherDesc, $weatherTemp derece" }
            cmd.contains("sıcaklık") || cmd.contains("hararet") || cmd.contains("hız") || cmd.contains("araç") || cmd.contains("obd") -> {
                val stats = getObdStats()
                executeAction("tab_obd", "")
                reply = "Motor suyu ${stats.first} derece, hızınız ${stats.second} kilometre"
            }
        }
        if (reply.isNotEmpty()) {
            lastAiReply = reply
            speak(reply)
        }
    }

    fun destroy() {
        autoListen = false
        try { exoPlayer?.release() } catch (_: Exception) {}
        exoPlayer = null
        try {
            val lm = context.getSystemService(Context.LOCATION_SERVICE) as LocationManager
            lm.removeUpdates(locationListener)
        } catch (_: Exception) {}
        try { speechRecognizer?.destroy() } catch (_: Exception) {}
        try { tts?.shutdown() } catch (_: Exception) {}
    }
}
