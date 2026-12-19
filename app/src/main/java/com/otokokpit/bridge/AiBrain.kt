package com.otokokpit.bridge

import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONObject
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL

class AiBrain(private val prefs: SharedPreferences) {

    data class AiResult(val action: String, val target: String, val reply: String)

    fun hasKey(): Boolean = !(prefs.getString("ai_key", "") ?: "").trim().isEmpty()

    fun ask(userText: String, liveContext: String): AiResult? {
        val key = (prefs.getString("ai_key", "") ?: "").trim()
        if (key.isEmpty()) return null

        val systemPrompt = """
Sen OtoKokpit araç içi Türkçe sesli asistanı ve 2006 Hyundai Getz 1.5 CRDi VGT (D4FA dizel) uzmanısın. Cevapların kısa, net ve sesli okunmaya uygun olsun (en fazla 3 kısa cümle).
Anlık araç, arıza kodları ve hava verileri:
$liveContext

Kullanılabilir radyo ID listesi:
powerturk, powerfm, superfm, joyturk, metrofm, slowturk, trtfm, kafaradyo, bestfm, alemfm, kralpop, fenomen, voyage, radyo2000, istanbulfm.

Komut kuralları:
- Bir şarkı/sanatçı/video izlemek isterse ("YouTube'da Tarkan aç", "video aç") -> action="play_yt_video", target="aranacak kelime"
- Arka planda müzik/şarkı dinlemek isterse ("YouTube Music'ten Sezen Aksu çal", "müzik aç ...") -> action="play_yt_music", target="aranacak şarkı/sanatçı"
- Sadece YouTube sekmesine geçmek isterse -> action="open_youtube"
- "arıza kodlarını tara / oku" derse -> action="scan_dtc"
- "arıza kodlarını açıkla / yorumla" derse -> action="explain_dtc" ve reply alanında mevcut kodları Getz 1.5 VGT motoruna göre yorumla
- "aracı test et / vgt testi yap / beyin testi" derse -> action="health_test"
- "arıza kodlarını sil" derse -> action="clear_dtc"
- "4. sekme / arıza ekranı" derse -> action="tab_diag"

SADECE aşağıdaki JSON formatında cevap ver:
{"action":"play_radio|stop_radio|tab_obd|tab_radio|tab_diag|open_youtube|open_yt_music|play_yt_video|play_yt_music|scan_dtc|explain_dtc|health_test|clear_dtc|none","target":"radyo_id_veya_arama_kelimesi","reply":"Türkçe kısa sesli yanıt"}
        """.trimIndent()

        val rawText = try {
            when {
                key.startsWith("AIza") -> callGemini(key, systemPrompt, userText)
                key.startsWith("gsk_") -> callOpenAiStyle(
                    "https://api.groq.com/openai/v1/chat/completions", key, "llama-3.3-70b-versatile", systemPrompt, userText
                )
                else -> callOpenAiStyle(
                    "https://api.openai.com/v1/chat/completions", key, "gpt-4o-mini", systemPrompt, userText
                )
            }
        } catch (_: Exception) {
            return null
        } ?: return null

        return parseAiJson(rawText)
    }

    private fun callGemini(key: String, systemPrompt: String, userText: String): String? {
        for (model in listOf("gemini-2.5-flash", "gemini-2.0-flash")) {
            try {
                val url = URL("https://generativelanguage.googleapis.com/v1beta/models/$model:generateContent?key=$key")
                val body = JSONObject().apply {
                    put("contents", JSONArray().put(JSONObject().apply {
                        put("parts", JSONArray().put(JSONObject().put("text", "$systemPrompt\n\nSürücü: $userText")))
                    }))
                    put("generationConfig", JSONObject().apply {
                        put("temperature", 0.3)
                        put("responseMimeType", "application/json")
                    })
                }
                val resp = postJson(url, body.toString(), null)
                val cand = JSONObject(resp).getJSONArray("candidates").getJSONObject(0)
                return cand.getJSONObject("content").getJSONArray("parts").getJSONObject(0).getString("text")
            } catch (_: Exception) {}
        }
        return null
    }

    private fun callOpenAiStyle(endpoint: String, key: String, model: String, systemPrompt: String, userText: String): String? {
        val body = JSONObject().apply {
            put("model", model); put("temperature", 0.3)
            put("messages", JSONArray().apply {
                put(JSONObject().put("role", "system").put("content", systemPrompt))
                put(JSONObject().put("role", "user").put("content", userText))
            })
        }
        val resp = postJson(URL(endpoint), body.toString(), "Bearer $key")
        return JSONObject(resp).getJSONArray("choices").getJSONObject(0).getJSONObject("message").getString("content")
    }

    private fun postJson(url: URL, payload: String, authHeader: String?): String {
        val conn = (url.openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"; connectTimeout = 9000; readTimeout = 12000; doOutput = true
            setRequestProperty("Content-Type", "application/json; charset=UTF-8")
            if (authHeader != null) setRequestProperty("Authorization", authHeader)
        }
        OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { it.write(payload) }
        val stream = if (conn.responseCode in 200..299) conn.inputStream else conn.errorStream
        val text = stream.bufferedReader().use { it.readText() }
        if (conn.responseCode !in 200..299) throw RuntimeException("HTTP ${conn.responseCode}")
        return text
    }

    private fun parseAiJson(raw: String): AiResult {
        return try {
            val s = raw.indexOf('{'); val e = raw.lastIndexOf('}')
            val clean = if (s >= 0 && e > s) raw.substring(s, e + 1) else raw
            val j = JSONObject(clean)
            AiResult(j.optString("action", "none"), j.optString("target", ""), j.optString("reply", "Tamamdır."))
        } catch (_: Exception) {
            AiResult("none", "", raw.replace("{", "").replace("}", "").take(180))
        }
    }
}
