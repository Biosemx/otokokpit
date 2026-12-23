package com.otokokpit.bridge

import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.InetAddress
import java.net.URL
import java.net.URLEncoder

class RadioDirectory(private val prefs: SharedPreferences) {

    data class RadioStation(
        val id: String,
        val name: String,
        val query: String,
        val defaultUrls: List<String>,
        val color: String
    )

    val stations = listOf(
        RadioStation("powerturk", "PowerTürk", "powerturk", listOf(
            "https://listen.powerapp.com.tr/powerturk/mpeg/icecast.audio",
            "http://icast.powergroup.com.tr/PowerTurk/mpeg/128/home"
        ), "#E11D48"),
        RadioStation("powerfm", "Power FM", "power fm", listOf(
            "https://listen.powerapp.com.tr/powerfm/mpeg/icecast.audio",
            "http://icast.powergroup.com.tr/PowerFM/mpeg/128/home"
        ), "#DB2777"),
        RadioStation("superfm", "Süper FM", "super fm", listOf(
            "https://playerservices.streamtheworld.com/api/livestream-redirect/SUPER_FM.mp3"
        ), "#DC2626"),
        RadioStation("joyturk", "JoyTürk", "joy turk", listOf(
            "https://playerservices.streamtheworld.com/api/livestream-redirect/JOY_TURK.mp3"
        ), "#F59E0B"),
        RadioStation("metrofm", "Metro FM", "metro fm", listOf(
            "https://playerservices.streamtheworld.com/api/livestream-redirect/METRO_FM.mp3"
        ), "#2563EB"),
        RadioStation("slowturk", "Slow Türk", "slow turk", listOf(
            "https://r3.rocketcdn.com/slowturk/abr/playlist.m3u8",
            "https://radyo.dogannet.tv/slowturk"
        ), "#7C3AED"),
        RadioStation("trtfm", "TRT FM", "trt fm", listOf(
            "https://radio-trtfm.live.trt.com.tr/master.m3u8",
            "https://trt.radyotvonline.net/trtfm"
        ), "#0284C7"),
        RadioStation("kafaradyo", "Kafa Radyo", "kafa radyo", listOf(
            "http://46.20.3.246/stream/507/",
            "https://moondigitalmaster.radyotvonline.net/kafaradyo/playlist.m3u8"
        ), "#059669"),
        RadioStation("bestfm", "Best FM", "best fm", listOf(
            "http://46.20.7.125/listen.pls",
            "http://46.20.7.126:80/;stream.mp3"
        ), "#EA580C"),
        RadioStation("alemfm", "Alem FM", "alem fm", listOf(
            "https://turkmedya.radyotvonline.com/turkmedya/alemfm.stream/playlist.m3u8"
        ), "#E11D48"),
        RadioStation("kralpop", "Kral Pop", "kral pop", listOf(
            "http://46.20.3.201:80/;",
            "https://ssldyg.radyotvonline.com/kralweb/smil:kralpop.smil/playlist.m3u8"
        ), "#9333EA"),
        RadioStation("fenomen", "Fenomen", "fenomen", listOf(
            "https://listen.radyofenomen.com/fenomen/128/icecast.audio"
        ), "#16A34A"),
        RadioStation("voyage", "Voyage", "voyage", listOf(
            "https://ssldyg.radyotvonline.com/pozitif/smil:voyage.smil/playlist.m3u8"
        ), "#0D9488"),
        RadioStation("radyo2000", "Radyo 2000", "radyo 2000", listOf(
            "http://stream.taksimbilisim.com:8004/;stream.mp3"
        ), "#B45309"),
        RadioStation("istanbulfm", "İstanbul FM", "istanbul fm", listOf(
            "http://45.32.154.169:9300/;",
            "https://stream2.rtvtakip.com:7000/stream?icy=http"
        ), "#4F46E5")
    )

    @Volatile private var activeHost: String? = null
    @Volatile private var discoveredHosts: List<String> = emptyList()

