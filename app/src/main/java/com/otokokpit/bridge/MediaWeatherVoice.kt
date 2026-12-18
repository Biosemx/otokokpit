package com.otokokpit.bridge

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.media.AudioManager
import android.media.ToneGenerator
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
    private val radioDir: RadioDirectory,
    private val obd: ObdEngine,
    private val getObdStats: () -> Triple<Int, Int, String>
) : TextToSpeech.OnInitListener {

    private val prefs = context.getSharedPreferences("otokokpit", Context.MODE_PRIVATE)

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
    @Volatile var autoListen = prefs.getBoolean("kral_auto", true)
    @Volatile var lastTranscript = ""
    @Volatile var lastAiReply = ""
    @Volatile var pendingTab = 0
    @Volatile var pendingUrl = ""
    @Volatile var pendingActionId = 0L

    private var tts: TextToSpeech? = TextToSpeech(context, this)
    private var ttsReady = false
    private var exoPlayer: ExoPlayer? = null
    private var currentStation: RadioDirectory.RadioStation? = null
    private var candidateUrls: List<String> = emptyList()
    private var currentUrlIdx = 0
    private var triedLiveLookup = false
    private var speechRecognizer: SpeechRecognizer? = null
    private var wakeEngine: WakeWordEngine? = null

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
            .setConnectTimeoutMs(8000).setReadTimeoutMs(12000).setAllowCrossProtocolRedirects(true)
        val audioAttrs = AudioAttributes.Builder().setUsage(C.USAGE_MEDIA).setContentType(C.AUDIO_CONTENT_TYPE_MUSIC).build()
        val player = ExoPlayer.Builder(context)
            .setMediaSourceFactory(DefaultMediaSourceFactory(context).setDataSourceFactory(httpFactory))
            .setAudioAttributes(audioAttrs, true).setHandleAudioBecomingNoisy(true).setWakeMode(C.WAKE_MODE_NETWORK).build()
        player.addListener(object : Player.Listener {
            override fun onPlaybackStateChanged(playbackState: Int) {
                if (playbackState == Player.STATE_READY && player.playWhenReady) {
                    val st = currentStation; val okUrl = candidateUrls.getOrNull(currentUrlIdx)
                    if (st != null && okUrl != null) {
                        activeRadioName = st.name; radioPlaying = true
                        pool.execute { radioDir.saveWorkingUrl(st.id, okUrl) }
                    }
                }
            }
            override fun onPlayerError(error: PlaybackException) {
                val st = currentStation ?: return
                if (currentUrlIdx + 1 < candidateUrls.size) {
                    currentUrlIdx++; activeRadioName = "${st.name} (Alternatif ${currentUrlIdx + 1}...)"; startCurrentUrl()
                } else if (!triedLiveLookup) {
                    triedLiveLookup = true; activeRadioName = "${st.name} (Canlı adres aranıyor...)"
                    pool.execute {
                        val live = radioDir.fetchLiveUrlsFromApi(st).map { radioDir.resolvePlsOrM3u(it) }.filter { it !in candidateUrls }
                        mainHandler.post {
                            if (currentStation?.id == st.id && live.isNotEmpty()) { candidateUrls = live; currentUrlIdx = 0; startCurrentUrl() }
                            else if (currentStation?.id == st.id) { activeRadioName = "${st.name} (Bağlanamadı)"; radioPlaying = false }
                        }
                    }
                } else { activeRadioName = "${st.name} (Bağlanamadı)"; radioPlaying = false }
            }
        })
        exoPlayer = player
        return player
    }
