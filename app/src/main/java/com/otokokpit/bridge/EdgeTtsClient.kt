package com.otokokpit.bridge

import android.media.AudioAttributes
import android.media.MediaPlayer
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.Response
import okhttp3.WebSocket
import okhttp3.WebSocketListener
import okio.ByteString
import java.io.ByteArrayOutputStream
import java.io.File
import java.security.MessageDigest
import java.security.SecureRandom
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone
import java.util.UUID
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicReference

/**
 * Free Microsoft Edge Neural TTS client (tr-TR-EmelNeural / tr-TR-AhmetNeural) over OkHttp WebSocket.
 * No API key required. Caches synthesized MP3 clips on disk for instant zero-network replay.
 * Tries both the newer api.msedgeservices.com endpoint and the legacy Bing endpoint with Sec-MS-GEC v1.
 */
class EdgeTtsClient(private val cacheDir: File?) {

    companion object {
        private const val TRUSTED_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4"
        private const val SEC_MS_GEC_VER = "1-143.0.3650.75"
        private const val WIN_EPOCH_OFFSET_SEC = 11644473600L
        private const val OUTPUT_FORMAT = "audio-24khz-48kbitrate-mono-mp3"
        const val VOICE_FEMALE = "tr-TR-EmelNeural"
        const val VOICE_MALE = "tr-TR-AhmetNeural"
    }

    private val client = OkHttpClient.Builder()
        .connectTimeout(6, TimeUnit.SECONDS)
        .readTimeout(12, TimeUnit.SECONDS)
        .writeTimeout(8, TimeUnit.SECONDS)
        .build()

    @Volatile private var activeWs: WebSocket? = null
    @Volatile private var activePlayer: MediaPlayer? = null
    @Volatile private var stopRequested = false
    @Volatile var isPlaying = false
        private set

    fun stop() {
        stopRequested = true
        try { activeWs?.cancel() } catch (_: Exception) {}
        activeWs = null
        try {
            activePlayer?.let {
                if (it.isPlaying) it.stop()
                it.release()
            }
        } catch (_: Exception) {}
        activePlayer = null
        isPlaying = false
    }

    private fun xmlEscape(s: String): String = s
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace("\"", "&quot;")
        .replace("'", "&apos;")

    private fun jsDateNow(): String {
        val sdf = SimpleDateFormat("EEE MMM dd yyyy HH:mm:ss 'GMT+0000 (Coordinated Universal Time)'", Locale.US)
        sdf.timeZone = TimeZone.getTimeZone("UTC")
        return sdf.format(Date())
    }

    private fun randomHex(bytesLen: Int): String {
        val b = ByteArray(bytesLen)
        SecureRandom().nextBytes(b)
        return b.joinToString("") { "%02X".format(it) }
    }

