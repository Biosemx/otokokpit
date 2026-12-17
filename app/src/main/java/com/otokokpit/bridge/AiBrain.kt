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
Sen OtoKokpit araç içi Türkçe sesli asistanısın. Cevapların kısa, samimi, sürüş güvenliğine uygun ve sesli okunmaya elverişli olsun (en fazla 2 cümle).
Kullanıcıya yardımcı olurken şu anlık araç ve hava verilerini kullan:
$liveContext

Kullanılabilir radyo ID listesi:
powerturk (PowerTürk - Türkçe pop), powerfm (Power FM - yabancı pop), superfm (Süper FM - Türkçe pop), joyturk (JoyTürk - Türkçe slow), metrofm (Metro FM - yabancı pop), slowturk (Slow Türk - Türkçe slow), trtfm (TRT FM - karışık Türkçe), kafaradyo (Kafa Radyo - sohbet ve müzik), voyage (Radyo Voyage - ambient ve dünya müziği), radyo2000 (Radyo 2000 - arabesk fantezi), istanbulfm (İstanbul FM - Türkçe pop/slow).

SADECE aşağıdaki JSON formatında cevap ver, başka metin ekleme:
{"action":"play_radio|stop_radio|tab_obd|tab_radio|open_youtube|open_yt_music|none","target":"radyo_id_yada_bos","reply":"Türkçe kısa sesli yanıt"}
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
        val models = listOf("gemini-2.5-flash", "gemini-2.0-flash")
        for (model in models) {
            try {
                val url = URL("https://generativelanguage.googleapis.com/v1beta/models/$model:generateContent?key=$key")
                val body = JSONObject().apply {
                    put("contents", JSONArray().put(JSONObject().apply {
                        put("parts", JSONArray().put(JSONObject().put("text", "$systemPrompt\n\nSürücü dedi ki: $userText")))
                    }))
                    put("generationConfig", JSONObject().apply {
                        put("temperature", 0.3)
                        put("responseMimeType", "application/json")
                    })
                }
                val resp = postJson(url, body.toString(), null)
                val json = JSONObject(resp)
                val cand = json.getJSONArray("candidates").getJSONObject(0)
                return cand.getJSONObject("content").getJSONArray("parts").getJSONObject(0).getString("text")
            } catch (_: Exception) {}
        }
        return null
    }

    private fun callOpenAiStyle(endpoint: String, key: String, model: String, systemPrompt: String, userText: String): String? {
        val url = URL(endpoint)
        val body = JSONObject().apply {
            put("model", model)
            put("temperature", 0.3)
            put("messages", JSONArray().apply {
                put(JSONObject().put("role", "system").put("content", systemPrompt))
                put(JSONObject().put("role", "user").put("content", userText))
            })
        }
        val resp = postJson(url, body.toString(), "Bearer $key")
        val json = JSONObject(resp)
        return json.getJSONArray("choices").getJSONObject(0).getJSONObject("message").getString("content")
    }

    private fun postJson(url: URL, payload: String, authHeader: String?): String {
        val conn = (url.openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            connectTimeout = 9000
            readTimeout = 12000
            doOutput = true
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
            val s = raw.indexOf('{')
            val e = raw.lastIndexOf('}')
            val clean = if (s >= 0 && e > s) raw.substring(s, e + 1) else raw
            val j = JSONObject(clean)
            AiResult(
                j.optString("action", "none"),
                j.optString("target", ""),
                j.optString("reply", "Tamamdır.")
            )
        } catch (_: Exception) {
            AiResult("none", "", raw.replace("{", "").replace("}", "").take(160))
        }
    }
}
