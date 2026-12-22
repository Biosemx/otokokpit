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
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.Window
import android.view.WindowManager
import android.webkit.ConsoleMessage
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import org.json.JSONObject
import java.net.InetSocketAddress
import java.net.Socket
import java.util.concurrent.atomic.AtomicBoolean

class MainActivity : Activity() {

    private lateinit var rootLayout: FrameLayout
    private lateinit var webView: WebView
    private lateinit var loadingOverlay: LinearLayout
    private lateinit var loadingText: TextView
    private lateinit var retryButton: Button
    private lateinit var extBar: LinearLayout
    private lateinit var extSendBtn: TextView
    private lateinit var extMuteBtn: TextView

    private val mainHandler = Handler(Looper.getMainLooper())
    private val serverWaitRunning = AtomicBoolean(false)
    private var isDestroyedFlag = false
    private var pageLoadedOnce = false
    private var filePathCallback: ValueCallback<Array<Uri>>? = null
    private var lastSyncedExtUrl = ""
    private var phoneMuteExtOnAa = true

    companion object {
        private const val PERM_REQ_CODE = 1001
        private const val FILE_CHOOSER_REQ_CODE = 1002
        private const val BRIDGE_HOST = "127.0.0.1"
        private const val BRIDGE_PORT = 8765
        private const val HOME_URL = "http://127.0.0.1:8765?client=phone"
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        try { requestWindowFeature(Window.FEATURE_NO_TITLE) } catch (_: Exception) {}
        super.onCreate(savedInstanceState)
        try { actionBar?.hide() } catch (_: Exception) {}

        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        try {
            window.statusBarColor = Color.parseColor("#07090E")
            window.navigationBarColor = Color.parseColor("#07090E")
        } catch (_: Exception) {}

        buildUi()
        setupWebView()

        val missing = getMissingPermissions("all")
        if (missing.isEmpty()) {
            startBridgeAndLoad()
        } else {
            tryStartBridgeService()
            waitForServerAndLoad()
            try {
                requestPermissions(missing.toTypedArray(), PERM_REQ_CODE)
            } catch (_: Exception) {
                startBridgeAndLoad()
            }
        }
    }

