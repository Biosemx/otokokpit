package com.otokokpit.bridge

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import android.media.audiofx.AcousticEchoCanceler
import org.json.JSONObject
import org.vosk.Model
import org.vosk.Recognizer
import java.io.BufferedInputStream
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.atomic.AtomicBoolean
import java.util.zip.ZipInputStream

class WakeWordEngine(
    private val context: Context,
    private val onStatus: (String) -> Unit,
    private val onWakeDetected: () -> Unit
) {
    private val modelUrls = listOf(
        "https://huggingface.co/rhasspy/vosk-models/resolve/main/tr/vosk-model-small-tr-0.3.zip",
        "https://alphacephei.com/vosk/models/vosk-model-small-tr-0.3.zip"
    )
    private val modelDir = File(context.filesDir, "vosk-model-small-tr-0.3")
    private val doneMarker = File(modelDir, ".ok")

    private val shouldRun = AtomicBoolean(false)
    private val paused = AtomicBoolean(false)
    private var worker: Thread? = null
    private var lastTriggerMs = 0L

    private fun hasModelFiles(): Boolean =
        File(modelDir, "final.mdl").exists() || File(modelDir, "am/final.mdl").exists()

    fun isModelReady(): Boolean = doneMarker.exists() && hasModelFiles()

    fun start() {
        if (shouldRun.getAndSet(true)) {
            paused.set(false)
            return
        }
        paused.set(false)
        worker = Thread { runLoop() }.apply {
            name = "KralWakeWord"
            start()
        }
    }

    fun pause() {
        paused.set(true)
    }

    fun resume() {
        paused.set(false)
    }

    fun stop() {
        shouldRun.set(false)
        paused.set(false)
        try { worker?.join(1200) } catch (_: Exception) {}
        worker = null
    }

    @SuppressLint("MissingPermission")
    private fun runLoop() {
        if (context.checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            onStatus("Mikrofon izni yok")
            shouldRun.set(false)
            return
        }

        if (!isModelReady()) {
            if (!downloadAndUnzipModel()) {
                shouldRun.set(false)
                return
            }
        }

        var model: Model? = null
        var recognizer: Recognizer? = null
        var recorder: AudioRecord? = null
        var aec: AcousticEchoCanceler? = null

        try {
            onStatus("Kral dinleme hazır")
            model = Model(modelDir.absolutePath)
            recognizer = Recognizer(model, 16000.0f, "[\"kral\", \"[unk]\"]")

            val minBuf = AudioRecord.getMinBufferSize(
                16000, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT
            ).coerceAtLeast(4096)

            val shortBuf = ShortArray(2048)

            while (shouldRun.get()) {
                if (paused.get()) {
                    if (recorder != null) {
                        try { aec?.release() } catch (_: Exception) {}
                        try { recorder.stop(); recorder.release() } catch (_: Exception) {}
                        aec = null
                        recorder = null
                    }
                    Thread.sleep(150)
                    continue
                }

                if (recorder == null) {
                    recorder = AudioRecord(
                        MediaRecorder.AudioSource.VOICE_RECOGNITION,
                        16000,
                        AudioFormat.CHANNEL_IN_MONO,
                        AudioFormat.ENCODING_PCM_16BIT,
                        minBuf * 2
                    )
                    if (recorder.state != AudioRecord.STATE_INITIALIZED) {
                        recorder.release()
                        recorder = null
                        Thread.sleep(1000)
                        continue
                    }
                    if (AcousticEchoCanceler.isAvailable()) {
                        try {
                            aec = AcousticEchoCanceler.create(recorder.audioSessionId)
                            aec?.enabled = true
                        } catch (_: Exception) {}
                    }
                    recognizer.reset()
                    recorder.startRecording()
                }

                val read = recorder.read(shortBuf, 0, shortBuf.size)
                if (read > 0) {
                    val isFinal = recognizer.acceptWaveForm(shortBuf, read)
                    val jsonStr = if (isFinal) recognizer.result else recognizer.partialResult
                    val field = if (isFinal) "text" else "partial"
                    val heard = try { JSONObject(jsonStr).optString(field, "") } catch (_: Exception) { "" }

                    if (heard.contains("kral")) {
                        val now = System.currentTimeMillis()
                        if (now - lastTriggerMs > 2500L) {
                            lastTriggerMs = now
                            paused.set(true)
                            try { aec?.release() } catch (_: Exception) {}
                            try { recorder.stop(); recorder.release() } catch (_: Exception) {}
                            aec = null
                            recorder = null
                            recognizer.reset()
                            onWakeDetected()
                        }
                    }
                } else {
                    Thread.sleep(20)
                }
            }
        } catch (e: Exception) {
            onStatus("Kral dinleme hatası: ${e.message ?: "bilinmiyor"}")
        } finally {
            try { aec?.release() } catch (_: Exception) {}
            try { recorder?.stop(); recorder?.release() } catch (_: Exception) {}
            try { recognizer?.close() } catch (_: Exception) {}
            try { model?.close() } catch (_: Exception) {}
        }
    }

    private fun openWithRedirects(startUrl: String): HttpURLConnection {
        var current = startUrl
        for (i in 0 until 6) {
            val conn = (URL(current).openConnection() as HttpURLConnection).apply {
                connectTimeout = 15000
                readTimeout = 30000
                instanceFollowRedirects = false
                setRequestProperty("User-Agent", "Mozilla/5.0")
            }
            val code = conn.responseCode
            if (code in 301..308) {
                val loc = conn.getHeaderField("Location")
                conn.disconnect()
                if (loc.isNullOrEmpty()) throw RuntimeException("Redirect boş ($code)")
                current = URL(URL(current), loc).toString()
                continue
            }
            if (code !in 200..299) {
                conn.disconnect()
                throw RuntimeException("HTTP $code")
            }
            return conn
        }
        throw RuntimeException("Çok fazla yönlendirme")
    }

    private fun downloadAndUnzipModel(): Boolean {
        var lastErr = "Bilinmeyen hata"
        for (url in modelUrls) {
            try {
                onStatus("Kral Türkçe ses modeli indiriliyor (%0)...")
                modelDir.deleteRecursively()
                val conn = openWithRedirects(url)
                val total = conn.contentLengthLong.coerceAtLeast(35_000_000L)
                val tmpZip = File(context.cacheDir, "vosk_tr.zip")

                conn.inputStream.use { inp ->
                    FileOutputStream(tmpZip).use { out ->
                        val buf = ByteArray(16384)
                        var downloaded = 0L
                        var lastPct = -1
                        while (true) {
                            val n = inp.read(buf)
                            if (n <= 0) break
                            out.write(buf, 0, n)
                            downloaded += n
                            val pct = ((downloaded * 100L) / total).toInt().coerceIn(0, 99)
                            if (pct >= lastPct + 10) {
                                lastPct = pct
                                onStatus("Kral Türkçe ses modeli indiriliyor (%$pct)...")
                            }
                        }
                    }
                }
                conn.disconnect()

                onStatus("Kral ses modeli kuruluyor...")
                val baseCanonical = context.filesDir.canonicalPath
                ZipInputStream(BufferedInputStream(tmpZip.inputStream())).use { zis ->
                    val buf = ByteArray(16384)
                    while (true) {
                        val entry = zis.nextEntry ?: break
                        val outFile = File(context.filesDir, entry.name)
                        if (!outFile.canonicalPath.startsWith(baseCanonical)) continue
                        if (entry.isDirectory) {
                            outFile.mkdirs()
                        } else {
                            outFile.parentFile?.mkdirs()
                            FileOutputStream(outFile).use { fos ->
                                while (true) {
                                    val n = zis.read(buf)
                                    if (n <= 0) break
                                    fos.write(buf, 0, n)
                                }
                            }
                        }
                        zis.closeEntry()
                    }
                }
                tmpZip.delete()
                if (hasModelFiles()) {
                    doneMarker.createNewFile()
                    return true
                }
                lastErr = "Model dosyaları eksik"
            } catch (e: Exception) {
                lastErr = e.message ?: e.javaClass.simpleName
            }
        }
        onStatus("Kral ses modeli indirilemedi ($lastErr)")
        return false
    }
}