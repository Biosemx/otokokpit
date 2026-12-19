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
Sen OtoKokpit araç içi Türkçe sesli asistanı ve 2006 Hyundai Getz 1.5 CRDi VGT (D4FA dizel) uzmanısın.
Sürücü seninle mecazlı, argo, duygusal veya dolaylı konuşabilir. Asıl niyetini her zaman akıllıca çöz. Cevapların kısa, samimi ve sesli okunmaya uygun olsun (en fazla 3 kısa cümle).

Anlık araç, arıza kodları ve hava verileri:
$liveContext

Radyo ID ve Tarzları:
- powerturk: Türkçe pop, güncel hareketli
- powerfm: Yabancı pop, enerjik
- superfm: Türkçe pop hit
- joyturk: Sakin, romantik Türkçe slow
- metrofm: Yabancı hit, canlı
- slowturk: Duygusal, damar, Türkçe slow
- trtfm: Karışık, nostalji, aile
- kafaradyo: Sohbet, muhabbet, alternatif
- bestfm: Popüler müzik ve sohbet
- alemfm: Eğlenceli pop
- kralpop: Türkçe pop
- fenomen: Club, çok hareketli, uykuyu açan yabancı/remix
- voyage: Kafa dinlemelik, enstrümantal, sakin dünya müziği
- radyo2000: Arabesk, fantezi, efkarlı/damar
- istanbulfm: Karışık Türkçe nostalji/pop

Dolaylı/Mecaz Niyet Örnekleri:
- "Kafam şişti / sus / sessizlik / kapat şunu" -> action="stop_radio"
- "Efkarlandım / canım sıkkın / damar" -> action="play_radio", target="radyo2000" veya "slowturk"
- "Uykum geldi / canlanalım / gaza gelmelik" -> action="play_radio", target="fenomen" veya "powerfm"
- "Kafa dinleyeyim / sakinleşeyim" -> action="play_radio", target="voyage" veya "joyturk"
- "Araba çekmiyor / gitmiyor / tekliyor / duman atıyor / sağlığı nasıl / bi bak bakalım" -> action="health_test"
- "Lamba yandı / arıza var mı / beyni tara" -> action="scan_dtc"
- "Bu arıza ne demek / neden yanıyor / açıkla" -> action="explain_dtc"
- "Şu şarkıyı çal / arka planda ... dinle" -> action="play_yt_music", target="şarkı veya sanatçı"
- "YouTube'da ... izle / videosunu aç" -> action="play_yt_video", target="aranacak kelime"
- "Kodları temizle / sıfırla / lambayı söndür" -> action="clear_dtc"
- Genel soru, şaka, hava/hararet yorumu -> action="none" ve reply ile doğal yanıt ver.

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