    private fun buildUi() {
        rootLayout = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor("#07090E"))
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        }

        webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#07090E"))
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        }

        loadingOverlay = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.parseColor("#07090E"))
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        }

        val titleView = TextView(this).apply {
            text = "KRAL"
            textSize = 34f
            setTextColor(Color.parseColor("#D9B45B"))
            gravity = Gravity.CENTER
            setPadding(0, 0, 0, 24)
        }

        val spinner = ProgressBar(this).apply {
            isIndeterminate = true
        }

        loadingText = TextView(this).apply {
            text = "Kokpit başlatılıyor..."
            textSize = 14f
            setTextColor(Color.parseColor("#94A3B8"))
            gravity = Gravity.CENTER
            setPadding(32, 24, 32, 16)
        }

        retryButton = Button(this).apply {
            text = "Tekrar Dene"
            visibility = View.GONE
            setOnClickListener {
                visibility = View.GONE
                loadingText.text = "Yeniden bağlanılıyor..."
                startBridgeAndLoad()
            }
        }

        loadingOverlay.addView(titleView)
        loadingOverlay.addView(spinner)
        loadingOverlay.addView(loadingText)
        loadingOverlay.addView(retryButton)

        val d = resources.displayMetrics.density
        fun dp(v: Int) = (v * d).toInt()
        fun pillBg(fillHex: String, strokeHex: String, radiusDp: Int = 22) = GradientDrawable().apply {
            setColor(Color.parseColor(fillHex))
            setStroke(dp(1), Color.parseColor(strokeHex))
            cornerRadius = dp(radiusDp).toFloat()
        }
        fun makeExtBtn(label: String, fillHex: String, strokeHex: String, txtHex: String): TextView = TextView(this).apply {
            text = label
            textSize = 12.5f
            setTextColor(Color.parseColor(txtHex))
            setPadding(dp(12), dp(7), dp(12), dp(7))
            background = pillBg(fillHex, strokeHex, 18)
            gravity = Gravity.CENTER
            isClickable = true
            isFocusable = true
        }

        extBar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            background = pillBg("#E60B0F18", "#55D9B45B", 24)
            setPadding(dp(8), dp(6), dp(8), dp(6))
            elevation = dp(10).toFloat()
            visibility = View.GONE
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.WRAP_CONTENT,
                FrameLayout.LayoutParams.WRAP_CONTENT,
                Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL
            ).apply {
                bottomMargin = dp(12)
            }
        }

        val backBtn = makeExtBtn("← Kokpit", "#26D9B45B", "#88D9B45B", "#FDE68A").apply {
            setOnClickListener {
                lastSyncedExtUrl = ""
                extBar.visibility = View.GONE
                webView.loadUrl(HOME_URL)
            }
        }
        extSendBtn = makeExtBtn("🚗 AA'da Aç", "#2410B981", "#7710B981", "#6EE7B7").apply {
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { leftMargin = dp(6) }
            setOnClickListener {
                val cur = webView.url ?: ""
                if (cur.startsWith("http") && !cur.startsWith("http://127.0.0.1:$BRIDGE_PORT")) {
                    sendExternalUrlToAa(cur, webView.title ?: "Medya", true)
                }
            }
        }
        extMuteBtn = makeExtBtn("🔇 Tel Sessiz", "#22FFFFFF", "#44FFFFFF", "#E2E8F0").apply {
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { leftMargin = dp(6) }
            setOnClickListener {
                phoneMuteExtOnAa = !phoneMuteExtOnAa
                updateExtMuteLabel()
                applyPhoneWebMuteState(phoneMuteExtOnAa)
                showToast(if (phoneMuteExtOnAa) "Telefon sesi kapatıldı (sadece araçta çalar)" else "Telefon sesi açıldı")
            }
        }
        extBar.addView(backBtn)
        extBar.addView(extSendBtn)
        extBar.addView(extMuteBtn)

        rootLayout.addView(webView)
        rootLayout.addView(extBar)
        rootLayout.addView(loadingOverlay)
        setContentView(rootLayout)
    }

    private fun getMissingPermissions(group: String): List<String> {
        val list = mutableListOf<String>()
        when (group) {
            "location" -> {
                list.add(Manifest.permission.ACCESS_FINE_LOCATION)
                list.add(Manifest.permission.ACCESS_COARSE_LOCATION)
            }
            "mic" -> {
                list.add(Manifest.permission.RECORD_AUDIO)
            }
            "notifications" -> {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    list.add(Manifest.permission.POST_NOTIFICATIONS)
                }
            }
            "bluetooth" -> {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    list.add(Manifest.permission.BLUETOOTH_CONNECT)
                    list.add(Manifest.permission.BLUETOOTH_SCAN)
                }
            }
            "media" -> {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    list.add(Manifest.permission.READ_MEDIA_AUDIO)
                    list.add(Manifest.permission.READ_MEDIA_VIDEO)
                } else {
                    list.add(Manifest.permission.READ_EXTERNAL_STORAGE)
                }
            }
            else -> {
                list.add(Manifest.permission.RECORD_AUDIO)
                list.add(Manifest.permission.ACCESS_FINE_LOCATION)
                list.add(Manifest.permission.ACCESS_COARSE_LOCATION)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    list.add(Manifest.permission.BLUETOOTH_CONNECT)
                    list.add(Manifest.permission.BLUETOOTH_SCAN)
                }
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    list.add(Manifest.permission.POST_NOTIFICATIONS)
                    list.add(Manifest.permission.READ_MEDIA_AUDIO)
                    list.add(Manifest.permission.READ_MEDIA_VIDEO)
                } else {
                    list.add(Manifest.permission.READ_EXTERNAL_STORAGE)
                }
            }
        }
        return list.distinct().filter {
            checkSelfPermission(it) != PackageManager.PERMISSION_GRANTED
        }
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == PERM_REQ_CODE) {
            startBridgeAndLoad()
            mainHandler.postDelayed({
                if (!isDestroyedFlag && pageLoadedOnce) {
                    webView.evaluateJavascript(
                        "if(window.refreshSettingsIfOpen) window.refreshSettingsIfOpen(); if(window.onAndroidReady) window.onAndroidReady();",
                        null
                    )
                }
            }, 800)
        }
    }

    private fun tryStartBridgeService() {
        try {
            val intent = Intent(this, BridgeService::class.java)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                startForegroundService(intent)
            } else {
                startService(intent)
            }
        } catch (_: Throwable) {
            try {
                startService(Intent(this, BridgeService::class.java))
            } catch (_: Throwable) {}
        }
    }

    private fun startBridgeAndLoad() {
        tryStartBridgeService()
        waitForServerAndLoad()
    }

    private fun waitForServerAndLoad() {
        if (isDestroyedFlag || pageLoadedOnce) return
        if (!serverWaitRunning.compareAndSet(false, true)) return

        Thread {
            var ready = false
            for (attempt in 0 until 60) {
                if (isDestroyedFlag) {
                    serverWaitRunning.set(false)
                    return@Thread
                }
                if (isLocalServerOpen()) {
                    ready = true
                    break
                }
                if (attempt == 10) {
                    mainHandler.post { tryStartBridgeService() }
                }
                try { Thread.sleep(150) } catch (_: Exception) {}
            }

            mainHandler.post {
                serverWaitRunning.set(false)
                if (isDestroyedFlag) return@post
                if (ready) {
                    if (!pageLoadedOnce) {
                        webView.loadUrl(HOME_URL)
                    }
                } else {
                    loadingText.text = "Yerel servis başlatılamadı. Tekrar deneyin."
                    retryButton.visibility = View.VISIBLE
                }
            }
        }.apply {
            name = "KralWaitServer"
            isDaemon = true
            start()
        }
    }

    private fun isLocalServerOpen(): Boolean {
        return try {
            Socket().use { socket ->
                socket.connect(InetSocketAddress(BRIDGE_HOST, BRIDGE_PORT), 200)
                true
            }
        } catch (_: Exception) {
            false
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        try {
            val cm = CookieManager.getInstance()
            cm.setAcceptCookie(true)
            cm.setAcceptThirdPartyCookies(webView, true)
        } catch (_: Exception) {}

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            allowFileAccess = true
            allowContentAccess = true
            mediaPlaybackRequiresUserGesture = false
            mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
            useWideViewPort = true
            loadWithOverviewMode = true
            cacheMode = WebSettings.LOAD_DEFAULT
            setSupportMultipleWindows(false)
            userAgentString = userAgentString
                .replace("; wv)", ")")
                .replace("Version/4.0 ", "")
        }

        webView.addJavascriptInterface(AndroidBridge(), "AndroidHost")

        webView.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest?) {
                try {
                    request?.grant(request.resources)
                } catch (_: Exception) {}
            }

            override fun onConsoleMessage(consoleMessage: ConsoleMessage?): Boolean {
                return super.onConsoleMessage(consoleMessage)
            }

            override fun onShowFileChooser(
                wv: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                this@MainActivity.filePathCallback?.onReceiveValue(null)
                this@MainActivity.filePathCallback = filePathCallback
                val intent = Intent(Intent.ACTION_GET_CONTENT).apply {
                    type = "*/*"
                    addCategory(Intent.CATEGORY_OPENABLE)
                }
                return try {
                    startActivityForResult(
                        Intent.createChooser(intent, "Dosya Seç"),
                        FILE_CHOOSER_REQ_CODE
                    )
                    true
                } catch (_: Exception) {
                    this@MainActivity.filePathCallback = null
                    false
                }
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val url = request?.url?.toString() ?: return false
                if (url.startsWith("http://") || url.startsWith("https://")) {
                    return false
                }
                return try {
                    startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                    true
                } catch (_: Exception) {
                    true
                }
            }

            override fun doUpdateVisitedHistory(view: WebView?, url: String?, isReload: Boolean) {
                super.doUpdateVisitedHistory(view, url, isReload)
                handleExternalUrlChange(url)
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                try { CookieManager.getInstance().flush() } catch (_: Exception) {}
                if (url != null && url.startsWith("http://127.0.0.1:$BRIDGE_PORT")) {
                    extBar.visibility = View.GONE
                    lastSyncedExtUrl = ""
                    pageLoadedOnce = true
                    loadingOverlay.animate()
                        .alpha(0f)
                        .setDuration(200)
                        .withEndAction {
                            loadingOverlay.visibility = View.GONE
                            loadingOverlay.alpha = 1f
                        }
                        .start()
                } else {
                    handleExternalUrlChange(url)
                }
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request?.isForMainFrame == true && !isDestroyedFlag) {
                    val failingUrl = request.url?.toString() ?: ""
                    if (failingUrl.startsWith("http://127.0.0.1:$BRIDGE_PORT")) {
                        pageLoadedOnce = false
                        loadingOverlay.visibility = View.VISIBLE
                        loadingText.text = "Kokpite bağlanılıyor..."
                        mainHandler.postDelayed({ waitForServerAndLoad() }, 400)
                    }
                }
            }
        }
    }

    private fun isExternalPlayableUrl(url: String): Boolean {
        val u = url.lowercase()
        return u.contains("youtube.com/watch") ||
            u.contains("youtube.com/shorts/") ||
            u.contains("youtube.com/live/") ||
            u.contains("youtu.be/") ||
            u.contains("open.spotify.com/track/") ||
            u.contains("open.spotify.com/episode/")
    }

    private fun updateExtMuteLabel() {
        if (!::extMuteBtn.isInitialized) return
        extMuteBtn.text = if (phoneMuteExtOnAa) "🔇 Tel Sessiz" else "🔊 Tel Açık"
    }

    private fun applyPhoneWebMuteState(mute: Boolean) {
        if (isDestroyedFlag || !::webView.isInitialized) return
        val js = if (mute) {
            "(function(){try{window.__kralAaMute=true;function m(){if(!window.__kralAaMute)return;document.querySelectorAll('video,audio').forEach(function(el){try{el.muted=true;if(!el.paused)el.pause();}catch(e){}});}m();if(!window.__kralMuteTimer)window.__kralMuteTimer=setInterval(m,700);}catch(e){}})();"
        } else {
            "(function(){try{window.__kralAaMute=false;if(window.__kralMuteTimer){clearInterval(window.__kralMuteTimer);window.__kralMuteTimer=null;}document.querySelectorAll('video,audio').forEach(function(el){try{el.muted=false;}catch(e){}});}catch(e){}})();"
        }
        mainHandler.post {
            try { webView.evaluateJavascript(js, null) } catch (_: Exception) {}
        }
    }

    private fun sendExternalUrlToAa(url: String, label: String, manual: Boolean) {
        lastSyncedExtUrl = url
        val payload = JSONObject().apply {
            put("url", url)
            put("label", label.ifBlank { "Medya" })
            put("autoPlay", true)
        }
        BridgeService.emitSyncEvent("phone", "aa", "ext_url", payload)
        if (BridgeService.isAaConnected() && phoneMuteExtOnAa) {
            applyPhoneWebMuteState(true)
        }
        showToast(if (manual) "🚗 Araç ekranına gönderildi" else "🚗 Araç ekranında oynatılıyor")
    }

    private fun handleExternalUrlChange(url: String?) {
        if (url.isNullOrBlank() || isDestroyedFlag) return
        if (url.startsWith("http://127.0.0.1:$BRIDGE_PORT")) {
            extBar.visibility = View.GONE
            lastSyncedExtUrl = ""
            return
        }
        if (!url.startsWith("http://") && !url.startsWith("https://")) return
        val aaOnline = BridgeService.isAaConnected()
        extBar.visibility = View.VISIBLE
        extMuteBtn.visibility = if (aaOnline) View.VISIBLE else View.GONE
        updateExtMuteLabel()
        if (BridgeService.aaAutoSyncEnabled && aaOnline && isExternalPlayableUrl(url) && url != lastSyncedExtUrl) {
            sendExternalUrlToAa(url, webView.title ?: "Medya", false)
        }
    }

    override fun onResume() {
        super.onResume()
        BridgeService.uiForeground = true
        BridgeService.markClientBeat("phone")
    }
    override fun onPause() {
        BridgeService.uiForeground = false
        super.onPause()
        try { CookieManager.getInstance().flush() } catch (_: Exception) {}
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == FILE_CHOOSER_REQ_CODE) {
            val uri = data?.data
            filePathCallback?.onReceiveValue(if (uri != null) arrayOf(uri) else null)
            filePathCallback = null
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        val currentUrl = webView.url ?: ""
        if (currentUrl.isNotEmpty() && !currentUrl.startsWith("http://127.0.0.1:$BRIDGE_PORT")) {
            if (webView.canGoBack()) webView.goBack()
            else {
                extBar.visibility = View.GONE
                lastSyncedExtUrl = ""
                webView.loadUrl(HOME_URL)
            }
            return
        }

        webView.evaluateJavascript(
            "(function(){ if(typeof window.kokpitBack === 'function'){ return window.kokpitBack() ? 'handled' : 'exit'; } return 'fallback'; })()"
        ) { result ->
            when (result) {
                "\"handled\"" -> { }
                "\"exit\"" -> moveTaskToBack(true)
                else -> {
                    if (webView.canGoBack()) webView.goBack()
                    else moveTaskToBack(true)
                }
            }
        }
    }

    override fun onDestroy() {
        BridgeService.uiForeground = false
        isDestroyedFlag = true
        mainHandler.removeCallbacksAndMessages(null)
        try { CookieManager.getInstance().flush() } catch (_: Exception) {}
        try {
            webView.stopLoading()
            webView.destroy()
        } catch (_: Exception) {}
        super.onDestroy()
    }

    private fun showToast(msg: String) {
        mainHandler.post {
            try {
                Toast.makeText(this, msg, Toast.LENGTH_SHORT).show()
            } catch (_: Exception) {}
        }
    }

    private fun safeStart(intent: Intent, fallbackMsg: String? = null) {
        mainHandler.post {
            try {
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                startActivity(intent)
            } catch (_: Exception) {
                if (!fallbackMsg.isNullOrEmpty()) showToast(fallbackMsg)
            }
        }
    }

    inner class AndroidBridge {
        @JavascriptInterface
        fun isPhoneApp(): Boolean = true

        @JavascriptInterface
        fun openExternalWeb(url: String) {
            if (url.isBlank()) return
            mainHandler.post {
                try {
                    val target = if (url.startsWith("http://") || url.startsWith("https://")) url else "https://$url"
                    lastSyncedExtUrl = ""
                    phoneMuteExtOnAa = true
                    webView.loadUrl(target)
                } catch (_: Exception) {
                    showToast("Sayfa açılamadı")
                }
            }
        }

        @JavascriptInterface
        fun openUrlInBrowser(url: String) {
            if (url.isBlank()) return
            val target = if (url.startsWith("http://") || url.startsWith("https://")) url else "https://$url"
            safeStart(Intent(Intent.ACTION_VIEW, Uri.parse(target)), "Tarayıcı açılamadı")
        }

        @JavascriptInterface
        fun requestPerms(group: String) {
            mainHandler.post {
                val missing = getMissingPermissions(group)
                if (missing.isEmpty()) {
                    showToast("İzin zaten verilmiş ✓")
                } else {
                    try {
                        requestPermissions(missing.toTypedArray(), PERM_REQ_CODE)
                    } catch (_: Exception) {
                        showToast("İzin penceresi açılamadı")
                    }
                }
            }
        }

        @JavascriptInterface
        fun copyText(txt: String) {
            mainHandler.post {
                try {
                    val cm = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                    cm.setPrimaryClip(ClipData.newPlainText("KRAL", txt))
                    Toast.makeText(this@MainActivity, "Kopyalandı ✓", Toast.LENGTH_SHORT).show()
                } catch (_: Exception) {}
            }
        }

        @JavascriptInterface
        fun shareText(txt: String) {
            val send = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                putExtra(Intent.EXTRA_TEXT, txt)
            }
            safeStart(Intent.createChooser(send, "Raporu Paylaş"), "Paylaşım açılamadı")
        }

        @JavascriptInterface
        fun openDevSettings() {
            safeStart(
                Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS),
                "Geliştirici seçenekleri açılamadı"
            )
        }

        @JavascriptInterface
        fun openWirelessDebuggingSettings() {
            mainHandler.post {
                try {
                    startActivity(Intent("android.settings.WIRELESS_DEBUGGING_SETTINGS"))
                } catch (_: Exception) {
                    try {
                        startActivity(Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS))
                    } catch (_: Exception) {
                        showToast("Geliştirici seçeneklerini manuel açın")
                    }
                }
            }
        }

        @JavascriptInterface
        fun openBluetoothSettings() {
            safeStart(Intent(Settings.ACTION_BLUETOOTH_SETTINGS), "Bluetooth ayarları açılamadı")
        }

        @JavascriptInterface
        fun openShizuku() {
            mainHandler.post {
                val i = packageManager.getLaunchIntentForPackage("moe.shizuku.privileged.api")
                if (i != null) {
                    try { startActivity(i) } catch (_: Exception) { showToast("Shizuku açılamadı") }
                } else {
                    showToast("Shizuku yüklü değil")
                }
            }
        }

        @JavascriptInterface
        fun openKingInstaller() {
            mainHandler.post {
                val pkgs = listOf("com.kinginstaller.app", "com.github.kinginstaller", "com.kinginstaller")
                val found = pkgs.firstNotNullOfOrNull { packageManager.getLaunchIntentForPackage(it) }
                if (found != null) {
                    try { startActivity(found) } catch (_: Exception) { showToast("KingInstaller açılamadı") }
                } else {
                    showToast("KingInstaller yüklü değil")
                }
            }
        }

        @JavascriptInterface
        fun startSelfRepair() {
            val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                data = Uri.parse("package:$packageName")
            }
            safeStart(intent, "Uygulama ayarları açılamadı")
        }

        @JavascriptInterface
        fun openAndroidAutoSettings() {
            mainHandler.post {
                val aa = packageManager.getLaunchIntentForPackage("com.google.android.projection.gearhead")
                if (aa != null) {
                    try { startActivity(aa) } catch (_: Exception) {}
                } else {
                    try {
                        startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName")))
                    } catch (_: Exception) {}
                }
            }
        }

        @JavascriptInterface
        fun openOverlaySettings() {
            val intent = Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:$packageName")
            )
            safeStart(intent, "Üstte gösterme ayarı açılamadı")
        }

        @SuppressLint("BatteryLife")
        @JavascriptInterface
        fun openBatterySettings() {
            safeStart(
                Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS),
                "Pil ayarları açılamadı"
            )
        }

        @JavascriptInterface
        fun openNotificationSettings() {
            val intent = Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
                putExtra(Settings.EXTRA_APP_PACKAGE, packageName)
            }
            safeStart(intent, "Bildirim ayarları açılamadı")
        }

        @JavascriptInterface
        fun launchAppPkg(pkg: String) {
            mainHandler.post {
                try {
                    val i = packageManager.getLaunchIntentForPackage(pkg)
                    if (i != null) startActivity(i)
                    else showToast("Uygulama bulunamadı")
                } catch (_: Exception) {
                    showToast("Uygulama açılamadı")
                }
            }
        }

        @JavascriptInterface
        fun openApp(packageName: String) {
            launchAppPkg(packageName)
        }

        @JavascriptInterface
        fun startVoice() {
            val intent = Intent(this@MainActivity, BridgeService::class.java).apply {
                action = "ACTION_START_VOICE"
            }
            try { startService(intent) } catch (_: Exception) {}
        }

        @JavascriptInterface
        fun triggerKral() {
            startVoice()
        }

        @JavascriptInterface
        fun openNavigationUri(primaryUri: String, fallbackUri: String, webUri: String, pkg: String) {
            mainHandler.post {
                val tries = mutableListOf<Intent>()
                if (primaryUri.isNotBlank()) {
                    if (pkg.isNotBlank()) {
                        tries.add(Intent(Intent.ACTION_VIEW, Uri.parse(primaryUri)).apply { setPackage(pkg) })
                    }
                    tries.add(Intent(Intent.ACTION_VIEW, Uri.parse(primaryUri)))
                }
                if (fallbackUri.isNotBlank()) {
                    if (pkg.isNotBlank()) {
                        tries.add(Intent(Intent.ACTION_VIEW, Uri.parse(fallbackUri)).apply { setPackage(pkg) })
                    }
                    tries.add(Intent(Intent.ACTION_VIEW, Uri.parse(fallbackUri)))
                }
                if (webUri.isNotBlank()) {
                    tries.add(Intent(Intent.ACTION_VIEW, Uri.parse(webUri)))
                }
                for (i in tries) {
                    try {
                        startActivity(i)
                        return@post
                    } catch (_: Exception) {}
                }
                showToast("Navigasyon uygulaması bulunamadı")
            }
        }

        @JavascriptInterface
        fun isVoiceActive(): Boolean = false
    }
}
