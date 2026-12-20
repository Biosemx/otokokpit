package com.otokokpit.bridge

import android.content.Context
import android.content.SharedPreferences
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class DiagLogger(context: Context, private val prefs: SharedPreferences) {

    companion object {
        private const val MAX_AGE_MS = 48L * 60L * 60L * 1000L
        private const val MAX_BYTES = 262_144L
        @Volatile var active: DiagLogger? = null

        fun log(tag: String, msg: String) {
            active?.write(tag, msg, false)
        }
    }

    private val file = File(context.filesDir, "kral_diag.log")
    private val fmt = SimpleDateFormat("dd.MM HH:mm:ss", Locale.US)

    init {
        active = this
    }

    fun isEnabled(): Boolean = prefs.getBoolean("diag_enabled", false)

    fun setEnabled(enabled: Boolean) {
        prefs.edit().putBoolean("diag_enabled", enabled).apply()
        if (enabled) write("TANILAMA", "Ayrıntılı tanılama açıldı (48 saat kayıt)", true)
    }

    @Synchronized
    fun write(tag: String, msg: String, force: Boolean = false) {
        if (!force && !isEnabled()) return
        try {
            val now = System.currentTimeMillis()
            val cleanMsg = msg.replace('\n', ' ').replace('\r', ' ').take(220)
            val line = "$now|${fmt.format(Date(now))}|[$tag] $cleanMsg\n"
            if (file.exists() && file.length() > MAX_BYTES) pruneLocked(now)
            file.appendText(line, Charsets.UTF_8)
        } catch (_: Exception) {}
    }

    @Synchronized
    private fun pruneLocked(now: Long) {
        if (!file.exists()) return
        try {
            val cutoff = now - MAX_AGE_MS
            val kept = ArrayList<String>()
            for (raw in file.readLines(Charsets.UTF_8)) {
                val sep = raw.indexOf('|')
                if (sep <= 0) continue
                val ts = raw.substring(0, sep).toLongOrNull() ?: continue
                if (ts >= cutoff) kept.add(raw)
            }
            val trimmed = if (kept.size > 1500) kept.takeLast(1500) else kept
            file.writeText(trimmed.joinToString("\n") + (if (trimmed.isNotEmpty()) "\n" else ""), Charsets.UTF_8)
        } catch (_: Exception) {}
    }

    @Synchronized
    fun readRecent(limitLines: Int = 200): String {
        if (!file.exists()) return ""
        val now = System.currentTimeMillis()
        pruneLocked(now)
        return try {
            file.readLines(Charsets.UTF_8)
                .takeLast(limitLines)
                .joinToString("\n") { line ->
                    val sep = line.indexOf('|')
                    if (sep > 0 && sep + 1 < line.length) line.substring(sep + 1).replace('|', ' ')
                    else line
                }
        } catch (_: Exception) { "" }
    }

    @Synchronized
    fun stats(): Pair<Int, Long> {
        if (!file.exists()) return Pair(0, 0L)
        pruneLocked(System.currentTimeMillis())
        return try {
            val lines = file.readLines(Charsets.UTF_8).count { it.isNotBlank() }
            Pair(lines, file.length())
        } catch (_: Exception) { Pair(0, 0L) }
    }

    @Synchronized
    fun clear() {
        try { if (file.exists()) file.delete() } catch (_: Exception) {}
    }
}
