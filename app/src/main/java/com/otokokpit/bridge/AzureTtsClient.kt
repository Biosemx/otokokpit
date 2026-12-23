package com.otokokpit.bridge

import android.media.AudioAttributes
import android.media.MediaPlayer
import okhttp3.Call
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import java.io.File
import java.security.MessageDigest
import java.util.Locale
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

/**
 * Official Microsoft Azure AI Speech REST TTS client (F0 Free Tier: 500,000 chars/month).
 * Synthesizes tr-TR-EmelNeural / tr-TR-AhmetNeural via HTTPS POST returning MP3 audio,
 * and caches clips on disk for instant zero-network, zero-quota replay.
 */
class AzureTtsClient(private val cacheDir: File?) {

    companion object {
        const val DEFAULT_REGION = "westeurope"
        const val OUTPUT_FORMAT = "audio-24khz-48kbitrate-mono-mp3"
        const val VOICE_FEMALE = "tr-TR-EmelNeural"
        const val VOICE_MALE = "tr-TR-AhmetNeural"
        private val SSML_MEDIA_TYPE = "application/ssml+xml; charset=utf-8".toMediaType()
    }

    private val client = OkHttpClient.Builder()
        .connectTimeout(6, TimeUnit.SECONDS)
        .readTimeout(12, TimeUnit.SECONDS)
        .writeTimeout(8, TimeUnit.SECONDS)
        .build()

    @Volatile private var activeCall: Call? = null
    @Volatile private var activePlayer: MediaPlayer? = null
    @Volatile private var stopRequested = false
    @Volatile var isPlaying = false
        private set

    fun stop() {
        stopRequested = true
        try { activeCall?.cancel() } catch (_: Exception) {}
        activeCall = null
        try {
            activePlayer?.let {
                if (it.isPlaying) it.stop()
                it.release()
            }
        } catch (_: Exception) {}
        activePlayer = null
        isPlaying = false
    }

    private fun sanitizeRegion(raw: String): String {
        val cleaned = raw.trim().lowercase(Locale.US).replace(Regex("[^a-z0-9-]"), "")
        return cleaned.ifEmpty { DEFAULT_REGION }
    }

    private fun xmlEscape(s: String): String = s
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace("\"", "&quot;")
        .replace("'", "&apos;")

    private fun prosodyForStyleAndSpeed(styleId: String, speedId: String): Pair<String, String> {
        var ratePct = when (speedId) {
            "slow" -> -12
            "fast" -> 15
            else -> 0
        }
        var pitchHz = 0
        when (styleId) {
            "calm" -> { ratePct -= 4; pitchHz = -2 }
            "cheerful" -> { ratePct += 4; pitchHz = 3 }
            "copilot" -> { ratePct += 2; pitchHz = 0 }
            "radio" -> { ratePct -= 3; pitchHz = -4 }
            "expert" -> { ratePct -= 2; pitchHz = -2 }
            "gentle" -> { ratePct -= 6; pitchHz = -1 }
        }
        val rStr = if (ratePct >= 0) "+${ratePct}%" else "${ratePct}%"
        val pStr = if (pitchHz >= 0) "+${pitchHz}Hz" else "${pitchHz}Hz"
        return rStr to pStr
    }

    private fun cacheFile(voice: String, rate: String, pitch: String, text: String): File? {
        val dir = cacheDir ?: return null
        if (!dir.exists()) dir.mkdirs()
        val raw = "azure|$voice|$rate|$pitch|${text.trim()}"
        val key = MessageDigest.getInstance("SHA-256")
            .digest(raw.toByteArray(Charsets.UTF_8))
            .take(16)
            .joinToString("") { "%02x".format(it) }
        return File(dir, "azure_$key.mp3")
    }

    private fun pruneCache() {
        val dir = cacheDir ?: return
        try {
            val files = dir.listFiles { f -> f.name.startsWith("azure_") && f.name.endsWith(".mp3") }
                ?.sortedByDescending { it.lastModified() } ?: return
            if (files.size > 60) files.drop(60).forEach { try { it.delete() } catch (_: Exception) {} }
        } catch (_: Exception) {}
    }