    private fun getHosts(): List<String> {
        val list = ArrayList<String>()
        activeHost?.let { list.add(it) }
        if (discoveredHosts.isEmpty()) {
            try {
                val addrs = InetAddress.getAllByName("all.api.radio-browser.info")
                val found = addrs.mapNotNull { it.canonicalHostName }
                    .filter { it.endsWith("radio-browser.info") && !it.startsWith("all.") }
                    .distinct()
                if (found.isNotEmpty()) discoveredHosts = found
            } catch (_: Exception) {}
        }
        list.addAll(discoveredHosts)
        list.addAll(listOf("fi1.api.radio-browser.info", "de2.api.radio-browser.info", "de1.api.radio-browser.info"))
        return list.distinct()
    }

    private fun apiGet(path: String): String? {
        for (host in getHosts()) {
            try {
                val conn = (URL("https://$host$path").openConnection() as HttpURLConnection).apply {
                    connectTimeout = 6000; readTimeout = 8000; instanceFollowRedirects = true
                    setRequestProperty("User-Agent", "KRAL-OtoKokpit/6.1")
                }
                if (conn.responseCode in 200..299) {
                    val txt = conn.inputStream.bufferedReader().use { it.readText() }
                    activeHost = host
                    return txt
                }
                conn.disconnect()
            } catch (_: Exception) {}
        }
        return null
    }

    fun getUrlsFor(st: RadioStation): List<String> {
        val cached = (prefs.getString("rcache_${st.id}", "") ?: "").split("|").filter { it.startsWith("http") }
        return (cached + st.defaultUrls).distinct()
    }

    fun saveWorkingUrl(stationId: String, url: String) {
        val st = stations.firstOrNull { it.id == stationId } ?: return
        val updated = (listOf(url) + getUrlsFor(st).filter { it != url }).take(5)
        prefs.edit().putString("rcache_$stationId", updated.joinToString("|")).apply()
    }

    fun resolvePlsOrM3u(url: String): String {
        val low = url.lowercase()
        if (!low.endsWith(".pls") && !low.endsWith(".m3u")) return url
        return try {
            val conn = (URL(url).openConnection() as HttpURLConnection).apply {
                connectTimeout = 5000; readTimeout = 5000; setRequestProperty("User-Agent", "Mozilla/5.0")
            }
            for (line in conn.inputStream.bufferedReader().use { it.readText() }.lines()) {
                val t = line.trim()
                if (t.startsWith("File1=", true)) return t.substring(6).trim()
                if (t.startsWith("http", true)) return t
            }
            url
        } catch (_: Exception) { url }
    }

    @Volatile private var cachedTrStations: JSONArray = JSONArray()
    @Volatile private var cachedTrTs: Long = 0L
    @Volatile private var cachedArabeskExtras: JSONArray = JSONArray()
    @Volatile private var cachedArabeskTs: Long = 0L
    @Volatile private var cachedHaberExtras: JSONArray = JSONArray()
    @Volatile private var cachedHaberTs: Long = 0L

    private fun trNorm(s: String): String {
        return s.replace('İ', 'i').replace('I', 'i')
            .lowercase()
            .replace('ı', 'i')
            .replace('ğ', 'g').replace('ü', 'u')
            .replace('ş', 's').replace('ö', 'o')
            .replace('ç', 'c')
            .replace(Regex("[^a-z0-9 ]+"), " ")
            .replace(Regex("\\s+"), " ")
            .trim()
    }

    private fun fetchJsonArray(path: String): JSONArray {
        val txt = apiGet(path) ?: return JSONArray()
        return try { JSONArray(txt) } catch (_: Exception) { JSONArray() }
    }

