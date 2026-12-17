package com.otokokpit.bridge

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaPlayer
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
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
    private val getObdStats: () -> Pair<Int, Int>
) : TextToSpeech.OnInitListener {

    data class RadioStation(val id: String, val name: String, val url: String, val color: String)

    val stations = listOf(
        RadioStation("powerturk", "PowerTürk", "https://listen.powerapp.com.tr/powerturk/abr/powerturk/128/playlist.m3u8", "#E11D48"),
        RadioStation("superfm", "Süper FM", "https://playerservices.streamtheworld.com/api/livestream-redirect/SUPER_FM.mp3", "#DC2626"),
        RadioStation("joyturk", "JoyTürk", "https://playerservices.streamtheworld.com/api/livestream-redirect/JOY_TURK.mp3", "#F59E0B"),
        RadioStation("metrofm", "Metro FM", "https://playerservices.streamtheworld.com/api/livestream-redirect/METRO_FM.mp3", "#2563EB"),
        RadioStation("slowturk", "Slow Türk", "https://radyo.duhnet.tv/slowturk", "#7C3AED"),
        RadioStation("trtfm", "TRT FM", "https://radio-trtfm.live.trt.com.tr/master.m3u8", "#0284C7"),
        RadioStation("kafaradyo", "Kafa Radyo", "https://moondigitalmaster.radyotvonline.net/kafaradyo/playlist.m3u8", "#059669"),
        RadioStation("powerfm", "Power FM", "https://listen.powerapp.com.tr/powerfm/abr/powerfm/128/playlist.m3u8", "#DB2777")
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
    @Volatile var lastTranscript = ""
    @Volatile var pendingTab = 0
    @Volatile var pendingUrl = ""
    @Volatile var pendingActionId = 0L

    private var tts: TextToSpeech? = TextToSpeech(context, this)
    private var ttsReady = false
    private var mediaPlayer: MediaPlayer? = null
    private var speechRecognizer: SpeechRecognizer? = null
    @Volatile private var lat = 41.0082
    @Volatile private var lon = 28.9784
    @Volatile private var lastWeatherFetch = 0L

    private val locationListener = LocationListener { loc -> updateLocation(loc) }

    private fun hasPerm(p: String) =
        context.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            tts?.language = Locale("tr", "TR")
            ttsReady = true
        }
    }

    fun speak(text: String) {
        if (ttsReady) {
            tts?.speak(text, TextToSpeech.QUEUE_FLUSH, null, "oto_${System.currentTimeMillis()}")
        }
    }

    fun playRadio(id: String) {
        val station = stations.firstOrNull { it.id == id } ?: stations.first()
        mainHandler.post {
            try {
                mediaPlayer?.release()
                mediaPlayer = null
                requestAudioFocus()
                activeRadioId = station.id
                activeRadioName = "${station.name} (Bağlanıyor...)"
                radioPlaying = true

                val mp = MediaPlayer().apply {
                    setWakeMode(context, PowerManager.PARTIAL_WAKE_LOCK)
                    setAudioAttributes(
                        AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_MEDIA)
                            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                            .build()
                    )
                    setDataSource(station.url)
                    setOnPreparedListener {
                        it.start()
                        activeRadioName = station.name
                        radioPlaying = true
                    }
                    setOnErrorListener { _, _, _ ->
                        activeRadioName = "${station.name} (Yayın hatası)"
                        radioPlaying = false
                        true
                    }
                    prepareAsync()
                }
                mediaPlayer = mp
            } catch (_: Exception) {
                activeRadioName = "${station.name} (Açılamadı)"
                radioPlaying = false
            }
        }
    }

    fun stopRadio() {
        mainHandler.post {
            try {
                mediaPlayer?.stop()
                mediaPlayer?.release()
            } catch (_: Exception) {}
            mediaPlayer = null
            radioPlaying = false
            activeRadioId = ""
            activeRadioName = "Durduruldu"
        }
    }

    private fun requestAudioFocus() {
        val am = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
        val attrs = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_MEDIA)
            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
            .build()
        val req = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
            .setAudioAttributes(attrs)
            .setOnAudioFocusChangeListener { focus ->
                if (focus == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK) {
                    mediaPlayer?.setVolume(0.25f, 0.25f)
                } else if (focus == AudioManager.AUDIOFOCUS_GAIN) {
                    mediaPlayer?.setVolume(1.0f, 1.0f)
                }
            }.build()
        am.requestAudioFocus(req)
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
                if (last != null) updateLocation(last)
                else pool.execute { fetchWeatherAndCity(true) }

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
        lat = loc.latitude
        lon = loc.longitude
        if (System.currentTimeMillis() - lastWeatherFetch > 120000L) {
            pool.execute { fetchWeatherAndCity(false) }
        }
    }

    fun fetchWeatherAndCity(force: Boolean) {
        if (!force && System.currentTimeMillis() - lastWeatherFetch < 60000L) return
        lastWeatherFetch = System.currentTimeMillis()
        try {
            val wUrl = "https://api.open-meteo.com/v1/forecast?latitude=$lat&longitude=$lon&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto"
            val wJson = JSONObject(httpGet(wUrl))
            val cur = wJson.getJSONObject("current")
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
            val city = gJson.optString("city", "")
            val sub = gJson.optString("principalSubdivision", "")
            val cityFinal = if (city.isNotEmpty()) city else sub
            val parts = ArrayList<String>()
            if (loc.isNotEmpty()) parts.add(loc)
            if (cityFinal.isNotEmpty() && cityFinal != loc) parts.add(cityFinal)
            if (parts.isNotEmpty()) cityName = parts.joinToString(", ")
        } catch (_: Exception) {}
    }

    private fun httpGet(urlStr: String): String {
        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            connectTimeout = 6000
            readTimeout = 6000
        }
        return conn.inputStream.bufferedReader().use { it.readText() }
    }

    private fun decodeWmoTr(code: Int): String = when (code) {
        0 -> "Açık / Güneşli"
        1, 2 -> "Az Bulutlu"
        3 -> "Çok Bulutlu"
        45, 48 -> "Sisli"
        51, 53, 55 -> "Çiseleyen Yağmur"
        61, 63, 65 -> "Yağmurlu"
        71, 73, 75 -> "Kar Yağışlı"
        80, 81, 82 -> "Sağanak Yağışlı"
        95, 96, 99 -> "Fırtınalı"
        else -> "Parçalı Bulutlu"
    }

    fun startVoiceRecognition() {
        mainHandler.post {
            if (!hasPerm(Manifest.permission.RECORD_AUDIO)) {
                voiceState = "error"; lastTranscript = "Mikrofon izni verilmedi"; return@post
            }
            if (!SpeechRecognizer.isRecognitionAvailable(context)) {
                voiceState = "error"; lastTranscript = "Google ses tanıma servisi bulunamadı"; return@post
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
                        override fun onError(error: Int) { voiceState = "idle"; lastTranscript = "Kod: $error" }
                        override fun onResults(results: Bundle?) {
                            voiceState = "idle"
                            val spoken = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull() ?: ""
                            lastTranscript = spoken
                            processVoiceCommand(spoken)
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
                voiceState = "listening"
                speechRecognizer?.startListening(intent)
            } catch (_: Exception) {
                voiceState = "error"; lastTranscript = "Başlatılamadı"
            }
        }
    }

    private fun processVoiceCommand(raw: String) {
        val cmd = raw.lowercase(Locale("tr", "TR"))
        when {
            cmd.contains("youtube music") || cmd.contains("müzik") -> {
                pendingTab = 3; pendingUrl = "https://music.youtube.com"; pendingActionId = System.currentTimeMillis()
                speak("YouTube Music açılıyor")
            }
            cmd.contains("youtube") -> {
                pendingTab = 3; pendingUrl = "https://m.youtube.com"; pendingActionId = System.currentTimeMillis()
                speak("YouTube açılıyor")
            }
            cmd.contains("kapat") || cmd.contains("durdur") || cmd.contains("sus") -> {
                stopRadio(); speak("Radyo durduruldu")
            }
            cmd.contains("power türk") || cmd.contains("powertürk") -> {
                pendingTab = 2; pendingUrl = ""; pendingActionId = System.currentTimeMillis()
                playRadio("powerturk"); speak("PowerTürk açılıyor")
            }
            cmd.contains("süper") -> {
                pendingTab = 2; pendingUrl = ""; pendingActionId = System.currentTimeMillis()
                playRadio("superfm"); speak("Süper FM açılıyor")
            }
            cmd.contains("joy") -> {
                pendingTab = 2; pendingUrl = ""; pendingActionId = System.currentTimeMillis()
                playRadio("joyturk"); speak("JoyTürk açılıyor")
            }
            cmd.contains("metro") -> {
                pendingTab = 2; pendingUrl = ""; pendingActionId = System.currentTimeMillis()
                playRadio("metrofm"); speak("Metro FM açılıyor")
            }
            cmd.contains("slow") -> {
                pendingTab = 2; pendingUrl = ""; pendingActionId = System.currentTimeMillis()
                playRadio("slowturk"); speak("Slow Türk açılıyor")
            }
            cmd.contains("trt") -> {
                pendingTab = 2; pendingUrl = ""; pendingActionId = System.currentTimeMillis()
                playRadio("trtfm"); speak("TRT FM açılıyor")
            }
            cmd.contains("kafa") -> {
                pendingTab = 2; pendingUrl = ""; pendingActionId = System.currentTimeMillis()
                playRadio("kafaradyo"); speak("Kafa Radyo açılıyor")
            }
            cmd.contains("radyo") -> {
                pendingTab = 2; pendingUrl = ""; pendingActionId = System.currentTimeMillis()
                playRadio("powerturk"); speak("Radyo açılıyor")
            }
            cmd.contains("hava") -> {
                pendingTab = 2; pendingUrl = ""; pendingActionId = System.currentTimeMillis()
                speak("$cityName hava durumu $weatherDesc, sıcaklık $weatherTemp derece")
            }
            cmd.contains("sıcaklık") || cmd.contains("hararet") || cmd.contains("hız") || cmd.contains("araç") || cmd.contains("obd") -> {
                val (temp, spd) = getObdStats()
                pendingTab = 1; pendingUrl = ""; pendingActionId = System.currentTimeMillis()
                speak("Motor suyu sıcaklığı $temp derece, hızınız $spd kilometre")
            }
        }
    }

    fun destroy() {
        stopRadio()
        try {
            val lm = context.getSystemService(Context.LOCATION_SERVICE) as LocationManager
            lm.removeUpdates(locationListener)
        } catch (_: Exception) {}
        try { speechRecognizer?.destroy() } catch (_: Exception) {}
        try { tts?.shutdown() } catch (_: Exception) {}
    }
}
