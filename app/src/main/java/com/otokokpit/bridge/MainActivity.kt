package com.otokokpit.bridge

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import android.view.Gravity
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.TextView
import android.widget.Toast

class MainActivity : Activity() {

    private lateinit var webView: WebView
    private lateinit var backHomeBtn: TextView
    private lateinit var repairHelper: SystemRepairHelper
    private val homeUrl = "http://127.0.0.1:8765"
    private val handler = Handler(Looper.getMainLooper())
    private var retries = 0

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        repairHelper = SystemRepairHelper(this)
        window.statusBarColor = Color.parseColor("#0B0D12")
        window.navigationBarColor = Color.parseColor("#0B0D12")

        startForegroundService(Intent(this, BridgeService::class.java))

        val root = FrameLayout(this).apply { setBackgroundColor(Color.parseColor("#0B0D12")) }

        webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#0B0D12"))
            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                mediaPlaybackRequiresUserGesture = false
                mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
                useWideViewPort = true
                loadWithOverviewMode = true
                databaseEnabled = true
                javaScriptCanOpenWindowsAutomatically = true
                userAgentString = userAgentString.replace("; wv", "")
            }
            addJavascriptInterface(AndroidHost(), "AndroidHost")
            webChromeClient = object : WebChromeClient() {
                override fun onPermissionRequest(request: PermissionRequest?) {
                    request ?: return
                    val grant = request.resources.filter {
                        it == PermissionRequest.RESOURCE_PROTECTED_MEDIA_ID ||
                            it == PermissionRequest.RESOURCE_AUDIO_CAPTURE ||
                            it == PermissionRequest.RESOURCE_VIDEO_CAPTURE
                    }.toTypedArray()
                    runOnUiThread { if (grant.isNotEmpty()) request.grant(grant) else request.deny() }
                }
            }
            webViewClient = object : WebViewClient() {
                override fun onPageFinished(view: WebView?, url: String?) { updateBackButton(url) }
                override fun doUpdateVisitedHistory(view: WebView?, url: String?, isReload: Boolean) { updateBackButton(url) }
                override fun onReceivedError(view: WebView?, request: WebResourceRequest?, error: WebResourceError?) {
                    if (request?.isForMainFrame == true && (request.url?.toString()?.startsWith(homeUrl) == true) && retries < 8) {
                        retries++
                        handler.postDelayed({ view?.loadUrl(homeUrl) }, 450L)
                    }
                }
            }
        }

        backHomeBtn = TextView(this).apply {
            text = "← KRAL"
            textSize = 14f
            setTextColor(Color.parseColor("#111111"))
            setTypeface(null, Typeface.BOLD)
            setPadding(34, 18, 34, 18)
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#D9B45B"))
                cornerRadius = 48f
            }
            visibility = View.GONE
            setOnClickListener {
                webView.loadUrl(homeUrl)
                visibility = View.GONE
            }
        }

        val btnLp = FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.WRAP_CONTENT,
            FrameLayout.LayoutParams.WRAP_CONTENT,
            Gravity.TOP or Gravity.START
        ).apply { setMargins(24, 34, 0, 0) }

        root.addView(webView, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT))
        root.addView(backHomeBtn, btnLp)
        setContentView(root)

        handler.postDelayed({ webView.loadUrl(homeUrl) }, 350L)
    }

    private fun updateBackButton(url: String?) {
        val isLocal = url.isNullOrBlank() || url.startsWith(homeUrl)
        runOnUiThread { backHomeBtn.visibility = if (isLocal) View.GONE else View.VISIBLE }
    }

    override fun onResume() {
        super.onResume()
        BridgeService.refreshLocationFromApp()
        handler.postDelayed({
            webView.evaluateJavascript("window.refreshSettingsIfOpen && window.refreshSettingsIfOpen()", null)
        }, 300L)
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        BridgeService.refreshLocationFromApp()
        webView.evaluateJavascript("window.refreshSettingsIfOpen && window.refreshSettingsIfOpen()", null)
    }

    @Suppress("DEPRECATION")
    override fun onBackPressed() {
        val cur = webView.url ?: ""
        if (!cur.startsWith(homeUrl)) {
            if (webView.canGoBack()) webView.goBack()
            else { webView.loadUrl(homeUrl); backHomeBtn.visibility = View.GONE }
            return
        }
        webView.evaluateJavascript("window.kokpitBack ? window.kokpitBack() : false") { res ->
            if (res == "true") return@evaluateJavascript
            if (webView.canGoBack()) webView.goBack() else super.onBackPressed()
        }
    }

    inner class AndroidHost {
        @JavascriptInterface
        fun openExternalWeb(url: String) {
            runOnUiThread {
                backHomeBtn.visibility = View.VISIBLE
                webView.loadUrl(url)
            }
        }

        @JavascriptInterface
        fun openUrlInBrowser(url: String) {
            runOnUiThread {
                try {
                    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url)).apply {
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    startActivity(intent)
                } catch (_: Exception) {
                    try {
                        val browserIntent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                        startActivity(Intent.createChooser(browserIntent, "Tarayıcı ile Aç"))
                    } catch (_: Exception) {
                        Toast.makeText(this@MainActivity, "Tarayıcı açılamadı: $url", Toast.LENGTH_LONG).show()
                    }
                }
            }
        }

        @JavascriptInterface
        fun requestPerms(group: String) {
            runOnUiThread {
                val list = when (group) {
                    "location" -> listOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION)
                    "mic" -> listOf(Manifest.permission.RECORD_AUDIO)
                    "bluetooth" -> if (Build.VERSION.SDK_INT >= 31) listOf(Manifest.permission.BLUETOOTH_CONNECT, Manifest.permission.BLUETOOTH_SCAN) else emptyList()
                    "notifications" -> if (Build.VERSION.SDK_INT >= 33) listOf(Manifest.permission.POST_NOTIFICATIONS) else emptyList()
                    "media" -> if (Build.VERSION.SDK_INT >= 33) listOf(Manifest.permission.READ_MEDIA_AUDIO, Manifest.permission.READ_MEDIA_VIDEO) else listOf(Manifest.permission.READ_EXTERNAL_STORAGE)
                    else -> emptyList()
                }

                if (list.isEmpty()) {
                    if (group == "notifications") openNotificationSettings()
                    else if (group == "bluetooth") openBluetoothSettings()
                    else Toast.makeText(this@MainActivity, "Bu izin sistem tarafından yönetiliyor ✓", Toast.LENGTH_SHORT).show()
                    return@runOnUiThread
                }

                val missing = list.filter { checkSelfPermission(it) != PackageManager.PERMISSION_GRANTED }
                if (missing.isEmpty()) {
                    Toast.makeText(this@MainActivity, "Bu izin zaten açık ✓", Toast.LENGTH_SHORT).show()
                    webView.evaluateJavascript("window.refreshSettingsIfOpen && window.refreshSettingsIfOpen()", null)
                    return@runOnUiThread
                }

                val prefs = getSharedPreferences("otokokpit", MODE_PRIVATE)
                val attemptCount = prefs.getInt("attempts_$group", 0) + 1
                prefs.edit().putInt("attempts_$group", attemptCount).apply()

                if (attemptCount > 2) {
                    Toast.makeText(this@MainActivity, "İzinler sayfasından ilgili izni açın", Toast.LENGTH_SHORT).show()
                    openAppSettings()
                } else {
                    requestPermissions(missing.toTypedArray(), 102)
                }
            }
        }

        @JavascriptInterface
        fun openBluetoothSettings() {
            runOnUiThread {
                try {
                    startActivity(Intent(Settings.ACTION_BLUETOOTH_SETTINGS).apply { addFlags(Intent.FLAG_ACTIVITY_NEW_TASK) })
                } catch (_: Exception) { openAppSettings() }
            }
        }

        @JavascriptInterface
        fun openNotificationSettings() {
            runOnUiThread {
                try {
                    val intent = Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
                        putExtra(Settings.EXTRA_APP_PACKAGE, packageName)
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    startActivity(intent)
                } catch (_: Exception) { openAppSettings() }
            }
        }

        @JavascriptInterface
        fun openBatterySettings() {
            runOnUiThread {
                try {
                    val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
                    if (!pm.isIgnoringBatteryOptimizations(packageName)) {
                        startActivity(Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:$packageName")).apply {
                            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                        })
                        return@runOnUiThread
                    }
                } catch (_: Exception) {}
                openAppSettings()
            }
        }

        @JavascriptInterface
        fun openOverlaySettings() {
            runOnUiThread {
                try {
                    startActivity(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:$packageName")).apply {
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    })
                } catch (_: Exception) { openAppSettings() }
            }
        }

        @JavascriptInterface
        fun openAndroidAutoSettings() {
            runOnUiThread {
                val intents = listOf(
                    packageManager.getLaunchIntentForPackage("com.google.android.projection.gearhead"),
                    Intent("com.google.android.gms.car.CAR_SETTINGS"),
                    Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=com.google.android.projection.gearhead"))
                )
                for (it in intents) {
                    if (it != null) {
                        try {
                            it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                            startActivity(it)
                            return@runOnUiThread
                        } catch (_: Exception) {}
                    }
                }
                openDevSettings()
            }
        }

        @JavascriptInterface
        fun openAppSettings() {
            runOnUiThread {
                try {
                    startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName")).apply {
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    })
                } catch (_: Exception) {}
            }
        }

        @JavascriptInterface
        fun openDevSettings() {
            runOnUiThread {
                val devIntents = listOf(
                    Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS),
                    Intent("com.android.settings.APPLICATION_DEVELOPMENT_SETTINGS"),
                    Intent().setClassName("com.android.settings", "com.android.settings.DevelopmentSettings"),
                    Intent().setClassName("com.android.settings", "com.android.settings.Settings\$DevelopmentSettingsDashboardActivity"),
                    Intent(Settings.ACTION_SETTINGS)
                )
                for (it in devIntents) {
                    try {
                        it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                        startActivity(it)
                        return@runOnUiThread
                    } catch (_: Exception) {}
                }
            }
        }

        @JavascriptInterface
        fun openWirelessDebuggingSettings() {
            runOnUiThread {
                val wdIntents = listOf(
                    Intent("android.settings.WIRELESS_DEBUGGING_SETTINGS"),
                    Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS),
                    Intent(Settings.ACTION_SETTINGS)
                )
                for (it in wdIntents) {
                    try {
                        it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                        startActivity(it)
                        return@runOnUiThread
                    } catch (_: Exception) {}
                }
            }
        }

        @JavascriptInterface
        fun startSelfRepair() {
            runOnUiThread {
                if (!repairHelper.launchSelfRepairApk(this@MainActivity)) {
                    Toast.makeText(this@MainActivity, "Yükleme penceresi açılamadı", Toast.LENGTH_SHORT).show()
                }
            }
        }

        @JavascriptInterface
        fun openKingInstaller() {
            runOnUiThread {
                if (!repairHelper.openKingInstaller(this@MainActivity)) {
                    Toast.makeText(this@MainActivity, "KingInstaller bulunamadı. Lütfen kurun.", Toast.LENGTH_LONG).show()
                }
            }
        }

        @JavascriptInterface
        fun openShizuku() {
            runOnUiThread {
                if (!repairHelper.launchApp("moe.shizuku.privileged.api")) {
                    openUrlInBrowser("https://shizuku.rikka.app/download/")
                }
            }
        }

        @JavascriptInterface
        fun launchAppPkg(pkg: String) {
            runOnUiThread {
                if (!repairHelper.launchApp(pkg)) {
                    Toast.makeText(this@MainActivity, "Uygulama açılamadı", Toast.LENGTH_SHORT).show()
                }
            }
        }

        @JavascriptInterface
        fun shareText(text: String) {
            runOnUiThread {
                try {
                    val intent = Intent(Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(Intent.EXTRA_SUBJECT, "KRAL Tanılama Raporu")
                        putExtra(Intent.EXTRA_TEXT, text)
                    }
                    startActivity(Intent.createChooser(intent, "Raporu Paylaş"))
                } catch (_: Exception) { copyText(text) }
            }
        }

        @JavascriptInterface
        fun setScreenDim(mode: String) {
            runOnUiThread {
                val lp = window.attributes
                lp.screenBrightness = when (mode) {
                    "dim5" -> 0.05f
                    "off" -> 0.01f
                    else -> -1f
                }
                window.attributes = lp
            }
        }

        @JavascriptInterface
        fun copyText(text: String) {
            runOnUiThread {
                val cm = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                cm.setPrimaryClip(ClipData.newPlainText("kral", text))
                Toast.makeText(this@MainActivity, "Kopyalandı!", Toast.LENGTH_SHORT).show()
            }
        }
    }
}
