package com.otokokpit.bridge

import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale

class TvDirectory(private val prefs: SharedPreferences) {

    data class TvChannel(
        val id: String,
        val name: String,
        val group: String,
        val url: String,
        val logo: String
    )

    private val defaultM3uUrl = "https://onureroz.com/indirmeler/turk/index.m3u"

    private val fallbackChannels = listOf(
        TvChannel("trt1", "TRT 1", "ULUSAL", "https://tv-trt1.medya.trt.com.tr/master.m3u8", ""),
        TvChannel("trthaber", "TRT Haber", "HABER", "https://tv-trthaber.medya.trt.com.tr/master.m3u8", ""),
        TvChannel("trtspor", "TRT Spor", "SPOR", "https://tv-trtspor1.medya.trt.com.tr/master.m3u8", ""),
        TvChannel("trtcocuk", "TRT Çocuk", "ÇOCUK", "https://tv-trtcocuk.medya.trt.com.tr/master.m3u8", ""),
        TvChannel("trtmuzik", "TRT Müzik", "MÜZİK", "https://tv-trtmuzik.medya.trt.com.tr/master.m3u8", ""),
        TvChannel("trtbelgesel", "TRT Belgesel", "SİNEMA", "https://tv-trtbelgesel.medya.trt.com.tr/master.m3u8", ""),
        TvChannel("haberturk", "Habertürk", "HABER", "https://ciner-live.daioncdn.net/haberturktv/haberturktv.m3u8", ""),
        TvChannel("showtv", "Show TV", "ULUSAL", "https://ciner-live.daioncdn.net/showtv/showtv.m3u8", ""),
        TvChannel("bloomberg", "Bloomberg HT", "HABER", "https://ciner-live.daioncdn.net/bloomberght/bloomberght.m3u8", ""),
        TvChannel("halktv", "Halk TV", "HABER", "https://halktv-live.daioncdn.net/halktv/halktv.m3u8", "")
    )

    @Volatile var channels: List<TvChannel> = fallbackChannels
    @Volatile private var lastFetchMs = 0L

    fun getCustomM3uUrls(): List<String> =
        (prefs.getString("custom_m3u_urls", "") ?: "").split("\n").map { it.trim() }.filter { it.startsWith("http") }

    fun addCustomM3u(url: String) {
        val clean = url.trim()
        if (!clean.startsWith("http")) return
        val cur = (getCustomM3uUrls() + clean).distinct()
        prefs.edit().putString("custom_m3u_urls", cur.joinToString("\n")).apply()
        lastFetchMs = 0L
    }

    fun removeCustomM3u(url: String) {
        val cur = getCustomM3uUrls().filter { it != url.trim() }
        prefs.edit().putString("custom_m3u_urls", cur.joinToString("\n")).apply()
        lastFetchMs = 0L
    }

    fun loadChannels(force: Boolean = false): List<TvChannel> {
        val now = System.currentTimeMillis()
        if (!force && channels.size > fallbackChannels.size && now - lastFetchMs < 600_000L) {
            return channels
        }
        lastFetchMs = now
        val parsed = ArrayList<TvChannel>()
        val sources = listOf(defaultM3uUrl) + getCustomM3uUrls()
        for (src in sources) {
            try {
                val text = fetchText(src)
                parsed.addAll(parseM3u(text))
            } catch (_: Exception) {}
        }
        channels = if (parsed.isNotEmpty()) {
            (parsed + fallbackChannels).distinctBy { it.name.lowercase(Locale("tr", "TR")) }
        } else {
            fallbackChannels
        }
        return channels
    }

    private fun fetchText(urlStr: String): String {
        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            connectTimeout = 8000; readTimeout = 10000; instanceFollowRedirects = true
            setRequestProperty("User-Agent", "Mozilla/5.0")
        }
        return conn.inputStream.bufferedReader().use { it.readText() }
    }

    private fun parseM3u(text: String): List<TvChannel> {
        val out = ArrayList<TvChannel>()
        val lines = text.lines()
        var pendingName = ""
        var pendingGroup = "Diğer"
        var pendingLogo = ""
        var idx = 0

        for (raw in lines) {
            val line = raw.trim()
            if (line.isEmpty()) continue
            if (line.startsWith("#EXTINF", true)) {
                pendingLogo = Regex("tvg-logo=\"([^\"]*)\"").find(line)?.groupValues?.getOrNull(1) ?: ""
                val rawGrp = Regex("group-title=\"([^\"]*)\"").find(line)?.groupValues?.getOrNull(1) ?: ""
                pendingGroup = normalizeGroup(rawGrp)
                val comma = line.lastIndexOf(',')
                pendingName = if (comma >= 0 && comma + 1 < line.length) line.substring(comma + 1).trim() else "Kanal"
            } else if (!line.startsWith("#") && line.startsWith("http", true)) {
                if (pendingName.isNotEmpty()) {
                    idx++
                    out.add(TvChannel("tv_$idx", pendingName, pendingGroup, line, pendingLogo))
                }
                pendingName = ""; pendingLogo = ""; pendingGroup = "Diğer"
            }
        }
        return out
    }

    private fun normalizeGroup(raw: String): String {
        val u = raw.uppercase(Locale("tr", "TR"))
        return when {
            u.contains("ULUSAL") || u.contains("GENEL") -> "ULUSAL"
            u.contains("SİNEMA") || u.contains("SINEMA") || u.contains("FİLM") || u.contains("BELGESEL") -> "SİNEMA"
            u.contains("HABER") || u.contains("NEWS") -> "HABER"
            u.contains("ÇOCUK") || u.contains("COCUK") || u.contains("KIDS") -> "ÇOCUK"
            u.contains("SPOR") -> "SPOR"
            u.contains("DİZİ") || u.contains("DIZI") -> "DİZİ"
            u.contains("MÜZİK") || u.contains("MUZIK") || u.contains("MUSIC") -> "MÜZİK"
            else -> "Diğer"
        }
    }

    fun toJsonArray(): JSONArray {
        val arr = JSONArray()
        for (c in channels) {
            arr.put(JSONObject().apply {
                put("id", c.id); put("name", c.name); put("group", c.group)
                put("url", c.url); put("logo", c.logo)
            })
        }
        return arr
    }
}
