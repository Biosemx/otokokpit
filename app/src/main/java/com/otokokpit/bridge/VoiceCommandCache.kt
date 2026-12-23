package com.otokokpit.bridge

import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONObject
import java.util.Locale

/**
 * Persistent smart voice command cache stored in SharedPreferences.
 * Remembers reusable LLM-resolved cockpit commands for instant 0 ms replay while
 * never caching open-ended chat, live sensor/weather answers, or diagnostics.
 */
class VoiceCommandCache(private val prefs: SharedPreferences) {

    companion object {
        private const val PREF_KEY = "voice_cmd_cache_v1"
        private const val MAX_ENTRIES = 80

        private val CACHEABLE_ACTIONS = setOf(
            "play_radio", "stop_radio", "play_tv",
            "video_fullscreen", "video_exit_fullscreen", "tv_audio_only", "close_video", "close_app",
            "play_yt_video", "play_yt_music", "open_youtube", "open_yt_music",
            "tab_home", "go_home", "go_back", "tab_obd", "tab_tv", "tab_radio",
            "tab_media", "tab_web", "tab_nav", "tab_park", "tab_settings", "tab_eq",
            "open_platform", "launch_app",
            "media_pause", "media_play", "media_next", "media_prev", "fav_add_current",
            "open_speedo", "close_speedo", "speedo_next", "speedo_prev", "speedo_demo", "speedo_mode",
            "eq_preset", "eq_bass", "nav_go",
            "set_max_speed", "set_max_temp", "set_alerts", "set_demo", "set_volume"
        )

        private val NO_CACHE_REGEX = Regex(
            "\\b(neden|nasıl|nedir|kim|ne zaman|anlat|yorumla|açıkla|öner|tavsiye|hakkında|bilgi|hava|saat|tarih|sıcaklık|hararet|akü|volt|hızım|arıza|tara|sağlık|park ettim|hatırla)\\b"
        )

        fun isExplicitYtMusic(norm: String): Boolean =
            norm.contains("youtube music") || norm.contains("youtube müzik") ||
                norm.contains("yt music") || norm.contains("yt müzik") ||
                norm.contains("ytm")

        fun isExplicitYoutubeOnly(norm: String): Boolean =
            !isExplicitYtMusic(norm) &&
                Regex("\\b(youtube|youtubedan|youtube'dan|youtubeda|youtube'da|you tube)\\b").containsMatchIn(norm)

        fun normalize(raw: String): String = raw
            .lowercase(Locale("tr", "TR"))
            .replace(Regex("[.,!?;:'\"`’]"), " ")
            .replace(Regex("\\b(hey|kral|kıral|kralım|lütfen|bana|hemen|şimdi|acaba|bir|bi)\\b"), " ")
            .replace(Regex("\\s+"), " ")
            .trim()

        /**
         * Ensures YouTube vs YouTube Music never contradict what the user explicitly said.
         */
        fun enforceExplicitApp(rawQuery: String, res: AiBrain.AiResult): AiBrain.AiResult {
            val norm = rawQuery.lowercase(Locale("tr", "TR"))
            val wantYtOnly = isExplicitYoutubeOnly(norm)
            val wantYtm = isExplicitYtMusic(norm)
            if (!wantYtOnly && !wantYtm) return res

            val origList = if (res.actions.isNotEmpty()) res.actions
            else if (res.action.isNotBlank() && res.action != "none") listOf(res.action to res.target)
            else emptyList()

            val fixed = origList.map { (a, t) ->
                when {
                    wantYtOnly && a == "play_yt_music" -> "play_yt_video" to t
                    wantYtOnly && a == "open_yt_music" -> "open_youtube" to t
                    wantYtm && a == "play_yt_video" -> "play_yt_music" to t
                    wantYtm && a == "open_youtube" -> "open_yt_music" to t
                    else -> a to t
                }
            }
            val changed = fixed != origList
            if (!changed) return res
            val first = fixed.firstOrNull()
            val fixedReply = if (wantYtOnly) {
                res.reply.replace("YouTube Music", "YouTube", ignoreCase = true)
                    .replace("YT Music", "YouTube", ignoreCase = true)
            } else {
                res.reply
            }
            return AiBrain.AiResult(
                action = first?.first ?: res.action,
                target = first?.second ?: res.target,
                reply = fixedReply,
                expectReply = res.expectReply,
                actions = fixed
            )
        }
    }

