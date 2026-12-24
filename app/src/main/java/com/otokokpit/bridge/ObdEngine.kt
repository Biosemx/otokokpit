package com.otokokpit.bridge

import android.Manifest
import android.annotation.SuppressLint
import android.bluetooth.BluetoothManager
import android.bluetooth.BluetoothSocket
import android.content.Context
import android.content.SharedPreferences
import android.content.pm.PackageManager
import android.os.Build
import org.json.JSONArray
import org.json.JSONObject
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
    data class DtcItem(val code: String, val desc: String, val pending: Boolean, val permanent: Boolean = false)
    data class DiagRequest(val cmd: String, val fromVoice: Boolean, val codes: List<String> = emptyList())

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
    @Volatile var adapterId = ""
    @Volatile var diagBusy = false
    @Volatile var diagMessage = "Hazır"
    @Volatile var dtcList: List<DtcItem> = emptyList()
    @Volatile var healthReportJson: JSONObject = JSONObject()

    private data class RealObdSnapshot(
        val statusText: String,
        val coolantTemp: Int,
        val speed: Int,
        val rpm: Int,
        val throttle: Int,
        val voltage: Double,
        val mapKpa: Int,
        val mafGs: Double,
        val railBar: Int,
        val iatTemp: Int,
        val milOn: Boolean,
        val protocolName: String,
        val adapterId: String,
        val diagMessage: String,
        val dtcList: List<DtcItem>,
        val healthReportJson: JSONObject
    )

    private val demoLock = Any()
    private var realSnapshot: RealObdSnapshot? = null
    private val pendingDiagCmd = AtomicReference<DiagRequest?>(null)
    private val sppUuid = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB")
    private var obdSocket: BluetoothSocket? = null

    fun setDemoModeEnabled(on: Boolean) {
        synchronized(demoLock) {
            if (demoMode == on) return
            pendingDiagCmd.set(null)
            diagBusy = false
            if (on) {
                // Gerçek OBD/arıza verilerini yedekle ve demo alanını tamamen temiz başlat
                realSnapshot = RealObdSnapshot(
                    statusText = statusText,
                    coolantTemp = coolantTemp,
                    speed = speed,
                    rpm = rpm,
                    throttle = throttle,
                    voltage = voltage,
                    mapKpa = mapKpa,
                    mafGs = mafGs,
                    railBar = railBar,
                    iatTemp = iatTemp,
                    milOn = milOn,
                    protocolName = protocolName,
                    adapterId = adapterId,
                    diagMessage = diagMessage,
                    dtcList = dtcList.toList(),
                    healthReportJson = if (healthReportJson.optBoolean("isDemo", false)) JSONObject() else JSONObject(healthReportJson.toString())
                )
                demoMode = true
                dtcList = emptyList()
                milOn = false
                healthReportJson = JSONObject()
                diagMessage = "Demo modu aktif"
                statusText = "Demo Modu Aktif"
            } else {
                // Demo verilerini tamamen sil ve yalnızca önceki gerçek OBD verilerini (yoksa boş) geri yükle
                demoMode = false
                val snap = realSnapshot
                realSnapshot = null
                if (snap != null) {
                    statusText = if (snap.statusText.contains("Demo", true)) "Bağlanıyor..." else snap.statusText
                    coolantTemp = snap.coolantTemp
                    speed = snap.speed
                    rpm = snap.rpm
                    throttle = snap.throttle
                    voltage = snap.voltage
                    mapKpa = snap.mapKpa
                    mafGs = snap.mafGs
                    railBar = snap.railBar
                    iatTemp = snap.iatTemp
                    milOn = snap.milOn
                    protocolName = if (snap.protocolName.contains("Demo", true)) "Otomatik" else snap.protocolName
                    adapterId = if (snap.adapterId.contains("Demo", true)) "" else snap.adapterId
                    diagMessage = if (snap.diagMessage.contains("Demo", true)) "Hazır" else snap.diagMessage
                    dtcList = snap.dtcList
                    healthReportJson = if (snap.healthReportJson.optBoolean("isDemo", false)) JSONObject() else snap.healthReportJson
                } else {
                    statusText = "Bağlanıyor..."
                    coolantTemp = 0; speed = 0; rpm = 0; throttle = 0; voltage = 0.0
                    mapKpa = 0; mafGs = 0.0; railBar = 0; iatTemp = 0
                    milOn = false; protocolName = "Otomatik"; adapterId = ""
                    diagMessage = "Hazır"
                    dtcList = emptyList()
                    healthReportJson = JSONObject()
                }
            }
        }
    }

    private fun hasPerm(p: String) =
        context.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED

    fun requestDiag(cmd: String, fromVoice: Boolean = false, codes: List<String> = emptyList()) {
        if (cmd == "CLEAR" && speed > 0) {
            diagMessage = "Güvenlik: Arıza silmek için araç durmalı!"
            onDiagComplete("CLEAR_DENIED", diagMessage)
            return
        }
        diagBusy = true
        diagMessage = when (cmd) {
            "SCAN" -> "Hyundai Getz ECU arıza kodları taranıyor..."
            "CLEAR" -> if (codes.isNotEmpty()) "${codes.size} seçili arıza kodu araç beyninden siliniyor..." else "Tüm arıza kodları araç beyninden siliniyor..."
            "HEALTH" -> "Getz Sağlık testi çalışıyor (Vgate)..."
            else -> "İşleniyor..."
        }
        pendingDiagCmd.set(DiagRequest(cmd, fromVoice, codes))
    }

    @SuppressLint("MissingPermission")
    private fun connectBluetoothSocket(device: android.bluetooth.BluetoothDevice): BluetoothSocket {
        return try {
            val s = device.createRfcommSocketToServiceRecord(sppUuid)
            s.connect()
            s
        } catch (firstErr: Exception) {
            try {
                val s2 = device.createInsecureRfcommSocketToServiceRecord(sppUuid)
                s2.connect()
                s2
            } catch (_: Exception) {
                try {
                    val m = device.javaClass.getMethod("createRfcommSocket", Int::class.javaPrimitiveType)
                    val s3 = m.invoke(device, 1) as BluetoothSocket
                    s3.connect()
                    s3
                } catch (_: Exception) {
                    throw firstErr
                }
            }
        }
    }

    @SuppressLint("MissingPermission")
    fun start(pool: ExecutorService, alive: AtomicBoolean) {
        pool.execute {
            var demoTick = 0
            try {
            while (alive.get()) {
                val diag = pendingDiagCmd.getAndSet(null)
                if (demoMode) {
                    val wrote = synchronized(demoLock) {
                        if (!demoMode) false else {
                            demoTick++
                            rpm = 860 + ((demoTick * 120) % 1800)
                            speed = if (diag?.cmd == "CLEAR") 0 else 0
                            coolantTemp = 87 + (demoTick % 6)
                            throttle = 14 + (demoTick % 15)
                            voltage = 14.2
                            mapKpa = 104 + ((demoTick * 14) % 95)
                            mafGs = 11.4 + ((demoTick % 7) * 2.1)
                            railBar = 285 + ((demoTick * 45) % 420)
                            iatTemp = 28 + (demoTick % 5)
                            adapterId = "Vgate iCar Pro 2S (Demo)"
                            protocolName = "ISO 14230-4 KWP2000 (Demo)"
                            statusText = "Demo Modu Aktif"
                            true
                        }
                    }
                    if (!wrote) continue
                    if (diag != null) {
                        handleDemoDiag(diag)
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
                        n.contains("vlink", true) || n.contains("v-link", true) || n.contains("vgate", true) ||
                            n.contains("icar", true) || n.contains("pro 2s", true) || n.contains("obd", true)
                    }
                    if (auto != null) mac = auto.address
                }

                if (mac.isEmpty()) {
                    statusText = "Cihaz Seçilmedi (Android-Vlink eşleştirin)"
                    if (diag != null) finishDiagError("Vgate Pro 2S cihazı eşleşmemiş")
                    Thread.sleep(3000)
                    continue
                }

                try {
                    statusText = "Vgate Pro 2S'e bağlanılıyor..."
                    val device = adapter.getRemoteDevice(mac)
                    try { adapter.cancelDiscovery() } catch (_: Exception) {}
                    val sock = connectBluetoothSocket(device)
                    obdSocket = sock

                    val out = sock.outputStream
                    val inp = sock.inputStream

                    // Vgate iCar Pro 2S / ELM327 v2.3 + Hyundai Getz KWP2000 kararlı başlatma dizisi
                    val ati = sendAtRaw(out, inp, "ATZ", 1500).replace("\r", " ").replace("\n", " ").trim()
                    sendAt(out, inp, "ATE0", 600)
                    sendAt(out, inp, "ATL0", 600)
                    sendAt(out, inp, "ATS0", 600)
                    sendAt(out, inp, "ATH0", 600)
                    sendAt(out, inp, "ATAL", 600)
                    sendAt(out, inp, "ATAT1", 600)
                    sendAt(out, inp, "ATST64", 600)
                    val idStr = sendAtRaw(out, inp, "ATI", 700).replace("\r", " ").replace("\n", " ").trim()
                    adapterId = idStr.ifBlank { ati.ifBlank { device.name ?: "Vgate Pro 2S" } }
                    sendAt(out, inp, "ATSP0", 1400)
                    // Protokolü hemen kilitlemek için 0100 ısıtma
                    sendAt(out, inp, "0100", 2400)
                    val dp = sendAtRaw(out, inp, "ATDP", 900).replace("\r", " ").replace("\n", " ").trim()
                    if (dp.isNotEmpty() && !dp.contains("ERROR", true)) protocolName = dp

                    statusText = "Bağlı (${device.name ?: "Vgate Pro 2S"})"

                    var tick = 0
                    while (alive.get() && !demoMode && sock.isConnected) {
                        val req = pendingDiagCmd.getAndSet(null)
                        if (req != null) {
                            runRealDiag(out, inp, req)
                        }

                        val rRpm = sendAt(out, inp, "010C", 850)
                        parseHexBytes(rRpm, "410C", 2)?.let { rpm = ((it[0] * 256) + it[1]) / 4 }

                        val rSpd = sendAt(out, inp, "010D", 850)
                        parseHexBytes(rSpd, "410D", 1)?.let { speed = it[0] }

                        val rTmp = sendAt(out, inp, "0105", 850)
                        parseHexBytes(rTmp, "4105", 1)?.let { coolantTemp = it[0] - 40 }

                        val rThr = sendAt(out, inp, "0111", 850)
                        parseHexBytes(rThr, "4111", 1)?.let { throttle = (it[0] * 100) / 255 }

                        val rVolt = sendAt(out, inp, "ATRV", 850)
                        Regex("(\\d+\\.\\d+|\\d+)").find(rVolt)?.value?.toDoubleOrNull()?.let { voltage = it }

                        tick++
                        if (tick % 3 == 0) {
                            readVgtSensors(out, inp)
                        }

                        onAlertCheck()
                        Thread.sleep(250)
                    }
                } catch (_: InterruptedException) {
                    break
                } catch (_: Exception) {
                    if (!alive.get()) break
                    statusText = "Vgate bekleniyor..."
                    if (pendingDiagCmd.get() != null) {
                        pendingDiagCmd.set(null)
                        finishDiagError("Vgate Pro 2S bağlantısı kurulamadı")
                    }
                    stop()
                    try { Thread.sleep(4000) } catch (_: InterruptedException) { break }
                }
            }
            } catch (_: InterruptedException) {
                Thread.currentThread().interrupt()
            } finally {
                stop()
            }
        }
    }

    private fun finishDiagError(msg: String) {
        diagBusy = false
        diagMessage = msg
        onDiagComplete("ERROR", msg)
    }

    private fun handleDemoDiag(req: DiagRequest) {
        val cbKind: String
        val cbMsg: String
        synchronized(demoLock) {
            if (!demoMode) return
            when (req.cmd) {
                "SCAN" -> {
                    milOn = true
                    dtcList = listOf(
                        DtcItem("P1186", describeDtc("P1186"), false),
                        DtcItem("P0401", describeDtc("P0401"), true),
                        DtcItem("P0234", describeDtc("P0234"), false)
                    )
                    diagBusy = false
                    diagMessage = "${dtcList.size} arıza kodu bulundu (Demo)"
                    cbKind = if (req.fromVoice) "SCAN_VOICE" else "SCAN"
                    cbMsg = diagMessage
                }
                "CLEAR" -> {
                    val targetSet = req.codes.map { it.uppercase(Locale.US) }.toSet()
                    if (targetSet.isEmpty() || targetSet.size >= dtcList.size) {
                        dtcList = emptyList()
                        milOn = false
                        diagMessage = "Tüm arıza kodları araç beyninden silindi ✓ (Demo)"
                    } else {
                        dtcList = dtcList.filterNot { it.code.uppercase(Locale.US) in targetSet }
                        milOn = dtcList.isNotEmpty()
                        diagMessage = "${targetSet.size} seçili arıza kodu silindi ✓ (Demo)"
                    }
                    diagBusy = false
                    cbKind = if (req.fromVoice) "CLEAR_VOICE" else "CLEAR"
                    cbMsg = diagMessage
                }
                "HEALTH" -> {
                    healthReportJson = buildHealthReportJson(isDemo = true)
                    diagBusy = false
                    val score = healthReportJson.optInt("score", 92)
                    diagMessage = "Getz Sağlık Testi tamamlandı: $score/100 (Demo)"
                    cbKind = if (req.fromVoice) "HEALTH_VOICE" else "HEALTH"
                    cbMsg = diagMessage
                }
                else -> return
            }
        }
        onDiagComplete(cbKind, cbMsg)
    }

    private fun readVgtSensors(out: OutputStream, inp: InputStream) {
        parseHexBytes(sendAt(out, inp, "010B", 750), "410B", 1)?.let { mapKpa = it[0] }
        parseHexBytes(sendAt(out, inp, "0110", 750), "4110", 2)?.let { mafGs = ((it[0] * 256) + it[1]) / 100.0 }
        parseHexBytes(sendAt(out, inp, "0123", 750), "4123", 2)?.let { railBar = ((it[0] * 256) + it[1]) / 10 }
        parseHexBytes(sendAt(out, inp, "010F", 750), "410F", 1)?.let { iatTemp = it[0] - 40 }
        parseHexBytes(sendAt(out, inp, "0101", 750), "4101", 4)?.let { milOn = (it[0] and 0x80) != 0 }
    }

    private fun scanAllDtcs(out: OutputStream, inp: InputStream): List<DtcItem> {
        parseHexBytes(sendAt(out, inp, "0101", 950), "4101", 4)?.let { milOn = (it[0] and 0x80) != 0 }
        val confirmed = parseDtcs(sendAtRaw(out, inp, "03", 2500), "43", isPending = false, isPermanent = false)
        val pending = parseDtcs(sendAtRaw(out, inp, "07", 2500), "47", isPending = true, isPermanent = false)
        val permanent = parseDtcs(sendAtRaw(out, inp, "0A", 2000), "4A", isPending = false, isPermanent = true)
        return (confirmed + pending + permanent).distinctBy { it.code }
    }

    private fun buildHealthReportJson(isDemo: Boolean = false): JSONObject {
        val checks = JSONArray()
        var score = 100
        val engineRunning = rpm > 350

        fun addCheck(id: String, title: String, value: String, state: String, detail: String, penalty: Int = 0) {
            score = (score - penalty).coerceIn(0, 100)
            checks.put(JSONObject().apply {
                put("id", id); put("title", title); put("value", value); put("state", state); put("detail", detail)
            })
        }

        // 1. Akü & Alternatör
        val vStr = "%.1f V".format(Locale.US, voltage)
        when {
            voltage <= 0.5 -> addCheck("batt", "Akü & Şarj", "Okunamadı", "info", "Kontak/adaptör voltajı bekleniyor")
            engineRunning && voltage in 13.4..14.8 -> addCheck("batt", "Akü & Alternatör", vStr, "ok", "Alternatör şarjı ideal aralıkta")
            engineRunning && voltage < 13.4 -> addCheck("batt", "Akü & Alternatör", vStr, "warn", "Şarj voltajı düşük — alternatör/kayış kontrol edilmeli", 12)
            engineRunning && voltage > 14.9 -> addCheck("batt", "Akü & Alternatör", vStr, "bad", "Aşırı şarj voltajı — konjektör kontrolü gerekli", 18)
            voltage >= 12.2 -> addCheck("batt", "Akü Voltajı", vStr, "ok", "Kontak açık akü seviyesi sağlıklı")
            voltage >= 11.7 -> addCheck("batt", "Akü Voltajı", vStr, "warn", "Akü biraz zayıf, şarj önerilir", 10)
            else -> addCheck("batt", "Akü Voltajı", vStr, "bad", "Akü kritik seviyede düşük!", 20)
        }

        // 2. Motor Soğutma Suyu
        val tStr = "$coolantTemp °C"
        when {
            coolantTemp <= 0 -> addCheck("coolant", "Motor Sıcaklığı", "Okunamadı", "info", "Sensör verisi bekleniyor")
            coolantTemp < 65 -> addCheck("coolant", "Motor Sıcaklığı", tStr, "info", "Motor henüz ısınma aşamasında")
            coolantTemp in 65..97 -> addCheck("coolant", "Motor Sıcaklığı", tStr, "ok", "İdeal çalışma sıcaklığı (termostat normal)")
            coolantTemp in 98..102 -> addCheck("coolant", "Motor Sıcaklığı", tStr, "warn", "Sıcaklık yüksek — fan ve su seviyesi kontrol edilmeli", 14)
            else -> addCheck("coolant", "Motor Sıcaklığı", tStr, "bad", "HARARET RİSKİ! Motoru zorlamayın", 28)
        }

        // 3. Turbo MAP & Emme Havası
        val boostBar = ((mapKpa - 101).coerceAtLeast(0)) / 100.0
        val mapVal = if (mapKpa > 0) "$mapKpa kPa (+${"%.2f".format(Locale.US, boostBar)} bar)" else "Okunamadı"
        when {
            mapKpa <= 0 -> addCheck("turbo", "Turbo MAP & Emme", mapVal, "info", "Motor çalışırken ölçülür")
            mapKpa in 88..235 -> addCheck("turbo", "Turbo MAP & Emme", mapVal, "ok", "Emme havası ${iatTemp}°C • VGT basınç sensörü normal")
            mapKpa > 235 -> addCheck("turbo", "Turbo MAP & Emme", mapVal, "warn", "Yüksek turbo basıncı (VGT kanatçık / N75 kontrol)", 12)
            else -> addCheck("turbo", "Turbo MAP & Emme", mapVal, "warn", "Düşük MAP okuması (hortum / sensör kontrolü)", 10)
        }

        // 4. Common-Rail Yakıt Basıncı
        val railVal = if (railBar > 0) "$railBar bar" else "0 bar"
        when {
            !engineRunning -> addCheck("rail", "Common-Rail Yakıt", railVal, "info", "Motor çalışırken rölantide 240–360 bar beklenir")
            railBar in 220..1450 -> addCheck("rail", "Common-Rail Yakıt", railVal, "ok", "Yakıt rayı ve regülatör basıncı sağlıklı")
            railBar in 1..219 -> addCheck("rail", "Common-Rail Yakıt", railVal, "bad", "Yakıt basıncı düşük (mazot filtresi / enjektör kontrol)", 18)
            else -> addCheck("rail", "Common-Rail Yakıt", railVal, "info", "Bu ECU PID 0123 yanıt vermiyor")
        }

        // 5. MAF Hava Akışı & EGR
        val mafVal = "${"%.1f".format(Locale.US, mafGs)} g/s"
        when {
            !engineRunning -> addCheck("maf", "MAF Hava & EGR", mafVal, "info", "Motor çalışırken ölçülür")
            mafGs in 5.0..95.0 -> addCheck("maf", "MAF Hava & EGR", mafVal, "ok", "Hava akışı ve EGR dengesi normal")
            mafGs > 0.1 -> addCheck("maf", "MAF Hava & EGR", mafVal, "warn", "MAF değeri sınır dışında — sensör temizliği önerilir", 8)
            else -> addCheck("maf", "MAF Hava & EGR", "Okunamadı", "info", "MAF verisi alınamadı")
        }

        // 6. Motor Arıza Kodları & MIL
        val dtcCnt = dtcList.size
        when {
            !milOn && dtcCnt == 0 -> addCheck("dtc", "ECU & Arıza Hafızası", "Temiz ✓", "ok", "Motor lambası sönük, kayıtlı arıza kodu yok")
            dtcCnt > 0 -> addCheck("dtc", "ECU & Arıza Hafızası", "$dtcCnt Kod${if (milOn) " • MIL YANIK" else ""}", "bad", dtcList.joinToString(", ") { it.code }, (dtcCnt * 12).coerceAtMost(30))
            else -> addCheck("dtc", "ECU & Arıza Hafızası", "MIL Yanık ⚠️", "warn", "Motor lambası aktif — Arıza Tara ile kodları okuyun", 15)
        }

        val overallState = when {
            score >= 85 -> "ok"
            score >= 65 -> "warn"
            else -> "bad"
        }
        val summary = when (overallState) {
            "ok" -> "Hyundai Getz tüm temel sistemlerde sağlıklı görünüyor."
            "warn" -> "Bazı değerler dikkat gerektiriyor, detayları kontrol edin."
            else -> "Önemli uyarı tespit edildi! Motor ve arıza kayıtlarını kontrol edin."
        }

        return JSONObject().apply {
            put("score", score)
            put("state", overallState)
            put("summary", summary)
            put("adapter", adapterId.ifBlank { "Vgate iCar Pro 2S" })
            put("protocol", protocolName)
            put("engineRunning", engineRunning)
            put("isDemo", isDemo)
            put("timestamp", System.currentTimeMillis())
            put("checks", checks)
        }
    }

    private fun runRealDiag(out: OutputStream, inp: InputStream, req: DiagRequest) {
        when (req.cmd) {
            "SCAN" -> {
                val merged = scanAllDtcs(out, inp)
                dtcList = merged
                diagBusy = false
                diagMessage = if (merged.isEmpty()) "Kayıtlı arıza kodu yok ✓" else "${merged.size} arıza kodu bulundu"
                onDiagComplete(if (req.fromVoice) "SCAN_VOICE" else "SCAN", diagMessage)
            }
            "CLEAR" -> {
                if (speed > 0) {
                    diagBusy = false
                    diagMessage = "Araç hareket halindeyken silinemez!"
                    onDiagComplete("CLEAR_DENIED", diagMessage)
                    return
                }
                // Vgate iCar Pro 2S + Hyundai Getz (OBD-II Mode 04 + KWP2000 14FF00 yedek)
                val r1 = sendAt(out, inp, "04", 2600)
                if (!r1.contains("44")) {
                    Thread.sleep(250)
                    val r2 = sendAt(out, inp, "04", 2600)
                    if (!r2.contains("44")) {
                        // KWP2000 ClearDiagnosticInformation yedek komutu
                        sendAt(out, inp, "14FF00", 2200)
                    }
                }
                Thread.sleep(750)
                val remaining = scanAllDtcs(out, inp)
                dtcList = remaining
                diagBusy = false
                diagMessage = when {
                    remaining.isEmpty() -> "Arıza kodları araç beyninden silindi ve motor lambası sıfırlandı ✓"
                    req.codes.isNotEmpty() && req.codes.none { c -> remaining.any { it.code.equals(c, true) } } ->
                        "Seçili arıza kodları araç beyninden silindi ✓"
                    else -> "Silme komutu ECU'ya gönderildi; ${remaining.size} aktif arıza devam ediyor"
                }
                onDiagComplete(if (req.fromVoice) "CLEAR_VOICE" else "CLEAR", diagMessage)
            }
            "HEALTH" -> {
                val rRpm = sendAt(out, inp, "010C", 850)
                parseHexBytes(rRpm, "410C", 2)?.let { rpm = ((it[0] * 256) + it[1]) / 4 }
                val rTmp = sendAt(out, inp, "0105", 850)
                parseHexBytes(rTmp, "4105", 1)?.let { coolantTemp = it[0] - 40 }
                readVgtSensors(out, inp)
                val rVolt = sendAt(out, inp, "ATRV", 850)
                Regex("(\\d+\\.\\d+|\\d+)").find(rVolt)?.value?.toDoubleOrNull()?.let { voltage = it }
                val dp = sendAtRaw(out, inp, "ATDP", 850).replace("\r", " ").replace("\n", " ").trim()
                if (dp.isNotEmpty() && !dp.contains("ERROR", true)) protocolName = dp
                dtcList = scanAllDtcs(out, inp)
                healthReportJson = buildHealthReportJson(isDemo = false)
                diagBusy = false
                val score = healthReportJson.optInt("score", 100)
                diagMessage = "Getz Sağlık Testi tamamlandı: $score/100"
                onDiagComplete(if (req.fromVoice) "HEALTH_VOICE" else "HEALTH", diagMessage)
            }
        }
    }

    private fun parseDtcs(raw: String, prefix: String, isPending: Boolean, isPermanent: Boolean = false): List<DtcItem> {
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
                list.add(DtcItem(code, describeDtc(code), isPending, isPermanent))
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
        else -> "Motor/Sensör arızası (Detaylı teşhis için AI Yorumla'ya dokunabilirsiniz)"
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