fun playRadio(id: String) {
        val st = radioDir.stations.firstOrNull { it.id == id } ?: radioDir.stations.first()
        currentStation = st; activeRadioId = st.id
        activeRadioName = "${st.name} (Bağlanıyor...)"; radioPlaying = true; triedLiveLookup = false
        pool.execute {
            val resolved = radioDir.getUrlsFor(st).map { radioDir.resolvePlsOrM3u(it) }.distinct()
            mainHandler.post {
                if (currentStation?.id != st.id) return@post
                candidateUrls = resolved; currentUrlIdx = 0; startCurrentUrl()
            }
        }
    }

    private fun startCurrentUrl() {
        val st = currentStation ?: return
        val url = candidateUrls.getOrNull(currentUrlIdx) ?: return
        try {
            val player = ensurePlayer()
            player.volume = 1.0f; player.setMediaItem(MediaItem.fromUri(url)); player.prepare(); player.playWhenReady = true
        } catch (_: Exception) { activeRadioName = "${st.name} (Açılamadı)"; radioPlaying = false }
    }

    fun stopRadio() {
        mainHandler.post {
            currentStation = null
            try { exoPlayer?.stop(); exoPlayer?.clearMediaItems() } catch (_: Exception) {}
            radioPlaying = false; activeRadioId = ""; activeRadioName = "Durduruldu"
        }
    }

    fun refreshAllRadios() {
        if (!radioPlaying) activeRadioName = "Canlı linkler taranıyor..."
        pool.execute {
            val count = radioDir.refreshAll()
            if (!radioPlaying) activeRadioName = "$count kanal güncellendi ✓"
            speak("$count radyo kanalı güncellendi")
        }
    }

    // ============ GETZ 1.5 VGT TESHIS & GEMINI YORUMU ============
    fun onObdDiagComplete(type: String, summary: String) {
        when (type) {
            "SCAN_VOICE" -> {
                pendingTab = 4; pendingUrl = ""; pendingActionId = System.currentTimeMillis()
                if (obd.dtcList.isEmpty()) {
                    lastAiReply = "Arıza kodu bulunamadı, motor beyni temiz."
                    speak(lastAiReply)
                    resumeWakeAfterDelay(1500L)
                } else if (aiBrain.hasKey()) {
                    explainWithAi("dtc")
                } else {
                    val txt = obd.dtcList.joinToString(". ") { "${it.code}: ${it.desc}" }
                    lastAiReply = txt; speak(txt); resumeWakeAfterDelay(1500L)
                }
            }
            "HEALTH_VOICE" -> {
                pendingTab = 4; pendingUrl = ""; pendingActionId = System.currentTimeMillis()
                if (aiBrain.hasKey()) {
                    explainWithAi("health")
                } else {
                    val txt = "Getz test sonucu: Akü ${"%.1f".format(Locale.US, obd.voltage)} volt, su ${obd.coolantTemp} derece, turbo basınç ${obd.mapKpa} kilopaskal, yakıt rayı ${obd.railBar} bar."
                    lastAiReply = txt; speak(txt); resumeWakeAfterDelay(1500L)
                }
            }
            "CLEAR_VOICE", "CLEAR_DENIED", "ERROR" -> {
                lastAiReply = summary
                speak(summary)
                resumeWakeAfterDelay(1500L)
            }
        }
    }

    fun explainWithAi(mode: String) {
        pool.execute {
            if (!aiBrain.hasKey()) {
                val msg = "Lütfen önce telefon uygulamasından Gemini API anahtarını kaydedin."
                lastAiReply = msg; speak(msg); return@execute
            }
            lastAiReply = "Gemini verileri inceliyor..."
            val prompt = if (mode == "health") {
                "Şu anki 2006 Hyundai Getz 1.5 CRDi VGT canlı sensör verilerini (Turbo MAP, Yakıt Ray Basıncı bar, MAF, Emme Havası, Akü Voltajı, Su Sıcaklığı, MIL lambası) değerlendir; sağlıklı olup olmadığını sürücüye kısaca söyle."
            } else {
                if (obd.dtcList.isEmpty()) "Motor ECU'sunda kayıtlı arıza kodu görünmüyor, sürücüye kısaca durumu özetle."
                else "Okunan arıza kodlarını 2006 Hyundai Getz 1.5 CRDi VGT (D4FA) motoru için en olası sebepleri ve ne yapılması gerektiğiyle kısaca açıkla."
            }
            val res = aiBrain.ask(prompt, getObdStats().third)
            if (res != null) {
                lastAiReply = res.reply; speak(res.reply)
            } else {
                lastAiReply = "Gemini yanıt veremedi (İnternet/Anahtar kontrol)."
                speak("Gemini şu an yanıt veremedi.")
            }
            resumeWakeAfterDelay(1500L)
        }
    }

    @SuppressLint("MissingPermission")
    fun startLocationUpdates() {
        if (autoListen) setAutoListenMode(true)
        mainHandler.post {
            try {
                if (!hasPerm(Manifest.permission.ACCESS_FINE_LOCATION) && !hasPerm(Manifest.permission.ACCESS_COARSE_LOCATION)) {
                    cityName = "Konum İzni Yok"; pool.execute { fetchWeatherAndCity(true) }; return@post
                }
                val lm = context.getSystemService(Context.LOCATION_SERVICE) as LocationManager
                val last = lm.getLastKnownLocation(LocationManager.GPS_PROVIDER) ?: lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER)
                if (last != null) updateLocation(last) else pool.execute { fetchWeatherAndCity(true) }
                if (lm.isProviderEnabled(LocationManager.GPS_PROVIDER)) lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 45000L, 250f, locationListener, Looper.getMainLooper())
                if (lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER)) lm.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 60000L, 400f, locationListener, Looper.getMainLooper())
            } catch (_: Exception) { pool.execute { fetchWeatherAndCity(true) } }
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
            weatherCode = cur.getInt("weather_code"); weatherDesc = decodeWmoTr(weatherCode)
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
        prefs.edit().putBoolean("kral_auto", enabled).apply()
        if (enabled) {
            if (wakeEngine == null) {
                wakeEngine = WakeWordEngine(
                    context = context,
                    onStatus = { msg -> lastAiReply = msg },
                    onWakeDetected = { mainHandler.post { onKralWakeTriggered() } }
                )
            }
            wakeEngine?.start()
        } else {
            wakeEngine?.stop()
            mainHandler.post {
                try { speechRecognizer?.cancel() } catch (_: Exception) {}
                exoPlayer?.volume = 1.0f; voiceState = "idle"
            }
        }
    }