    private fun parseStationItem(o: JSONObject, fallbackIdx: Int, defaultCountry: String = "Türkiye"): JSONObject? {
        if (o.optInt("lastcheckok", 1) == 0) return null
        val streamUrl = o.optString("url_resolved", "").ifEmpty { o.optString("url", "") }.trim()
        if (!streamUrl.startsWith("http")) return null
        val name = o.optString("name", "").trim()
        if (name.isEmpty()) return null
        val codec = o.optString("codec", "MP3").ifBlank { "MP3" }
        val br = o.optInt("bitrate", 0)
        val ctry = o.optString("country", defaultCountry).ifBlank { defaultCountry }
        val tags = o.optString("tags", "").trim()
        val clicks = o.optInt("clickcount", 0)
        val id = o.optString("stationuuid", "").ifBlank { "${trNorm(name)}_$fallbackIdx" }
        return JSONObject().apply {
            put("id", "rb_$id")
            put("name", name)
            put("url", streamUrl)
            put("logo", o.optString("favicon", ""))
            put("country", ctry)
            put("countrycode", o.optString("countrycode", ""))
            put("tags", tags)
            put("clickcount", clicks)
            put("info", "$ctry • $codec${if (br > 0) " $br kbps" else ""}")
        }
    }

    private fun getAllTurkishRaw(force: Boolean = false): JSONArray {
        val now = System.currentTimeMillis()
        if (!force && cachedTrStations.length() > 0 && now - cachedTrTs < 10 * 60_000L) return cachedTrStations
        val merged = JSONArray()
        val seen = HashSet<String>()
        val raw = fetchJsonArray("/json/stations/bycountrycodeexact/TR?hidebroken=true&order=clickcount&reverse=true&limit=400")
        for (i in 0 until raw.length()) {
            val o = raw.optJSONObject(i) ?: continue
            val u = o.optString("url_resolved", "").ifEmpty { o.optString("url", "") }
            if (u.startsWith("http") && seen.add(u)) merged.put(o)
        }
        if (merged.length() > 0) {
            cachedTrStations = merged
            cachedTrTs = now
        }
        return if (merged.length() > 0) merged else cachedTrStations
    }

    private fun getArabeskExtras(): JSONArray {
        val now = System.currentTimeMillis()
        if (cachedArabeskExtras.length() > 0 && now - cachedArabeskTs < 10 * 60_000L) return cachedArabeskExtras
        val merged = JSONArray()
        val seen = HashSet<String>()
        val paths = listOf(
            "/json/stations/search?countrycode=TR&tag=arabesk&hidebroken=true&order=clickcount&reverse=true&limit=100",
            "/json/stations/search?countrycode=TR&name=arabesk&hidebroken=true&order=clickcount&reverse=true&limit=80",
            "/json/stations/search?countrycode=TR&name=damar&hidebroken=true&order=clickcount&reverse=true&limit=60",
            "/json/stations/bytag/arabesk?hidebroken=true&order=clickcount&reverse=true&limit=80"
        )
        for (p in paths) {
            val arr = fetchJsonArray(p)
            for (i in 0 until arr.length()) {
                val o = arr.optJSONObject(i) ?: continue
                val cc = o.optString("countrycode", "").uppercase()
                val nm = trNorm(o.optString("name", ""))
                val tg = trNorm(o.optString("tags", ""))
                if (cc.isNotEmpty() && cc != "TR" && !tg.contains("arabesk") && !nm.contains("arabesk") && !nm.contains("damar")) continue
                val u = o.optString("url_resolved", "").ifEmpty { o.optString("url", "") }
                if (u.startsWith("http") && seen.add(u)) merged.put(o)
            }
        }
        if (merged.length() > 0) {
            cachedArabeskExtras = merged
            cachedArabeskTs = now
        }
        return merged
    }

    private fun getHaberExtras(): JSONArray {
        val now = System.currentTimeMillis()
        if (cachedHaberExtras.length() > 0 && now - cachedHaberTs < 10 * 60_000L) return cachedHaberExtras
        val merged = JSONArray()
        val seen = HashSet<String>()
        val paths = listOf(
            "/json/stations/search?countrycode=TR&tag=haber&hidebroken=true&order=clickcount&reverse=true&limit=60",
            "/json/stations/search?countrycode=TR&tag=news&hidebroken=true&order=clickcount&reverse=true&limit=60",
            "/json/stations/search?countrycode=TR&tag=spor&hidebroken=true&order=clickcount&reverse=true&limit=40",
            "/json/stations/search?countrycode=TR&name=haber&hidebroken=true&order=clickcount&reverse=true&limit=50",
            "/json/stations/search?countrycode=TR&name=ntv&hidebroken=true&order=clickcount&reverse=true&limit=10",
            "/json/stations/search?countrycode=TR&name=cnn&hidebroken=true&order=clickcount&reverse=true&limit=10",
            "/json/stations/search?countrycode=TR&name=trt%20radyo&hidebroken=true&order=clickcount&reverse=true&limit=15"
        )
        for (p in paths) {
            val arr = fetchJsonArray(p)
            for (i in 0 until arr.length()) {
                val o = arr.optJSONObject(i) ?: continue
                val u = o.optString("url_resolved", "").ifEmpty { o.optString("url", "") }
                if (u.startsWith("http") && seen.add(u)) merged.put(o)
            }
        }
        if (merged.length() > 0) {
            cachedHaberExtras = merged
            cachedHaberTs = now
        }
        return merged
    }

