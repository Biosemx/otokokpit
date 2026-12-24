package com.otokokpit.bridge

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.ToneGenerator
import android.os.Build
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
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.concurrent.CopyOnWriteArrayList
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.math.roundToInt

class MediaWeatherVoice(
    private val context: Context,
    private val mainHandler: Handler,
    private val pool: ExecutorService,
    private val aiBrain: AiBrain,
    private val radioDir: RadioDirectory,
    private val tvDir: TvDirectory,
    private val eqManager: AudioEqManager,
    private val obd: ObdEngine,
    private val ytEngine: YouTubeEngine,
    private val getObdStats: () -> Triple<Int, Int, String>,
    private val onAppControl: (cmd: String, value: String) -> Unit
) : TextToSpeech.OnInitListener {

    private val prefs = context.getSharedPreferences("otokokpit", Context.MODE_PRIVATE)
    private val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
    private val speakExecutor = Executors.newSingleThreadExecutor()
    private val speakingActive = AtomicBoolean(false)
    @Volatile private var autoGreetedThisRun = false
    @Volatile private var speechToken = 0L

    @Volatile var activeMediaType = "none"
    @Volatile var activeRadioId = ""
    @Volatile var activeRadioName = "Seçilmedi"
    @Volatile var activeMediaSub = ""
    @Volatile var activeMediaLogo = ""
    @Volatile var activeMediaUrl = ""
    @Volatile var radioPlaying = false

    @Volatile var lat = 0.0
    @Volatile var lon = 0.0
    @Volatile var hasRealGps = false
    @Volatile var cityName = "Konum alınıyor..."
    @Volatile var weatherTemp = "--"
    @Volatile var weatherFeels = "--"
    @Volatile var weatherHumidity = "--"
    @Volatile var weatherWind = "--"
    @Volatile var weatherCode = 0
    @Volatile var weatherDesc = "Bekleniyor..."

    @Volatile var voiceState = "idle"
    @Volatile var autoListen = prefs.getBoolean("kral_auto", true)
    @Volatile var lastTranscript = ""
    @Volatile var lastAiReply = ""
    @Volatile var pendingTab = 0
    @Volatile var pendingUrl = ""
    @Volatile var pendingActionId = 0L
    @Volatile var pendingUiCmd = ""
    @Volatile var pendingUiCmdId = 0L

    @Volatile var ytPlayVideoId = ""
    @Volatile var ytPlayVideoUrl = ""
    @Volatile var ytPlayTitle = ""
    @Volatile var ytPlayActionId = 0L
    @Volatile var ytCloseActionId = 0L
    @Volatile var tvPlayId = ""
    @Volatile var tvPlayName = ""
    @Volatile var tvPlayUrl = ""
    @Volatile var tvPlayLogo = ""
    @Volatile var tvPlayActionId = 0L

    private var tts: TextToSpeech? = TextToSpeech(context, this)
    private var ttsReady = false
    private var exoPlayer: ExoPlayer? = null
    private var currentStation: RadioDirectory.RadioStation? = null
    private var candidateUrls: List<String> = emptyList()
    private var currentUrlIdx = 0
    private var triedLiveLookup = false
    private var wakeEngine: WakeWordEngine? = null
    private var locationRegistered = false
    private val captureBusy = AtomicBoolean(false)
    @Volatile private var lastWeatherFetch = 0L
    private val pendingFixCallbacks = CopyOnWriteArrayList<(Double, Double) -> Unit>()
    private val locationListener = LocationListener { loc -> updateLocation(loc) }

    private var speechRecognizer: SpeechRecognizer? = null
    private var duckFocusReq: AudioFocusRequest? = null
    private val dummyFocusListener = AudioManager.OnAudioFocusChangeListener {}
    @Volatile private var lastPartialSpoken = ""
    @Volatile private var userMuted = false
    @Volatile private var userVolPct = 100
    @Volatile private var voicePauseActive = false
    @Volatile private var pausedNativeForVoice = false
    @Volatile private var pausedTvForVoice = false
    @Volatile private var pausedExtPhoneForVoice = false
    @Volatile private var pausedExtAaForVoice = false
    @Volatile private var skipAutoResumeOnce = false

    private fun targetExoVolume(): Float {
        if (userMuted || userVolPct <= 0) return 0f
        return if (BridgeService.aaCarConnected || BridgeService.isAaConnected()) {
            (userVolPct / 100f).coerceIn(0f, 1f)
        } else {
            1.0f
        }
    }

    fun setUserMuted(muted: Boolean) {
        userMuted = muted
        mainHandler.post {
            try {
                if (!voicePauseActive) {
                    exoPlayer?.volume = targetExoVolume()
                }
            } catch (_: Exception) {}
        }
    }

    fun setUserVolumePct(pct: Int) {
        val clamped = pct.coerceIn(0, 100)
        userVolPct = clamped
        userMuted = (clamped == 0)
        mainHandler.post {
            try {
                if (!voicePauseActive) {
                    exoPlayer?.volume = targetExoVolume()
                }
            } catch (_: Exception) {}
        }
    }

    fun cancelVoiceAutoResume() {
        skipAutoResumeOnce = true
        pausedNativeForVoice = false
        pausedTvForVoice = false
        pausedExtPhoneForVoice = false
        pausedExtAaForVoice = false
    }

    fun pauseNativeMedia() {
        cancelVoiceAutoResume()
        mainHandler.post {
            try { exoPlayer?.pause() } catch (_: Exception) {}
            radioPlaying = false
            BridgeService.notifyCarUiChanged()
        }
    }

    fun resumeNativeMedia() {
        cancelVoiceAutoResume()
        mainHandler.post {
            val p = exoPlayer
            if (p != null && p.mediaItemCount > 0) {
                try {
                    p.volume = targetExoVolume()
                    p.playWhenReady = true
                    p.play()
                    radioPlaying = true
                } catch (_: Exception) {}
                BridgeService.notifyCarUiChanged()
            } else if (activeRadioId.isNotEmpty() && activeMediaType == "radio" && activeMediaUrl.isNotEmpty()) {
                playRadioUrl(activeRadioId, activeRadioName, activeMediaUrl, activeMediaLogo, activeMediaSub)
            } else {
                playRadio("powerturk")
            }
        }
    }

    private val listenTimeoutRunnable = Runnable {
        if (captureBusy.get() || voiceState == "preparing" || voiceState == "listening" || voiceState == "processing") {
            val rescued = lastPartialSpoken.trim()
            lastPartialSpoken = ""
            try { speechRecognizer?.cancel() } catch (_: Exception) {}
            captureBusy.set(false)
            if (rescued.length >= 2) {
                voiceState = "processing"
                lastTranscript = rescued
                diagHelper.handleSpoken(rescued, prefs.getBoolean("ai_followup", true))
            } else {
                voiceState = "idle"
                restoreMediaAudio()
                scheduleWakeResume(600L)
            }
        }
    }

    private val resumeRunnable = Runnable {
        if (isAnySpeaking() || speakingActive.get() || captureBusy.get() || voiceState == "preparing" || voiceState == "listening" || voiceState == "processing") {
            scheduleWakeResume(650L)
        } else {
            restoreMediaAudio()
            if (autoListen) {
                wakeEngine?.resume()
                if (wakeEngine?.isRunning() != true) setAutoListenMode(true)
            }
        }
    }

    private val diagHelper = DiagVoiceHelper(
        pool = pool, aiBrain = aiBrain, obd = obd,
        getStats = getObdStats,
        getWeather = { Triple(cityName, weatherDesc, weatherTemp) },
        onUiAction = { tab, url ->
            if (url.isNotBlank() || tab in listOf(2, 3, 4, 5, 6)) cancelVoiceAutoResume()
            if (url.isBlank() && tab !in listOf(3, 6)) {
                MainActivity.hostExtCloser?.invoke(false)
            }
            pendingTab = tab; pendingUrl = url; pendingActionId = System.currentTimeMillis()
        },
        onUiCmd = { cmd ->
            when (cmd) {
                "go_home" -> {
                    MainActivity.hostExtCloser?.invoke(false)
                    BridgeService.emitSyncEvent("phone", "aa", "return_cockpit", JSONObject().put("goHome", true).put("force", true))
                }
                "close_app" -> {
                    cancelVoiceAutoResume()
                    stopRadio()
                    MainActivity.hostExtCloser?.invoke(true)
                    BridgeService.emitSyncEvent("phone", "aa", "media_stop", JSONObject().put("stopExt", true))
                    BridgeService.emitSyncEvent("phone", "aa", "return_cockpit", JSONObject().put("goHome", true).put("force", true))
                }
                "close_video" -> { cancelVoiceAutoResume(); MainActivity.hostExtCloser?.invoke(true) }
                "open_speedo", "go:eq", "go:fav" -> MainActivity.hostExtCloser?.invoke(false)
            }
            if (cmd.startsWith("open_platform:")) { cancelVoiceAutoResume(); MainActivity.hostExtCloser?.invoke(false) }
            pendingUiCmd = cmd; pendingUiCmdId = System.currentTimeMillis()
        },
        onPlayRadio = { cancelVoiceAutoResume(); playRadio(it) },
        onStopRadio = { cancelVoiceAutoResume(); stopRadio() },
        onPlayTvByName = { cancelVoiceAutoResume(); MainActivity.hostExtCloser?.invoke(true); playTvByVoiceName(it) },
        onYtVoice = { q, audioOnly -> cancelVoiceAutoResume(); ytVoiceSearchAndPlay(q, audioOnly) },
        onCloseVideo = { cancelVoiceAutoResume(); MainActivity.hostExtCloser?.invoke(true); ytCloseActionId = System.currentTimeMillis() },
        onRefreshRadios = { refreshAllRadios(false) },
        onRefreshWeather = { refreshLocationNow { _, _ -> pool.execute { fetchWeatherAndCity(true) } } },
        onStopAutoListen = { setAutoListenMode(false) },
        onAppControl = onAppControl,
        onSpeak = { speak(it) },
        onReplyText = { lastAiReply = it },
        onResumeWake = { scheduleWakeResume(it) },
        onFollowUpListen = { triggerFollowUpCapture() }
    )

    private fun hasPerm(p: String) = context.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) { tts?.language = Locale("tr", "TR"); ttsReady = true }
    }

    fun clearPendingActions() {
        pendingTab = 0
        pendingUrl = ""
        pendingActionId = 0L
        pendingUiCmd = ""
        pendingUiCmdId = 0L
        ytPlayActionId = 0L
        ytCloseActionId = 0L
        tvPlayActionId = 0L
    }

    private fun duckMediaAudio() {
        mainHandler.post {
            if (!voicePauseActive) {
                voicePauseActive = true
                skipAutoResumeOnce = false
                try {
                    val p = exoPlayer
                    if (p != null && (p.isPlaying || p.playWhenReady) && activeMediaType in listOf("radio", "local", "yt")) {
                        pausedNativeForVoice = true
                        p.pause()
                    } else if (p != null) {
                        p.volume = 0.03f
                    }
                } catch (_: Exception) {}
                if (activeMediaType == "tv" && radioPlaying) {
                    pausedTvForVoice = true
                    BridgeService.emitSyncEvent("phone", "all", "video_cmd", JSONObject().put("action", "pause").put("byVoice", true))
                }
                if (MainActivity.hostExtIsActive?.invoke() == true) {
                    pausedExtPhoneForVoice = true
                    MainActivity.hostExtMediaCtrl?.invoke("pause")
                }
                if (BridgeService.isAaConnected() && BridgeService.isExtMediaPlaying()) {
                    pausedExtAaForVoice = true
                    BridgeService.emitSyncEvent("phone", "aa", "ext_media_cmd", JSONObject().put("cmd", "pause").put("byVoice", true))
                }
            }
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    if (duckFocusReq == null) {
                        val attrs = android.media.AudioAttributes.Builder()
                            .setUsage(android.media.AudioAttributes.USAGE_ASSISTANT)
                            .setContentType(android.media.AudioAttributes.CONTENT_TYPE_SPEECH)
                            .build()
                        duckFocusReq = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                            .setAudioAttributes(attrs)
                            .setOnAudioFocusChangeListener(dummyFocusListener)
                            .build()
                    }
                    duckFocusReq?.let { audioManager.requestAudioFocus(it) }
                } else {
                    @Suppress("DEPRECATION")
                    audioManager.requestAudioFocus(
                        dummyFocusListener,
                        AudioManager.STREAM_MUSIC,
                        AudioManager.AUDIOFOCUS_GAIN_TRANSIENT
                    )
                }
            } catch (_: Exception) {}
        }
    }

    private fun restoreMediaAudio() {
        mainHandler.post {
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    duckFocusReq?.let { audioManager.abandonAudioFocusRequest(it) }
                } else {
                    @Suppress("DEPRECATION")
                    audioManager.abandonAudioFocus(dummyFocusListener)
                }
            } catch (_: Exception) {}

            val doResume = !skipAutoResumeOnce
            val resumeNative = pausedNativeForVoice && doResume
            val resumeTv = pausedTvForVoice && doResume
            val resumeExtPhone = pausedExtPhoneForVoice && doResume
            val resumeExtAa = pausedExtAaForVoice && doResume

            voicePauseActive = false
            skipAutoResumeOnce = false
            pausedNativeForVoice = false
            pausedTvForVoice = false
            pausedExtPhoneForVoice = false
            pausedExtAaForVoice = false

            try {
                exoPlayer?.volume = targetExoVolume()
                if (resumeNative && activeMediaType in listOf("radio", "local", "yt")) {
                    exoPlayer?.let { p ->
                        if (p.mediaItemCount > 0) {
                            p.playWhenReady = true
                            p.play()
                            radioPlaying = true
                        }
                    }
                    BridgeService.notifyCarUiChanged()
                }
            } catch (_: Exception) {}
            if (resumeTv && activeMediaType == "tv") {
                BridgeService.emitSyncEvent("phone", "all", "video_cmd", JSONObject().put("action", "play").put("byVoice", true))
            }
            if (resumeExtPhone && MainActivity.hostExtIsActive?.invoke() == true) {
                MainActivity.hostExtMediaCtrl?.invoke("play")
            }
            if (resumeExtAa && BridgeService.isAaConnected()) {
                BridgeService.emitSyncEvent("phone", "aa", "ext_media_cmd", JSONObject().put("cmd", "play").put("byVoice", true))
            }
        }
    }

    private fun playCueTone(tone: Int, durMs: Int) {
        try {
            val tg = ToneGenerator(AudioManager.STREAM_NOTIFICATION, 58)
            tg.startTone(tone, durMs)
            mainHandler.postDelayed({ try { tg.release() } catch (_: Exception) {} }, (durMs + 120).toLong())
        } catch (_: Exception) {}
    }

    private fun createRecognizer(): SpeechRecognizer? {
        if (!hasPerm(Manifest.permission.RECORD_AUDIO) || !SpeechRecognizer.isRecognitionAvailable(context)) return null
        return try {
            SpeechRecognizer.createSpeechRecognizer(context).apply {
                setRecognitionListener(object : RecognitionListener {
                    override fun onReadyForSpeech(params: Bundle?) {
                        lastPartialSpoken = ""
                        voiceState = "listening"
                        lastTranscript = "Şimdi konuşun..."
                        lastAiReply = "Dinliyorum..."
                        playCueTone(ToneGenerator.TONE_PROP_BEEP, 55)
                        mainHandler.removeCallbacks(listenTimeoutRunnable)
                        mainHandler.postDelayed(listenTimeoutRunnable, 11_000L)
                    }
                    override fun onBeginningOfSpeech() {
                        mainHandler.removeCallbacks(listenTimeoutRunnable)
                        mainHandler.postDelayed(listenTimeoutRunnable, 12_000L)
                    }
                    override fun onRmsChanged(rmsdB: Float) {}
                    override fun onBufferReceived(buffer: ByteArray?) {}
                    override fun onEndOfSpeech() {
                        voiceState = "processing"
                        mainHandler.removeCallbacks(listenTimeoutRunnable)
                        mainHandler.postDelayed(listenTimeoutRunnable, 2_800L)
                    }
                    override fun onError(error: Int) {
                        mainHandler.removeCallbacks(listenTimeoutRunnable)
                        val rescued = lastPartialSpoken.trim()
                        lastPartialSpoken = ""
                        captureBusy.set(false)
                        if ((error == SpeechRecognizer.ERROR_NO_MATCH || error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) && rescued.length >= 2) {
                            voiceState = "processing"
                            lastTranscript = rescued
                            diagHelper.handleSpoken(rescued, prefs.getBoolean("ai_followup", true))
                            return
                        }
                        voiceState = "idle"
                        if (error == SpeechRecognizer.ERROR_AUDIO || error == SpeechRecognizer.ERROR_RECOGNIZER_BUSY) {
                            lastAiReply = "Mikrofon meşgul, tekrar deneyin"
                        }
                        restoreMediaAudio()
                        scheduleWakeResume(900L)
                    }
                    override fun onResults(results: Bundle?) {
                        mainHandler.removeCallbacks(listenTimeoutRunnable)
                        captureBusy.set(false)
                        val spoken = (results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull() ?: "")
                            .ifBlank { lastPartialSpoken }
                            .trim()
                        lastPartialSpoken = ""
                        lastTranscript = spoken
                        if (spoken.isBlank()) {
                            voiceState = "idle"
                            restoreMediaAudio()
                            scheduleWakeResume(750L)
                        } else {
                            voiceState = "processing"
                            diagHelper.handleSpoken(spoken, prefs.getBoolean("ai_followup", true))
                        }
                    }
                    override fun onPartialResults(partialResults: Bundle?) {
                        val part = partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()?.trim() ?: ""
                        if (part.isNotEmpty()) {
                            lastPartialSpoken = part
                            lastTranscript = part
                        }
                    }
                    override fun onEvent(eventType: Int, params: Bundle?) {}
                })
            }
        } catch (_: Exception) { null }
    }

    fun speak(text: String) {
        if (text.isBlank()) return
        val myToken = System.nanoTime()
        speechToken = myToken
        try { tts?.stop() } catch (_: Exception) {}
        try { aiBrain.stopNaturalSpeaking() } catch (_: Exception) {}
        speakExecutor.execute {
            if (speechToken != myToken) return@execute
            speakingActive.set(true)
            mainHandler.removeCallbacks(resumeRunnable)
            try {
                wakeEngine?.pauseAndWait()
                duckMediaAudio()
                val usedNatural = aiBrain.speakWithGeminiNatural(text)
                if (!usedNatural && ttsReady && speechToken == myToken) {
                    try { tts?.setSpeechRate(aiBrain.getLocalSpeechRate()) } catch (_: Exception) {}
                    tts?.speak(text, TextToSpeech.QUEUE_FLUSH, null, "oto_$myToken")
                }
                Thread.sleep(280)
                val deadline = System.currentTimeMillis() + 14_000L
                while (isAnySpeaking() && System.currentTimeMillis() < deadline && speechToken == myToken) {
                    Thread.sleep(150)
                }
            } catch (_: Exception) {
            } finally {
                if (speechToken == myToken) {
                    speakingActive.set(false)
                    if (!captureBusy.get() && voiceState == "processing") voiceState = "idle"
                    scheduleWakeResume(900L)
                }
            }
        }
    }

    fun stopPreview() {
        speechToken = System.nanoTime()
        try { tts?.stop() } catch (_: Exception) {}
        try { aiBrain.stopNaturalSpeaking() } catch (_: Exception) {}
        speakingActive.set(false)
        aiBrain.lastTtsStatus = "■ Önizleme durduruldu"
        aiBrain.lastTtsLevel = "idle"
    }

    fun previewVoice(
        text: String,
        model: String?,
        voice: String?,
        style: String?,
        styleCustom: String?,
        speed: String?
    ): JSONObject {
        val sample = text.trim().ifEmpty { "Ben KRAL sesli asistanın, sana nasıl yardımcı olabilirim?" }
        val rawModel = model?.takeIf { it.isNotBlank() } ?: (prefs.getString("ai_tts_model", "auto") ?: "auto")
        val effModel = if (rawModel == "edge") "azure" else rawModel
        val effVoice = voice?.takeIf { it.isNotBlank() } ?: if (effModel == "azure") {
            prefs.getString("ai_azure_voice", prefs.getString("ai_edge_voice", AzureTtsClient.VOICE_FEMALE)) ?: AzureTtsClient.VOICE_FEMALE
        } else {
            prefs.getString("ai_voice_name", "Sulafat") ?: "Sulafat"
        }
        val myToken = System.nanoTime()
        speechToken = myToken
        try { tts?.stop() } catch (_: Exception) {}
        try { aiBrain.stopNaturalSpeaking() } catch (_: Exception) {}
        aiBrain.lastTtsStatus = when (effModel) {
            "local" -> "⏳ Yerel Android Sesi başlatılıyor..."
            "azure" -> "⏳ Azure Neural (${if (effVoice.contains("Ahmet", true)) "Ahmet" else "Emel"}) hazırlanıyor..."
            else -> "⏳ $effVoice hazırlanıyor ($effModel)..."
        }
        aiBrain.lastTtsLevel = "busy"
        speakExecutor.execute {
            if (speechToken != myToken) return@execute
            speakingActive.set(true)
            mainHandler.removeCallbacks(resumeRunnable)
            try {
                wakeEngine?.pauseAndWait()
                duckMediaAudio()
                val usedNatural = aiBrain.speakWithGeminiNatural(
                    text = sample,
                    overrideModel = effModel,
                    overrideVoice = effVoice,
                    overrideStyle = style?.takeIf { it.isNotBlank() },
                    overrideStyleCustom = styleCustom,
                    overrideSpeed = speed?.takeIf { it.isNotBlank() },
                    forceNatural = true,
                    isPreview = true
                )
                if (!usedNatural && speechToken == myToken) {
                    if (ttsReady) {
                        val rate = when (speed ?: prefs.getString("ai_voice_speed", "normal")) {
                            "slow" -> 0.88f
                            "fast" -> 1.15f
                            else -> 1.0f
                        }
                        try { tts?.setSpeechRate(rate) } catch (_: Exception) {}
                        tts?.speak(sample, TextToSpeech.QUEUE_FLUSH, null, "prev_$myToken")
                        if (effModel == "local") {
                            aiBrain.lastTtsStatus = "✅ Yerel Android Sesi ile çalındı"
                            aiBrain.lastTtsLevel = "ok"
                        } else if (!aiBrain.lastTtsStatus.contains("Yerel Android Sesi")) {
                            aiBrain.lastTtsStatus = "${aiBrain.lastTtsStatus} • Yerel Android Sesi ile okundu"
                        }
                    } else {
                        aiBrain.lastTtsStatus = if (effModel == "local") {
                            "❌ Cihazda Türkçe TTS motoru hazır değil"
                        } else {
                            "${aiBrain.lastTtsStatus} • (Yerel TTS hazır değil)"
                        }
                        aiBrain.lastTtsLevel = "err"
                    }
                }
                Thread.sleep(260)
                val deadline = System.currentTimeMillis() + 18_000L
                while (isAnySpeaking() && System.currentTimeMillis() < deadline && speechToken == myToken) {
                    Thread.sleep(150)
                }
            } catch (e: Exception) {
                if (speechToken == myToken) {
                    aiBrain.lastTtsStatus = "❌ Önizleme hatası: ${e.message ?: "Bilinmeyen hata"}"
                    aiBrain.lastTtsLevel = "err"
                }
            } finally {
                if (speechToken == myToken) {
                    speakingActive.set(false)
                    scheduleWakeResume(900L)
                }
            }
        }
        return JSONObject()
            .put("ok", true)
            .put("status", aiBrain.lastTtsStatus)
            .put("level", aiBrain.lastTtsLevel)
            .put("lastTtsStatus", aiBrain.lastTtsStatus)
    }

    private fun isAnySpeaking(): Boolean = aiBrain.isNaturalSpeaking || (tts?.isSpeaking == true)

    fun speakGreeting(forceTest: Boolean): String {
        val ext = prefs.getString("extra_cfg", "{}") ?: "{}"
        if (!forceTest && !ext.contains("\"greetEnabled\":true")) return "Karşılama kapalı"
        if (!forceTest && autoGreetedThisRun) return "Bu oturumda karşılama zaten yapıldı"
        val oncePerDay = prefs.getBoolean("greet_once_day", false)
        val todayKey = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
        if (!forceTest && oncePerDay && prefs.getString("greet_last_date", "") == todayKey) return "Bugün zaten karşılama yapıldı"

        if (!forceTest) autoGreetedThisRun = true

        val hour = Calendar.getInstance().get(Calendar.HOUR_OF_DAY)
        val selam = when (hour) {
            in 5..11 -> "Günaydın"; in 12..17 -> "İyi günler"; in 18..22 -> "İyi akşamlar"; else -> "İyi geceler"
        }
        val name = (prefs.getString("greet_name", "") ?: "").trim()
        val customTpl = (prefs.getString("greet_custom", "") ?: "").trim()
        val bday = (prefs.getString("greet_birthday", "") ?: "").trim()
        val isBday = bday.isNotEmpty() && bday == SimpleDateFormat("dd.MM", Locale.US).format(Date())

        var msg = if (customTpl.isNotEmpty()) {
            customTpl.replace("{selam}", selam, true).replace("{isim}", name, true).replace("  ", " ").trim()
        } else {
            val namePart = if (name.isNotEmpty()) " $name" else ""
            "$selam$namePart, KRAL hazır."
        }
        if (isBday) msg += " Doğum günün kutlu olsun!"

        val greetWeather = ext.contains("\"greetWeather\":true")
        if (greetWeather && hasRealGps && weatherTemp != "--") {
            msg += " $cityName $weatherTemp derece, $weatherDesc."
            if (weatherCode >= 51) msg += " Yollar kaygan olabilir, dikkatli sürün."
        }

        if (prefs.getBoolean("greet_smart_ai", true) && aiBrain.hasKey()) {
            pool.execute {
                val aiRes = aiBrain.ask("Sürücüyü tek kısa cümleyle samimi karşıla. Bilgi: $msg", getObdStats().third)
                val finalMsg = aiRes?.reply?.ifBlank { msg } ?: msg
                prefs.edit().putString("greet_last_date", todayKey).apply()
                lastAiReply = finalMsg; speak(finalMsg)
            }
            return "Akıllı karşılama başlatıldı"
        } else {
            prefs.edit().putString("greet_last_date", todayKey).apply()
            lastAiReply = msg; speak(msg); return msg
        }
    }

    fun runOnboardingIntro(): String {
        val msg = "Merhaba kaptan! Ben KRAL sesli asistanın. Size nasıl hitap etmemi istersiniz ve sürüşte hangi tonda konuşayım?"
        lastAiReply = msg; speak(msg); return msg
    }

    fun testAiAssistant(): String {
        if (!aiBrain.hasKey()) return "API anahtarı girilmemiş."
        pool.execute {
            lastAiReply = "Asistan test ediliyor..."
            val res = aiBrain.ask("Kendini tek cümleyle tanıt ve her şeyin hazır olduğunu söyle.", getObdStats().third)
            if (res != null) {
                val prov = aiBrain.lastLlmProvider.trim()
                lastAiReply = if (prov.isNotEmpty()) "${res.reply} [$prov]" else res.reply
                speak(res.reply)
            } else {
                lastAiReply = "Bağlantı hatası: ${aiBrain.lastError.ifEmpty { "Anahtarı veya interneti kontrol edin." }}"
            }
        }
        return "Asistan test ediliyor..."
    }

    fun downloadVoskModelManual() { setAutoListenMode(true) }
    fun deleteVoskModel(repairHelper: SystemRepairHelper) {
        setAutoListenMode(false); wakeEngine = null; repairHelper.deleteVoskModel(); lastAiReply = "Yerel ses paketi silindi."
    }

    fun onObdDiagComplete(type: String, summary: String) = diagHelper.onObdDiagComplete(type, summary)
    fun explainWithAi(mode: String) = diagHelper.explainWithAi(mode)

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
        eqManager.attachToSession(player.audioSessionId)
        player.addListener(object : Player.Listener {
            override fun onPlaybackStateChanged(playbackState: Int) {
                if (playbackState == Player.STATE_READY && player.playWhenReady) {
                    eqManager.attachToSession(player.audioSessionId)
                    val st = currentStation; val okUrl = candidateUrls.getOrNull(currentUrlIdx)
                    if (st != null && okUrl != null) {
                        activeRadioName = st.name; radioPlaying = true
                        pool.execute { radioDir.saveWorkingUrl(st.id, okUrl) }
                    } else if (currentStation == null) radioPlaying = true
                    BridgeService.notifyCarUiChanged()
                }
            }
            override fun onPlayerError(error: PlaybackException) {
                val st = currentStation
                if (st == null) { activeRadioName = "Yayın açılamadı"; radioPlaying = false; BridgeService.notifyCarUiChanged(); return }
                if (currentUrlIdx + 1 < candidateUrls.size) {
                    currentUrlIdx++; activeRadioName = "${st.name} (Alternatif ${currentUrlIdx + 1}...)"; startCurrentUrl()
                } else if (!triedLiveLookup) {
                    triedLiveLookup = true; activeRadioName = "${st.name} (Canlı adres aranıyor...)"
                    pool.execute {
                        val live = radioDir.fetchLiveUrlsFromApi(st).map { radioDir.resolvePlsOrM3u(it) }.filter { it !in candidateUrls }
                        mainHandler.post {
                            if (currentStation?.id == st.id && live.isNotEmpty()) { candidateUrls = live; currentUrlIdx = 0; startCurrentUrl() }
                            else if (currentStation?.id == st.id) { activeRadioName = "${st.name} (Bağlanamadı)"; radioPlaying = false; BridgeService.notifyCarUiChanged() }
                        }
                    }
                } else { activeRadioName = "${st.name} (Bağlanamadı)"; radioPlaying = false; BridgeService.notifyCarUiChanged() }
            }
        })
        exoPlayer = player
        return player
    }

    fun playRadio(id: String) {
        val st = radioDir.stations.firstOrNull { it.id == id } ?: radioDir.stations.first()
        currentStation = st; activeMediaType = "radio"; activeRadioId = st.id
        activeRadioName = "${st.name} (Bağlanıyor...)"; activeMediaSub = "Türk radyoları"
        activeMediaLogo = ""; radioPlaying = true; triedLiveLookup = false
        BridgeService.notifyCarUiChanged()
        pool.execute {
            val resolved = radioDir.getUrlsFor(st).map { radioDir.resolvePlsOrM3u(it) }.distinct()
            mainHandler.post {
                if (currentStation?.id != st.id) return@post
                candidateUrls = resolved; currentUrlIdx = 0; startCurrentUrl()
            }
        }
    }

    fun playRadioUrl(id: String, name: String, url: String, logo: String, sub: String = "İnternet Radyosu") {
        if (url.isBlank()) return
        pool.execute {
            val finalUrl = radioDir.resolvePlsOrM3u(url)
            mainHandler.post {
                currentStation = null; activeMediaType = "radio"; activeRadioId = id
                activeRadioName = name; activeMediaSub = sub; activeMediaLogo = logo
                activeMediaUrl = finalUrl; radioPlaying = true
                try {
                    val player = ensurePlayer()
                    player.volume = targetExoVolume(); player.setMediaItem(MediaItem.fromUri(finalUrl)); player.prepare(); player.playWhenReady = true
                } catch (_: Exception) { activeRadioName = "$name (Açılamadı)"; radioPlaying = false }
                BridgeService.notifyCarUiChanged()
            }
        }
    }

    fun markTvPlaying(id: String, name: String, url: String, logo: String, audioOnly: Boolean = false) {
        if (audioOnly) { playRadioUrl(id, name, url, logo, "Canlı TV (Ses)"); activeMediaType = "tv"; return }
        mainHandler.post {
            currentStation = null
            try { exoPlayer?.stop(); exoPlayer?.clearMediaItems() } catch (_: Exception) {}
            activeMediaType = "tv"; activeRadioId = id; activeRadioName = name
            activeMediaSub = "Canlı TV"; activeMediaLogo = logo; activeMediaUrl = url; radioPlaying = true
            BridgeService.notifyCarUiChanged()
        }
    }

    private fun normTr(s: String): String = s.lowercase(Locale("tr", "TR"))
        .replace("ı", "i").replace("ğ", "g").replace("ü", "u")
        .replace("ş", "s").replace("ö", "o").replace("ç", "c")
        .replace("bir", "1").replace("iki", "2")
        .replace(Regex("[^a-z0-9]"), "")

    private fun playTvByVoiceName(query: String) {
        pool.execute {
            val list = tvDir.loadChannels(false)
            if (list.isEmpty()) return@execute
            val qClean = normTr(query.replace(Regex("\\b(aç|izle|kanalı|kanalını|tv|televizyon|tam ekran|yap)\\b", RegexOption.IGNORE_CASE), ""))
            val match = list.firstOrNull { normTr(it.name) == qClean }
                ?: list.firstOrNull { qClean.isNotEmpty() && (normTr(it.name).contains(qClean) || qClean.contains(normTr(it.name))) }
                ?: list.firstOrNull()
            if (match != null) {
                tvPlayId = match.id; tvPlayName = match.name; tvPlayUrl = match.url; tvPlayLogo = match.logo
                tvPlayActionId = System.currentTimeMillis()
                markTvPlaying(match.id, match.name, match.url, match.logo, false)
            }
        }
    }

    fun skipTv(delta: Int) {
        pool.execute {
            val list = tvDir.loadChannels(false)
            if (list.isEmpty()) return@execute
            val idx = list.indexOfFirst { it.id == activeRadioId }.let { if (it < 0) 0 else it }
            val next = list[(idx + delta + list.size) % list.size]
            tvPlayId = next.id; tvPlayName = next.name; tvPlayUrl = next.url; tvPlayLogo = next.logo
            tvPlayActionId = System.currentTimeMillis()
            markTvPlaying(next.id, next.name, next.url, next.logo, false)
        }
    }

    fun playDirectAudio(title: String, audioUrl: String, logo: String = "", sub: String = "YouTube Music") {
        if (audioUrl.isBlank()) return
        mainHandler.post {
            currentStation = null; activeMediaType = "yt"; activeRadioId = "yt"
            activeRadioName = title; activeMediaSub = sub; activeMediaLogo = logo; activeMediaUrl = audioUrl; radioPlaying = true
            try {
                val player = ensurePlayer()
                player.volume = targetExoVolume(); player.setMediaItem(MediaItem.fromUri(audioUrl)); player.prepare(); player.playWhenReady = true
            } catch (_: Exception) { activeRadioName = "Ses açılamadı"; radioPlaying = false }
            BridgeService.notifyCarUiChanged()
        }
    }

    fun playLocalMedia(uriStr: String, title: String) {
        mainHandler.post {
            currentStation = null; activeMediaType = "local"; activeRadioId = "local"
            activeRadioName = title; activeMediaSub = "Telefon Medyası"; activeMediaLogo = ""; activeMediaUrl = uriStr; radioPlaying = true
            try {
                val player = ensurePlayer()
                player.volume = targetExoVolume(); player.setMediaItem(MediaItem.fromUri(uriStr)); player.prepare(); player.playWhenReady = true
            } catch (_: Exception) { activeRadioName = "Dosya açılamadı"; radioPlaying = false }
            BridgeService.notifyCarUiChanged()
        }
    }

    fun seekBySeconds(deltaSec: Int) {
        mainHandler.post {
            try { exoPlayer?.let { p -> p.seekTo((p.currentPosition + deltaSec * 1000L).coerceAtLeast(0L)) } } catch (_: Exception) {}
        }
    }

    fun togglePlayPause() {
        cancelVoiceAutoResume()
        mainHandler.post {
            val p = exoPlayer
            if (p != null && p.mediaItemCount > 0) {
                if (p.isPlaying || p.playWhenReady) {
                    p.pause()
                    p.playWhenReady = false
                    radioPlaying = false
                } else {
                    p.volume = targetExoVolume()
                    p.playWhenReady = true
                    p.play()
                    radioPlaying = true
                }
                BridgeService.notifyCarUiChanged()
            } else if (activeRadioId.isNotEmpty() && activeMediaType == "radio" && activeMediaUrl.isNotEmpty()) {
                playRadioUrl(activeRadioId, activeRadioName, activeMediaUrl, activeMediaLogo, activeMediaSub)
            } else playRadio("powerturk")
        }
    }

    fun skipRadio(delta: Int) {
        val list = radioDir.stations
        if (list.isEmpty()) return
        val idx = list.indexOfFirst { it.id == activeRadioId }.let { if (it < 0) 0 else it }
        playRadio(list[(idx + delta + list.size) % list.size].id)
    }

    private fun normalizeYtSearchQuery(rawQuery: String): String {
        val q = rawQuery.trim()
        val low = q.lowercase(Locale("tr", "TR"))
        return when {
            low.isEmpty() ||
                low == "güzel bir müzik" || low == "güzel müzik" ||
                low == "güzel bir şarkı" || low == "güzel şarkı" ||
                low == "rastgele müzik" || low == "rastgele şarkı" ||
                low == "bir müzik" || low == "bir şarkı" || low == "müzik" || low == "şarkı" -> "türkçe popüler hit müzik"
            else -> q
        }
    }

    private fun isYtTurboEnabled(): Boolean = try {
        JSONObject(prefs.getString("extra_cfg", "{}") ?: "{}").optBoolean("ytTurbo", false)
    } catch (_: Exception) {
        false
    }

    private fun ytVoiceSearchAndPlay(query: String, audioOnly: Boolean) {
        val searchQ = normalizeYtSearchQuery(query)
        val appLabel = if (audioOnly) "YouTube Music" else "YouTube"
        val useTurbo = isYtTurboEnabled()
        lastAiReply = "$appLabel'da '$searchQ' aranıyor..."
        BridgeService.notifyCarUiChanged()
        pool.execute {
            try {
                // Stop ExoPlayer radio/local first so there is never competing audio or a split-brain bilgi barı
                stopRadio()
                val first = ytEngine.search(searchQ).firstOrNull()
                if (!useTurbo) {
                    val targetUrl = if (first != null && first.id.isNotBlank()) {
                        if (audioOnly) "https://music.youtube.com/watch?v=${first.id}"
                        else "https://m.youtube.com/watch?v=${first.id}"
                    } else {
                        val enc = URLEncoder.encode(searchQ, "UTF-8")
                        if (audioOnly) "https://music.youtube.com/search?q=$enc"
                        else "https://m.youtube.com/results?search_query=$enc"
                    }
                    pendingTab = 0
                    pendingUrl = targetUrl
                    pendingActionId = System.currentTimeMillis()
                    if (first != null && first.title.isNotBlank()) {
                        val shortT = first.title.take(55)
                        lastAiReply = "${if (audioOnly) "🎵" else "▶️"} $appLabel: $shortT"
                        speak("$appLabel'da $shortT açılıyor")
                    } else {
                        lastAiReply = "$appLabel'da '$searchQ' açılıyor"
                        speak("$appLabel'da $searchQ aranıyor")
                    }
                } else {
                    MainActivity.hostExtCloser?.invoke(true)
                    if (first == null) {
                        lastAiReply = "Sonuç bulunamadı."
                        speak("Sonuç bulunamadı.")
                        return@execute
                    }
                    val stream = ytEngine.extractStream(first.url, first.title)
                    if (audioOnly || stream.videoUrl.isEmpty()) {
                        if (stream.audioUrl.isNotBlank()) {
                            pendingTab = 6; pendingUrl = ""; pendingActionId = System.currentTimeMillis()
                            playDirectAudio(stream.title, stream.audioUrl, first.thumb, "YouTube Music")
                            lastAiReply = "🎵 Çalınıyor: ${stream.title}"
                            speak("${stream.title} çalınıyor")
                        } else {
                            // Stream extract failed — seamlessly fall back to real WebView instead of dead player
                            pendingTab = 0
                            pendingUrl = if (audioOnly) "https://music.youtube.com/watch?v=${first.id}" else "https://m.youtube.com/watch?v=${first.id}"
                            pendingActionId = System.currentTimeMillis()
                            lastAiReply = "${if (audioOnly) "🎵" else "▶️"} ${stream.title}"
                            speak("${stream.title} açılıyor")
                        }
                    } else {
                        ytPlayVideoId = stream.id; ytPlayVideoUrl = stream.videoUrl
                        ytPlayTitle = stream.title; ytPlayActionId = System.currentTimeMillis()
                        lastAiReply = "🎬 Açılıyor: ${stream.title}"
                        speak("${stream.title} açılıyor")
                    }
                }
            } catch (_: Exception) {
                val enc = URLEncoder.encode(searchQ, "UTF-8")
                pendingTab = 0
                pendingUrl = if (audioOnly) "https://music.youtube.com/search?q=$enc" else "https://m.youtube.com/results?search_query=$enc"
                pendingActionId = System.currentTimeMillis()
                lastAiReply = "$appLabel açılıyor"
                speak("$appLabel açılıyor")
            }
            BridgeService.notifyCarUiChanged()
        }
    }

    private fun startCurrentUrl() {
        val st = currentStation ?: return
        val url = candidateUrls.getOrNull(currentUrlIdx) ?: return
        try {
            val player = ensurePlayer()
            player.volume = targetExoVolume(); player.setMediaItem(MediaItem.fromUri(url)); player.prepare(); player.playWhenReady = true
            activeMediaUrl = url
        } catch (_: Exception) { activeRadioName = "${st.name} (Açılamadı)"; radioPlaying = false; BridgeService.notifyCarUiChanged() }
    }

    fun stopRadio() {
        mainHandler.post {
            currentStation = null
            try { exoPlayer?.stop(); exoPlayer?.clearMediaItems() } catch (_: Exception) {}
            radioPlaying = false; activeMediaType = "none"; activeRadioId = ""; activeRadioName = "Seçilmedi"
            activeMediaSub = ""; activeMediaLogo = ""; activeMediaUrl = ""
            BridgeService.notifyCarUiChanged()
        }
    }

    fun refreshAllRadios(speakResult: Boolean = true) {
        if (!radioPlaying) activeRadioName = "Canlı linkler taranıyor..."
        pool.execute {
            val count = radioDir.refreshAll()
            if (!radioPlaying) activeRadioName = "$count kanal güncellendi ✓"
            if (speakResult) speak("$count radyo kanalı güncellendi")
            BridgeService.notifyCarUiChanged()
        }
    }

    fun startLocationUpdates() {
        if (autoListen) setAutoListenMode(true)
        refreshLocationNow(null)
    }

    @SuppressLint("MissingPermission")
    fun refreshLocationNow(onFix: ((Double, Double) -> Unit)? = null) {
        if (autoListen && hasPerm(Manifest.permission.RECORD_AUDIO) && wakeEngine?.isRunning() != true) {
            setAutoListenMode(true)
        }
        mainHandler.post {
            val fine = hasPerm(Manifest.permission.ACCESS_FINE_LOCATION)
            val coarse = hasPerm(Manifest.permission.ACCESS_COARSE_LOCATION)
            if (!fine && !coarse) { cityName = "Konum İzni Gerekli"; weatherDesc = "Ayarlardan izin verin"; return@post }
            try {
                val lm = context.getSystemService(Context.LOCATION_SERVICE) as LocationManager
                val activeProviders = ArrayList<String>()
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && lm.allProviders.contains(LocationManager.FUSED_PROVIDER)) activeProviders.add(LocationManager.FUSED_PROVIDER)
                if (lm.isProviderEnabled(LocationManager.GPS_PROVIDER)) activeProviders.add(LocationManager.GPS_PROVIDER)
                if (lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER)) activeProviders.add(LocationManager.NETWORK_PROVIDER)

                val allLookup = ArrayList(activeProviders)
                if (lm.allProviders.contains(LocationManager.PASSIVE_PROVIDER)) allLookup.add(LocationManager.PASSIVE_PROVIDER)

                var bestLast: Location? = null
                for (p in allLookup) {
                    val loc = try { lm.getLastKnownLocation(p) } catch (_: Exception) { null }
                    if (loc != null && (bestLast == null || loc.time > bestLast.time)) bestLast = loc
                }
                if (bestLast != null) {
                    updateLocation(bestLast)
                    onFix?.invoke(bestLast.latitude, bestLast.longitude)
                } else {
                    cityName = "GPS / Konum aranıyor..."
                    if (onFix != null) pendingFixCallbacks.add(onFix)
                }

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R && activeProviders.isNotEmpty() &&
                    (bestLast == null || System.currentTimeMillis() - bestLast.time > 60_000L)) {
                    try {
                        lm.getCurrentLocation(activeProviders[0], null, pool) { loc ->
                            if (loc != null) updateLocation(loc)
                        }
                    } catch (_: Exception) {}
                }

                if (!locationRegistered) {
                    for (p in activeProviders) {
                        try { lm.requestLocationUpdates(p, 15000L, 25f, locationListener, Looper.getMainLooper()); locationRegistered = true }
                        catch (_: Exception) {}
                    }
                }
            } catch (_: Exception) {}
        }
    }

    private fun updateLocation(loc: Location) {
        val movedFar = !hasRealGps || (Math.abs(lat - loc.latitude) > 0.005 || Math.abs(lon - loc.longitude) > 0.005)
        lat = loc.latitude; lon = loc.longitude; hasRealGps = true
        if (pendingFixCallbacks.isNotEmpty()) {
            val cbs = ArrayList(pendingFixCallbacks)
            pendingFixCallbacks.clear()
            for (cb in cbs) { try { cb(lat, lon) } catch (_: Exception) {} }
        }
        if (movedFar || System.currentTimeMillis() - lastWeatherFetch > 120000L) pool.execute { fetchWeatherAndCity(movedFar) }
    }

    fun fetchWeatherAndCity(force: Boolean) {
        if (!hasRealGps) return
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
        BridgeService.notifyCarUiChanged()
    }

    fun reverseGeocodeDetailed(qLat: Double, qLon: Double): String {
        try {
            val url = "https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=$qLat&lon=$qLon&accept-language=tr&addressdetails=1"
            val j = JSONObject(httpGet(url))
            val a = j.optJSONObject("address")
            if (a != null) {
                val road = a.optString("road", "").ifEmpty { a.optString("pedestrian", "") }
                val house = a.optString("house_number", "")
                val hood = a.optString("neighbourhood", "").ifEmpty { a.optString("suburb", "").ifEmpty { a.optString("quarter", "") } }
                val dist = a.optString("town", "").ifEmpty { a.optString("county", "").ifEmpty { a.optString("city_district", "") } }
                val prov = a.optString("province", "").ifEmpty { a.optString("city", "").ifEmpty { a.optString("state", "") } }
                val parts = ArrayList<String>()
                if (road.isNotEmpty()) parts.add(if (house.isNotEmpty()) "$road No:$house" else road)
                if (hood.isNotEmpty() && !parts.contains(hood)) parts.add(hood)
                if (dist.isNotEmpty() && !parts.contains(dist)) parts.add(dist)
                if (prov.isNotEmpty() && !parts.contains(prov) && prov != dist) parts.add(prov)
                if (parts.isNotEmpty()) return parts.joinToString(", ")
            }
            val disp = j.optString("display_name", "")
            if (disp.isNotEmpty()) return disp.split(",").take(3).joinToString(",").trim()
        } catch (_: Exception) {}
        try {
            val gUrl = "https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=$qLat&longitude=$qLon&localityLanguage=tr"
            val gJson = JSONObject(httpGet(gUrl))
            val loc = gJson.optString("locality", "")
            val city = gJson.optString("city", "").ifEmpty { gJson.optString("principalSubdivision", "") }
            val parts = listOf(loc, city).filter { it.isNotEmpty() }.distinct()
            if (parts.isNotEmpty()) return parts.joinToString(", ")
        } catch (_: Exception) {}
        return cityName.takeIf { it.isNotBlank() && !it.contains("alınıyor") && !it.contains("aranıyor") }
            ?: "%.5f, %.5f".format(Locale.US, qLat, qLon)
    }

    fun searchPlaces(query: String): JSONArray {
        val out = JSONArray()
        val clean = query.trim()
        if (clean.length < 2) return out
        try {
            val enc = URLEncoder.encode(clean, "UTF-8")
            val bias = if (hasRealGps) {
                val d = 0.35
                "&viewbox=${lon - d},${lat + d},${lon + d},${lat - d}"
            } else ""
            val url = "https://nominatim.openstreetmap.org/search?format=jsonv2&q=$enc&countrycodes=tr&accept-language=tr&addressdetails=1&limit=6$bias"
            val arr = JSONArray(httpGet(url))
            for (i in 0 until arr.length()) {
                val it = arr.getJSONObject(i)
                val pLat = it.optString("lat", "")
                val pLon = it.optString("lon", "")
                if (pLat.isEmpty() || pLon.isEmpty()) continue
                val disp = it.optString("display_name", "")
                val name = it.optString("name", "").ifBlank { disp.substringBefore(",").trim() }
                val shortAddr = disp.split(",").take(4).joinToString(",").trim()
                out.put(JSONObject().apply {
                    put("name", name)
                    put("addr", shortAddr.ifBlank { name })
                    put("lat", pLat)
                    put("lon", pLon)
                })
            }
        } catch (_: Exception) {}
        return out
    }

    private fun httpGet(urlStr: String): String {
        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            connectTimeout = 6000; readTimeout = 6000
            setRequestProperty("User-Agent", "KRAL-OtoKokpit/1.0 (Android)")
            setRequestProperty("Accept-Language", "tr-TR,tr;q=0.9")
        }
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
        mainHandler.removeCallbacks(resumeRunnable)
        if (enabled) {
            if (wakeEngine == null) {
                wakeEngine = WakeWordEngine(
                    context = context,
                    isMuted = { isAnySpeaking() || speakingActive.get() || captureBusy.get() || voiceState == "preparing" || voiceState == "listening" || voiceState == "processing" },
                    onStatus = { lastAiReply = it },
                    onWakeDetected = { mainHandler.post { onKralWakeDetected() } },
                    onFullCommand = { cmd -> mainHandler.post { onKralFullCommand(cmd) } }
                )
            }
            wakeEngine?.start()
        } else {
            wakeEngine?.stop()
            mainHandler.post {
                mainHandler.removeCallbacks(listenTimeoutRunnable)
                captureBusy.set(false)
                try { speechRecognizer?.cancel() } catch (_: Exception) {}
                restoreMediaAudio()
                voiceState = "idle"
            }
        }
    }

    private fun onKralFullCommand(cmd: String) {
        mainHandler.removeCallbacks(resumeRunnable)
        duckMediaAudio()
        voiceState = "processing"
        lastTranscript = "Kral $cmd"
        lastAiReply = "Uygulanıyor..."
        playCueTone(ToneGenerator.TONE_PROP_ACK, 40)
        diagHelper.handleSpoken(cmd, prefs.getBoolean("ai_followup", true))
        scheduleWakeResume(2200L)
    }

    private fun onKralWakeDetected() {
        if (isAnySpeaking() || speakingActive.get()) {
            scheduleWakeResume(500L)
            return
        }
        if (!captureBusy.compareAndSet(false, true)) {
            scheduleWakeResume(500L)
            return
        }
        mainHandler.removeCallbacks(resumeRunnable)
        duckMediaAudio()
        voiceState = "preparing"
        lastTranscript = "Mikrofon açılıyor..."
        lastAiReply = "Sinyal gelince konuşun..."
        startActiveListeningImmediate()
    }

    fun startVoiceRecognition(fromAuto: Boolean = false) {
        speechToken++
        speakingActive.set(false)
        try { tts?.stop() } catch (_: Exception) {}
        if (!captureBusy.compareAndSet(false, true)) {
            mainHandler.post {
                mainHandler.removeCallbacks(listenTimeoutRunnable)
                try { speechRecognizer?.cancel() } catch (_: Exception) {}
                captureBusy.set(false)
                voiceState = "idle"
                restoreMediaAudio()
                scheduleWakeResume(450L)
            }
            return
        }
        mainHandler.removeCallbacks(resumeRunnable)
        duckMediaAudio()
        voiceState = "preparing"
        lastTranscript = "Mikrofon açılıyor..."
        lastAiReply = "Sinyal gelince konuşun..."
        pool.execute {
            wakeEngine?.pauseAndWait()
            mainHandler.post { startActiveListeningImmediate() }
        }
    }

    private fun triggerFollowUpCapture() {
        mainHandler.postDelayed({
            if (isAnySpeaking() || speakingActive.get()) {
                triggerFollowUpCapture()
            } else {
                // Hoparlör yankısı tamamen sönsün diye kısa bekleme, ardından mikrofonu aç
                mainHandler.postDelayed({ startVoiceRecognition(false) }, 350L)
            }
        }, 400L)
    }

    private fun startActiveListeningImmediate() {
        if (!hasPerm(Manifest.permission.RECORD_AUDIO)) {
            captureBusy.set(false); voiceState = "error"; restoreMediaAudio()
            lastTranscript = "Mikrofon izni yok"; scheduleWakeResume(1000L); return
        }
        try {
            duckMediaAudio()
            lastPartialSpoken = ""
            try { speechRecognizer?.destroy() } catch (_: Exception) {}
            speechRecognizer = createRecognizer()
            if (speechRecognizer == null) {
                captureBusy.set(false); voiceState = "error"; restoreMediaAudio()
                lastAiReply = "Ses tanıma servisi bulunamadı"; scheduleWakeResume(1200L); return
            }

            val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_LANGUAGE, "tr-TR")
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "tr-TR")
                putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
                putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS, 600L)
                putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 700L)
                putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 900L)
            }
            voiceState = "preparing"
            mainHandler.removeCallbacks(listenTimeoutRunnable)
            mainHandler.postDelayed(listenTimeoutRunnable, 11_000L)
            speechRecognizer?.startListening(intent)
        } catch (_: Exception) {
            mainHandler.removeCallbacks(listenTimeoutRunnable)
            captureBusy.set(false)
            restoreMediaAudio()
            voiceState = "idle"
            scheduleWakeResume(800L)
        }
    }

    private fun scheduleWakeResume(ms: Long) {
        mainHandler.removeCallbacks(resumeRunnable)
        mainHandler.postDelayed(resumeRunnable, ms)
    }

    fun destroy() {
        autoListen = false
        speechToken++
        speakingActive.set(false)
        mainHandler.removeCallbacks(resumeRunnable)
        mainHandler.removeCallbacks(listenTimeoutRunnable)
        wakeEngine?.stop()
        restoreMediaAudio()
        try { speakExecutor.shutdownNow() } catch (_: Exception) {}
        try { exoPlayer?.release() } catch (_: Exception) {}
        exoPlayer = null
        try { (context.getSystemService(Context.LOCATION_SERVICE) as LocationManager).removeUpdates(locationListener) } catch (_: Exception) {}
        try { speechRecognizer?.destroy() } catch (_: Exception) {}
        speechRecognizer = null
        try { tts?.shutdown() } catch (_: Exception) {}
    }
}
