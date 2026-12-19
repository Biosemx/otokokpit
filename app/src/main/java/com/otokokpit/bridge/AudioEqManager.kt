package com.otokokpit.bridge

import android.content.SharedPreferences
import android.media.audiofx.BassBoost
import android.media.audiofx.Equalizer
import android.media.audiofx.LoudnessEnhancer
import org.json.JSONArray
import org.json.JSONObject

class AudioEqManager(private val prefs: SharedPreferences) {

    @Volatile var enabled = prefs.getBoolean("eq_enabled", false)
    @Volatile var presetName = prefs.getString("eq_preset", "Düz") ?: "Düz"
    @Volatile var preampDb = prefs.getInt("eq_preamp", 0)
    @Volatile var bassEnabled = prefs.getBoolean("eq_bass_on", false)
    @Volatile var bassPct = prefs.getInt("eq_bass_pct", 0)
    @Volatile var boostEnabled = prefs.getBoolean("eq_boost_on", false)
    @Volatile var boostPct = prefs.getInt("eq_boost_pct", 0)
    @Volatile var bands10: IntArray = loadBands()

    private var eq: Equalizer? = null
    private var bass: BassBoost? = null
    private var loudness: LoudnessEnhancer? = null
    private var attachedSessionId = 0

    private val presets = mapOf(
        "Düz" to intArrayOf(0, 0, 0, 0, 0, 0, 0, 0, 0, 0),
        "Pop" to intArrayOf(-1, 2, 4, 4, 2, 0, -1, 1, 2, 3),
        "Rock" to intArrayOf(5, 4, 2, -1, -2, 0, 2, 4, 5, 5),
        "Klasik" to intArrayOf(4, 3, 2, 1, 0, 0, 1, 2, 3, 4),
        "Dans" to intArrayOf(6, 5, 2, 0, 1, 3, 4, 4, 3, 2)
    )

    private fun loadBands(): IntArray {
        val raw = prefs.getString("eq_bands", "") ?: ""
        val parts = raw.split(",").mapNotNull { it.toIntOrNull() }
        return if (parts.size == 10) parts.toIntArray() else IntArray(10)
    }

    fun attachToSession(sessionId: Int) {
        if (sessionId <= 0 || sessionId == attachedSessionId) {
            applyNow(); return
        }
        release()
        attachedSessionId = sessionId
        try { eq = Equalizer(0, sessionId) } catch (_: Exception) {}
        try { bass = BassBoost(0, sessionId) } catch (_: Exception) {}
        try { loudness = LoudnessEnhancer(sessionId) } catch (_: Exception) {}
        applyNow()
    }

    fun updateSettings(
        isEnabled: Boolean,
        preset: String,
        bands: IntArray?,
        preamp: Int,
        bassOn: Boolean,
        bassVal: Int,
        boostOn: Boolean,
        boostVal: Int
    ) {
        enabled = isEnabled
        presetName = preset
        bands10 = when {
            preset != "Özel" && presets.containsKey(preset) -> presets[preset]!!.copyOf()
            bands != null && bands.size == 10 -> bands.map { it.coerceIn(-15, 15) }.toIntArray()
            else -> bands10
        }
        preampDb = preamp.coerceIn(-10, 15)
        bassEnabled = bassOn
        bassPct = bassVal.coerceIn(0, 100)
        boostEnabled = boostOn
        boostPct = boostVal.coerceIn(0, 100)

        prefs.edit()
            .putBoolean("eq_enabled", enabled)
            .putString("eq_preset", presetName)
            .putString("eq_bands", bands10.joinToString(","))
            .putInt("eq_preamp", preampDb)
            .putBoolean("eq_bass_on", bassEnabled)
            .putInt("eq_bass_pct", bassPct)
            .putBoolean("eq_boost_on", boostEnabled)
            .putInt("eq_boost_pct", boostPct)
            .apply()

        applyNow()
    }

    fun applyNow() {
        try {
            eq?.let { e ->
                e.enabled = enabled
                if (enabled) {
                    val range = e.bandLevelRange
                    val minMb = range[0].toInt()
                    val maxMb = range[1].toInt()
                    val count = e.numberOfBands.toInt()
                    for (i in 0 until count) {
                        val mappedIdx = ((i * 10) / count.coerceAtLeast(1)).coerceIn(0, 9)
                        val dbVal = bands10[mappedIdx]
                        val targetMb = (dbVal * 100).coerceIn(minMb, maxMb)
                        e.setBandLevel(i.toShort(), targetMb.toShort())
                    }
                }
            }
        } catch (_: Exception) {}

        try {
            bass?.let { b ->
                b.enabled = enabled && bassEnabled
                if (b.enabled) b.setStrength((bassPct * 10).coerceIn(0, 1000).toShort())
            }
        } catch (_: Exception) {}

        try {
            loudness?.let { l ->
                val gainMb = (if (boostEnabled) boostPct * 12 else 0) + (preampDb.coerceAtLeast(0) * 80)
                l.enabled = enabled && gainMb > 0
                if (l.enabled) l.setTargetGain(gainMb.coerceIn(0, 1500))
            }
        } catch (_: Exception) {}
    }

    fun toJson(): JSONObject {
        val arr = JSONArray()
        for (v in bands10) arr.put(v)
        return JSONObject().apply {
            put("enabled", enabled); put("preset", presetName)
            put("bands", arr); put("preamp", preampDb)
            put("bassEnabled", bassEnabled); put("bassPct", bassPct)
            put("boostEnabled", boostEnabled); put("boostPct", boostPct)
        }
    }

    fun release() {
        try { eq?.release() } catch (_: Exception) {}
        try { bass?.release() } catch (_: Exception) {}
        try { loudness?.release() } catch (_: Exception) {}
        eq = null; bass = null; loudness = null; attachedSessionId = 0
    }
}