    private fun curatedToJson(st: RadioStation, sub: String): JSONObject {
        val url = getUrlsFor(st).firstOrNull() ?: ""
        return JSONObject().apply {
            put("id", st.id)
            put("type", "radio")
            put("name", st.name)
            put("url", url)
            put("logo", "")
            put("color", st.color)
            put("country", "Türkiye")
            put("tags", sub)
            put("info", sub)
            put("curated", true)
        }
    }

    private fun appendUniqueSorted(
        out: JSONArray,
        items: List<JSONObject>,
        seenUrls: HashSet<String>,
        seenNames: HashSet<String>,
        limit: Int = 250
    ) {
        val sorted = items.sortedByDescending { it.optInt("clickcount", 0) }
        for (obj in sorted) {
            if (out.length() >= limit) break
            val u = obj.optString("url", "").trim().lowercase()
            val n = trNorm(obj.optString("name", ""))
            if (u.isEmpty() || n.isEmpty()) continue
            if (!seenUrls.add(u)) continue
            if (!seenNames.add(n)) continue
            out.put(obj)
        }
    }

    fun browseCategory(cat: String, q: String = ""): JSONArray {
        val out = JSONArray()
        val seenUrls = HashSet<String>()
        val seenNames = HashSet<String>()

        when (cat.lowercase()) {
            "tr" -> {
                // 1) Mevcut 15 küratörlü Türk radyosu her zaman en üstte aynı sırayla
                for (st in stations) {
                    val obj = curatedToJson(st, "Türk Radyosu • Popüler")
                    val u = obj.optString("url", "").lowercase()
                    val n = trNorm(st.name)
                    if (u.isNotEmpty()) seenUrls.add(u)
                    seenNames.add(n)
                    out.put(obj)
                }
                // 2) Ardından Radio Browser'daki tüm çalışan Türk radyoları popülerlik sırasına göre
                val raw = getAllTurkishRaw()
                val extras = ArrayList<JSONObject>()
                for (i in 0 until raw.length()) {
                    val o = raw.optJSONObject(i) ?: continue
                    val parsed = parseStationItem(o, i, "Türkiye") ?: continue
                    extras.add(parsed)
                }
                appendUniqueSorted(out, extras, seenUrls, seenNames, 260)
                return out
            }

            "turkce" -> {
                // Öncelikli Türkçe Pop istasyonları (mevcut çalışan küratörlü listeden)
                val popIds = setOf("powerturk", "superfm", "kralpop", "joyturk", "slowturk", "bestfm", "alemfm", "trtfm", "kafaradyo", "istanbulfm", "fenomen")
                for (st in stations.filter { it.id in popIds }) {
                    val obj = curatedToJson(st, "Türkçe Pop")
                    val u = obj.optString("url", "").lowercase()
                    if (u.isNotEmpty()) seenUrls.add(u)
                    seenNames.add(trNorm(st.name))
                    out.put(obj)
                }
                val raw = getAllTurkishRaw()
                val popCandidates = ArrayList<JSONObject>()
                val popRegex = Regex("\\b(pop|turkish pop|turkce|turk pop|hit|hits|slow|akustik|90lar|80ler|kral pop|powerturk|super fm|joyturk|joy turk|pal fm|show radyo|radyo d|radyo viva|number1|number 1|mydonose|alem fm|best fm|kafa radyo|trt fm|istanbul fm|fenomen)\\b")
                val exclRegex = Regex("\\b(arabesk|damar|fantazi|fantesi|taverna|haber|news|spor|sport|ekonomi|trafik|ilahi|kuran|quran|diyanet|islami|islamic|dini|tasavvuf|klasik|classic|rock|metal|jazz|blues|rap|hiphop)\\b")
                for (i in 0 until raw.length()) {
                    val o = raw.optJSONObject(i) ?: continue
                    val nm = trNorm(o.optString("name", ""))
                    val tg = trNorm(o.optString("tags", ""))
                    val combined = "$nm $tg"
                    if (exclRegex.containsMatchIn(nm) || (exclRegex.containsMatchIn(tg) && !nm.contains("pop"))) continue
                    if (popRegex.containsMatchIn(combined)) {
                        val parsed = parseStationItem(o, i, "Türkiye") ?: continue
                        if (parsed.optString("tags").isBlank()) parsed.put("tags", "Türkçe Pop")
                        popCandidates.add(parsed)
                    }
                }
                appendUniqueSorted(out, popCandidates, seenUrls, seenNames, 150)
                return out
            }

            "arabesk" -> {
                val extras = ArrayList<JSONObject>()
                val arabeskRegex = Regex("(arabesk|damar|fantazi|fantesi|taverna|alaturka|kral fm|damarturk|baba radyo|seymen|damla fm|park fm|imbat|muslum|ferdi|orhan|ibrahim tatli|radyo 2000|meyhane|damarci|arabeskci|ask fm|yarali)")
                val exclRegex = Regex("\\b(haber|news|spor|sport|ekonomi|ilahi|kuran|quran|diyanet)\\b")
                val sources = listOf(getArabeskExtras(), getAllTurkishRaw())
                var idx = 0
                for (arr in sources) {
                    for (i in 0 until arr.length()) {
                        val o = arr.optJSONObject(i) ?: continue
                        val nm = trNorm(o.optString("name", ""))
                        val tg = trNorm(o.optString("tags", ""))
                        val combined = "$nm $tg"
                        if (exclRegex.containsMatchIn(nm)) continue
                        if (!arabeskRegex.containsMatchIn(combined)) continue
                        val parsed = parseStationItem(o, idx++, "Türkiye") ?: continue
                        if (parsed.optString("tags").isBlank()) parsed.put("tags", "Arabesk • Damar")
                        extras.add(parsed)
                    }
                }
                // Küratörlü Radyo 2000 yedek olarak listede yoksa ekle
                val r2000 = stations.firstOrNull { it.id == "radyo2000" }
                if (r2000 != null && extras.none { trNorm(it.optString("name")).contains("radyo 2000") }) {
                    out.put(curatedToJson(r2000, "Arabesk • Damar"))
                    seenUrls.add((getUrlsFor(r2000).firstOrNull() ?: "").lowercase())
                    seenNames.add(trNorm(r2000.name))
                }
                appendUniqueSorted(out, extras, seenUrls, seenNames, 200)
                return out
            }

            "haber" -> {
                val curatedNews = listOf(
                    JSONObject().apply { put("id", "cur_ntvradyo"); put("name", "NTV Radyo"); put("url", "https://radyo.dogannet.tv/ntvradyo"); put("tags", "Haber • Türkiye"); put("country", "Türkiye"); put("clickcount", 9999) },
                    JSONObject().apply { put("id", "cur_trthaber"); put("name", "TRT Haber Radyo"); put("url", "https://radio-trthaber.live.trt.com.tr/master.m3u8"); put("tags", "Haber • Türkiye"); put("country", "Türkiye"); put("clickcount", 9500) },
                    JSONObject().apply { put("id", "cur_trtradyo1"); put("name", "TRT Radyo 1"); put("url", "https://radio-trtradyo1.live.trt.com.tr/master.m3u8"); put("tags", "Haber • Kültür"); put("country", "Türkiye"); put("clickcount", 9200) },
                    JSONObject().apply { put("id", "cur_haberturk"); put("name", "Habertürk Radyo"); put("url", "https://haberturkradyo.radyotvonline.net/haberturkradyo"); put("tags", "Haber • Ekonomi"); put("country", "Türkiye"); put("clickcount", 9000) },
                    JSONObject().apply { put("id", "cur_cnnturk"); put("name", "CNN Türk Radyo"); put("url", "https://radyo.dogannet.tv/cnnturk"); put("tags", "Haber • Türkiye"); put("country", "Türkiye"); put("clickcount", 8800) },
                    JSONObject().apply { put("id", "cur_ahaber"); put("name", "A Haber Radyo"); put("url", "https://trkvz-radyolar.ercdn.net/ahaberradyo/playlist.m3u8"); put("tags", "Haber • Türkiye"); put("country", "Türkiye"); put("clickcount", 8500) },
                    JSONObject().apply { put("id", "cur_aspor"); put("name", "A Spor Radyo"); put("url", "https://trkvz-radyolar.ercdn.net/asporradyo/playlist.m3u8"); put("tags", "Spor • Türkiye"); put("country", "Türkiye"); put("clickcount", 8300) },
                    JSONObject().apply { put("id", "cur_tgrtfm"); put("name", "TGRT FM"); put("url", "https://b01c02nl.mediatriple.net/videoonlylive/mtsxxkzwwuqtglive/broadcast_5fe462afc6a0e.smil/playlist.m3u8"); put("tags", "Haber • Sohbet"); put("country", "Türkiye"); put("clickcount", 8000) }
                )
                val extras = ArrayList<JSONObject>()
                val newsRegex = Regex("\\b(haber|haberler|news|spor|sport|ekonomi|business|finance|talk|trafik|ntv|cnn turk|trt radyo 1|trt haber|haberturk|tgrt|bloomberg|sputnik|a haber|a spor|lig radyo|ulke radyo|24 radyo|tv100|ekoturk|radyo spor)\\b")
                val spamMultiGenre = Regex("(arabesk.*pop|pop.*arabesk|canliradyo)")
                val sources = listOf(getHaberExtras(), getAllTurkishRaw())
                var idx = 0
                for (arr in sources) {
                    for (i in 0 until arr.length()) {
                        val o = arr.optJSONObject(i) ?: continue
                        val nm = trNorm(o.optString("name", ""))
                        val tg = trNorm(o.optString("tags", ""))
                        val combined = "$nm $tg"
                        if (spamMultiGenre.containsMatchIn(combined) && !nm.contains("haber") && !nm.contains("spor")) continue
                        if (!newsRegex.containsMatchIn(combined)) continue
                        val parsed = parseStationItem(o, idx++, "Türkiye") ?: continue
                        if (parsed.optString("tags").isBlank()) parsed.put("tags", "Haber / Spor")
                        extras.add(parsed)
                    }
                }
                // Önce Radio Browser'daki gerçek çalışan haber istasyonları, yoksa küratörlü yedekler
                appendUniqueSorted(out, extras + curatedNews.map {
                    JSONObject(it.toString()).apply { put("info", it.optString("tags")) }
                }, seenUrls, seenNames, 120)
                return out
            }

            "top", "popular" -> {
                val raw = fetchJsonArray("/json/stations/topclick/100?hidebroken=true")
                val list = ArrayList<JSONObject>()
                for (i in 0 until raw.length()) {
                    val o = raw.optJSONObject(i) ?: continue
                    parseStationItem(o, i, o.optString("country", "Dünya"))?.let { list.add(it) }
                }
                appendUniqueSorted(out, list, seenUrls, seenNames, 100)
                return out
            }

            "topvote" -> {
                val raw = fetchJsonArray("/json/stations/topvote/100?hidebroken=true")
                val list = ArrayList<JSONObject>()
                for (i in 0 until raw.length()) {
                    val o = raw.optJSONObject(i) ?: continue
                    parseStationItem(o, i, o.optString("country", "Dünya"))?.let { list.add(it) }
                }
                appendUniqueSorted(out, list, seenUrls, seenNames, 100)
                return out
            }

            "country" -> {
                val raw = fetchJsonArray("/json/stations/bycountrycodeexact/${URLEncoder.encode(q.ifBlank { "TR" }, "UTF-8")}?hidebroken=true&order=clickcount&reverse=true&limit=120")
                val list = ArrayList<JSONObject>()
                for (i in 0 until raw.length()) {
                    val o = raw.optJSONObject(i) ?: continue
                    parseStationItem(o, i, o.optString("country", q))?.let { list.add(it) }
                }
                appendUniqueSorted(out, list, seenUrls, seenNames, 120)
                return out
            }

            "tag" -> {
                val raw = fetchJsonArray("/json/stations/bytagexact/${URLEncoder.encode(q.ifBlank { "pop" }, "UTF-8")}?hidebroken=true&order=clickcount&reverse=true&limit=120")
                val list = ArrayList<JSONObject>()
                for (i in 0 until raw.length()) {
                    val o = raw.optJSONObject(i) ?: continue
                    parseStationItem(o, i, o.optString("country", "Dünya"))?.let { list.add(it) }
                }
                appendUniqueSorted(out, list, seenUrls, seenNames, 120)
                return out
            }

            else -> {
                val raw = fetchJsonArray("/json/stations/search?name=${URLEncoder.encode(q, "UTF-8")}&hidebroken=true&order=clickcount&reverse=true&limit=80")
                val list = ArrayList<JSONObject>()
                for (i in 0 until raw.length()) {
                    val o = raw.optJSONObject(i) ?: continue
                    parseStationItem(o, i, o.optString("country", "Dünya"))?.let { list.add(it) }
                }
                appendUniqueSorted(out, list, seenUrls, seenNames, 80)
                return out
            }
        }
    }

