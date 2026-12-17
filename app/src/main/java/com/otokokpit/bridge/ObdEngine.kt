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
import java.util.UUID
import java.util.concurrent.ExecutorService
import java.util.concurrent.atomic.AtomicBoolean

class ObdEngine(
    private val context: Context,
    private val prefs: SharedPreferences,
    private val onAlertCheck: () -> Unit
) {
    @Volatile var statusText = "Bekleniyor"
    @Volatile var demoMode = false
    @Volatile var coolantTemp = 0
    @Volatile var speed = 0
    @Volatile var rpm = 0
    @Volatile var throttle = 0
    @Volatile var voltage = 0.0

    private val sppUuid = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB")
    private var obdSocket: BluetoothSocket? = null

    private fun hasPerm(p: String) =
        context.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED

    @SuppressLint("MissingPermission")
    fun start(pool: ExecutorService, alive: AtomicBoolean) {
        pool.execute {
            var demoTick = 0
            while (alive.get()) {
                if (demoMode) {
                    demoTick++
                    rpm = 1800 + ((demoTick * 170) % 2400)
                    speed = 65 + ((demoTick * 7) % 68)
                    coolantTemp = 86 + ((demoTick * 2) % 22)
                    throttle = 22 + ((demoTick * 5) % 45)
                    voltage = 14.1
                    statusText = "Demo Modu Aktif"
                    onAlertCheck()
                    Thread.sleep(1000)
                    continue
                }

                if (Build.VERSION.SDK_INT >= 31 && !hasPerm(Manifest.permission.BLUETOOTH_CONNECT)) {
                    statusText = "Bluetooth İzni Yok"
                    Thread.sleep(3000)
                    continue
                }

                val bm = context.getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager
                val adapter = bm.adapter
                if (adapter == null || !adapter.isEnabled) {
                    statusText = "Bluetooth Kapalı"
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
                    sendAt(out, inp, "ATSP0", 1000)

                    statusText = "Bağlı (${device.name ?: "Vgate"})"

                    while (alive.get() && !demoMode && sock.isConnected) {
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

                        onAlertCheck()
                        Thread.sleep(250)
                    }
                } catch (_: Exception) {
                    statusText = "Vgate bekleniyor..."
                    stop()
                    Thread.sleep(4000)
                }
            }
        }
    }

    fun stop() {
        try { obdSocket?.close() } catch (_: Exception) {}
        obdSocket = null
    }

    private fun sendAt(out: OutputStream, inp: InputStream, cmd: String, timeoutMs: Long): String {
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
                if (!ch.isWhitespace()) sb.append(ch.uppercaseChar())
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
                val hex = raw.substring(start + i * 2, start + i * 2 + 2)
                result.add(hex.toInt(16))
            }
            result
        } catch (_: Exception) {
            null
        }
    }
}
