package com.otokokpit.bridge

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.ConsoleMessage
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
import java.net.InetSocketAddress
import java.net.Socket
import java.util.concurrent.atomic.AtomicBoolean

class MainActivity : Activity() {

    private lateinit var rootLayout: FrameLayout
    private lateinit var webView: WebView
    private lateinit var loadingOverlay: LinearLayout
    private lateinit var loadingText: TextView
    private lateinit var retryButton: Button

    private val mainHandler = Handler(Looper.getMainLooper())
    private val serverWaitRunning = AtomicBoolean(false)
    private var isDestroyedFlag = false
    private var pageLoadedOnce = false
    private var filePathCallback: ValueCallback<Array<Uri>>? = null

    companion object {
        private const val PERM_REQ_CODE = 1001
        private const val FILE_CHOOSER_REQ_CODE = 1002
        private const val BRIDGE_HOST = "127.0.0.1"
        private const val BRIDGE_PORT = 8765
        private const val HOME_URL = "http://127.0.0.1:8765?client=phone"
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Ekranı uyanık tut, sistem çubuklarını koyu temayla uyumlu yap
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        try {
            window.statusBarColor = Color.parseColor("#08090d")
            window.navigationBarColor = Color.parseColor("#08090d")
        } catch (_: Exception) {}

        buildUi()
        setupWebView()

        // İzinleri kontrol et; eksik olanları sadece gerekliyse bir kez iste
        val missing = getMissingPermissions()
        if (missing.isEmpty()) {
            startBridgeAndLoad()
        } else {
            // Servis izin beklemeden de kokpit arayüzünü açmayı deneyebilir (çökme korumalı)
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
            setBackgroundColor(Color.parseColor("#08090d"))
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        }

        webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#08090d"))
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        }

        // Açılışta beyaz ekran / hata sayfası yerine şık koyu yükleme ekranı
        loadingOverlay = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.parseColor("#08090d"))
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        }

        val titleView = TextView(this).apply {
            text = "KRAL"
            textSize = 34f
            setTextColor(Color.parseColor("#ffd700"))
            gravity = Gravity.CENTER
            setPadding(0, 0, 0, 24)
        }

        val spinner = ProgressBar(this).apply {
            isIndeterminate = true
        }

        loadingText = TextView(this).apply {
            text = "Kokpit başlatılıyor..."
            textSize = 14f
            setTextColor(Color.parseColor("#9aa0b8"))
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

        rootLayout.addView(webView)
        rootLayout.addView(loadingOverlay)
        setContentView(rootLayout)
    }

    private fun getMissingPermissions(): List<String> {
        val permissions = mutableListOf(
            Manifest.permission.RECORD_AUDIO,
            Manifest.permission.ACCESS_FINE_LOCATION,
            Manifest.permission.ACCESS_COARSE_LOCATION
        )

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            permissions.add(Manifest.permission.BLUETOOTH_CONNECT)
            permissions.add(Manifest.permission.BLUETOOTH_SCAN)
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            permissions.add(Manifest.permission.POST_NOTIFICATIONS)
            permissions.add(Manifest.permission.READ_MEDIA_AUDIO)
            permissions.add(Manifest.permission.READ_MEDIA_VIDEO)
        } else {
            permissions.add(Manifest.permission.READ_EXTERNAL_STORAGE)
        }

        return permissions.filter {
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
            // İzinlerin bazıları reddedilse bile uygulama kilitlenmez, stabil açılır
            startBridgeAndLoad()
            mainHandler.postDelayed({
                if (!isDestroyedFlag && pageLoadedOnce) {
                    webView.evaluateJavascript(
                        "if(window.onAndroidReady) window.onAndroidReady();",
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
            // Android 14+ arka plan/izin kaynaklı anlık kısıtlama olursa çökmeden devam et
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
                // http/https sayfalarını (YT Müzik, Google girişi, TOD vb.) WebView içinde tut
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

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                if (url != null && url.startsWith("http://127.0.0.1:$BRIDGE_PORT")) {
                    pageLoadedOnce = true
                    loadingOverlay.animate()
                        .alpha(0f)
                        .setDuration(200)
                        .withEndAction {
                            loadingOverlay.visibility = View.GONE
                            loadingOverlay.alpha = 1f
                        }
                        .start()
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
        webView.evaluateJavascript(
            "(function(){ if(typeof handlePhysicalBack === 'function'){ var r = handlePhysicalBack(); return r === false ? 'exit' : 'handled'; } return 'fallback'; })()"
        ) { result ->
            when (result) {
                "\"fallback\"" -> {
                    if (webView.canGoBack()) webView.goBack()
                    else moveTaskToBack(true)
                }
                "\"exit\"" -> moveTaskToBack(true)
            }
        }
    }

    override fun onDestroy() {
        isDestroyedFlag = true
        mainHandler.removeCallbacksAndMessages(null)
        try {
            webView.stopLoading()
            webView.destroy()
        } catch (_: Exception) {}
        super.onDestroy()
    }

    inner class AndroidBridge {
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
        fun openApp(packageName: String) {
            try {
                val intent = packageManager.getLaunchIntentForPackage(packageName)
                if (intent != null) startActivity(intent)
            } catch (_: Exception) {}
        }

        @JavascriptInterface
        fun isVoiceActive(): Boolean = false

        @JavascriptInterface
        fun isPhoneApp(): Boolean = true

        // Otomatik açılmaz; sadece ayarlar içinden kullanıcı bilerek basarsa açılır
        @SuppressLint("BatteryLife")
        @JavascriptInterface
        fun openBatterySettings() {
            try {
                val intent = Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)
                startActivity(intent)
            } catch (_: Exception) {}
        }
    }
}
