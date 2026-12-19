package com.otokokpit.bridge

import android.content.SharedPreferences
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import android.util.Base64
import org.json.JSONArray
import org.json.JSONObject
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.concurrent.CopyOnWriteArrayList

class AiBrain(private val prefs: SharedPreferences) {

    data class AiResult(
        val action: String,
        val target: String,
        val reply: String,
        val expectReply: Boolean = false
    )

    private val history = CopyOnWriteArrayList<Pair<String, String>>()
    @Volatile var isNaturalSpeaking = false
    @Volatile var lastError = ""
    @Volatile private var cachedTtsModel: String? = null

    private fun isGeminiKey(key: String): Boolean =
        key.startsWith("AIza") || key.startsWith("AQ.")

    fun hasKey(): Boolean {
        val provider = prefs.getString("ai_provider", "auto") ?: "auto"
        if (provider == "custom") return !(prefs.getString("ai_custom_url", "") ?: "").trim().isEmpty()
        return !(prefs.getString("ai_key", "") ?: "").trim().isEmpty()
    }

    fun clearMemory() {
        history.clear()
    }

    fun ask(userText: String, liveContext: String): AiResult? {
        val key = (prefs.getString("ai_key", "") ?: "").trim()
        val provider = prefs.getString("ai_provider", "auto") ?: "auto"
        val customModel = (prefs.getString("ai_model", "") ?: "").trim()
        val customUrl = (prefs.getString("ai_custom_url", "") ?: "").trim()
        val userName = (prefs.getString("greet_name", "") ?: "").trim()

        if (provider != "custom" && key.isEmpty()) return null
        if (provider == "custom" && customUrl.isEmpty()) return null

        val memBlock = if (history.isEmpty()) "Yok" else history.takeLast(6).joinToString("\n") { "${it.first}: ${it.second}" }
        val systemPrompt = """
Sen KRAL araç içi Türkçe sesli asistanı ve 2006 Hyundai Getz 1.5 CRDi VGT (D4FA dizel) uzmanısın.
${if (userName.isNotEmpty()) "Sürücünün adı: $userName." else ""}
Sürücü mecazlı, argo, duygusal veya dolaylı konuşabilir. Her zaman asıl niyeti çöz. Cevapların kısa, doğal, samimi ve sesli okunmaya uygun olsun (en fazla 3 kısa cümle).

Önceki kısa sohbet hafızası:
$memBlock

Anlık araç, ayarlar, arıza kodları ve hava verileri:
$liveContext

Radyo ID ve Tarzları:
powerturk (Türkçe pop), powerfm (yabancı pop), superfm (Türkçe pop), joyturk (sakin slow), metrofm (yabancı hit), slowturk (duygusal slow), trtfm (karışık nostalji), kafaradyo (sohbet/alternatif), bestfm (popüler/sohbet), alemfm (eğlenceli pop), kralpop (Türkçe pop), fenomen (club/enerjik), voyage (kafa dinlemelik/ambient), radyo2000 (arabesk/damar), istanbulfm (Türkçe karışık).

Aksiyonlar:
- Radyo aç -> play_radio (target=radyo_id) | Radyo kapat -> stop_radio
- TV aç -> play_tv (target=kanal adı, örn "TRT 1", "Star TV", "NTV")
- Şarkı/müzik çal ("pop müzik aç", "Tarkan çal", "90lar çal", "YT Music ...") -> play_yt_music (target=şarkı/sanatçı/tür)
- Video/belgesel/film izle ("belgesel aç", "komik video aç", "maç özeti aç", "YouTube'da ... izle") -> play_yt_video (target=aranacak konu)
- Sadece YouTube veya YouTube Music ekranını aç -> open_youtube veya open_yt_music
- Medya kontrol -> media_pause, media_play, media_next, media_prev, close_video
- Navigasyon -> nav_go (target="home"|"work"|"benzinlik"|"otopark"|"dinlenme"|"sarj"|adres)
- Park yeri -> park_save ("buraya park ettim")
- Sekme/Kart aç -> tab_obd (Getz), tab_radio, open_youtube, open_yt_music, tab_tv, tab_diag
- Ayarlar -> set_max_speed, set_max_temp, set_alerts ("1"/"0"), set_demo ("1"/"0"), set_volume ("up"|"down"|"mute"|"0-100"), refresh_radios, refresh_weather, stop_auto_listen
- Getz OBD2 -> scan_dtc, explain_dtc, health_test, clear_dtc
- Sohbet / anlık bilgi -> none

Eğer sürücüye bir soru sorup cevap bekliyorsan "expectReply":true yap, aksi halde false yap.
SADECE şu JSON formatında yanıt ver:
{"action":"...","target":"...","reply":"Türkçe sesli yanıt","expectReply":false}
        """.trimIndent()

        val rawText = try {
            val resolvedProvider = if (provider == "auto") {
                when {
                    isGeminiKey(key) -> "gemini"
                    key.startsWith("gsk_") -> "groq"
                    key.startsWith("sk-or-") -> "openrouter"
                    else -> "openai"
                }
            } else provider

            when (resolvedProvider) {
                "gemini" -> callGemini(key, customModel, systemPrompt, userText)
                "groq" -> callOpenAiStyle("https://api.groq.com/openai/v1/chat/completions", key, customModel.ifEmpty { "llama-3.3-70b-versatile" }, systemPrompt, userText)
                "openrouter" -> callOpenAiStyle("https://openrouter.ai/api/v1/chat/completions", key, customModel.ifEmpty { "google/gemini-2.0-flash-exp:free" }, systemPrompt, userText)
                "custom" -> {
                    val ep = if (customUrl.endsWith("/chat/completions")) customUrl else "${customUrl.trimEnd('/')}/v1/chat/completions"
                    callOpenAiStyle(ep, key, customModel.ifEmpty { "llama3" }, systemPrompt, userText)
                }
                else -> callOpenAiStyle("https://api.openai.com/v1/chat/completions", key, customModel.ifEmpty { "gpt-4o-mini" }, systemPrompt, userText)
            }
        } catch (e: Exception) {
            lastError = e.message ?: "Bağlantı hatası"
            return null
        } ?: return null

        lastError = ""
        val result = parseAiJson(rawText)
        history.add("Sürücü" to userText)
        history.add("Asistan" to result.reply)
        while (history.size > 12) history.removeAt(0)
        return result
    }