    private fun formatHttpError(code: Int, region: String): String = when (code) {
        401, 403 -> "Azure anahtarı veya bölge ($region) geçersiz (HTTP $code)"
        404 -> "Azure bölge adresi bulunamadı ($region • HTTP 404)"
        429 -> "Azure hız/kota limiti aşıldı (HTTP 429)"
        else -> "Azure TTS HTTP $code"
    }

    /**
     * Synthesizes (or serves from disk cache) and plays Turkish neural speech via official Azure Speech REST API.
     * Returns pair(succeeded, usedCache). Throws descriptive Turkish RuntimeException on failure.
     */
    fun speak(
        text: String,
        apiKey: String,
        regionRaw: String,
        voiceName: String,
        styleId: String,
        speedId: String
    ): Pair<Boolean, Boolean> {
        val cleanText = text.trim()
        if (cleanText.isEmpty()) return false to false
        stopRequested = false

        val voice = if (voiceName.contains("Ahmet", ignoreCase = true) || voiceName == VOICE_MALE) VOICE_MALE else VOICE_FEMALE
        val (rate, pitch) = prosodyForStyleAndSpeed(styleId, speedId)
        val cf = cacheFile(voice, rate, pitch, cleanText)
        if (cf != null && cf.exists() && cf.length() > 500L) {
            playMp3File(cf)
            return true to true
        }

        val key = apiKey.trim()
        if (key.isEmpty()) throw RuntimeException("Azure Speech anahtarı girilmemiş")
        val region = sanitizeRegion(regionRaw)

        val ssml = "<speak version='1.0' xml:lang='tr-TR'>" +
            "<voice xml:lang='tr-TR' name='$voice'>" +
            "<prosody rate='$rate' pitch='$pitch'>${xmlEscape(cleanText)}</prosody>" +
            "</voice></speak>"

        val req = Request.Builder()
            .url("https://$region.tts.speech.microsoft.com/cognitiveservices/v1")
            .header("Ocp-Apim-Subscription-Key", key)
            .header("X-Microsoft-OutputFormat", OUTPUT_FORMAT)
            .header("User-Agent", "KRALKokpit/1.0")
            .post(ssml.toByteArray(Charsets.UTF_8).toRequestBody(SSML_MEDIA_TYPE))
            .build()

        val call = client.newCall(req)
        activeCall = call
        val mp3Bytes = try {
            call.execute().use { resp ->
                if (!resp.isSuccessful) {
                    throw RuntimeException(formatHttpError(resp.code, region))
                }
                resp.body?.bytes() ?: throw RuntimeException("Azure TTS boş ses döndürdü")
            }
        } finally {
            if (activeCall === call) activeCall = null
        }

        if (stopRequested) return false to false
        if (mp3Bytes.size < 500) throw RuntimeException("Azure TTS boş ses döndürdü")

        val playFile = if (cf != null) {
            cf.writeBytes(mp3Bytes)
            pruneCache()
            cf
        } else {
            val tmp = File.createTempFile("azure_tts_", ".mp3")
            tmp.writeBytes(mp3Bytes)
            tmp
        }
        try {
            playMp3File(playFile)
        } finally {
            if (cf == null) try { playFile.delete() } catch (_: Exception) {}
        }
        return true to false
    }

    private fun playMp3File(file: File) {
        if (stopRequested) return
        val done = CountDownLatch(1)
        isPlaying = true
        var mp: MediaPlayer? = null
        try {
            mp = MediaPlayer().apply {
                setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build()
                )
                setDataSource(file.absolutePath)
                setOnCompletionListener { done.countDown() }
                setOnErrorListener { _, _, _ -> done.countDown(); true }
                prepare()
            }
            activePlayer = mp
            if (!stopRequested) {
                mp.start()
                done.await(25, TimeUnit.SECONDS)
            }
        } finally {
            activePlayer = null
            try { mp?.release() } catch (_: Exception) {}
            isPlaying = false
        }
    }
}