    private fun generateSecMsGecV1(): String {
        val unixSec = System.currentTimeMillis() / 1000L
        var ticks = unixSec + WIN_EPOCH_OFFSET_SEC
        ticks -= (ticks % 300L)
        val fileTime100ns = ticks * 10_000_000L
        val raw = "$fileTime100ns$TRUSTED_TOKEN"
        val digest = MessageDigest.getInstance("SHA-256").digest(raw.toByteArray(Charsets.US_ASCII))
        return digest.joinToString("") { "%02X".format(it) }
    }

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
        val raw = "edge|$voice|$rate|$pitch|${text.trim()}"
        val key = MessageDigest.getInstance("SHA-256")
            .digest(raw.toByteArray(Charsets.UTF_8))
            .take(16)
            .joinToString("") { "%02x".format(it) }
        return File(dir, "edge_$key.mp3")
    }

    private fun pruneCache() {
        val dir = cacheDir ?: return
        try {
            val files = dir.listFiles { f -> f.name.startsWith("edge_") && f.name.endsWith(".mp3") }
                ?.sortedByDescending { it.lastModified() } ?: return
            if (files.size > 60) files.drop(60).forEach { try { it.delete() } catch (_: Exception) {} }
        } catch (_: Exception) {}
    }

    /**
     * Synthesizes (or serves from cache) and plays Turkish neural speech.
     * Returns pair(succeeded, usedCache). Throws descriptive exception if both endpoints fail.
     */
    fun speak(text: String, voiceName: String, styleId: String, speedId: String): Pair<Boolean, Boolean> {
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

        val connId = UUID.randomUUID().toString().replace("-", "")
        val endpoints = listOf(
            "wss://api.msedgeservices.com/tts/cognitiveservices/websocket/v1?Ocp-Apim-Subscription-Key=$TRUSTED_TOKEN&ConnectionId=$connId",
            "wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=$TRUSTED_TOKEN&Sec-MS-GEC=${generateSecMsGecV1()}&Sec-MS-GEC-Version=$SEC_MS_GEC_VER&ConnectionId=$connId"
        )

        var lastErr = "Bağlantı kurulamadı"
        for (url in endpoints) {
            if (stopRequested) return false to false
            try {
                val mp3Bytes = fetchViaWebSocket(url, voice, rate, pitch, cleanText)
                if (mp3Bytes.size > 500) {
                    val playFile = if (cf != null) {
                        cf.writeBytes(mp3Bytes)
                        pruneCache()
                        cf
                    } else {
                        val tmp = File.createTempFile("edge_tts_", ".mp3")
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
            } catch (e: Exception) {
                lastErr = e.message ?: "Edge TTS hatası"
            }
        }
        throw RuntimeException(lastErr)
    }

    private fun fetchViaWebSocket(url: String, voice: String, rate: String, pitch: String, text: String): ByteArray {
        val out = ByteArrayOutputStream()
        val latch = CountDownLatch(1)
        val errRef = AtomicReference<String?>(null)
        val reqId = UUID.randomUUID().toString().replace("-", "")

        val req = Request.Builder()
            .url(url)
            .header("Pragma", "no-cache")
            .header("Cache-Control", "no-cache")
            .header("Origin", "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold")
            .header("Accept-Language", "tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7")
            .header("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0")
            .header("Cookie", "muid=${randomHex(16)};")
            .build()

        val ws = client.newWebSocket(req, object : WebSocketListener() {
            override fun onOpen(webSocket: WebSocket, response: Response) {
                val ts = jsDateNow()
                val cfg = "X-Timestamp:$ts\r\n" +
                    "Content-Type:application/json; charset=utf-8\r\n" +
                    "Path:speech.config\r\n\r\n" +
                    """{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"$OUTPUT_FORMAT"}}}}"""
                webSocket.send(cfg)

                val ssml = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='tr-TR'>" +
                    "<voice name='$voice'><prosody rate='$rate' pitch='$pitch'>${xmlEscape(text)}</prosody></voice></speak>"
                val msg = "X-RequestId:$reqId\r\n" +
                    "Content-Type:application/ssml+xml\r\n" +
                    "X-Timestamp:$ts\r\n" +
                    "Path:ssml\r\n\r\n$ssml"
                webSocket.send(msg)
            }

            override fun onMessage(webSocket: WebSocket, text: String) {
                if (text.contains("Path:turn.end")) {
                    try { webSocket.close(1000, "done") } catch (_: Exception) {}
                    latch.countDown()
                }
            }

            override fun onMessage(webSocket: WebSocket, bytes: ByteString) {
                val arr = bytes.toByteArray()
                if (arr.size < 2) return
                val hdrLen = ((arr[0].toInt() and 0xFF) shl 8) or (arr[1].toInt() and 0xFF)
                val bodyStart = 2 + hdrLen
                if (bodyStart >= arr.size) return
                val hdr = String(arr, 2, hdrLen, Charsets.UTF_8)
                if (hdr.contains("Path:audio")) {
                    synchronized(out) { out.write(arr, bodyStart, arr.size - bodyStart) }
                }
            }

            override fun onFailure(webSocket: WebSocket, t: Throwable, response: Response?) {
                val code = response?.code
                errRef.compareAndSet(null, if (code != null) "Edge TTS HTTP $code" else (t.message ?: "Edge TTS bağlantı hatası"))
                latch.countDown()
            }

            override fun onClosing(webSocket: WebSocket, code: Int, reason: String) {
                try { webSocket.close(code, reason) } catch (_: Exception) {}
                latch.countDown()
            }
        })
        activeWs = ws
        try {
            val ok = latch.await(11, TimeUnit.SECONDS)
            if (!ok) {
                try { ws.cancel() } catch (_: Exception) {}
                throw RuntimeException("Edge TTS zaman aşımı")
            }
        } finally {
            if (activeWs === ws) activeWs = null
        }

        val data = synchronized(out) { out.toByteArray() }
        if (data.size < 500) {
            throw RuntimeException(errRef.get() ?: "Edge TTS boş ses döndürdü")
        }
        return data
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
