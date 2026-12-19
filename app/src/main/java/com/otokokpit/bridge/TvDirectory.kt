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
        val logo: String,
        val urls: List<String> = listOf(url)
    )

    private val defaultM3uSources = listOf(
        "https://iptv-org.github.io/iptv/countries/tr.m3u",
        "https://onureroz.com/indirmeler/turk/index.m3u"
    )

    private val fallbackChannels = listOf(
        ch("trt1", "TRT 1", "ULUSAL", listOf(
            "https://tv-trt1.medya.trt.com.tr/master.m3u8",
            "https://tv-trt1.medya.trt.com.tr/master_720.m3u8",
            "https://trt.daioncdn.net/trt-1/master.m3u8?app=web"
        )),
        ch("atv", "ATV", "ULUSAL", listOf(
            "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/atv/atv.m3u8",
            "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/atv/atv_480p.m3u8",
            "https://trkvz-live.daioncdn.net/atv/atv.m3u8"
        )),
        ch("kanald", "Kanal D", "ULUSAL", listOf(
            "https://demiroren-live.daioncdn.net/kanald/kanald.m3u8",
            "https://demiroren.daioncdn.net/kanald/kanald.m3u8?app=kanald_web&ce=3",
            "https://live.duhnet.tv/S2/HLS_LIVE/kanalddainp/playlist.m3u8"
        )),
        ch("showtv", "Show TV", "ULUSAL", listOf(
            "https://ciner-live.daioncdn.net/showtv/showtv.m3u8"
        )),
        ch("startv", "Star TV", "ULUSAL", listOf(
            "https://dogus-live.daioncdn.net/startv/startv.m3u8",
            "https://dogus-live.daioncdn.net/startv/playlist.m3u8"
        )),
        ch("tv8", "TV8", "ULUSAL", listOf(
            "https://tv8.daioncdn.net/tv8/tv8.m3u8"
        )),
        ch("kanal7", "Kanal 7", "ULUSAL", listOf(
            "https://kanal7-live.daioncdn.net/kanal7/kanal7.m3u8",
            "https://yurhnwtpys.turknet.ercdn.net/cvmbjbpmdx/kanal7/kanal7_1080p.m3u8"
        )),
        ch("beyaztv", "Beyaz TV", "ULUSAL", listOf(
            "https://beyaztv-live.daioncdn.net/beyaztv/beyaztv.m3u8",
            "https://beyaztv-live.daioncdn.net/beyaztv/beyaztv_1080p.m3u8"
        )),
        ch("a2tv", "A2 TV", "ULUSAL", listOf(
            "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/a2tv/a2tv.m3u8"
        )),
        ch("tv360", "360 TV", "ULUSAL", listOf(
            "https://turkmedya-live.ercdn.net/tv360/tv360.m3u8",
            "https://tv.ensonhaber.com/tv360/tv360.m3u8"
        )),
        ch("teve2", "Teve2", "ULUSAL", listOf(
            "https://demiroren-live.daioncdn.net/teve2/teve2.m3u8"
        )),
        ch("tv4", "TV4", "ULUSAL", listOf(
            "https://turkmedya-live.ercdn.net/tv4/tv4_720p.m3u8"
        )),
        ch("trt2", "TRT 2", "SİNEMA", listOf(
            "https://tv-trt2.medya.trt.com.tr/master.m3u8"
        )),
        ch("trtbelgesel", "TRT Belgesel", "SİNEMA", listOf(
            "https://tv-trtbelgesel.medya.trt.com.tr/master.m3u8"
        )),
        ch("trthaber", "TRT Haber", "HABER", listOf(
            "https://tv-trthaber.medya.trt.com.tr/master.m3u8"
        )),
        ch("haberturk", "Habertürk", "HABER", listOf(
            "https://ciner-live.daioncdn.net/haberturktv/haberturktv.m3u8"
        )),
        ch("ahaber", "A Haber", "HABER", listOf(
            "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/ahaber/ahaber.m3u8"
        )),
        ch("halktv", "Halk TV", "HABER", listOf(
            "https://halktv-live.daioncdn.net/halktv/halktv.m3u8"
        )),
        ch("24tv", "24 TV", "HABER", listOf(
            "https://mn-nl.mncdn.com/kanal24/smil:kanal24.smil/playlist.m3u8"
        )),
        ch("bloomberght", "Bloomberg HT", "HABER", listOf(
            "https://ciner-live.daioncdn.net/bloomberght/bloomberght.m3u8"
        )),
        ch("akittv", "Akit TV", "HABER", listOf(
            "https://akittv-live.ercdn.net/akittv/akittv.m3u8"
        )),
        ch("trtspor", "TRT Spor", "SPOR", listOf(
            "https://tv-trtspor1.medya.trt.com.tr/master.m3u8"
        )),
        ch("trtspor2", "TRT Spor Yıldız", "SPOR", listOf(
            "https://tv-trtspor2.medya.trt.com.tr/master.m3u8"
        )),
        ch("aspor", "A Spor", "SPOR", listOf(
            "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/aspor/aspor.m3u8"
        )),
        ch("htspor", "HT Spor", "SPOR", listOf(
            "https://ciner.daioncdn.net/ht-spor/ht-spor.m3u8?app=web"
        )),
        ch("trtcocuk", "TRT Çocuk", "ÇOCUK", listOf(
            "https://tv-trtcocuk.medya.trt.com.tr/master.m3u8"
        )),
        ch("trtmuzik", "TRT Müzik", "MÜZİK", listOf(
            "https://tv-trtmuzik.medya.trt.com.tr/master.m3u8"
        ))
    )

    private fun ch(id: String, name: String, group: String, urls: List<String>): TvChannel =
        TvChannel(id, name, group, urls.first(), "", urls)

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

    private fun normKey(name: String): String =
        name.lowercase(Locale("tr", "TR"))
            .replace(Regex("\\([^)]*\\)"), "")
            .replace(Regex("\\b(hd|fhd|sd|4k|tr|live|canlı)\\b"), "")
            .replace(Regex("[^a-z0-9ğüşıöç]"), "")
            .trim()

    fun loadChannels(force: Boolean = false): List<TvChannel> {
        val now = System.currentTimeMillis()
        if (!force && channels.size > fallbackChannels.size && now - lastFetchMs < 600_000L) {
            return channels
        }
        lastFetchMs = now

        val merged = LinkedHashMap<String, TvChannel>()
        val urlMap = HashMap<String, MutableList<String>>()

        fun addOrMerge(c: TvChannel) {
            val k = normKey(c.name)
            if (k.isEmpty()) return
            val existing = merged[k]
            val uList = urlMap.getOrPut(k) { ArrayList() }
            for (u in c.urls) {
                if (u.startsWith("http", true) && !uList.contains(u)) uList.add(u)
            }
            if (existing == null) {
                merged[k] = c.copy(urls = uList)
            } else {
                val logo = existing.logo.ifBlank { c.logo }
                val grp = if (existing.group == "Diğer" && c.group != "Diğer") c.group else existing.group
                merged[k] = existing.copy(logo = logo, group = grp, urls = uList)
            }
        }

        // Populer yedekli kanallari en ustte tut
        for (f in fallbackChannels) addOrMerge(f)

        val sources = defaultM3uSources + getCustomM3uUrls()
        for (src in sources) {
            try {
                for (p in parseM3u(fetchText(src))) addOrMerge(p)
            } catch (_: Exception) {}
        }

        channels = merged.values.map { it.copy(url = it.urls.firstOrNull() ?: it.url, urls = it.urls.take(5)) }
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
                if (pendingName.isNotEmpty() && !line.contains("youtube.com", true)) {
                    idx++
                    out.add(TvChannel("tv_$idx", pendingName, pendingGroup, line, pendingLogo, listOf(line)))
                }
                pendingName = ""; pendingLogo = ""; pendingGroup = "Diğer"
            }
        }
        return out
    }

    private fun normalizeGroup(raw: String): String {
        val u = raw.uppercase(Locale("tr", "TR"))
        return when {
            u.contains("ULUSAL") || u.contains("GENERAL") || u.contains("GENEL") -> "ULUSAL"
            u.contains("SİNEMA") || u.contains("SINEMA") || u.contains("MOVIE") || u.contains("DOCUMENTARY") || u.contains("BELGESEL") -> "SİNEMA"
            u.contains("HABER") || u.contains("NEWS") -> "HABER"
            u.contains("ÇOCUK") || u.contains("COCUK") || u.contains("KIDS") -> "ÇOCUK"
            u.contains("SPOR") || u.contains("SPORT") -> "SPOR"
            u.contains("DİZİ") || u.contains("DIZI") || u.contains("ENTERTAINMENT") -> "DİZİ"
            u.contains("MÜZİK") || u.contains("MUZIK") || u.contains("MUSIC") -> "MÜZİK"
            else -> "Diğer"
        }
    }

    fun toJsonArray(): JSONArray {
        val arr = JSONArray()
        for (c in channels) {
            val uArr = JSONArray()
            for (u in c.urls) uArr.put(u)
            arr.put(JSONObject().apply {
                put("id", c.id); put("name", c.name); put("group", c.group)
                put("url", c.url); put("logo", c.logo); put("urls", uArr)
            })
        }
        return arr
    }
}