    private fun discoverGeminiModels(key: String, wantTts: Boolean): List<String> {
        val found = ArrayList<String>()
        try {
            val enc = URLEncoder.encode(key, "UTF-8")
            val conn = (URL("https://generativelanguage.googleapis.com/v1beta/models?key=$enc").openConnection() as HttpURLConnection).apply {
                connectTimeout = 7000; readTimeout = 8000
            }
            if (conn.responseCode !in 200..299) { conn.disconnect(); return found }
            val arr = JSONObject(conn.inputStream.bufferedReader().use { it.readText() }).optJSONArray("models") ?: return found
            for (i in 0 until arr.length()) {
                val m = arr.getJSONObject(i)
                val id = m.optString("name", "").removePrefix("models/")
                val methods = m.optJSONArray("supportedGenerationMethods")?.toString() ?: ""
                if (!methods.contains("generateContent")) continue
                val low = id.lowercase()
                if (wantTts) {
                    if (low.contains("tts")) found.add(id)
                } else {
                    if (low.contains("flash") && !low.contains("tts") && !low.contains("image") &&
                        !low.contains("embedding") && !low.contains("audio") && !low.contains("computer-use")
                    ) {
                        found.add(id)
                    }
                }
            }
            found.sortDescending()
        } catch (_: Exception) {}
        return found
    }

    private fun callGemini(key: String, customModel: String, systemPrompt: String, userText: String): String? {
        val encKey = URLEncoder.encode(key, "UTF-8")
        val saved = (prefs.getString("ai_discovered_model", "") ?: "").trim()
        val candidates = LinkedHashSet<String>()
        if (customModel.isNotEmpty()) candidates.add(customModel.removePrefix("models/"))
        if (saved.isNotEmpty()) candidates.add(saved)
        candidates.addAll(listOf("gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3.6-flash", "gemini-2.5-flash", "gemini-2.5-flash-lite"))

        fun tryModel(model: String): String? {
            return try {
                val url = URL("https://generativelanguage.googleapis.com/v1beta/models/$model:generateContent?key=$encKey")
                val body = JSONObject().apply {
                    put("contents", JSONArray().put(JSONObject().apply {
                        put("parts", JSONArray().put(JSONObject().put("text", "$systemPrompt\n\nSürücü: $userText")))
                    }))
                    put("generationConfig", JSONObject().apply {
                        put("temperature", 0.35)
                        put("responseMimeType", "application/json")
                    })
                }
                val resp = postJson(url, body.toString(), null, 12000)
                val cand = JSONObject(resp).getJSONArray("candidates").getJSONObject(0)
                val text = cand.getJSONObject("content").getJSONArray("parts").getJSONObject(0).getString("text")
                prefs.edit().putString("ai_discovered_model", model).apply()
                text
            } catch (e: Exception) {
                lastError = "($model) ${e.message ?: "Hata"}"
                null
            }
        }

        for (model in candidates) {
            tryModel(model)?.let { return it }
        }

        // Anahtarin erisebildigi modelleri canli kesfet ve tekrar dene
        for (model in discoverGeminiModels(key, false).take(6)) {
            if (model in candidates) continue
            tryModel(model)?.let { return it }
        }

        // Son yedek: Google OpenAI uyumlu uc nokta
        for (model in listOf("gemini-3.5-flash-lite", "gemini-2.5-flash")) {
            try {
                return callOpenAiStyle("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", key, model, systemPrompt, userText)
            } catch (e: Exception) {
                lastError = e.message ?: "HTTP hatası"
            }
        }
        return null
    }