    private fun loadArray(): JSONArray {
        return try {
            JSONArray(prefs.getString(PREF_KEY, "[]") ?: "[]")
        } catch (_: Exception) {
            JSONArray()
        }
    }

    private fun saveArray(arr: JSONArray) {
        try {
            prefs.edit().putString(PREF_KEY, arr.toString()).apply()
        } catch (_: Exception) {}
    }

    private fun isEligible(key: String, res: AiBrain.AiResult): Boolean {
        if (key.length < 3 || key.length > 90) return false
        if (res.expectReply) return false
        if (key.contains("?") || NO_CACHE_REGEX.containsMatchIn(key)) return false
        val acts = if (res.actions.isNotEmpty()) res.actions
        else if (res.action.isNotBlank() && res.action != "none") listOf(res.action to res.target)
        else return false
        if (acts.isEmpty()) return false
        return acts.all { it.first in CACHEABLE_ACTIONS }
    }

    @Synchronized
    fun lookup(rawQuery: String): AiBrain.AiResult? {
        val key = normalize(rawQuery)
        if (key.length < 3) return null
        val arr = loadArray()
        for (i in 0 until arr.length()) {
            val obj = arr.optJSONObject(i) ?: continue
            if (obj.optString("k") != key) continue
            val actArr = obj.optJSONArray("actions") ?: continue
            val acts = ArrayList<Pair<String, String>>()
            for (j in 0 until actArr.length()) {
                val item = actArr.optJSONObject(j) ?: continue
                val a = item.optString("a", "").trim()
                val t = item.optString("t", "").trim()
                if (a.isNotEmpty() && a in CACHEABLE_ACTIONS) acts.add(a to t)
            }
            if (acts.isEmpty()) return null
            val rawRes = AiBrain.AiResult(
                action = acts.first().first,
                target = acts.first().second,
                reply = obj.optString("reply", ""),
                expectReply = false,
                actions = acts
            )
            val checked = enforceExplicitApp(rawQuery, rawRes)
            try {
                obj.put("hits", obj.optInt("hits", 0) + 1)
                obj.put("ts", System.currentTimeMillis())
                saveArray(arr)
            } catch (_: Exception) {}
            return checked
        }
        return null
    }

    @Synchronized
    fun store(rawQuery: String, res: AiBrain.AiResult) {
        val key = normalize(rawQuery)
        val checked = enforceExplicitApp(rawQuery, res)
        if (!isEligible(key, checked)) return
        val acts = if (checked.actions.isNotEmpty()) checked.actions else listOf(checked.action to checked.target)
        val actArr = JSONArray()
        for ((a, t) in acts) {
            actArr.put(JSONObject().put("a", a).put("t", t))
        }
        val old = loadArray()
        val kept = ArrayList<JSONObject>()
        for (i in 0 until old.length()) {
            val o = old.optJSONObject(i) ?: continue
            if (o.optString("k") == key) continue
            kept.add(o)
        }
        kept.add(
            JSONObject()
                .put("k", key)
                .put("actions", actArr)
                .put("reply", checked.reply.take(160))
                .put("hits", 1)
                .put("ts", System.currentTimeMillis())
        )
        kept.sortByDescending { it.optLong("ts", 0L) }
        val out = JSONArray()
        for (item in kept.take(MAX_ENTRIES)) out.put(item)
        saveArray(out)
    }

    @Synchronized
    fun clear() {
        prefs.edit().remove(PREF_KEY).apply()
    }
}
