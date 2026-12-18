package com.otokokpit.bridge

import android.Manifest
import android.annotation.SuppressLint
import android.bluetooth.BluetoothManager
import android.bluetooth.BluetoothSocket
import android.content.Context
import android.content.SharedPreferences
import android.content.pm.PackageManager
import android.os.Build
import java.io.InputStream
import java.io.OutputStream
import java.util.Locale
import java.util.UUID
import java.util.concurrent.ExecutorService
import java.util.concurrent.atomic.AtomicBoolean
import java.util.concurrent.atomic.AtomicReference

class ObdEngine(
    private val context: Context,
    private val prefs: SharedPreferences,
    private val onAlertCheck: () -> Unit,
    private val onDiagComplete: (String, String) -> Unit
) {
    data class DtcItem(val code: String, val desc: String, val pending: Boolean)

    @Volatile var statusText = "Bekleniyor"
    @Volatile var demoMode = false
    @Volatile var coolantTemp = 0
    @Volatile var speed = 0
    @Volatile var rpm = 0
    @Volatile var throttle = 0
    @Volatile var voltage = 0.0

    // Getz 1.5 CRDi VGT teshis verileri
    @Volatile var mapKpa = 0
    @Volatile var mafGs = 0.0
    @Volatile var railBar = 0
    @Volatile var iatTemp = 0
    @Volatile var milOn = false
    @Volatile var protocolName = "Otomatik"
    @Volatile var diagBusy = false
    @Volatile var diagMessage = "Hazır"
    @Volatile var dtcList: List<DtcItem> = emptyList()

    private val pendingDiagCmd = AtomicReference<Pair<String, Boolean>?>(null)
    private val sppUuid = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB")
    private var obdSocket: BluetoothSocket? = null

    private fun hasPerm(p: String) =
        context.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED

    fun requestDiag(cmd: String, fromVoice: Boolean = false) {
        if (cmd == "CLEAR" && speed > 0) {
            diagMessage = "Güvenlik: Kod silmek için araç durmalı!"
            onDiagComplete("CLEAR_DENIED", diagMessage)
            return
        }
        diagBusy = true
        diagMessage = when (cmd) {
            "SCAN" -> "Motor ECU arıza kodları taranıyor..."
            "CLEAR" -> "Arıza kodları siliniyor..."
            "HEALTH" -> "Getz 1.5 VGT sensör testi yapılıyor..."
            else -> "İşleniyor..."
        }
        pendingDiagCmd.set(Pair(cmd, fromVoice))
    }

    @SuppressLint("MissingPermission")
    fun start(pool: ExecutorService, alive: AtomicBoolean) {
        pool.execute {
            var demoTick = 0
            while (alive.get()) {
                val diag = pendingDiagCmd.getAndSet(null)
                if (demoMode) {
                    demoTick++
                    rpm = 860 + ((demoTick * 120) % 1800)
                    speed = if (diag?.first == "CLEAR") 0 else (demoTick % 2) * 0
                    coolantTemp = 87 + (demoTick % 6)
                    throttle = 14 + (demoTick % 15)
                    voltage = 14.2
                    mapKpa = 104 + ((demoTick * 14) % 95)
                    mafGs = 11.4 + ((demoTick % 7) * 2.1)
                    railBar = 285 + ((demoTick * 45) % 420)
                    iatTemp = 28 + (demoTick % 5)
                    protocolName = "ISO 14230-4 (KWP2000 Demo)"
                    statusText = "Demo Modu Aktif"

                    if (diag != null) {
                        handleDemoDiag(diag.first, diag.second)
                    }
                    onAlertCheck()
                    Thread.sleep(1000)
                    continue
                }

                if (Build.VERSION.SDK_INT >= 31 && !hasPerm(Manifest.permission.BLUETOOTH_CONNECT)) {
                    statusText = "Bluetooth İzni Yok"
                    if (diag != null) finishDiagError("Bluetooth izni yok")
                    Thread.sleep(3000)
                    continue
                }

                val bm = context.getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager
                val adapter = bm.adapter
                if (adapter == null || !adapter.isEnabled) {
                    statusText = "Bluetooth Kapalı"
                    if (diag != null) finishDiagError("Bluetooth kapalı")
                    Thread.sleep(3000)
                    continue
                }

                var mac = prefs.getString("obd_mac", "") ?: ""
                if (mac.isEmpty()) {
                    val auto = adapter.bondedDevices?.firstOrNull {
                        val n = it.name ?: ""
                        n.contains("vlink", true) || n.contains("vgate", true) ||
                            n.contains("icar", true) || n.contains("obd", true)
                    }
                    if (auto != null) mac = auto.address
                }

                if (mac.isEmpty()) {
                    statusText = "Cihaz Seçilmedi (Android-Vlink eşleştirin)"
                    if (diag != null) finishDiagError("Vgate cihazı eşleşmemiş")
                    Thread.sleep(3000)
                    continue
                }

                try {
                    statusText = "Vgate'e bağlanılıyor..."
                    val device = adapter.getRemoteDevice(mac)
                    try { adapter.cancelDiscovery() } catch (_: Exception) {}
                    val sock = device.createRfcommSocketToServiceRecord(sppUuid)
                    sock.connect()
                    obdSocket = sock

                    val out = sock.outputStream
                    val inp = sock.inputStream

                    sendAt(out, inp, "ATZ", 1200)
                    sendAt(out, inp, "ATE0", 600)
                    sendAt(out, inp, "ATL0", 600)
                    sendAt(out, inp, "ATS0", 600)
                    sendAt(out, inp, "ATH0", 600)
                    sendAt(out, inp, "ATSP0", 1200)
                    val dp = sendAtRaw(out, inp, "ATDP", 800).trim()
                    if (dp.isNotEmpty() && !dp.contains("ERROR")) protocolName = dp

                    statusText = "Bağlı (${device.name ?: "Vgate"})"

                    var tick = 0
                    while (alive.get() && !demoMode && sock.isConnected) {
                        val req = pendingDiagCmd.getAndSet(null)
                        if (req != null) {
                            runRealDiag(out, inp, req.first, req.second)
                        }

                        val rRpm = sendAt(out, inp, "010C", 800)
                        parseHexBytes(rRpm, "410C", 2)?.let { rpm = ((it[0] * 256) + it[1]) / 4 }

                        val rSpd = sendAt(out, inp, "010D", 800)
                        parseHexBytes(rSpd, "410D", 1)?.let { speed = it[0] }

                        val rTmp = sendAt(out, inp, "0105", 800)
                        parseHexBytes(rTmp, "4105", 1)?.let { coolantTemp = it[0] - 40 }

                        val rThr = sendAt(out, inp, "0111", 800)
                        parseHexBytes(rThr, "4111", 1)?.let { throttle = (it[0] * 100) / 255 }

                        val rVolt = sendAt(out, inp, "ATRV", 800)
                        Regex("(\\d+\\.\\d+|\\d+)").find(rVolt)?.value?.toDoubleOrNull()?.let { voltage = it }

                        tick++
                        if (tick % 3 == 0) {
                            readVgtSensors(out, inp)
                        }

                        onAlertCheck()
                        Thread.sleep(250)
                    }
                } catch (_: Exception) {
                    statusText = "Vgate bekleniyor..."
                    if (pendingDiagCmd.get() != null) {
                        pendingDiagCmd.set(null)
                        finishDiagError("Vgate bağlantısı yok")
                    }
                    stop()
                    Thread.sleep(4000)
                }
            }
        }
    }

    private fun finishDiagError(msg: String) {
        diagBusy = false
        diagMessage = msg
        onDiagComplete("ERROR", msg)
    }

    private fun handleDemoDiag(cmd: String, fromVoice: Boolean) {
        when (cmd) {
            "SCAN" -> {
                milOn = true
                dtcList = listOf(
                    DtcItem("P1186", describeDtc("P1186"), false),
                    DtcItem("P0401", describeDtc("P0401"), true)
                )
                diagBusy = false
                diagMessage = "2 arıza kodu bulundu (Demo)"
                onDiagComplete(if (fromVoice) "SCAN_VOICE" else "SCAN", diagMessage)
            }
            "CLEAR" -> {
                milOn = false
                dtcList = emptyList()
                diagBusy = false
                diagMessage = "Arıza kodları silindi (Demo)"
                onDiagComplete(if (fromVoice) "CLEAR_VOICE" else "CLEAR", diagMessage)
            }
            "HEALTH" -> {
                diagBusy = false
                diagMessage = "VGT Sağlık Testi tamamlandı (Demo)"
                onDiagComplete(if (fromVoice) "HEALTH_VOICE" else "HEALTH", diagMessage)
            }
        }
    }

    private fun readVgtSensors(out: OutputStream, inp: InputStream) {
        parseHexBytes(sendAt(out, inp, "010B", 700), "410B", 1)?.let { mapKpa = it[0] }
        parseHexBytes(sendAt(out, inp, "0110", 700), "4110", 2)?.let { mafGs = ((it[0] * 256) + it[1]) / 100.0 }
        parseHexBytes(sendAt(out, inp, "0123", 700), "4123", 2)?.let { railBar = ((it[0] * 256) + it[1]) / 10 }
        parseHexBytes(sendAt(out, inp, "010F", 700), "410F", 1)?.let { iatTemp = it[0] - 40 }
        parseHexBytes(sendAt(out, inp, "0101", 700), "4101", 4)?.let { milOn = (it[0] and 0x80) != 0 }
    }

    private fun runRealDiag(out: OutputStream, inp: InputStream, cmd: String, fromVoice: Boolean) {
        when (cmd) {
            "SCAN" -> {
                parseHexBytes(sendAt(out, inp, "0101", 900), "4101", 4)?.let { milOn = (it[0] and 0x80) != 0 }
                val confirmed = parseDtcs(sendAtRaw(out, inp, "03", 2200), "43", false)
                val pending = parseDtcs(sendAtRaw(out, inp, "07", 2200), "47", true)
                val merged = (confirmed + pending).distinctBy { it.code }
                dtcList = merged
                diagBusy = false
                diagMessage = if (merged.isEmpty()) "Kayıtlı arıza kodu yok ✓" else "${merged.size} arıza kodu bulundu"
                onDiagComplete(if (fromVoice) "SCAN_VOICE" else "SCAN", diagMessage)
            }
            "CLEAR" -> {
                if (speed > 0) {
                    diagBusy = false
                    diagMessage = "Araç hareket halindeyken silinemez!"
                    onDiagComplete("CLEAR_DENIED", diagMessage)
                    return
                }
                sendAt(out, inp, "04", 2000)
                Thread.sleep(500)
                parseHexBytes(sendAt(out, inp, "0101", 900), "4101", 4)?.let { milOn = (it[0] and 0x80) != 0 }
                val check = parseDtcs(sendAtRaw(out, inp, "03", 1800), "43", false)
                dtcList = check
                diagBusy = false
                diagMessage = if (check.isEmpty()) "Arıza kodları ve motor lambası silindi ✓" else "Silindi ancak aktif arıza tekrar döndü"
                onDiagComplete(if (fromVoice) "CLEAR_VOICE" else "CLEAR", diagMessage)
            }
            "HEALTH" -> {
                readVgtSensors(out, inp)
                val rVolt = sendAt(out, inp, "ATRV", 700)
                Regex("(\\d+\\.\\d+|\\d+)").find(rVolt)?.value?.toDoubleOrNull()?.let { voltage = it }
                val dp = sendAtRaw(out, inp, "ATDP", 700).trim()
                if (dp.isNotEmpty() && !dp.contains("ERROR")) protocolName = dp
                diagBusy = false
                diagMessage = "VGT Sensör testi tamamlandı"
                onDiagComplete(if (fromVoice) "HEALTH_VOICE" else "HEALTH", diagMessage)
            }
        }
    }

    private fun parseDtcs(raw: String, prefix: String, isPending: Boolean): List<DtcItem> {
        val list = ArrayList<DtcItem>()
        for (line in raw.split("\r", "\n")) {
            val clean = line.replace(" ", "").uppercase(Locale.US)
            if (clean.contains("NODATA") || clean.contains("ERROR") || !clean.contains(prefix)) continue
            val idx = clean.indexOf(prefix)
            var hex = clean.substring(idx + prefix.length)
            // CAN cevaplarinda bazen ilk bayt kod sayisi olur
            if (hex.length >= 2 && hex.length != 12) {
                val cnt = hex.substring(0, 2).toIntOrNull(16) ?: -1
                if (cnt in 1..15 && hex.length >= 2 + cnt * 4) {
                    hex = hex.substring(2)
                }
            }
            var i = 0
            while (i + 4 <= hex.length) {
                val word = hex.substring(i, i + 4)
                i += 4
                if (word == "0000") continue
                val code = decodeDtcWord(word) ?: continue
                list.add(DtcItem(code, describeDtc(code), isPending))
            }
        }
        return list
    }

    private fun decodeDtcWord(w: String): String? {
        val first = w[0].digitToIntOrNull(16) ?: return null
        val typeChar = when (first ushr 2) {
            0 -> 'P'
            1 -> 'C'
            2 -> 'B'
            else -> 'U'
        }
        val secondDigit = first and 0x03
        return "$typeChar$secondDigit${w.substring(1)}"
    }

    private fun describeDtc(code: String): String = when (code) {
        "P1186" -> "Hyundai CRDi: Yakıt ray basıncı çok düşük (Mazot filtresi / regülatör / enjektör)"
        "P1185" -> "Hyundai CRDi: Yakıt ray basıncı çok yüksek (Basınç regülatörü / sensör)"
        "P1181" -> "Hyundai CRDi: Yakıt basıncı izleme arızası"
        "P0234" -> "VGT Turbo aşırı basınç (VGT kanatçık kurum / N75 selenoid)"
        "P0299" -> "VGT Turbo düşük basınç (Hortum kaçağı / VGT aktüatör)"
        "P0401" -> "EGR akışı yetersiz (EGR valfi kurum veya tıkanıklık)"
        "P0402" -> "EGR akışı aşırı (EGR valfi açık kalmış olabilir)"
        "P0404" -> "EGR kontrol devresi arızası"
        "P0101", "P0102" -> "MAF hava akış sensörü arızası / kirli sensör"
        "P0107", "P0108" -> "Turbo MAP basınç sensörü sinyali hatalı"
        "P0115", "P0117", "P0118" -> "Motor suyu sıcaklık sensörü hatası"
        "P0190", "P0192", "P0193" -> "Common-Rail yakıt basınç sensörü devresi"
        "P0335" -> "Krank mili pozisyon sensörü (Stop etme / geç çalışma)"
        "P0340" -> "Eksantrik mili pozisyon sensörü"
        "P0380", "P0670" -> "Kızdırma bujisi veya röle devresi arızası"
        "P0500" -> "Araç hız sensörü (VSS) hatası"
        else -> "Motor/Sensör arızası (Detaylı teşhis için Gemini'ye sorabilirsiniz)"
    }

    fun stop() {
        try { obdSocket?.close() } catch (_: Exception) {}
        obdSocket = null
    }

    private fun sendAt(out: OutputStream, inp: InputStream, cmd: String, timeoutMs: Long): String =
        sendAtRaw(out, inp, cmd, timeoutMs).replace("\\s+".toRegex(), "").uppercase(Locale.US)

    private fun sendAtRaw(out: OutputStream, inp: InputStream, cmd: String, timeoutMs: Long): String {
        while (inp.available() > 0) inp.read()
        out.write((cmd + "\r").toByteArray(Charsets.US_ASCII))
        out.flush()
        val sb = StringBuilder()
        val deadline = System.currentTimeMillis() + timeoutMs
        while (System.currentTimeMillis() < deadline) {
            if (inp.available() > 0) {
                val b = inp.read()
                if (b == -1) break
                val ch = b.toChar()
                if (ch == '>') break
                sb.append(ch)
            } else {
                Thread.sleep(15)
            }
        }
        return sb.toString()
    }

    private fun parseHexBytes(raw: String, prefix: String, count: Int): List<Int>? {
        val idx = raw.indexOf(prefix)
        if (idx < 0) return null
        val start = idx + prefix.length
        if (raw.length < start + count * 2) return null
        return try {
            val result = ArrayList<Int>(count)
            for (i in 0 until count) {
                result.add(raw.substring(start + i * 2, start + i * 2 + 2).toInt(16))
            }
            result
        } catch (_: Exception) { null }
    }
}