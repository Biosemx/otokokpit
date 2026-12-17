package com.otokokpit.bridge

import android.Manifest
import android.app.Activity
import android.bluetooth.BluetoothManager
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.Typeface
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import android.view.Gravity
import android.widget.*

class MainActivity : Activity() {

    private lateinit var statusText: TextView
    private lateinit var obdSpinner: Spinner
    private lateinit var aiKeyInput: EditText
    private val deviceMacs = mutableListOf<String>()
    private val deviceLabels = mutableListOf<String>()
    private val handler = Handler(Looper.getMainLooper())

    private val statusRefresher = object : Runnable {
        override fun run() {
            updateStatusUi()
            handler.postDelayed(this, 1500)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val scroll = ScrollView(this).apply {
            setBackgroundColor(Color.parseColor("#0B0F17"))
        }
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(40, 48, 40, 48)
        }
        scroll.addView(root)

        val title = TextView(this).apply {
            text = "OtoKokpit v2 (AI + ExoPlayer)"
            textSize = 22f
            setTextColor(Color.WHITE)
            setTypeface(null, Typeface.BOLD)
        }
        val sub = TextView(this).apply {
            text = "OBD2, Radyo, Hava Durumu ve Yapay Zeka Sesli Asistan"
            textSize = 13f
            setTextColor(Color.parseColor("#94A3B8"))
            setPadding(0, 8, 0, 24)
        }
        root.addView(title)
        root.addView(sub)

        statusText = TextView(this).apply {
            textSize = 14f
            setTextColor(Color.parseColor("#38BDF8"))
            setBackgroundColor(Color.parseColor("#131B2E"))
            setPadding(28, 24, 28, 24)
        }
        root.addView(statusText)

        root.addView(makeBtn("1. İzinleri Ver (Bluetooth / Konum / Mikrofon)", "#2563EB") {
            requestAllPermissions()
        })

        root.addView(makeBtn("2. Xiaomi Pil Kısıtlamasını Kaldır", "#D97706") {
            openBatterySettings()
        })

        val prefs = getSharedPreferences("otokokpit", MODE_PRIVATE)

        val aiLabel = TextView(this).apply {
            text = "3. Yapay Zeka API Anahtarı (Gemini / Groq / OpenAI):"
            textSize = 14f
            setTextColor(Color.WHITE)
            setPadding(0, 26, 0, 8)
        }
        root.addView(aiLabel)

        aiKeyInput = EditText(this).apply {
            hint = "AIza... veya gsk_... anahtarını yapıştır"
            setText(prefs.getString("ai_key", ""))
            setSingleLine(true)
            setTextColor(Color.WHITE)
            setHintTextColor(Color.parseColor("#64748B"))
            setBackgroundColor(Color.parseColor("#1E293B"))
            setPadding(24, 24, 24, 24)
        }
        root.addView(aiKeyInput)

        root.addView(makeBtn("API Anahtarını Kaydet", "#7C3AED") {
            val key = aiKeyInput.text.toString().trim()
            prefs.edit().putString("ai_key", key).apply()
            Toast.makeText(this, if (key.isEmpty()) "Anahtar temizlendi" else "Yapay Zeka anahtarı kaydedildi!", Toast.LENGTH_SHORT).show()
        })

        val obdLabel = TextView(this).apply {
            text = "4. Vgate iCar Pro 2S (Eşleşmiş Cihaz Seç):"
            textSize = 14f
            setTextColor(Color.WHITE)
            setPadding(0, 26, 0, 8)
        }
        root.addView(obdLabel)

        obdSpinner = Spinner(this).apply {
            setBackgroundColor(Color.parseColor("#1E293B"))
            setPadding(16, 16, 16, 16)
        }
        root.addView(obdSpinner)

        root.addView(makeBtn("Cihazı Kaydet ve Servisi Başlat", "#16A34A") {
            val idx = obdSpinner.selectedItemPosition
            if (idx in deviceMacs.indices && deviceMacs[idx].isNotEmpty()) {
                prefs.edit().putString("obd_mac", deviceMacs[idx]).apply()
            }
            startBridgeService()
            Toast.makeText(this, "Servis başlatıldı!", Toast.LENGTH_SHORT).show()
        })

        val urlBox = TextView(this).apply {
            text = "\nFermata Auto Tarayıcı Adresi:\nhttp://127.0.0.1:8765"
            textSize = 15f
            gravity = Gravity.CENTER
            setTextColor(Color.parseColor("#22C55E"))
            setTypeface(null, Typeface.BOLD)
            setPadding(0, 20, 0, 10)
        }
        root.addView(urlBox)

        root.addView(makeBtn("Adresi Kopyala (http://127.0.0.1:8765)", "#334155") {
            val cm = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
            cm.setPrimaryClip(ClipData.newPlainText("url", "http://127.0.0.1:8765"))
            Toast.makeText(this, "Adres kopyalandı!", Toast.LENGTH_SHORT).show()
        })

        root.addView(makeBtn("Telefonda Önizle (Tarayıcıda Aç)", "#0F766E") {
            startBridgeService()
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("http://127.0.0.1:8765")))
        })

        root.addView(makeBtn("Arka Plan Servisini Durdur", "#991B1B") {
            stopService(Intent(this, BridgeService::class.java))
            Toast.makeText(this, "Servis durduruldu", Toast.LENGTH_SHORT).show()
        })

        setContentView(scroll)
        loadPairedDevices()
        requestAllPermissions()
    }

    override fun onResume() {
        super.onResume()
        loadPairedDevices()
        handler.post(statusRefresher)
    }

    override fun onPause() {
        super.onPause()
        handler.removeCallbacks(statusRefresher)
    }

    private fun makeBtn(label: String, colorHex: String, onClick: () -> Unit): Button {
        val lp = LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply { topMargin = 16 }
        return Button(this).apply {
            text = label
            textSize = 14f
            setTextColor(Color.WHITE)
            setBackgroundColor(Color.parseColor(colorHex))
            setPadding(24, 24, 24, 24)
            layoutParams = lp
            setOnClickListener { onClick() }
        }
    }

    private fun requestAllPermissions() {
        val perms = mutableListOf(
            Manifest.permission.ACCESS_FINE_LOCATION,
            Manifest.permission.ACCESS_COARSE_LOCATION,
            Manifest.permission.RECORD_AUDIO
        )
        if (Build.VERSION.SDK_INT >= 31) {
            perms.add(Manifest.permission.BLUETOOTH_CONNECT)
            perms.add(Manifest.permission.BLUETOOTH_SCAN)
        }
        if (Build.VERSION.SDK_INT >= 33) {
            perms.add(Manifest.permission.POST_NOTIFICATIONS)
        }
        val missing = perms.filter { checkSelfPermission(it) != PackageManager.PERMISSION_GRANTED }
        if (missing.isNotEmpty()) {
            requestPermissions(missing.toTypedArray(), 101)
        } else {
            loadPairedDevices()
            startBridgeService()
        }
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        loadPairedDevices()
        startBridgeService()
    }

    private fun openBatterySettings() {
        try {
            val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
            if (!pm.isIgnoringBatteryOptimizations(packageName)) {
                val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
                    data = Uri.parse("package:$packageName")
                }
                startActivity(intent)
                return
            }
        } catch (_: Exception) {}
        val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
            data = Uri.parse("package:$packageName")
        }
        startActivity(intent)
    }

    private fun loadPairedDevices() {
        deviceMacs.clear()
        deviceLabels.clear()
        val prefs = getSharedPreferences("otokokpit", MODE_PRIVATE)
        val savedMac = prefs.getString("obd_mac", "") ?: ""

        if (Build.VERSION.SDK_INT >= 31 && checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED) {
            deviceMacs.add("")
            deviceLabels.add("Önce Bluetooth izni verin")
        } else {
            try {
                val bm = getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager
                val paired = bm.adapter?.bondedDevices ?: emptySet()
                if (paired.isEmpty()) {
                    deviceMacs.add("")
                    deviceLabels.add("Eşleşmiş cihaz yok (Android-Vlink eşleştirin)")
                } else {
                    for (d in paired) {
                        deviceMacs.add(d.address)
                        deviceLabels.add("${d.name ?: "Cihaz"} (${d.address})")
                    }
                }
            } catch (_: Exception) {
                deviceMacs.add("")
                deviceLabels.add("Bluetooth okunamadı")
            }
        }

        val adapter = ArrayAdapter(this, android.R.layout.simple_spinner_dropdown_item, deviceLabels)
        obdSpinner.adapter = adapter
        val idx = deviceMacs.indexOfFirst { it == savedMac }
        if (idx >= 0) obdSpinner.setSelection(idx)
        else {
            val autoIdx = deviceLabels.indexOfFirst {
                it.contains("vlink", true) || it.contains("vgate", true) || it.contains("icar", true) || it.contains("obd", true)
            }
            if (autoIdx >= 0) obdSpinner.setSelection(autoIdx)
        }
    }

    private fun startBridgeService() {
        startForegroundService(Intent(this, BridgeService::class.java))
    }

    private fun updateStatusUi() {
        val running = BridgeService.isRunning
        val obd = BridgeService.obdStatusText
        val temp = BridgeService.coolantTemp
        val spd = BridgeService.speed
        val city = BridgeService.cityName
        statusText.text = "Servis: ${if (running) "ÇALIŞIYOR (8765)" else "DURDU"}\n" +
                "OBD2: $obd\n" +
                "Anlık: $spd km/s | Su: $temp °C | Konum: $city"
    }
}