private fun onKralWakeTriggered() {
        if (radioPlaying) exoPlayer?.volume = 0.08f
        lastTranscript = "Kral algılandı..."; lastAiReply = "Sizi dinliyorum..."
        try { ToneGenerator(AudioManager.STREAM_NOTIFICATION, 75).startTone(ToneGenerator.TONE_PROP_BEEP, 130) } catch (_: Exception) {}
        mainHandler.postDelayed({ startSingleCommandCapture() }, 200L)
    }

    fun startVoiceRecognition(fromAuto: Boolean = false) {
        wakeEngine?.pause()
        mainHandler.post {
            if (radioPlaying) exoPlayer?.volume = 0.08f
            startSingleCommandCapture()
        }
    }

    private fun startSingleCommandCapture() {
        if (!hasPerm(Manifest.permission.RECORD_AUDIO) || !SpeechRecognizer.isRecognitionAvailable(context)) {
            voiceState = "error"; lastTranscript = "Mikrofon veya Google ses servisi yok"; resumeWakeAfterDelay(500L); return
        }
        try {
            speechRecognizer?.destroy()
            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(context).apply {
                setRecognitionListener(object : RecognitionListener {
                    override fun onReadyForSpeech(params: Bundle?) { voiceState = "listening" }
                    override fun onBeginningOfSpeech() {}
                    override fun onRmsChanged(rmsdB: Float) {}
                    override fun onBufferReceived(buffer: ByteArray?) {}
                    override fun onEndOfSpeech() { voiceState = "processing" }
                    override fun onError(error: Int) {
                        exoPlayer?.volume = 1.0f; voiceState = "idle"; lastTranscript = "Komut algılanmadı"; resumeWakeAfterDelay(600L)
                    }
                    override fun onResults(results: Bundle?) {
                        voiceState = "idle"
                        val spoken = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull() ?: ""
                        lastTranscript = spoken; handleSpokenCommand(spoken)
                    }
                    override fun onPartialResults(partialResults: Bundle?) {}
                    override fun onEvent(eventType: Int, params: Bundle?) {}
                })
            }
            val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_LANGUAGE, "tr-TR"); putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
            }
            voiceState = "listening"; speechRecognizer?.startListening(intent)
        } catch (_: Exception) {
            exoPlayer?.volume = 1.0f; voiceState = "idle"; resumeWakeAfterDelay(600L)
        }
    }

    private fun resumeWakeAfterDelay(ms: Long) {
        if (!autoListen) return
        mainHandler.postDelayed({
            if (tts?.isSpeaking == true) resumeWakeAfterDelay(800L)
            else { exoPlayer?.volume = 1.0f; if (autoListen) wakeEngine?.resume() }
        }, ms)
    }

    private fun handleSpokenCommand(text: String) {
        if (text.isBlank()) { exoPlayer?.volume = 1.0f; resumeWakeAfterDelay(400L); return }
        pool.execute {
            val cleaned = text.replace(Regex("\\b(kral|kıral)\\b", RegexOption.IGNORE_CASE), "").trim()
            val query = cleaned.ifEmpty { text }
            if (aiBrain.hasKey()) {
                val res = aiBrain.ask(query, getObdStats().third)
                if (res != null) {
                    executeAction(res.action, res.target)
                    lastAiReply = res.reply
                    if (res.action !in listOf("scan_dtc", "health_test", "clear_dtc")) {
                        speak(res.reply)
                        resumeWakeAfterDelay(1500L)
                    }
                    return@execute
                }
            }
            processKeywordCommand(query)
        }
    }

    private fun executeAction(action: String, target: String) {
        when (action) {
            "play_radio" -> { pendingTab = 2; pendingUrl = ""; pendingActionId = System.currentTimeMillis(); playRadio(target) }
            "stop_radio" -> stopRadio()
            "tab_obd" -> { pendingTab = 1; pendingUrl = ""; pendingActionId = System.currentTimeMillis() }
            "tab_radio" -> { pendingTab = 2; pendingUrl = ""; pendingActionId = System.currentTimeMillis() }
            "tab_diag" -> { pendingTab = 4; pendingUrl = ""; pendingActionId = System.currentTimeMillis() }
            "open_youtube" -> { pendingTab = 3; pendingUrl = "https://m.youtube.com"; pendingActionId = System.currentTimeMillis() }
            "open_yt_music" -> { pendingTab = 3; pendingUrl = "https://music.youtube.com"; pendingActionId = System.currentTimeMillis() }
            "scan_dtc" -> { pendingTab = 4; pendingUrl = ""; pendingActionId = System.currentTimeMillis(); obd.requestDiag("SCAN", true) }
            "explain_dtc" -> { pendingTab = 4; pendingUrl = ""; pendingActionId = System.currentTimeMillis() }
            "health_test" -> { pendingTab = 4; pendingUrl = ""; pendingActionId = System.currentTimeMillis(); obd.requestDiag("HEALTH", true) }
            "clear_dtc" -> { pendingTab = 4; pendingUrl = ""; pendingActionId = System.currentTimeMillis(); obd.requestDiag("CLEAR", true) }
        }
    }

    private fun processKeywordCommand(raw: String) {
        val cmd = raw.lowercase(Locale("tr", "TR"))
        var reply = ""
        when {
            cmd.contains("kod") && cmd.contains("sil") -> { executeAction("clear_dtc", ""); return }
            cmd.contains("arıza") && (cmd.contains("açıkla") || cmd.contains("yorum")) -> { executeAction("explain_dtc", ""); explainWithAi("dtc"); return }
            cmd.contains("arıza") || cmd.contains("tarama") || cmd.contains("hata kod") -> { executeAction("scan_dtc", ""); return }
            cmd.contains("test") || cmd.contains("vgt") || cmd.contains("sağlık") -> { executeAction("health_test", ""); return }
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
            cmd.contains("best") -> { executeAction("play_radio", "bestfm"); reply = "Best FM açılıyor" }
            cmd.contains("alem") -> { executeAction("play_radio", "alemfm"); reply = "Alem FM açılıyor" }
            cmd.contains("kral pop") || cmd.contains("pop") -> { executeAction("play_radio", "kralpop"); reply = "Kral Pop açılıyor" }
            cmd.contains("fenomen") -> { executeAction("play_radio", "fenomen"); reply = "Radyo Fenomen açılıyor" }
            cmd.contains("voyage") || cmd.contains("voyager") -> { executeAction("play_radio", "voyage"); reply = "Voyage açılıyor" }
            cmd.contains("2000") || cmd.contains("iki bin") -> { executeAction("play_radio", "radyo2000"); reply = "Radyo 2000 açılıyor" }
            cmd.contains("istanbul") -> { executeAction("play_radio", "istanbulfm"); reply = "İstanbul FM açılıyor" }
            cmd.contains("radyo") -> { executeAction("play_radio", "powerturk"); reply = "Radyo açılıyor" }
            cmd.contains("hava") -> { executeAction("tab_radio", ""); reply = "$cityName hava durumu $weatherDesc, $weatherTemp derece" }
            cmd.contains("sıcaklık") || cmd.contains("hararet") || cmd.contains("hız") || cmd.contains("araç") || cmd.contains("obd") -> {
                val stats = getObdStats(); executeAction("tab_obd", "")
                reply = "Motor suyu ${stats.first} derece, hızınız ${stats.second} kilometre"
            }
        }
        if (reply.isNotEmpty()) { lastAiReply = reply; speak(reply) }
        resumeWakeAfterDelay(1500L)
    }

    fun destroy() {
        autoListen = false; wakeEngine?.stop()
        try { exoPlayer?.release() } catch (_: Exception) {}
        exoPlayer = null
        try { (context.getSystemService(Context.LOCATION_SERVICE) as LocationManager).removeUpdates(locationListener) } catch (_: Exception) {}
        try { speechRecognizer?.destroy() } catch (_: Exception) {}
        try { tts?.shutdown() } catch (_: Exception) {}
    }
}