    fun listCountries(): JSONArray {
        val raw = fetchJsonArray("/json/countries?order=stationcount&reverse=true&hidebroken=true&limit=80")
        val out = JSONArray()
        for (i in 0 until raw.length()) {
            val o = raw.optJSONObject(i) ?: continue
            val code = o.optString("iso_3166_1", "")
            val name = o.optString("name", "")
            val cnt = o.optInt("stationcount", 0)
            if (code.length == 2 && name.isNotEmpty() && cnt > 0) {
                out.put(JSONObject().put("code", code).put("name", name).put("count", cnt).put("stationcount", cnt))
            }
        }
        return out
    }

    fun listTags(): JSONArray {
        val raw = fetchJsonArray("/json/tags?order=stationcount&reverse=true&hidebroken=true&limit=80")
        val out = JSONArray()
        for (i in 0 until raw.length()) {
            val o = raw.optJSONObject(i) ?: continue
            val name = o.optString("name", "").trim()
            val cnt = o.optInt("stationcount", 0)
            if (name.length in 2..24 && cnt >= 5) {
                out.put(JSONObject().put("name", name).put("count", cnt).put("stationcount", cnt))
            }
        }
        return out
    }

    fun fetchLiveUrlsFromApi(st: RadioStation): List<String> {
        val q = URLEncoder.encode(st.query, "UTF-8")
        val txt = apiGet("/json/stations/search?name=$q&countrycode=TR&hidebroken=true&order=clickcount&reverse=true&limit=6") ?: return emptyList()
        return try {
            val arr = JSONArray(txt)
            val found = ArrayList<String>()
            for (i in 0 until arr.length()) {
                val obj = arr.getJSONObject(i)
                if (obj.optInt("lastcheckok", 1) == 0) continue
                val resolved = obj.optString("url_resolved", "").ifEmpty { obj.optString("url", "") }
                if (resolved.startsWith("http")) found.add(resolved)
            }
            if (found.isNotEmpty()) {
                val merged = (found + st.defaultUrls).distinct().take(6)
                prefs.edit().putString("rcache_${st.id}", merged.joinToString("|")).apply()
            }
            found.distinct()
        } catch (_: Exception) { emptyList() }
    }

    fun refreshAll(): Int {
        cachedTrTs = 0L
        cachedArabeskTs = 0L
        cachedHaberTs = 0L
        var count = 0
        for (st in stations) if (fetchLiveUrlsFromApi(st).isNotEmpty()) count++
        getAllTurkishRaw(true)
        return count
    }
}
