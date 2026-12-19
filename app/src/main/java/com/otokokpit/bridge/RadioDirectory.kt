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

    fun browseCategory(cat: String, q: String = ""): JSONArray {
        val path = when (cat) {
            "tr" -> "/json/stations/bycountrycodeexact/TR?hidebroken=true&order=clickcount&reverse=true&limit=150"
            "popular" -> "/json/stations/topclick/100?hidebroken=true"
            "topvote" -> "/json/stations/topvote/100?hidebroken=true"
            "country" -> "/json/stations/bycountrycodeexact/${URLEncoder.encode(q.ifBlank { "TR" }, "UTF-8")}?hidebroken=true&order=clickcount&reverse=true&limit=100"
            "tag" -> "/json/stations/bytagexact/${URLEncoder.encode(q.ifBlank { "pop" }, "UTF-8")}?hidebroken=true&order=clickcount&reverse=true&limit=100"
            else -> "/json/stations/search?name=${URLEncoder.encode(q, "UTF-8")}&hidebroken=true&order=clickcount&reverse=true&limit=80"
        }
        val txt = apiGet(path) ?: return JSONArray()
        return try {
            val raw = JSONArray(txt)
            val out = JSONArray()
            val seen = HashSet<String>()
            for (i in 0 until raw.length()) {
                val o = raw.getJSONObject(i)
                if (o.optInt("lastcheckok", 1) == 0) continue
                val streamUrl = o.optString("url_resolved", "").ifEmpty { o.optString("url", "") }
                if (!streamUrl.startsWith("http") || !seen.add(streamUrl)) continue
                val codec = o.optString("codec", "MP3").ifBlank { "MP3" }
                val br = o.optInt("bitrate", 0)
                val ctry = o.optString("country", "Türkiye").ifBlank { "Türkiye" }
                out.put(JSONObject().apply {
                    put("id", "rb_" + o.optString("stationuuid", "$i"))
                    put("name", o.optString("name", "Radyo").trim())
                    put("url", streamUrl)
                    put("logo", o.optString("favicon", ""))
                    put("info", "$ctry • $codec${if (br > 0) " $br kbps" else ""}")
                })
            }
            out
        } catch (_: Exception) { JSONArray() }
    }

    fun listCountries(): JSONArray {
        val txt = apiGet("/json/countries?order=stationcount&reverse=true&hidebroken=true&limit=70") ?: return JSONArray()
        return try {
            val raw = JSONArray(txt)
            val out = JSONArray()
            for (i in 0 until raw.length()) {
                val o = raw.getJSONObject(i)
                val code = o.optString("iso_3166_1", "")
                val name = o.optString("name", "")
                val cnt = o.optInt("stationcount", 0)
                if (code.length == 2 && name.isNotEmpty() && cnt > 0) {
                    out.put(JSONObject().put("code", code).put("name", name).put("count", cnt))
                }
            }
            out
        } catch (_: Exception) { JSONArray() }
    }

    fun listTags(): JSONArray {
        val txt = apiGet("/json/tags?order=stationcount&reverse=true&hidebroken=true&limit=70") ?: return JSONArray()
        return try {
            val raw = JSONArray(txt)
            val out = JSONArray()
            for (i in 0 until raw.length()) {
                val o = raw.getJSONObject(i)
                val name = o.optString("name", "").trim()
                val cnt = o.optInt("stationcount", 0)
                if (name.length in 2..24 && cnt >= 5) {
                    out.put(JSONObject().put("name", name).put("count", cnt))
                }
            }
            out
        } catch (_: Exception) { JSONArray() }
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
        var count = 0
        for (st in stations) if (fetchLiveUrlsFromApi(st).isNotEmpty()) count++
        return count
    }
}
