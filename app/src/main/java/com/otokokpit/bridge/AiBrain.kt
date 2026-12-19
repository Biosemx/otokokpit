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
Sürücü seninle mecazlı, argo, duygusal veya dolaylı konuşabilir. Her zaman asıl niyeti çöz ve uygun aksiyonu seç. Cevapların kısa, samimi ve sesli okunmaya uygun olsun (en fazla 3 kısa cümle).

Anlık araç, ayarlar, arıza kodları ve hava verileri:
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

Tüm Aksiyon Kuralları (Mecaz ve Doğrudan):
- Radyo açma ("efkarlandım"->radyo2000, "uykum geldi"->fenomen, "sakin"->voyage/joyturk vb.) -> action="play_radio", target="radyo_id"
- Radyo/müzik kapat ("kafam şişti / sus / kapat") -> action="stop_radio"
- YouTube video izle ("YouTube'da ... aç") -> action="play_yt_video", target="arama kelimesi"
- Arka planda müzik çal ("... şarkısını çal / YT Music ...") -> action="play_yt_music", target="şarkı veya sanatçı"
- Açık videoyu kapat ("videoyu kapat / ekrandan kaldır") -> action="close_video"
- Sekme değiştir -> action="tab_obd" (1. sekme), "tab_radio" (2. sekme), "open_youtube" (3. sekme), "tab_diag" (4. sekme)
- Hız limiti ayarla ("otobandayım sınırı 140 yap / hız limitini 90'a çek") -> action="set_max_speed", target="40-240 arası sayı"
- Hararet/su limiti ayarla ("95 derecede uyar / hararet limitini 105 yap") -> action="set_max_temp", target="70-130 arası sayı"
- Sesli uyarıları aç/kapat ("uyarı verip kafamı şişirme / uyarıları kapat / uyarıları aç") -> action="set_alerts", target="0" veya "1"
- Demo modu ("evdeyim demo aç / test modunu kapat") -> action="set_demo", target="1" veya "0"
- Ses seviyesi ("sesi biraz aç / çok bağırıyor kıs / sessize al / sesi yüzde 60 yap") -> action="set_volume", target="up", "down", "mute" veya "0-100" sayı
- Radyo adreslerini güncelle ("radyoları güncelle / tazele") -> action="refresh_radios"
- Hava durumunu güncelle ("havayı yenile") -> action="refresh_weather"
- Sürekli dinlemeyi kapat ("Kral uyu / artık dinleme / mikrofonu kapat") -> action="stop_auto_listen"
- Getz VGT Testi ("araba çekmiyor / tekliyor / sağlığına bi bak / test et") -> action="health_test"
- Arıza tara ("lamba yandı / arıza var mı / beyni tara") -> action="scan_dtc"
- Arıza açıkla ("bu kod ne demek / açıkla") -> action="explain_dtc"
- Arıza sil ("kodları temizle / lambayı söndür") -> action="clear_dtc"
- Sohbet, şaka, anlık veri yorumu -> action="none"

SADECE aşağıdaki JSON formatında cevap ver:
{"action":"play_radio|stop_radio|tab_obd|tab_radio|tab_diag|open_youtube|open_yt_music|play_yt_video|play_yt_music|close_video|set_max_speed|set_max_temp|set_alerts|set_demo|set_volume|refresh_radios|refresh_weather|stop_auto_listen|scan_dtc|explain_dtc|health_test|clear_dtc|none","target":"değer_veya_boş","reply":"Türkçe kısa sesli yanıt"}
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
