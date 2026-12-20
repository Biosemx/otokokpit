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
import java.util.Locale
import java.util.concurrent.atomic.AtomicBoolean
import java.util.zip.ZipInputStream
import kotlin.math.sqrt

class WakeWordEngine(
    private val context: Context,
    private val isMuted: () -> Boolean,
    private val onStatus: (String) -> Unit,
    private val onWakeDetected: () -> Unit,
    private val onFullCommand: (String) -> Unit
) {
    private val modelUrls = listOf(
        "https://huggingface.co/rhasspy/vosk-models/resolve/main/tr/vosk-model-small-tr-0.3.zip",
        "https://alphacephei.com/vosk/models/vosk-model-small-tr-0.3.zip"
    )
    private val modelDir = File(context.filesDir, "vosk-model-small-tr-0.3")
    private val doneMarker = File(modelDir, ".ok")

    private val shouldRun = AtomicBoolean(false)
    private val paused = AtomicBoolean(false)
    private val recorderActive = AtomicBoolean(false)
    @Volatile private var activeRecorder: AudioRecord? = null
    private var worker: Thread? = null
    private var lastTriggerMs = 0L

    private val kralRegex = Regex("\\b(kral|kıral|kralım)\\b")

    private fun hasModelFiles(): Boolean =
        File(modelDir, "final.mdl").exists() || File(modelDir, "am/final.mdl").exists()

    fun isModelReady(): Boolean = doneMarker.exists() && hasModelFiles()

    fun isRunning(): Boolean = shouldRun.get() && (worker?.isAlive == true)

    fun start() {
        if (isRunning()) {
            paused.set(false)
            return
        }
        shouldRun.set(true)
        paused.set(false)
        worker = Thread { runLoop() }.apply {
            name = "KralWakeWord"
            start()
        }
    }

    fun pauseAndWait() {
        paused.set(true)
        try { activeRecorder?.stop() } catch (_: Exception) {}
        val deadline = System.currentTimeMillis() + 350L
        while (recorderActive.get() && System.currentTimeMillis() < deadline) {
            try { Thread.sleep(15) } catch (_: Exception) {}
        }
    }

    fun resume() {
        paused.set(false)
    }

    fun stop() {
        shouldRun.set(false)
        paused.set(false)
        try { activeRecorder?.stop() } catch (_: Exception) {}
        try { worker?.join(1000) } catch (_: Exception) {}
        worker = null
    }

    private fun calcRms(buf: ShortArray, len: Int): Double {
        if (len <= 0) return 0.0
        var sum = 0.0
        for (i in 0 until len) {
            val v = buf[i].toDouble()
            sum += v * v
        }
        return sqrt(sum / len)
    }

    private fun extractCommandAfterKral(text: String): Pair<Boolean, String> {
        val low = text.lowercase(Locale("tr", "TR")).trim()
        val m = kralRegex.find(low) ?: return Pair(false, "")
        val after = low.substring(m.range.last + 1).trim()
        // Radyo yayininda gecen "kral fm" / "kral pop" kelimeleri komut olmadan tetiklemesin
        if ((after == "fm" || after == "pop") && !low.contains("aç") && !low.contains("çal")) {
            return Pair(false, "")
        }
        return Pair(true, after)
    }

    @SuppressLint("MissingPermission")
    private fun createBestRecorder(bufBytes: Int): AudioRecord? {
        val sources = listOf(MediaRecorder.AudioSource.VOICE_RECOGNITION, MediaRecorder.AudioSource.MIC)
        for (src in sources) {
            try {
                val r = AudioRecord(src, 16000, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, bufBytes)
                if (r.state == AudioRecord.STATE_INITIALIZED) return r
                r.release()
            } catch (_: Exception) {}
        }
        return null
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

        fun releaseRecorder() {
            try { aec?.release() } catch (_: Exception) {}
            try { recorder?.stop() } catch (_: Exception) {}
            try { recorder?.release() } catch (_: Exception) {}
            aec = null
            recorder = null
            activeRecorder = null
            recorderActive.set(false)
        }

        try {
            onStatus("Kral dinleme hazır")
            model = Model(modelDir.absolutePath)
            // Tam Turkce sozluk: "Kral radyoyu ac" tek nefeste komple algilanir!
            recognizer = Recognizer(model, 16000.0f)

            val minBuf = AudioRecord.getMinBufferSize(
                16000, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT
            ).coerceAtLeast(3200)

            val shortBuf = ShortArray(1024)
            var peakRms = 0.0
            var partialKralSinceMs = 0L

            while (shouldRun.get()) {
                if (paused.get() || isMuted()) {
                    if (recorder != null) {
                        releaseRecorder()
                        recognizer.reset()
                        peakRms = 0.0
                        partialKralSinceMs = 0L
                    }
                    Thread.sleep(100)
                    continue
                }

                if (recorder == null) {
                    val rec = createBestRecorder(minBuf * 2)
                    if (rec == null) {
                        Thread.sleep(800)
                        continue
                    }
                    if (AcousticEchoCanceler.isAvailable()) {
                        try {
                            aec = AcousticEchoCanceler.create(rec.audioSessionId)
                            aec?.enabled = true
                        } catch (_: Exception) {}
                    }
                    recorder = rec
                    activeRecorder = rec
                    recognizer.reset()
                    peakRms = 0.0
                    partialKralSinceMs = 0L
                    rec.startRecording()
                    recorderActive.set(true)
                }

                val read = try { recorder?.read(shortBuf, 0, shortBuf.size) ?: -1 } catch (_: Exception) { -1 }
                if (paused.get() || isMuted()) {
                    releaseRecorder()
                    continue
                }

                if (read > 0) {
                    val rms = calcRms(shortBuf, read)
                    if (rms > peakRms) peakRms = rms

                    val isFinal = recognizer.acceptWaveForm(shortBuf, read)
                    if (isFinal) {
                        val txt = try { JSONObject(recognizer.result).optString("text", "") } catch (_: Exception) { "" }
                        val (hasKral, afterCmd) = extractCommandAfterKral(txt)
                        val pRms = peakRms
                        peakRms = 0.0
                        partialKralSinceMs = 0L

                        if (hasKral && pRms >= 55.0) {
                            val now = System.currentTimeMillis()
                            if (now - lastTriggerMs > 2200L) {
                                lastTriggerMs = now
                                paused.set(true)
                                releaseRecorder()
                                recognizer.reset()
                                if (afterCmd.length >= 2) {
                                    // Tek nefeste "Kral radyoyu ac" -> beklemeden direkt uygula!
                                    DiagLogger.log("KRAL_TEK", "Komut: $afterCmd (rms=${pRms.toInt()})")
                                    onFullCommand(afterCmd)
                                } else {
                                    // Sadece "Kral" denildi -> Google dinleyiciyi ac
                                    DiagLogger.log("KRAL", "Uyandırma algılandı (rms=${pRms.toInt()})")
                                    onWakeDetected()
                                }
                            }
                        }
                    } else {
                        // Kullanici yalnizca "Kral" deyip uzun sure konusmaya devam etmezse beklemeden ac
                        val part = try { JSONObject(recognizer.partialResult).optString("partial", "") } catch (_: Exception) { "" }
                        val (hasKral, afterCmd) = extractCommandAfterKral(part)
                        if (hasKral && afterCmd.isEmpty() && peakRms >= 60.0) {
                            if (partialKralSinceMs == 0L) partialKralSinceMs = System.currentTimeMillis()
                            else if (System.currentTimeMillis() - partialKralSinceMs > 850L) {
                                val now = System.currentTimeMillis()
                                if (now - lastTriggerMs > 2200L) {
                                    lastTriggerMs = now
                                    paused.set(true)
                                    peakRms = 0.0
                                    partialKralSinceMs = 0L
                                    releaseRecorder()
                                    recognizer.reset()
                                    DiagLogger.log("KRAL", "Kısa uyandırma algılandı")
                                    onWakeDetected()
                                }
                            }
                        } else {
                            partialKralSinceMs = 0L
                        }
                    }
                } else {
                    Thread.sleep(15)
                }
            }
        } catch (e: Exception) {
            onStatus("Kral dinleme hatası: ${e.message ?: "bilinmiyor"}")
        } finally {
            releaseRecorder()
            try { recognizer?.close() } catch (_: Exception) {}
            try { model?.close() } catch (_: Exception) {}
        }
    }

    private fun openWithRedirects(startUrl: String): HttpURLConnection {
        var current = startUrl
        for (i in 0 until 6) {
            val conn = (URL(current).openConnection() as HttpURLConnection).apply {
                connectTimeout = 15000; readTimeout = 30000; instanceFollowRedirects = false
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
                        if (entry.isDirectory) outFile.mkdirs()
                        else {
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