    fun speakWithGeminiNatural(text: String): Boolean {
        val enabled = prefs.getBoolean("ai_natural_voice", true)
        val key = (prefs.getString("ai_key", "") ?: "").trim()
        val provider = prefs.getString("ai_provider", "auto") ?: "auto"
        val isGem = provider == "gemini" || (provider == "auto" && isGeminiKey(key))
        if (!enabled || !isGem || key.isEmpty() || text.isBlank()) return false

        val encKey = URLEncoder.encode(key, "UTF-8")
        val voiceName = prefs.getString("ai_voice_name", "Kore") ?: "Kore"
        val ttsModels = LinkedHashSet<String>()
        cachedTtsModel?.let { ttsModels.add(it) }
        ttsModels.add("gemini-2.5-flash-preview-tts")
        ttsModels.addAll(discoverGeminiModels(key, true).take(3))

        for (model in ttsModels) {
            try {
                val url = URL("https://generativelanguage.googleapis.com/v1beta/models/$model:generateContent?key=$encKey")
                val body = JSONObject().apply {
                    put("contents", JSONArray().put(JSONObject().apply {
                        put("parts", JSONArray().put(JSONObject().put("text", text)))
                    }))
                    put("generationConfig", JSONObject().apply {
                        put("temperature", 0.7)
                        put("responseModalities", JSONArray().put("AUDIO"))
                        put("speechConfig", JSONObject().apply {
                            put("voiceConfig", JSONObject().apply {
                                put("prebuiltVoiceConfig", JSONObject().apply { put("voiceName", voiceName) })
                            })
                        })
                    })
                }
                val resp = postJson(url, body.toString(), null, 15000)
                val part = JSONObject(resp).getJSONArray("candidates").getJSONObject(0)
                    .getJSONObject("content").getJSONArray("parts").getJSONObject(0)
                val b64 = part.getJSONObject("inlineData").getString("data")
                val pcm = Base64.decode(b64, Base64.DEFAULT)
                cachedTtsModel = model
                playPcm24k(pcm)
                return true
            } catch (_: Exception) {}
        }
        return false
    }

    private fun playPcm24k(pcm: ByteArray) {
        isNaturalSpeaking = true
        var track: AudioTrack? = null
        try {
            val minBuf = AudioTrack.getMinBufferSize(24000, AudioFormat.CHANNEL_OUT_MONO, AudioFormat.ENCODING_PCM_16BIT).coerceAtLeast(8192)
            track = AudioTrack.Builder()
                .setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build()
                )
                .setAudioFormat(
                    AudioFormat.Builder()
                        .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                        .setSampleRate(24000)
                        .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                        .build()
                )
                .setBufferSizeInBytes(minBuf)
                .setTransferMode(AudioTrack.MODE_STREAM)
                .build()
            track.play()
            track.write(pcm, 0, pcm.size)
            track.stop()
        } finally {
            try { track?.release() } catch (_: Exception) {}
            isNaturalSpeaking = false
        }
    }

    private fun callOpenAiStyle(endpoint: String, key: String, model: String, systemPrompt: String, userText: String): String? {
        val body = JSONObject().apply {
            put("model", model); put("temperature", 0.35)
            put("messages", JSONArray().apply {
                put(JSONObject().put("role", "system").put("content", systemPrompt))
                put(JSONObject().put("role", "user").put("content", userText))
            })
        }
        val auth = if (key.isNotEmpty()) "Bearer $key" else null
        val resp = postJson(URL(endpoint), body.toString(), auth, 12000)
        return JSONObject(resp).getJSONArray("choices").getJSONObject(0).getJSONObject("message").getString("content")
    }

    private fun postJson(url: URL, payload: String, authHeader: String?, timeoutMs: Int): String {
        val conn = (url.openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"; connectTimeout = 9000; readTimeout = timeoutMs; doOutput = true
            setRequestProperty("Content-Type", "application/json; charset=UTF-8")
            if (authHeader != null) setRequestProperty("Authorization", authHeader)
        }
        OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { it.write(payload) }
        val stream = if (conn.responseCode in 200..299) conn.inputStream else conn.errorStream
        val text = stream?.bufferedReader()?.use { it.readText() } ?: ""
        if (conn.responseCode !in 200..299) {
            val snippet = text.replace("\n", " ").take(100)
            throw RuntimeException("HTTP ${conn.responseCode}${if (snippet.isNotBlank()) " $snippet" else ""}")
        }
        return text
    }

    private fun parseAiJson(raw: String): AiResult {
        return try {
            val s = raw.indexOf('{'); val e = raw.lastIndexOf('}')
            val clean = if (s >= 0 && e > s) raw.substring(s, e + 1) else raw
            val j = JSONObject(clean)
            AiResult(
                action = j.optString("action", "none"),
                target = j.optString("target", ""),
                reply = j.optString("reply", "Tamamdır."),
                expectReply = j.optBoolean("expectReply", false)
            )
        } catch (_: Exception) {
            AiResult("none", "", raw.replace("{", "").replace("}", "").take(180), false)
        }
    }
}
