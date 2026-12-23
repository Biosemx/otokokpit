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

class AiBrain(
    private val prefs: SharedPreferences,
    private val ttsCacheDir: java.io.File? = null
) {

    data class AiResult(
        val action: String,
        val target: String,
        val reply: String,
        val expectReply: Boolean = false,
        val actions: List<Pair<String, String>> = emptyList()
    )

    private val history = CopyOnWriteArrayList<Pair<String, String>>()
    private val modelCooldownUntil = java.util.concurrent.ConcurrentHashMap<String, Long>()
    private val azureTts = AzureTtsClient(ttsCacheDir)
    private val ttsMemCache = object : LinkedHashMap<String, Pair<ByteArray, Int>>(24, 0.75f, true) {
        override fun removeEldestEntry(eldest: MutableMap.MutableEntry<String, Pair<ByteArray, Int>>?): Boolean = size > 24
    }
    @Volatile private var geminiSpeaking = false
    val isNaturalSpeaking: Boolean
        get() = geminiSpeaking || azureTts.isPlaying
    @Volatile var lastError = ""
    @Volatile var lastTtsStatus = ""
    @Volatile var lastTtsLevel = "idle" // idle | busy | ok | warn | err
    @Volatile var lastLlmProvider = ""
    @Volatile private var cachedTtsModel: String? = null
    @Volatile private var stopRequested = false
    @Volatile private var activeTrack: AudioTrack? = null

    fun stopNaturalSpeaking() {
        stopRequested = true
        try { azureTts.stop() } catch (_: Exception) {}
        try { activeTrack?.pause(); activeTrack?.flush(); activeTrack?.stop() } catch (_: Exception) {}
    }

    private fun extractApiErrorMsg(rawMsg: String): String {
        val idx = rawMsg.indexOf('{')
        if (idx >= 0) {
            try {
                val errObj = JSONObject(rawMsg.substring(idx)).optJSONObject("error")
                val m = errObj?.optString("message", "")?.trim() ?: ""
                if (m.isNotEmpty()) return m
            } catch (_: Exception) {}
        }
        return rawMsg.trim()
    }

    private fun isQuotaError(msg: String): Boolean {
        val low = msg.lowercase()
        return low.contains("429") || low.contains("quota") || low.contains("resource_exhausted") || low.contains("rate limit")
    }

    private fun isAuthOrMissingError(msg: String): Boolean {
        val low = msg.lowercase()
        return low.contains("401") || low.contains("403") || low.contains("api_key_invalid") || low.contains("permission")
    }

    private fun formatTtsError(model: String, rawMsg: String): String {
        val clean = extractApiErrorMsg(rawMsg)
        val low = rawMsg.lowercase()
        return when {
            low.contains("api_key_invalid") || low.contains("401") ->
                "API anahtarı geçersiz veya süresi dolmuş (HTTP 401)"
            low.contains("429") && (low.contains("quota") || low.contains("billing") || low.contains("limit: 0")) ->
                "$model kotası doldu (HTTP 429 — AI Studio plan/kota limitini kontrol et)"
            low.contains("429") ->
                "$model hız limiti aşıldı (HTTP 429 — birkaç saniye sonra tekrar dene)"
            low.contains("403") ->
                "$model erişim reddedildi (HTTP 403 — API anahtarı yetkisiz veya ücretli katman gerekli)"
            low.contains("404") ->
                "$model bulunamadı (HTTP 404)"
            low.contains("timeout") || low.contains("timed out") ->
                "$model zaman aşımına uğradı"
            low.contains("unable to resolve host") || low.contains("failed to connect") || low.contains("network") ->
                "İnternet bağlantısı yok veya sunucuya ulaşılamadı"
            else -> "$model hatası: ${clean.take(140)}"
        }
    }

    fun getLocalSpeechRate(): Float = when (prefs.getString("ai_voice_speed", "normal") ?: "normal") {
        "slow" -> 0.88f
        "fast" -> 1.15f
        else -> 1.0f
    }

    fun resolveStylePrompt(styleId: String, customText: String, speedId: String): String {
        val base = when (styleId) {
            "calm" -> "calm, composed, reassuring, clear and steady tone"
            "cheerful" -> "cheerful, upbeat, friendly, smiling and lively"
            "copilot" -> "confident, concise, crisp automotive co-pilot tone, trustworthy and natural"
            "radio" -> "smooth, velvety, warm late-night radio host tone"
            "expert" -> "knowledgeable, articulate, firm and reassuring automotive specialist"
            "gentle" -> "soft, gentle, soothing and relaxed tone"
            "custom" -> customText.trim().ifEmpty { "natural, warm, conversational Turkish" }
            else -> "natural, warm, conversational and human-like"
        }
        val pace = when (speedId) {
            "slow" -> "unhurried slow pace"
            "fast" -> "brisk energetic pace"
            else -> "natural conversational pace"
        }
        return "$base, $pace"
    }

    private fun stylePersonaHint(): String = when (prefs.getString("ai_voice_style", "natural") ?: "natural") {
        "calm" -> "Konuşma üslubun sakin, dengeli ve güven verici olsun."
        "cheerful" -> "Konuşma üslubun samimi, neşeli ve enerjik olsun."
        "copilot" -> "Konuşma üslubun net, kısa ve öz bir araç içi yardımcı pilot gibi olsun."
        "radio" -> "Konuşma üslubun sıcak, akıcı ve keyifli bir radyo sunucusu gibi olsun."
        "expert" -> "Konuşma üslubun teknik açıdan bilgili, net ve otoriter bir usta gibi olsun."
        "gentle" -> "Konuşma üslubun yumuşak, nazik ve dinlendirici olsun."
        "custom" -> {
            val c = (prefs.getString("ai_voice_style_custom", "") ?: "").trim()
            if (c.isNotEmpty()) "İstenen konuşma tarzı: $c." else ""
        }
        else -> "Konuşma üslubun doğal, sıcak ve gerçek bir insan gibi samimi olsun."
    }

    private fun isGeminiKey(key: String): Boolean =
        key.startsWith("AIza") || key.startsWith("AQ.")

    fun hasKey(): Boolean {
        val provider = prefs.getString("ai_provider", "auto") ?: "auto"
        if (provider == "custom") return !(prefs.getString("ai_custom_url", "") ?: "").trim().isEmpty()
        return !(prefs.getString("ai_key", "") ?: "").trim().isEmpty() ||
            !(prefs.getString("ai_key_groq", "") ?: "").trim().isEmpty() ||
            !(prefs.getString("ai_key_openrouter", "") ?: "").trim().isEmpty()
    }

    private val cmdCache = VoiceCommandCache(prefs)

    fun clearMemory() {
        history.clear()
        cmdCache.clear()
    }

    private fun tryGroq(key: String, customModel: String, systemPrompt: String, userText: String): String? {
        val models = LinkedHashSet<String>()
        if (customModel.isNotEmpty() && !customModel.startsWith("gemini-")) models.add(customModel)
        // gpt-oss-20b is ultra-fast (~250ms) for short cockpit JSON commands; 120b and qwen3.8 back it up
        models.addAll(listOf("openai/gpt-oss-20b", "openai/gpt-oss-120b", "qwen/qwen3.8-27b"))
        for (m in models) {
            val cd = modelCooldownUntil["groq:$m"] ?: 0L
            if (cd > System.currentTimeMillis()) continue
            try {
                val res = callOpenAiStyle("https://api.groq.com/openai/v1/chat/completions", key, m, systemPrompt, userText)
                if (!res.isNullOrBlank()) {
                    lastLlmProvider = "Groq ($m)"
                    return res
                }
            } catch (e: Exception) {
                val raw = e.message ?: "Groq hatası"
                lastError = "Groq ($m): $raw"
                val wait = cooldownMsForError(raw)
                if (wait > 0) modelCooldownUntil["groq:$m"] = System.currentTimeMillis() + wait
                if (isAuthOrMissingError(raw)) return null
            }
        }
        return null
    }

    private fun tryOpenRouter(key: String, customModel: String, systemPrompt: String, userText: String): String? {
        val models = LinkedHashSet<String>()
        if (customModel.isNotEmpty() && customModel.contains(":free")) models.add(customModel)
        models.addAll(listOf("openrouter/free", "google/gemma-4-31b-it:free", "nvidia/nemotron-3-ultra:free"))
        val headers = mapOf("HTTP-Referer" to "https://kral.local", "X-Title" to "KRAL Kokpit")
        for (m in models) {
            val cd = modelCooldownUntil["or:$m"] ?: 0L
            if (cd > System.currentTimeMillis()) continue
            try {
                val res = callOpenAiStyle("https://openrouter.ai/api/v1/chat/completions", key, m, systemPrompt, userText, headers)
                if (!res.isNullOrBlank()) {
                    lastLlmProvider = "OpenRouter ($m)"
                    return res
                }
            } catch (e: Exception) {
                val raw = e.message ?: "OpenRouter hatası"
                lastError = "OpenRouter ($m): $raw"
                val wait = cooldownMsForError(raw)
                if (wait > 0) modelCooldownUntil["or:$m"] = System.currentTimeMillis() + wait
                if (isAuthOrMissingError(raw)) return null
            }
        }
        return null
    }

    fun ask(userText: String, liveContext: String): AiResult? {
        val key = (prefs.getString("ai_key", "") ?: "").trim()
        val groqBackupKey = (prefs.getString("ai_key_groq", "") ?: "").trim()
        val orBackupKey = (prefs.getString("ai_key_openrouter", "") ?: "").trim()
        val provider = prefs.getString("ai_provider", "auto") ?: "auto"
        val customModel = (prefs.getString("ai_model", "") ?: "").trim()
        val customUrl = (prefs.getString("ai_custom_url", "") ?: "").trim()
        val userName = (prefs.getString("greet_name", "") ?: "").trim()

        if (provider == "custom" && customUrl.isEmpty()) return null
        if (provider != "custom" && key.isEmpty() && groqBackupKey.isEmpty() && orBackupKey.isEmpty()) return null

        // 0) Instant 0 ms replay from persistent learned voice command cache
        cmdCache.lookup(userText)?.let { cached ->
            lastLlmProvider = "Önbellek (0 ms)"
            lastError = ""
            return cached
        }

        val memBlock = if (history.isEmpty()) "Yok" else history.takeLast(6).joinToString("\n") { "${it.first}: ${it.second}" }
        val systemPrompt = """
Sen KRAL araç içi Türkçe sesli asistanı, tam yetkili kokpit kumandası ve 2006 Hyundai Getz 1.5 CRDi VGT (D4FA dizel) motor uzmanısın.
${if (userName.isNotEmpty()) "Sürücünün adı: $userName." else ""}
${stylePersonaHint()}
Sürücü günlük dille, kısa veya çok adımlı konuşabilir ("TRT 1'i aç tam ekran yap", "arıza testi yap ve yorumla", "BMW kadranına geç" vb.). Her zaman asıl niyeti çöz ve gereken TÜM aksiyonları sırayla "actions" dizisinde döndür.
Sesli okunacak "reply" yanıtın doğal, net ve kısa Türkçe olsun (arıza yorumlarken en fazla 3-4 net cümle; normal komutlarda 1 kısa cümle, markdown kullanma).

Önceki kısa sohbet hafızası:
$memBlock

Anlık araç, sensör, medya, kanal ve ayar durumu:
$liveContext

Radyo ID'leri:
powerturk, powerfm, superfm, joyturk, metrofm, slowturk, trtfm, kafaradyo, bestfm, alemfm, kralpop, fenomen, voyage, radyo2000, istanbulfm.

Kullanılabilir Aksiyonlar (actions dizisi içinde bir veya birden fazla kullanabilirsin):
- Radyo aç: play_radio (target=radyo_id) | Radyo/medya durdur: stop_radio
- TV aç: play_tv (target=kanal adı, örn "TRT 1", "Star TV", "NTV", "Habertürk")
- Video Tam Ekran / Çıkış / Sadece Ses: video_fullscreen, video_exit_fullscreen, tv_audio_only, close_video
- YouTube vs YouTube Music (ÇOK ÖNEMLİ — KARIŞTIRMA!):
  * Sürücü açıkça "YouTube'dan ..." / "YouTube'da ..." dediyse ("Music"/"Müzik" demeden, müzik istese bile!) HER ZAMAN play_yt_video (target=aranacak konu) kullan!
  * Sürücü "YouTube Music" / "YT Music" / "YT Müzik" dediyse VEYA hiç "YouTube" demeden genel olarak "şarkı/müzik çal" dediyse play_yt_music (target=şarkı/sanatçı/tür) kullan!
- Açık dış uygulamayı tamamen kapat (YouTube, YT Music, TOD, Netflix, Prime, Spotify vs.): close_app
- Sadece ekran aç: go_home ("ana menüyü aç" / "ana ekrana dön" — arka planda müzik çalmaya devam eder, ekran ana menüye döner), go_back, tab_obd (Hyundai Getz), tab_tv, tab_radio, tab_media, open_youtube, open_yt_music, tab_web, tab_nav, tab_park, tab_settings, tab_eq
- Platform aç: open_platform (target="netflix"|"prime"|"disney"|"tod"|"spotify"|"tabii"|"exxen"|"gain")
- Telefondan uygulama aç: launch_app (target=uygulama adı, örn "WhatsApp", "Waze")
- Medya kontrol: media_pause, media_play, media_next, media_prev, fav_add_current
- Kadranlar: open_speedo, close_speedo, speedo_next, speedo_prev, speedo_demo, speedo_mode (target="0" Neon Mavi V12 | "1" Kırmızı Spor | "2" Mor Perspektif | "3" Karbon Kırmızı | "4" Modern Köşeli | "5" Buz Mavi Konsol)
- Ekolayzır: eq_preset (target="Düz"|"Pop"|"Rock"|"Klasik"|"Dans"), eq_bass (target="1"|"0")
- Navigasyon & Park: nav_go (target="home"|"work"|"benzinlik"|"otopark"|"dinlenme"|"sarj"|adres), park_save
- Ayarlar: set_max_speed, set_max_temp, set_alerts ("1"/"0"), set_demo ("1"/"0"), set_volume ("up"|"down"|"mute"|"0-100"), refresh_radios, refresh_weather, stop_auto_listen
- Getz OBD2 Arıza/Test: scan_dtc (arıza tara; sesli tarama bitince otomatik yapay zeka yorumlar), health_test (Getz sağlık testi + yorum), explain_dtc (mevcut arızayı yorumla), clear_dtc (arıza sil)
- Sadece sohbet / bilgi verme: none

Komut yerine getirildiyse "expectReply":false yap; SADECE sürücüye açık bir soru sorup devam cevabı bekliyorsan "expectReply":true yap.
SADECE şu JSON formatında yanıt ver:
{"actions":[{"action":"...","target":"..."}],"reply":"Türkçe sesli yanıt","expectReply":false}
        """.trimIndent()

        var rawText: String? = null
        try {
            if (provider == "custom") {
                val ep = if (customUrl.endsWith("/chat/completions")) customUrl else "${customUrl.trimEnd('/')}/v1/chat/completions"
                rawText = callOpenAiStyle(ep, key, customModel.ifEmpty { "llama3" }, systemPrompt, userText)
                lastLlmProvider = "Özel Sunucu"
            } else {
                val gemKey = if (isGeminiKey(key)) key else ""
                val grqKey = if (key.startsWith("gsk_")) key else groqBackupKey
                val orKey = if (key.startsWith("sk-or-")) key else orBackupKey
                val oaKey = if (key.isNotEmpty() && gemKey.isEmpty() && !key.startsWith("gsk_") && !key.startsWith("sk-or-")) key else ""

                // Build failover chain: Gemini -> Groq -> OpenRouter -> OpenAI (respecting explicit provider first)
                val chain = ArrayList<String>()
                if (provider == "groq" && grqKey.isNotEmpty()) chain.add("groq")
                else if (provider == "openrouter" && orKey.isNotEmpty()) chain.add("openrouter")
                else if (provider == "openai" && oaKey.isNotEmpty()) chain.add("openai")
                if (gemKey.isNotEmpty() && !chain.contains("gemini")) chain.add("gemini")
                if (grqKey.isNotEmpty() && !chain.contains("groq")) chain.add("groq")
                if (orKey.isNotEmpty() && !chain.contains("openrouter")) chain.add("openrouter")
                if (oaKey.isNotEmpty() && !chain.contains("openai")) chain.add("openai")

                for (p in chain) {
                    val out = when (p) {
                        "gemini" -> callGemini(gemKey, customModel, systemPrompt, userText)?.also { lastLlmProvider = "Gemini" }
                        "groq" -> tryGroq(grqKey, customModel, systemPrompt, userText)
                        "openrouter" -> tryOpenRouter(orKey, customModel, systemPrompt, userText)
                        "openai" -> callOpenAiStyle("https://api.openai.com/v1/chat/completions", oaKey, customModel.ifEmpty { "gpt-4o-mini" }, systemPrompt, userText)?.also { lastLlmProvider = "OpenAI" }
                        else -> null
                    }
                    if (!out.isNullOrBlank()) {
                        rawText = out
                        break
                    }
                }
            }
        } catch (e: Exception) {
            lastError = e.message ?: "Bağlantı hatası"
            return null
        }
        if (rawText == null) return null

        lastError = ""
        val result = VoiceCommandCache.enforceExplicitApp(userText, parseAiJson(rawText))
        cmdCache.store(userText, result)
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
                connectTimeout = 5000; readTimeout = 6000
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

    private fun isTimeoutError(msg: String): Boolean {
        val low = msg.lowercase()
        return low.contains("timeout") || low.contains("timed out")
    }

    private fun callGemini(key: String, customModel: String, systemPrompt: String, userText: String): String? {
        val cdAll = modelCooldownUntil["gemini_llm_all"] ?: 0L
        if (cdAll > System.currentTimeMillis()) return null

        val hasBackup = !(prefs.getString("ai_key_groq", "") ?: "").trim().isEmpty() ||
            !(prefs.getString("ai_key_openrouter", "") ?: "").trim().isEmpty()
        val encKey = URLEncoder.encode(key, "UTF-8")
        val saved = (prefs.getString("ai_discovered_model", "") ?: "").trim()
        val candidates = LinkedHashSet<String>()
        if (customModel.isNotEmpty()) candidates.add(customModel.removePrefix("models/"))
        if (saved.isNotEmpty() && !saved.startsWith("gemini-3.")) candidates.add(saved)
        candidates.addAll(listOf("gemini-2.5-flash-lite", "gemini-2.5-flash"))

        var sawFatalForProvider = false
        var saw404 = false

        fun tryModel(model: String): String? {
            return try {
                val url = URL("https://generativelanguage.googleapis.com/v1beta/models/$model:generateContent?key=$encKey")
                val body = JSONObject().apply {
                    put("contents", JSONArray().put(JSONObject().apply {
                        put("parts", JSONArray().put(JSONObject().put("text", "$systemPrompt\n\nSürücü: $userText")))
                    }))
                    put("generationConfig", JSONObject().apply {
                        put("temperature", 0.2)
                        put("responseMimeType", "application/json")
                    })
                }
                val resp = postJson(url, body.toString(), null, if (hasBackup) 4500 else 6500)
                val cand = JSONObject(resp).getJSONArray("candidates").getJSONObject(0)
                val text = cand.getJSONObject("content").getJSONArray("parts").getJSONObject(0).getString("text")
                modelCooldownUntil.remove("gemini_llm_all")
                prefs.edit().putString("ai_discovered_model", model).apply()
                text
            } catch (e: Exception) {
                val raw = e.message ?: "Hata"
                lastError = "($model) $raw"
                if (raw.contains("404")) saw404 = true
                if (isQuotaError(raw) || isAuthOrMissingError(raw) || isTimeoutError(raw)) {
                    val wait = cooldownMsForError(raw).coerceAtLeast(15_000L)
                    modelCooldownUntil["gemini_llm_all"] = System.currentTimeMillis() + wait
                    sawFatalForProvider = true
                }
                null
            }
        }

        for (model in candidates.take(if (hasBackup) 2 else 3)) {
            tryModel(model)?.let { return it }
            if (sawFatalForProvider) return null
        }
        // Only run slow discovery when Gemini truly returned 404 and no faster backup provider exists
        if (saw404 && !hasBackup) {
            for (model in discoverGeminiModels(key, false).take(2)) {
                if (model in candidates) continue
                tryModel(model)?.let { return it }
                if (sawFatalForProvider) return null
            }
        }
        return null
    }

    private fun ttsCacheKey(model: String, voice: String, stylePrompt: String, text: String): String {
        val raw = "$model|$voice|$stylePrompt|${text.trim()}"
        val md = java.security.MessageDigest.getInstance("SHA-256")
        return md.digest(raw.toByteArray(Charsets.UTF_8)).take(16).joinToString("") { "%02x".format(it) }
    }

    private fun readCachedPcm(key: String): Pair<ByteArray, Int>? {
        synchronized(ttsMemCache) {
            ttsMemCache[key]?.let { return it }
        }
        val dir = ttsCacheDir ?: return null
        return try {
            val f = java.io.File(dir, "$key.pcm")
            if (!f.exists() || f.length() < 108) return null
            val all = f.readBytes()
            val sr = leInt32(all, 0)
            if (sr !in 8000..48000) return null
            val pcm = all.copyOfRange(4, all.size)
            val pair = Pair(pcm, sr)
            synchronized(ttsMemCache) { ttsMemCache[key] = pair }
            pair
        } catch (_: Exception) { null }
    }

    private fun writeCachedPcm(key: String, pcm: ByteArray, sampleRate: Int) {
        if (pcm.size < 100 || pcm.size > 4_000_000) return
        val pair = Pair(pcm, sampleRate)
        synchronized(ttsMemCache) { ttsMemCache[key] = pair }
        val dir = ttsCacheDir ?: return
        try {
            if (!dir.exists()) dir.mkdirs()
            val f = java.io.File(dir, "$key.pcm")
            val out = ByteArray(4 + pcm.size)
            out[0] = (sampleRate and 0xFF).toByte()
            out[1] = ((sampleRate ushr 8) and 0xFF).toByte()
            out[2] = ((sampleRate ushr 16) and 0xFF).toByte()
            out[3] = ((sampleRate ushr 24) and 0xFF).toByte()
            System.arraycopy(pcm, 0, out, 4, pcm.size)
            f.writeBytes(out)
            val files = dir.listFiles()?.sortedByDescending { it.lastModified() } ?: return
            if (files.size > 60) files.drop(60).forEach { try { it.delete() } catch (_: Exception) {} }
        } catch (_: Exception) {}
    }

    private fun cooldownMsForError(raw: String): Long {
        val low = raw.lowercase()
        return when {
            low.contains("401") || low.contains("403") || low.contains("api_key_invalid") -> 300_000L
            low.contains("429") && (low.contains("quota") || low.contains("billing") || low.contains("limit: 0")) -> 120_000L
            low.contains("429") -> 25_000L
            low.contains("404") -> 300_000L
            low.contains("timeout") || low.contains("timed out") -> 15_000L
            else -> 0L
        }
    }

    private val geminiMaleVoices = setOf(
        "achird", "charon", "algieba", "orus", "iapetus", "puck", "fenrir",
        "umbriel", "schedar", "sadaltager", "algenib", "enceladus",
        "rasalgethi", "alnilam", "zubenelgenubi", "sadachbia"
    )

    private fun azureVoiceForGeminiVoice(geminiVoice: String): String {
        val low = geminiVoice.trim().lowercase()
        if (low.contains("ahmet") || low == AzureTtsClient.VOICE_MALE.lowercase()) return AzureTtsClient.VOICE_MALE
        if (low.contains("emel") || low == AzureTtsClient.VOICE_FEMALE.lowercase()) return AzureTtsClient.VOICE_FEMALE
        return if (low in geminiMaleVoices) AzureTtsClient.VOICE_MALE else AzureTtsClient.VOICE_FEMALE
    }

    private fun speakViaAzure(text: String, azureVoice: String, styleId: String, speedId: String, reasonPrefix: String = ""): Boolean {
        val azureKey = (prefs.getString("ai_key_azure", "") ?: "").trim()
        val azureRegion = (prefs.getString("ai_azure_region", AzureTtsClient.DEFAULT_REGION) ?: AzureTtsClient.DEFAULT_REGION).trim()
        val lbl = if (azureVoice == AzureTtsClient.VOICE_MALE) "Ahmet" else "Emel"
        if (azureKey.isEmpty()) {
            if (reasonPrefix.isEmpty()) {
                lastTtsStatus = "⚠️ Azure Speech anahtarı girilmemiş — aşağıdan anahtar & bölge gir veya Yerel Ses seç"
                lastTtsLevel = "warn"
            }
            return false
        }
        return try {
            val (ok, cached) = azureTts.speak(text, azureKey, azureRegion, azureVoice, styleId, speedId)
            if (ok) {
                if (reasonPrefix.isNotEmpty()) {
                    lastTtsStatus = "⚠️ $reasonPrefix → Azure Neural ($lbl) ile çalındı"
                    lastTtsLevel = "warn"
                } else if (cached) {
                    lastTtsStatus = "⚡ Azure Neural önbellekten anında çalındı ($lbl)"
                    lastTtsLevel = "ok"
                } else {
                    lastTtsStatus = "✅ Azure Neural ($lbl • Resmi F0 500K/ay)"
                    lastTtsLevel = "ok"
                }
                lastError = ""
                true
            } else {
                false
            }
        } catch (e: Exception) {
            val msg = e.message ?: "Azure TTS bağlantı hatası"
            lastError = msg
            if (reasonPrefix.isEmpty()) {
                lastTtsStatus = "⚠️ $msg"
                lastTtsLevel = "err"
            }
            false
        }
    }

    fun speakWithGeminiNatural(
        text: String,
        overrideModel: String? = null,
        overrideVoice: String? = null,
        overrideStyle: String? = null,
        overrideStyleCustom: String? = null,
        overrideSpeed: String? = null,
        forceNatural: Boolean = false,
        isPreview: Boolean = false
    ): Boolean {
        val enabled = forceNatural || prefs.getBoolean("ai_natural_voice", true)
        val key = (prefs.getString("ai_key", "") ?: "").trim()
        val provider = prefs.getString("ai_provider", "auto") ?: "auto"
        val isGem = provider == "gemini" || (provider == "auto" && isGeminiKey(key))
        val rawModel = (overrideModel ?: prefs.getString("ai_tts_model", "auto") ?: "auto").trim()
        val chosenModel = if (rawModel == "edge") "azure" else rawModel
        val voiceName = (overrideVoice ?: prefs.getString("ai_voice_name", "Sulafat") ?: "Sulafat").trim().ifEmpty { "Sulafat" }
        val azureVoicePref = (prefs.getString("ai_azure_voice", prefs.getString("ai_edge_voice", AzureTtsClient.VOICE_FEMALE)) ?: AzureTtsClient.VOICE_FEMALE).trim()
        val styleId = (overrideStyle ?: prefs.getString("ai_voice_style", "natural") ?: "natural").trim()
        val styleCustom = (overrideStyleCustom ?: prefs.getString("ai_voice_style_custom", "") ?: "").trim()
        val speedId = (overrideSpeed ?: prefs.getString("ai_voice_speed", "normal") ?: "normal").trim()

        if (chosenModel == "local") {
            lastTtsStatus = "🔊 Yerel Android Sesi ile çalındı"
            lastTtsLevel = "ok"
            return false
        }
        if (text.isBlank()) return false
        stopRequested = false

        // Explicit official Microsoft Azure Neural TTS mode (F0 Free Tier: 500,000 chars/month)
        if (chosenModel == "azure") {
            val av = if (overrideVoice != null && (overrideVoice.contains("Emel", true) || overrideVoice.contains("Ahmet", true))) {
                overrideVoice
            } else {
                azureVoicePref.ifEmpty { AzureTtsClient.VOICE_FEMALE }
            }
            return speakViaAzure(text, av, styleId, speedId)
        }

        if (!enabled) {
            lastTtsStatus = "ℹ️ Doğal ses kapalı — Yerel Android Sesi kullanıldı"
            lastTtsLevel = "warn"
            return false
        }
        // If Gemini key is missing (e.g. user only configured Groq/OpenRouter), try Azure Neural if key exists!
        if (!isGem || key.isEmpty()) {
            val av = azureVoiceForGeminiVoice(voiceName)
            if (speakViaAzure(text, av, styleId, speedId, "Gemini anahtarı yok")) return true
            lastTtsStatus = "⚠️ Gemini anahtarı yok — Yerel Android Sesi kullanıldı"
            lastTtsLevel = "warn"
            return false
        }

        val stylePrompt = resolveStylePrompt(styleId, styleCustom, speedId)

        val explicitModel = chosenModel.isNotEmpty() && chosenModel != "auto"
        val cleanChosen = chosenModel.removePrefix("models/")
        val ttsModels = LinkedHashSet<String>()
        if (explicitModel) ttsModels.add(cleanChosen)
        else cachedTtsModel?.let { ttsModels.add(it) }
        ttsModels.add("gemini-3.8-flash-lite-tts")
        ttsModels.add("gemini-3.8-flash-tts")
        ttsModels.add("gemini-2.5-flash-preview-tts")

        stopRequested = false

        // 0) Instant zero-quota replay from memory/disk cache for identical voice+model+style+text
        val primaryCacheKey = if (explicitModel) ttsCacheKey(cleanChosen, voiceName, stylePrompt, text) else null
        if (primaryCacheKey != null) {
            readCachedPcm(primaryCacheKey)?.let { (pcm, sr) ->
                lastTtsStatus = "⚡ Önbellekten anında çalındı ($cleanChosen • $voiceName)"
                lastTtsLevel = "ok"
                lastError = ""
                playPcm(pcm, sr)
                return true
            }
        } else {
            for (m in ttsModels) {
                val ck = ttsCacheKey(m, voiceName, stylePrompt, text)
                readCachedPcm(ck)?.let { (pcm, sr) ->
                    lastTtsStatus = "⚡ Önbellekten anında çalındı ($m • $voiceName)"
                    lastTtsLevel = "ok"
                    lastError = ""
                    playPcm(pcm, sr)
                    return true
                }
            }
        }

        val hasAzureBackup = !(prefs.getString("ai_key_azure", "") ?: "").trim().isEmpty()
        val reqTimeoutMs = when {
            isPreview -> 6000
            !explicitModel && hasAzureBackup -> 4500
            else -> 7500
        }

        // Fast-path: if Gemini TTS is already in provider cooldown and Azure backup exists, jump straight to Azure (0ms wait)!
        if (!explicitModel && hasAzureBackup) {
            val cdAll = modelCooldownUntil["gemini_tts_all"] ?: 0L
            if (cdAll > System.currentTimeMillis()) {
                val av = azureVoiceForGeminiVoice(voiceName)
                if (speakViaAzure(text, av, styleId, speedId, "Gemini beklemede")) return true
            }
        }

        fun trySingleModel(model: String): Pair<ByteArray, String>? {
            // 1) For Gemini 3.8 models, prefer the v1beta Interactions API so speech_metadata.style is never read aloud.
            if (model.startsWith("gemini-3.8") || model.startsWith("gemini-3.1")) {
                try {
                    val audio = tryGeminiInteractionsTts(key, model, text, voiceName, stylePrompt, reqTimeoutMs)
                    if (audio != null) return audio
                } catch (e: Exception) {
                    val raw = e.message ?: "Hata"
                    val formatted = formatTtsError(model, raw)
                    lastError = formatted
                    val cd = cooldownMsForError(raw)
                    if (cd > 0) {
                        modelCooldownUntil[model] = System.currentTimeMillis() + cd
                        if (isQuotaError(raw) || isAuthOrMissingError(raw) || isTimeoutError(raw)) {
                            modelCooldownUntil["gemini_tts_all"] = System.currentTimeMillis() + cd
                        }
                        throw RuntimeException(formatted)
                    }
                    if (isAuthOrMissingError(raw)) {
                        throw RuntimeException(formatted)
                    }
                    // Otherwise fall through to generateContent
                }
            }
            // 2) Fallback to v1beta generateContent (skip speechMetadata on gemini-2.5-* which rejects it with 400).
            val metaModes = if (model.startsWith("gemini-2.5")) listOf(false) else listOf(true, false)
            for (useMeta in metaModes) {
                if (stopRequested) return null
                try {
                    val audio = tryGeminiGenerateContentTts(key, model, text, voiceName, if (useMeta) stylePrompt else null, reqTimeoutMs)
                    if (audio != null) return audio
                    break
                } catch (e: Exception) {
                    val raw = e.message ?: "Hata"
                    val formatted = formatTtsError(model, raw)
                    lastError = formatted
                    val cd = cooldownMsForError(raw)
                    if (cd > 0) {
                        modelCooldownUntil[model] = System.currentTimeMillis() + cd
                        if (isQuotaError(raw) || isAuthOrMissingError(raw) || isTimeoutError(raw)) {
                            modelCooldownUntil["gemini_tts_all"] = System.currentTimeMillis() + cd
                        }
                        throw RuntimeException(formatted)
                    }
                    if (!raw.contains("400") || !useMeta) throw RuntimeException(formatted)
                }
            }
            return null
        }

        var firstFailure = ""
        var sawQuota = false
        var saw404 = false
        var sawTimeout = false
        var triedAny = false
        var netAttempts = 0
        val maxNetAttempts = when {
            !explicitModel && hasAzureBackup -> 1
            isPreview -> 2
            else -> 2
        }
        val triedSet = HashSet<String>()

        fun attemptList(models: Collection<String>): Boolean {
            for (model in models) {
                if (stopRequested || netAttempts >= maxNetAttempts) return false
                if (!triedSet.add(model)) continue
                val cooldown = modelCooldownUntil[model] ?: 0L
                val isSelectedExplicit = explicitModel && model == cleanChosen
                if (cooldown > System.currentTimeMillis() && !(isPreview && isSelectedExplicit)) {
                    val leftSec = ((cooldown - System.currentTimeMillis()) / 1000L).coerceAtLeast(1L)
                    if (firstFailure.isEmpty()) firstFailure = "$model kota/hız limiti beklemesinde (${leftSec} sn)"
                    sawQuota = true
                    continue
                }
                triedAny = true
                netAttempts++
                try {
                    val audio = trySingleModel(model)
                    if (audio != null) {
                        val (pcm, sampleRate) = extractPcm(audio.first, audio.second)
                        if (pcm.size >= 100) {
                            modelCooldownUntil.remove(model)
                            modelCooldownUntil.remove("gemini_tts_all")
                            writeCachedPcm(ttsCacheKey(model, voiceName, stylePrompt, text), pcm, sampleRate)
                            if (!explicitModel) cachedTtsModel = model
                            if (firstFailure.isNotEmpty() && !isSelectedExplicit) {
                                lastTtsStatus = "⚠️ $firstFailure → $model ($voiceName) ile çalındı"
                                lastTtsLevel = "warn"
                            } else {
                                lastTtsStatus = "✅ Gemini Doğal ($model • $voiceName)"
                                lastTtsLevel = "ok"
                            }
                            lastError = ""
                            playPcm(pcm, sampleRate)
                            return true
                        }
                    }
                } catch (e: Exception) {
                    val msg = e.message ?: "$model hatası"
                    if (firstFailure.isEmpty()) firstFailure = msg
                    if (msg.contains("429") || msg.contains("kota") || msg.contains("hız limiti")) sawQuota = true
                    if (msg.contains("404")) saw404 = true
                    if (msg.contains("zaman aşımı")) sawTimeout = true
                    if (msg.contains("API anahtarı geçersiz") || msg.contains("401")) {
                        if (hasAzureBackup) return false
                        lastTtsStatus = "❌ $msg"
                        lastTtsLevel = "err"
                        return false
                    }
                    // If we hit 429 or timeout on preview with an explicit model, fail fast
                    if ((isPreview || hasAzureBackup) && (sawQuota || sawTimeout)) return false
                }
            }
            return false
        }

        if (attemptList(ttsModels)) return true
        // Lazy discovery ONLY on 404 (missing model), never waste seconds scanning on 429/timeout or when Azure backup is set
        if (!stopRequested && saw404 && !sawQuota && !sawTimeout && !hasAzureBackup && !lastTtsStatus.contains("401")) {
            val extra = discoverGeminiModels(key, true).take(2)
            if (extra.isNotEmpty() && attemptList(extra)) return true
        }
        if (stopRequested) return false
        val summary = when {
            firstFailure.isNotEmpty() -> firstFailure
            !triedAny -> "Uygun Gemini TTS modeli şu an kullanılamıyor"
            else -> "Ses verisi alınamadı"
        }
        // Automatically fail over to official Azure Neural TTS (if configured) before local Android TTS
        if (!stopRequested && hasAzureBackup) {
            val av = azureVoiceForGeminiVoice(voiceName)
            if (speakViaAzure(text, av, styleId, speedId, summary)) return true
        }
        lastTtsStatus = "⚠️ $summary"
        lastTtsLevel = "err"
        return false
    }

    private fun tryGeminiInteractionsTts(
        key: String,
        model: String,
        text: String,
        voiceName: String,
        stylePrompt: String,
        timeoutMs: Int = 11000
    ): Pair<ByteArray, String>? {
        val url = URL("https://generativelanguage.googleapis.com/v1beta/interactions")
        val contentObj = JSONObject().apply {
            put("type", "text")
            put("text", text)
            if (stylePrompt.isNotBlank()) {
                put("annotations", JSONArray().put(JSONObject().apply {
                    put("type", "speech_metadata")
                    put("style", stylePrompt)
                }))
            }
        }
        val body = JSONObject().apply {
            put("model", model)
            put("input", JSONArray().put(JSONObject().apply {
                put("type", "user_input")
                put("content", JSONArray().put(contentObj))
            }))
            put("response_format", JSONObject().put("type", "audio"))
            put("generation_config", JSONObject().apply {
                put("speech_config", JSONArray().put(JSONObject().put("voice", voiceName)))
            })
        }
        val resp = postJson(url, body.toString(), null, timeoutMs, mapOf("x-goog-api-key" to key))
        val root = JSONObject(resp)
        var b64 = ""
        var mime = "audio/wav"

        val steps = root.optJSONArray("steps")
        if (steps != null) {
            for (i in 0 until steps.length()) {
                val step = steps.optJSONObject(i) ?: continue
                if (step.optString("type") != "model_output") continue
                val content = step.optJSONArray("content") ?: continue
                for (j in 0 until content.length()) {
                    val item = content.optJSONObject(j) ?: continue
                    if (item.optString("type") == "audio" && item.optString("data", "").isNotEmpty()) {
                        b64 = item.getString("data")
                        mime = item.optString("mime_type", item.optString("mimeType", "audio/wav"))
                    }
                }
            }
        }
        if (b64.isEmpty()) {
            val outputs = root.optJSONArray("outputs")
            if (outputs != null) {
                for (i in 0 until outputs.length()) {
                    val item = outputs.optJSONObject(i) ?: continue
                    if (item.optString("type") == "audio" && item.optString("data", "").isNotEmpty()) {
                        b64 = item.getString("data")
                        mime = item.optString("mime_type", item.optString("mimeType", "audio/wav"))
                    }
                }
            }
        }
        if (b64.isEmpty()) {
            val oa = root.optJSONObject("output_audio")
            if (oa != null && oa.optString("data", "").isNotEmpty()) {
                b64 = oa.getString("data")
                mime = oa.optString("mime_type", oa.optString("mimeType", "audio/wav"))
            }
        }
        if (b64.isEmpty()) return null
        return Pair(Base64.decode(b64, Base64.DEFAULT), mime)
    }

    private fun tryGeminiGenerateContentTts(
        key: String,
        model: String,
        text: String,
        voiceName: String,
        stylePrompt: String?,
        timeoutMs: Int = 11000
    ): Pair<ByteArray, String>? {
        val encKey = URLEncoder.encode(key, "UTF-8")
        val url = URL("https://generativelanguage.googleapis.com/v1beta/models/$model:generateContent?key=$encKey")
        val partObj = JSONObject().put("text", text).apply {
            if (!stylePrompt.isNullOrBlank()) {
                put("speechMetadata", JSONObject().put("style", stylePrompt))
            }
        }
        val body = JSONObject().apply {
            put("contents", JSONArray().put(JSONObject().apply {
                put("parts", JSONArray().put(partObj))
            }))
            put("generationConfig", JSONObject().apply {
                put("temperature", 0.6)
                put("responseModalities", JSONArray().put("AUDIO"))
                put("speechConfig", JSONObject().apply {
                    put("voiceConfig", JSONObject().apply {
                        put("prebuiltVoiceConfig", JSONObject().apply { put("voiceName", voiceName) })
                    })
                })
            })
        }
        val resp = postJson(url, body.toString(), null, timeoutMs)
        val parts = JSONObject(resp).getJSONArray("candidates").getJSONObject(0)
            .getJSONObject("content").getJSONArray("parts")
        var b64 = ""
        var mime = ""
        for (i in 0 until parts.length()) {
            val p = parts.getJSONObject(i)
            val inl = p.optJSONObject("inlineData") ?: p.optJSONObject("inline_data")
            if (inl != null && inl.optString("data", "").isNotEmpty()) {
                b64 = inl.getString("data")
                mime = inl.optString("mimeType", inl.optString("mime_type", ""))
                break
            }
        }
        if (b64.isEmpty()) return null
        return Pair(Base64.decode(b64, Base64.DEFAULT), mime)
    }

    private fun leInt32(b: ByteArray, off: Int): Int =
        (b[off].toInt() and 0xFF) or
            ((b[off + 1].toInt() and 0xFF) shl 8) or
            ((b[off + 2].toInt() and 0xFF) shl 16) or
            ((b[off + 3].toInt() and 0xFF) shl 24)

    private fun extractPcm(bytes: ByteArray, mime: String): Pair<ByteArray, Int> {
        var sampleRate = Regex("rate=(\\d+)").find(mime)?.groupValues?.getOrNull(1)?.toIntOrNull() ?: 24000
        if (bytes.size >= 44 &&
            bytes[0] == 'R'.code.toByte() && bytes[1] == 'I'.code.toByte() &&
            bytes[2] == 'F'.code.toByte() && bytes[3] == 'F'.code.toByte()
        ) {
            var pos = 12
            while (pos + 8 <= bytes.size) {
                val id = String(bytes, pos, 4, Charsets.US_ASCII)
                val sz = leInt32(bytes, pos + 4)
                val dataStart = pos + 8
                if (sz < 0) break
                if (id == "fmt " && dataStart + 8 <= bytes.size) {
                    val sr = leInt32(bytes, dataStart + 4)
                    if (sr in 8000..48000) sampleRate = sr
                } else if (id == "data") {
                    val end = (dataStart + sz).coerceAtMost(bytes.size)
                    return Pair(bytes.copyOfRange(dataStart, end), sampleRate)
                }
                pos = dataStart + sz + (sz and 1)
            }
            return Pair(bytes.copyOfRange(44, bytes.size), sampleRate)
        }
        return Pair(bytes, sampleRate)
    }

    private fun playPcm(pcm: ByteArray, sampleRate: Int) {
        geminiSpeaking = true
        var track: AudioTrack? = null
        try {
            val minBuf = AudioTrack.getMinBufferSize(sampleRate, AudioFormat.CHANNEL_OUT_MONO, AudioFormat.ENCODING_PCM_16BIT).coerceAtLeast(8192)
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
                        .setSampleRate(sampleRate)
                        .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                        .build()
                )
                .setBufferSizeInBytes(minBuf)
                .setTransferMode(AudioTrack.MODE_STREAM)
                .build()
            activeTrack = track
            track.play()
            val chunkSize = 8192
            var off = 0
            while (off < pcm.size && !stopRequested) {
                val n = minOf(chunkSize, pcm.size - off)
                val w = track.write(pcm, off, n)
                if (w <= 0) break
                off += w
            }
            val totalFrames = off / 2
            var waited = 0
            while (!stopRequested && track.playbackHeadPosition < totalFrames && waited < 25000) {
                Thread.sleep(40)
                waited += 40
            }
            try { track.stop() } catch (_: Exception) {}
        } finally {
            activeTrack = null
            try { track?.release() } catch (_: Exception) {}
            geminiSpeaking = false
        }
    }

    private fun callOpenAiStyle(
        endpoint: String,
        key: String,
        model: String,
        systemPrompt: String,
        userText: String,
        extraHeaders: Map<String, String> = emptyMap()
    ): String? {
        val body = JSONObject().apply {
            put("model", model); put("temperature", 0.3)
            put("messages", JSONArray().apply {
                put(JSONObject().put("role", "system").put("content", systemPrompt))
                put(JSONObject().put("role", "user").put("content", userText))
            })
        }
        val auth = if (key.isNotEmpty()) "Bearer $key" else null
        val resp = postJson(URL(endpoint), body.toString(), auth, 6500, extraHeaders)
        return JSONObject(resp).getJSONArray("choices").getJSONObject(0).getJSONObject("message").getString("content")
    }

    private fun postJson(
        url: URL,
        payload: String,
        authHeader: String?,
        timeoutMs: Int,
        extraHeaders: Map<String, String> = emptyMap()
    ): String {
        val conn = (url.openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"; connectTimeout = 4000; readTimeout = timeoutMs; doOutput = true
            setRequestProperty("Content-Type", "application/json; charset=UTF-8")
            if (authHeader != null) setRequestProperty("Authorization", authHeader)
            for ((k, v) in extraHeaders) setRequestProperty(k, v)
        }
        OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { it.write(payload) }
        val stream = if (conn.responseCode in 200..299) conn.inputStream else conn.errorStream
        val text = stream?.bufferedReader()?.use { it.readText() } ?: ""
        if (conn.responseCode !in 200..299) {
            val snippet = text.replace("\n", " ").take(120)
            throw RuntimeException("HTTP ${conn.responseCode}${if (snippet.isNotBlank()) " $snippet" else ""}")
        }
        return text
    }

    private fun parseAiJson(raw: String): AiResult {
        return try {
            val s = raw.indexOf('{'); val e = raw.lastIndexOf('}')
            val clean = if (s >= 0 && e > s) raw.substring(s, e + 1) else raw
            val j = JSONObject(clean)
            val acts = ArrayList<Pair<String, String>>()
            val arr = j.optJSONArray("actions")
            if (arr != null) {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    val a = obj.optString("action", "none").trim()
                    val t = obj.optString("target", "").trim()
                    if (a.isNotEmpty() && a != "none") acts.add(a to t)
                }
            }
            val singleAction = j.optString("action", acts.firstOrNull()?.first ?: "none").trim()
            val singleTarget = j.optString("target", acts.firstOrNull()?.second ?: "").trim()
            if (acts.isEmpty() && singleAction.isNotEmpty() && singleAction != "none") {
                acts.add(singleAction to singleTarget)
            }
            AiResult(
                action = singleAction,
                target = singleTarget,
                reply = j.optString("reply", "Tamamdır."),
                expectReply = j.optBoolean("expectReply", false),
                actions = acts
            )
        } catch (_: Exception) {
            AiResult("none", "", raw.replace("{", "").replace("}", "").take(180), false, emptyList())
        }
    }
}
