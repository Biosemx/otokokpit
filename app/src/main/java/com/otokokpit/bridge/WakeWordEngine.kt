package com.otokokpit.bridge

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import android.media.audiofx.AcousticEchoCanceler
import android.media.audiofx.NoiseSuppressor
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

    // Tek nefeste 0ms çevrimdışı çalışan odaklı KRAL grameri
    private val fastGrammar = "[" +
        "\"hey kral\", \"hey kıral\", \"ey kral\", \"alo kral\", \"kral\", \"kıral\", \"kralım\", " +
        "\"ana menüyü aç\", \"ana menü\", \"ana menü aç\", \"ana ekran\", \"ana ekrana dön\", \"ana sayfa\", \"ana sayfayı aç\", \"başa dön\", \"geri dön\", \"geri çık\", " +
        "\"kadranı aç\", \"kadran aç\", \"kadranı kapat\", \"kadranı değiştir\", \"sonraki kadran\", \"kadran testi\", " +
        "\"getz aç\", \"getz sağlık\", \"sağlık testi\", \"arıza tara\", \"arıza sil\", \"obd aç\", " +
        "\"radyo aç\", \"radyoyu aç\", \"radyo kapat\", \"radyoyu kapat\", " +
        "\"tv aç\", \"televizyon aç\", \"youtube aç\", \"youtube müzik aç\", \"youtube müzik\", \"müzik aç\", \"müziği aç\", \"müzik çal\", \"tod aç\", \"netflix aç\", " +
        "\"ayarları aç\", \"yol tarifi aç\", \"navigasyon aç\", \"arabam nerede\", \"arabam nerde\", \"eve git\", \"işe git\", \"benzinlik\", \"favoriler\", " +
        "\"tam ekran\", \"tam ekran yap\", \"tam ekrandan çık\", \"küçült\", \"sadece ses\", " +
        "\"durdur\", \"duraklat\", \"dur\", \"devam et\", \"oynat\", \"çalıştır\", " +
        "\"sesi aç\", \"ses aç\", \"sesi kıs\", \"ses kıs\", \"sesi kapat\", \"sessize al\", \"sonraki\", \"sonraki şarkı\", \"önceki\", \"önceki şarkı\", " +
        "\"hava durumu\", \"hava nasıl\", \"motor sıcaklığı\", \"sıcaklık\", \"dinlemeyi kapat\", " +
        "\"[unk]\"" +
        "]"

    private val kralRegex = Regex("\\b(hey kral|hey kıral|ey kral|alo kral|kralım|kral|kıral)\\b")
    private val strictKralRegex = Regex("\\b(hey kral|hey kıral|ey kral|alo kral|kralım|kral|kıral)\\b")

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
            name = "KralFastWake"
            priority = Thread.MAX_PRIORITY
            start()
        }
    }

    fun pauseAndWait() {
        paused.set(true)
        try { activeRecorder?.stop() } catch (_: Exception) {}
        val deadline = System.currentTimeMillis() + 220L
        while (recorderActive.get() && System.currentTimeMillis() < deadline) {
            try { Thread.sleep(10) } catch (_: Exception) {}
        }
    }

    fun resume() {
        paused.set(false)
    }

    fun stop() {
        shouldRun.set(false)
        paused.set(false)
        try { activeRecorder?.stop() } catch (_: Exception) {}
        try { worker?.join(600) } catch (_: Exception) {}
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

    private fun extractCommand(text: String, mediaActive: Boolean): Triple<Boolean, String, Boolean> {
        val rawLow = text.lowercase(Locale("tr", "TR")).trim()
        val hadUnk = rawLow.contains("[unk]")
        val clean = rawLow.replace("[unk]", " ").replace(Regex("\\s+"), " ").trim()
        val rx = if (mediaActive) strictKralRegex else kralRegex
        val m = rx.find(clean) ?: return Triple(false, "", hadUnk)
        val after = clean.substring(m.range.last + 1).trim()
        // "Kral FM / Kral Pop / Kral TV / Kral Radyo" kanal adı geçiyorsa ve aç/çal yoksa tetikleme
        if ((after.startsWith("fm") || after.startsWith("pop") || after.startsWith("tv") || after.startsWith("radyo")) &&
            !clean.contains("aç") && !clean.contains("çal")
        ) {
            return Triple(false, "", hadUnk)
        }
        return Triple(true, after, hadUnk)
    }

    @SuppressLint("MissingPermission")
    private fun createAudioRecord(bufBytes: Int): AudioRecord? {
        val sources = listOf(
            MediaRecorder.AudioSource.VOICE_RECOGNITION,
            MediaRecorder.AudioSource.MIC
        )
        for (src in sources) {
            try {
                val r = AudioRecord(
                    src, 16000,
                    AudioFormat.CHANNEL_IN_MONO,
                    AudioFormat.ENCODING_PCM_16BIT,
                    bufBytes
                )
                if (r.state == AudioRecord.STATE_INITIALIZED) return r
                r.release()
            } catch (_: Exception) {}
        }
        return null
    }

    @SuppressLint("MissingPermission")
    private fun runLoop() {
        if (context.checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            onStatus("Mikrofon izni bekleniyor...")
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
        var ns: NoiseSuppressor? = null
        var aec: AcousticEchoCanceler? = null

        fun releaseRecorder() {
            try { aec?.release() } catch (_: Exception) {}
            try { ns?.release() } catch (_: Exception) {}
            try { recorder?.stop() } catch (_: Exception) {}
            try { recorder?.release() } catch (_: Exception) {}
            aec = null; ns = null; recorder = null; activeRecorder = null
            recorderActive.set(false)
        }

        try {
            onStatus("KRAL dinlemede")
            model = Model(modelDir.absolutePath)
            recognizer = Recognizer(model, 16000.0f, fastGrammar)

            val minBuf = AudioRecord.getMinBufferSize(
                16000, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT
            ).coerceAtLeast(3200)

            val shortBuf = ShortArray(512)
            var peakRms = 0.0
            var noiseFloor = 85.0
            var lastResetMs = System.currentTimeMillis()
            var lastGateCheckMs = 0L
            var gateAllowed = false
            var mediaPlaying = false

            // Çift kare (medya açıkken 4 kare) doğrulama + tek nefes komut bekleme penceresi
            var kralSeenCount = 0
            var kralFirstSeenMs = 0L
            var lastSpeechActiveMs = 0L

            while (shouldRun.get()) {
                val gateNow = System.currentTimeMillis()
                if (gateNow - lastGateCheckMs >= 450L) {
                    lastGateCheckMs = gateNow
                    gateAllowed = BridgeService.shouldListenForWakeWord(context)
                    mediaPlaying = BridgeService.isAnyMediaPlaying(context)
                }

                if (paused.get() || isMuted() || !gateAllowed) {
                    if (recorder != null) {
                        releaseRecorder()
                        recognizer.reset()
                        peakRms = 0.0
                        kralSeenCount = 0
                        kralFirstSeenMs = 0L
                    }
                    try { Thread.sleep(250) } catch (_: InterruptedException) { break }
                    continue
                }

                if (recorder == null) {
                    val rec = createAudioRecord(minBuf * 2)
                    if (rec == null) {
                        try { Thread.sleep(300) } catch (_: InterruptedException) { break }
                        continue
                    }
                    if (NoiseSuppressor.isAvailable()) {
                        try {
                            ns = NoiseSuppressor.create(rec.audioSessionId)?.apply { enabled = true }
                        } catch (_: Exception) {}
                    }
                    if (AcousticEchoCanceler.isAvailable()) {
                        try {
                            aec = AcousticEchoCanceler.create(rec.audioSessionId)?.apply { enabled = true }
                        } catch (_: Exception) {}
                    }
                    recorder = rec
                    activeRecorder = rec
                    recognizer.reset()
                    peakRms = 0.0
                    kralSeenCount = 0
                    kralFirstSeenMs = 0L
                    lastResetMs = System.currentTimeMillis()
                    rec.startRecording()
                    recorderActive.set(true)
                }

                val read = try { recorder?.read(shortBuf, 0, shortBuf.size) ?: -1 } catch (_: Exception) { -1 }
                if (paused.get() || isMuted() || !gateAllowed) {
                    releaseRecorder()
                    continue
                }

                if (read > 0) {
                    val now = System.currentTimeMillis()
                    val rms = calcRms(shortBuf, read)
                    peakRms = maxOf(rms, peakRms * 0.94)
                    // Asimetrik gürültü tabanı: aşağı hızlı düşer, yukarı yavaş çıkar (konuşma eşiği sağırlaşmaz)
                    val maxFloor = if (mediaPlaying) 420.0 else 210.0
                    if (kralSeenCount == 0) {
                        noiseFloor = if (rms < noiseFloor) {
                            (noiseFloor * 0.88 + rms * 0.12).coerceIn(45.0, maxFloor)
                        } else if (rms < noiseFloor * (if (mediaPlaying) 2.0 else 1.7)) {
                            (noiseFloor * 0.985 + rms * 0.015).coerceIn(45.0, maxFloor)
                        } else {
                            noiseFloor
                        }
                    }
                    val speechThresh = if (mediaPlaying) {
                        maxOf(240.0, noiseFloor * 2.25)
                    } else {
                        maxOf(130.0, noiseFloor * 1.90)
                    }
                    if (rms >= speechThresh) lastSpeechActiveMs = now

                    val isFinal = recognizer.acceptWaveForm(shortBuf, read)
                    val jsonStr = if (isFinal) recognizer.result else recognizer.partialResult
                    val field = if (isFinal) "text" else "partial"
                    val heard = try { JSONObject(jsonStr).optString(field, "") } catch (_: Exception) { "" }

                    val (hasKral, afterCmd, hadUnk) = extractCommand(heard, mediaPlaying)
                    if (hasKral && (isFinal || peakRms >= speechThresh)) {
                        if (kralSeenCount == 0) kralFirstSeenMs = now
                        kralSeenCount++

                        val needFrames = if (mediaPlaying) (if (hadUnk) 3 else 2) else 2
                        val needSpanMs = if (mediaPlaying) (if (hadUnk) 135L else 100L) else 85L
                        val confirmed = isFinal || (kralSeenCount >= needFrames && (now - kralFirstSeenMs) >= needSpanMs)
                        val cleanInstantCmd = afterCmd.length >= 3 && !hadUnk && !afterCmd.contains("kral") && !afterCmd.contains("kıral")

                        val elapsedAfterKral = now - kralFirstSeenMs
                        val userStillTalking = (now - lastSpeechActiveMs) < 160L
                        val maxWaitMs = if (mediaPlaying) 320L else 260L
                        val readyToFire = confirmed && (
                            (cleanInstantCmd && (isFinal || !userStillTalking || elapsedAfterKral >= 240L)) ||
                            isFinal ||
                            hadUnk ||
                            (!userStillTalking && elapsedAfterKral >= 190L) ||
                            elapsedAfterKral >= maxWaitMs
                        )
                        val cooldownMs = if (mediaPlaying) 2000L else 1400L

                        if (readyToFire && (now - lastTriggerMs > cooldownMs)) {
                            lastTriggerMs = now
                            kralSeenCount = 0
                            kralFirstSeenMs = 0L
                            peakRms = 0.0
                            paused.set(true)
                            releaseRecorder()
                            recognizer.reset()

                            if (cleanInstantCmd) {
                                onFullCommand(afterCmd)
                            } else {
                                onWakeDetected()
                            }
                            continue
                        }
                    } else if (!hasKral && kralSeenCount > 0 && (now - kralFirstSeenMs > 950L)) {
                        kralSeenCount = 0
                        kralFirstSeenMs = 0L
                    }

                    // Kelime ortasında kesmemek için yalnızca sessizlik anında tampon sıfırla
                    if (isFinal) {
                        peakRms = 0.0
                        kralSeenCount = 0
                        kralFirstSeenMs = 0L
                        lastResetMs = now
                    } else if (kralSeenCount == 0 && (now - lastResetMs > 7500L) && (now - lastSpeechActiveMs > 700L)) {
                        recognizer.reset()
                        peakRms = 0.0
                        lastResetMs = now
                    }
                } else {
                    try { Thread.sleep(10) } catch (_: InterruptedException) { break }
                }
            }
        } catch (_: Exception) {
            onStatus("Dinleme servisi yeniden başlatılıyor...")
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
                connectTimeout = 12000; readTimeout = 25000; instanceFollowRedirects = false
                setRequestProperty("User-Agent", "Mozilla/5.0")
            }
            val code = conn.responseCode
            if (code in 301..308) {
                val loc = conn.getHeaderField("Location")
                conn.disconnect()
                if (loc.isNullOrEmpty()) throw RuntimeException("Redirect boş")
                current = URL(URL(current), loc).toString()
                continue
            }
            if (code !in 200..299) { conn.disconnect(); throw RuntimeException("HTTP $code") }
            return conn
        }
        throw RuntimeException("Çok fazla yönlendirme")
    }

    private fun downloadAndUnzipModel(): Boolean {
        for (url in modelUrls) {
            try {
                onStatus("KRAL ses paketi indiriliyor (%0)...")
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
                                onStatus("KRAL ses paketi indiriliyor (%$pct)...")
                            }
                        }
                    }
                }
                conn.disconnect()

                onStatus("KRAL ses paketi kuruluyor...")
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
            } catch (_: Exception) {}
        }
        onStatus("KRAL ses paketi indirilemedi")
        return false
    }
}
