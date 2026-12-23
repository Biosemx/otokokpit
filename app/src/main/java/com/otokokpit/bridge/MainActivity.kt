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
import android.webkit.JsResult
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
    private lateinit var extWebView: BgKeepWebView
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
    private var extVisible = false
    private var extBgActive = false
    private var lastExtMediaJson = "{\"active\":false}"
    private var lastExtUrl = ""

    private inner class BgKeepWebView(ctx: Context) : WebView(ctx) {
        override fun onWindowVisibilityChanged(visibility: Int) {
            if (extBgActive) super.onWindowVisibilityChanged(View.VISIBLE)
            else super.onWindowVisibilityChanged(visibility)
        }
    }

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
        setupExtWebView()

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
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        }

        extWebView = BgKeepWebView(this).apply {
            setBackgroundColor(Color.parseColor("#07090E"))
            visibility = View.INVISIBLE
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
                hideExtToBg()
            }
        }
        extSendBtn = makeExtBtn("🚗 AA'da Aç", "#2410B981", "#7710B981", "#6EE7B7").apply {
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { leftMargin = dp(6) }
            setOnClickListener {
                val cur = extWebView.url ?: lastExtUrl
                if (cur.startsWith("http") && !cur.startsWith("http://127.0.0.1:$BRIDGE_PORT")) {
                    sendExternalUrlToAa(cur, extWebView.title ?: "Medya", true)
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

        rootLayout.addView(extWebView)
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
            override fun onJsBeforeUnload(
                view: WebView?,
                url: String?,
                message: String?,
                result: JsResult?
            ): Boolean {
                result?.confirm()
                return true
            }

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
                if (url.startsWith("http://127.0.0.1:$BRIDGE_PORT") || url.startsWith("https://127.0.0.1:$BRIDGE_PORT")) {
                    return false
                }
                if (url.startsWith("http://") || url.startsWith("https://")) {
                    showExtWebUrl(url)
                    return true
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
                if (!extVisible) {
                    extBar.visibility = View.GONE
                }
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                try { CookieManager.getInstance().flush() } catch (_: Exception) {}
                if (url != null && url.startsWith("http://127.0.0.1:$BRIDGE_PORT")) {
                    if (!extVisible) extBar.visibility = View.GONE
                    pageLoadedOnce = true
                    loadingOverlay.animate()
                        .alpha(0f)
                        .setDuration(200)
                        .withEndAction {
                            loadingOverlay.visibility = View.GONE
                            loadingOverlay.alpha = 1f
                        }
                        .start()
                    pushExtMediaToKokpit()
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

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupExtWebView() {
        try {
            val cm = CookieManager.getInstance()
            cm.setAcceptCookie(true)
            cm.setAcceptThirdPartyCookies(extWebView, true)
        } catch (_: Exception) {}

        extWebView.settings.apply {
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

        extWebView.addJavascriptInterface(ExtMediaBridge(), "AndroidExt")

        extWebView.webChromeClient = object : WebChromeClient() {
            override fun onJsBeforeUnload(
                view: WebView?,
                url: String?,
                message: String?,
                result: JsResult?
            ): Boolean {
                result?.confirm()
                return true
            }

            override fun onPermissionRequest(request: PermissionRequest?) {
                try {
                    request?.grant(request.resources)
                } catch (_: Exception) {}
            }
        }

        extWebView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val url = request?.url?.toString() ?: return false
                if (url.startsWith("http://127.0.0.1:$BRIDGE_PORT")) {
                    hideExtToBg()
                    return true
                }
                if (url.startsWith("http://") || url.startsWith("https://")) {
                    return false
                }
                return true
            }

            override fun onPageStarted(view: WebView?, url: String?, favicon: android.graphics.Bitmap?) {
                super.onPageStarted(view, url, favicon)
                injectExtEarlyHook()
            }

            override fun doUpdateVisitedHistory(view: WebView?, url: String?, isReload: Boolean) {
                super.doUpdateVisitedHistory(view, url, isReload)
                handleExternalUrlChange(url)
                injectExtEarlyHook()
                injectExtBackgroundAndTelemetry()
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                try { CookieManager.getInstance().flush() } catch (_: Exception) {}
                handleExternalUrlChange(url)
                injectExtEarlyHook()
                injectExtBackgroundAndTelemetry()
            }
        }
    }

    private fun injectExtEarlyHook() {
        if (isDestroyedFlag || !::extWebView.isInitialized) return
        val js = """
            (function(){
              try {
                if (window.__kralMsHooked) return;
                window.__kralMsHooked = true;
                window.__kralMsHandlers = window.__kralMsHandlers || {};
                if (navigator.mediaSession && typeof navigator.mediaSession.setActionHandler === 'function') {
                  var orig = navigator.mediaSession.setActionHandler.bind(navigator.mediaSession);
                  navigator.mediaSession.setActionHandler = function(action, handler) {
                    try {
                      if (typeof handler === 'function') window.__kralMsHandlers[action] = handler;
                      else delete window.__kralMsHandlers[action];
                    } catch(e){}
                    return orig(action, handler);
                  };
                }
              } catch(e){}
            })();
        """.trimIndent()
        mainHandler.post {
            try { extWebView.evaluateJavascript(js, null) } catch (_: Exception) {}
        }
    }

    inner class ExtMediaBridge {
        @JavascriptInterface
        fun reportMedia(jsonStr: String) {
            if (isDestroyedFlag || jsonStr.isBlank()) return
            try {
                val obj = JSONObject(jsonStr)
                val active = obj.optBoolean("active", false)
                val playing = obj.optBoolean("playing", false)
                val u = obj.optString("url", "")
                if (u.startsWith("http")) lastExtUrl = u
                extBgActive = active && (playing || u.contains("youtube.com") || u.contains("youtu.be") || u.contains("spotify.com"))
                lastExtMediaJson = obj.toString()
                mainHandler.post { pushExtMediaToKokpit() }
            } catch (_: Exception) {}
        }
    }

    private fun pushExtMediaToKokpit() {
        if (isDestroyedFlag || !::webView.isInitialized || !pageLoadedOnce) return
        val js = "if(window.onExtBgMedia){try{window.onExtBgMedia($lastExtMediaJson);}catch(e){}}"
        mainHandler.post {
            try { webView.evaluateJavascript(js, null) } catch (_: Exception) {}
        }
    }

    private fun injectExtBackgroundAndTelemetry() {
        if (isDestroyedFlag || !::extWebView.isInitialized) return
        val js = """
            (function(){
              try {
                if (!window.__kralBgShim) {
                  window.__kralBgShim = true;
                  try { Object.defineProperty(document, 'hidden', { configurable: true, get: function(){ return false; } }); } catch(e){}
                  try { Object.defineProperty(document, 'visibilityState', { configurable: true, get: function(){ return 'visible'; } }); } catch(e){}
                  try { Object.defineProperty(document, 'webkitHidden', { configurable: true, get: function(){ return false; } }); } catch(e){}
                  try { Object.defineProperty(document, 'webkitVisibilityState', { configurable: true, get: function(){ return 'visible'; } }); } catch(e){}
                  var stopVis = function(ev){ ev.stopImmediatePropagation(); };
                  document.addEventListener('visibilitychange', stopVis, true);
                  document.addEventListener('webkitvisibilitychange', stopVis, true);
                  window.addEventListener('pagehide', stopVis, true);
                  window.addEventListener('beforeunload', function(ev){ try{ delete ev.returnValue; }catch(e){} }, true);
                }
                if (!window.__kralExtMon) {
                  window.__kralExtKeepUntil = 0;
                  window.__kralLastGood = null;
                  window.__kralExtMon = setInterval(function(){
                    try {
                      var now = Date.now();
                      var h = (location.hostname || '').toLowerCase();
                      var p = location.pathname || '';
                      var isYtm = h.indexOf('music.youtube.com') >= 0;
                      var isYt = !isYtm && (h.indexOf('youtube.com') >= 0 || h.indexOf('youtu.be') >= 0);
                      var isSp = h.indexOf('spotify.com') >= 0;
                      var isMediaSite = isYtm || isYt || isSp;
                      var els = Array.prototype.slice.call(document.querySelectorAll('video,audio'));
                      var activeEl = els.find(function(e){ return !e.paused && !e.ended && (e.currentSrc || e.readyState >= 2); })
                                  || els.find(function(e){ return !!(e.currentSrc || e.src) && e.readyState >= 1; })
                                  || null;
                      var md = (navigator.mediaSession && navigator.mediaSession.metadata) || null;
                      var title = (md && md.title) ? String(md.title).trim() : '';
                      var sub = (md && md.artist) ? String(md.artist).trim() : ((md && md.album) ? String(md.album).trim() : '');
                      var art = (md && md.artwork && md.artwork.length) ? (md.artwork[md.artwork.length - 1].src || '') : '';
                      if (!title) {
                        var t = String(document.title || '').replace(/\s*[-–|•]\s*(YouTube Music|YouTube|Spotify)\s*$/i, '').trim();
                        if (t && !/^(YouTube Music|YouTube|Spotify|about:blank|loading\.\.\.)$/i.test(t)) title = t;
                      }
                      var playing = !!(activeEl && !activeEl.paused && !activeEl.ended);
                      if (!playing && navigator.mediaSession && navigator.mediaSession.playbackState === 'playing') playing = true;
                      if (playing && isMediaSite) {
                        window.__kralExtKeepUntil = now + 3500;
                      }
                      var inGrace = isMediaSite && now < (window.__kralExtKeepUntil || 0);
                      var onWatch = p.indexOf('/watch') >= 0 || p.indexOf('/shorts/') >= 0 || p.indexOf('/live/') >= 0 || !!activeEl;
                      var active = !!(h && h !== '' && location.href !== 'about:blank' && (playing || (onWatch && title) || inGrace));
                      var type = isYtm ? 'ytm' : (isYt ? 'yt' : (isSp ? 'spotify' : 'web'));
                      if (!sub) sub = isYtm ? 'YouTube Music' : (isYt ? 'YouTube' : (isSp ? 'Spotify' : h));
                      if (title) {
                        window.__kralLastGood = { title: title, sub: sub, art: art, type: type };
                      } else if (inGrace && window.__kralLastGood) {
                        title = window.__kralLastGood.title;
                        sub = window.__kralLastGood.sub;
                        art = window.__kralLastGood.art || art;
                      }
                      var payloadObj = {
                        active: active,
                        type: type,
                        title: title || (isYtm ? 'YouTube Music' : (isYt ? 'YouTube' : h)),
                        sub: sub,
                        playing: playing || (inGrace && !activeEl),
                        url: location.href,
                        art: art
                      };
                      var payload = JSON.stringify(payloadObj);
                      if (window.__kralLastPayload !== payload) {
                        window.__kralLastPayload = payload;
                        if (window.AndroidExt && window.AndroidExt.reportMedia) window.AndroidExt.reportMedia(payload);
                      }
                    } catch(e){}
                  }, 600);
                }
              } catch(e){}
            })();
        """.trimIndent()
        mainHandler.post {
            try { extWebView.evaluateJavascript(js, null) } catch (_: Exception) {}
        }
    }

    private fun updateExtBarOffset(url: String) {
        if (!::extBar.isInitialized) return
        val lp = extBar.layoutParams as? FrameLayout.LayoutParams ?: return
        val u = url.lowercase()
        val d = resources.displayMetrics.density
        val isYtMusicOrVideo = u.contains("music.youtube.com") || u.contains("m.youtube.com") || u.contains("youtube.com")
        lp.bottomMargin = if (isYtMusicOrVideo) (78 * d).toInt() else (12 * d).toInt()
        extBar.layoutParams = lp
    }

    private fun showExtWebUrl(url: String) {
        val target = if (url.startsWith("http://") || url.startsWith("https://")) url else "https://$url"
        mainHandler.post {
            try {
                extVisible = true
                lastSyncedExtUrl = ""
                val cur = extWebView.url ?: ""
                val curHost = try { Uri.parse(cur).host?.lowercase() ?: "" } catch (_: Exception) { "" }
                val tgtHost = try { Uri.parse(target).host?.lowercase() ?: "" } catch (_: Exception) { "" }
                val isSameRootHome = curHost.isNotEmpty() && curHost == tgtHost &&
                    (target == "https://music.youtube.com" || target == "https://music.youtube.com/" || target == "https://m.youtube.com" || target == "https://m.youtube.com/")
                if (!isSameRootHome && cur != target) {
                    lastExtUrl = target
                    extWebView.loadUrl(target)
                }
                extWebView.visibility = View.VISIBLE
                extWebView.bringToFront()
                extBar.visibility = View.VISIBLE
                extBar.bringToFront()
                updateExtBarOffset(if (isSameRootHome && cur.isNotEmpty()) cur else target)
                extMuteBtn.visibility = if (BridgeService.isAaConnected()) View.VISIBLE else View.GONE
                updateExtMuteLabel()
                extWebView.onResume()
                extWebView.resumeTimers()
            } catch (_: Exception) {
                showToast("Sayfa açılamadı")
            }
        }
    }

    private fun hideExtToBg() {
        mainHandler.post {
            extVisible = false
            extBar.visibility = View.GONE
            extWebView.visibility = View.INVISIBLE
            webView.bringToFront()
            if (extBgActive) {
                try { extWebView.resumeTimers() } catch (_: Exception) {}
            }
            pushExtMediaToKokpit()
        }
    }

    private fun stopExtBgMedia() {
        mainHandler.post {
            extBgActive = false
            extVisible = false
            lastExtMediaJson = "{\"active\":false}"
            lastExtUrl = ""
            lastSyncedExtUrl = ""
            extBar.visibility = View.GONE
            extWebView.visibility = View.INVISIBLE
            try {
                extWebView.evaluateJavascript(
                    "(function(){try{window.__kralExtKeepUntil=0;window.__kralLastGood=null;document.querySelectorAll('video,audio').forEach(function(el){el.pause();});window.__kralLastPayload='';}catch(e){}})();",
                    null
                )
                extWebView.loadUrl("about:blank")
            } catch (_: Exception) {}
            webView.bringToFront()
            pushExtMediaToKokpit()
        }
    }

    private fun controlExtMedia(cmd: String) {
        when (cmd) {
            "reopen" -> {
                mainHandler.post {
                    if (lastExtUrl.startsWith("http") || (extWebView.url ?: "").startsWith("http")) {
                        extVisible = true
                        extWebView.visibility = View.VISIBLE
                        extWebView.bringToFront()
                        extBar.visibility = View.VISIBLE
                        extBar.bringToFront()
                        updateExtBarOffset(extWebView.url ?: lastExtUrl)
                        extWebView.resumeTimers()
                    }
                }
            }
            "stop" -> stopExtBgMedia()
            "toggle" -> {
                val js = """
                    (function(){
                      try {
                        window.__kralExtKeepUntil = Date.now() + 3500;
                        var v = document.querySelector('video,audio');
                        var ms = window.__kralMsHandlers || {};
                        if (v && (v.currentSrc || v.readyState >= 1)) {
                          if (v.paused) {
                            if (typeof ms.play === 'function') { try { ms.play(); return; } catch(e){} }
                            v.play().catch(function(){});
                          } else {
                            if (typeof ms.pause === 'function') { try { ms.pause(); return; } catch(e){} }
                            v.pause();
                          }
                          return;
                        }
                        var btn = document.querySelector('#play-pause-button, .play-pause-button, button[aria-label*="Duraklat" i], button[aria-label*="Oynat" i], button[aria-label*="Pause" i], button[aria-label*="Play" i]');
                        if (btn) btn.click();
                      } catch(e){}
                    })();
                """.trimIndent()
                mainHandler.post { try { extWebView.evaluateJavascript(js, null) } catch (_: Exception) {} }
            }
            "next", "prev" -> {
                val isNext = cmd == "next"
                val msKey = if (isNext) "nexttrack" else "previoustrack"
                val playerMethod = if (isNext) "nextVideo" else "previousVideo"
                val btnSel = if (isNext) {
                    "ytmusic-player-bar tp-yt-paper-icon-button.next-button, ytmusic-player-bar .next-button, .next-button, .ytp-next-button, button[aria-label*=\"Sonraki\" i], button[aria-label*=\"Next\" i]"
                } else {
                    "ytmusic-player-bar tp-yt-paper-icon-button.previous-button, ytmusic-player-bar .previous-button, .previous-button, .ytp-prev-button, button[aria-label*=\"Önceki\" i], button[aria-label*=\"Previous\" i]"
                }
                val keyChar = if (isNext) "N" else "P"
                val keyCode = if (isNext) 78 else 80
                val js = """
                    (function(){
                      try {
                        window.__kralExtKeepUntil = Date.now() + 5500;
                        var ms = window.__kralMsHandlers || {};
                        if (typeof ms['$msKey'] === 'function') {
                          ms['$msKey']({ action: '$msKey' });
                          return 'ms';
                        }
                        var pb = document.querySelector('ytmusic-player-bar');
                        if (pb && pb.playerApi && typeof pb.playerApi.$playerMethod === 'function') {
                          pb.playerApi.$playerMethod();
                          return 'pb_api';
                        }
                        var mp = document.getElementById('movie_player');
                        if (mp && typeof mp.$playerMethod === 'function') {
                          mp.$playerMethod();
                          return 'mp_api';
                        }
                        var btn = document.querySelector('$btnSel');
                        if (btn && !btn.disabled) {
                          btn.click();
                          return 'btn';
                        }
                        var app = document.querySelector('ytmusic-app') || document;
                        app.dispatchEvent(new KeyboardEvent('keydown', { key: '$keyChar', code: 'Key$keyChar', keyCode: $keyCode, which: $keyCode, shiftKey: true, bubbles: true }));
                        return 'key';
                      } catch(e){ return 'err'; }
                    })();
                """.trimIndent()
                mainHandler.post { try { extWebView.evaluateJavascript(js, null) } catch (_: Exception) {} }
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
        if (isDestroyedFlag || !::extWebView.isInitialized) return
        val js = if (mute) {
            "(function(){try{window.__kralAaMute=true;function m(){if(!window.__kralAaMute)return;document.querySelectorAll('video,audio').forEach(function(el){try{el.muted=true;if(!el.paused)el.pause();}catch(e){}});}m();if(!window.__kralMuteTimer)window.__kralMuteTimer=setInterval(m,700);}catch(e){}})();"
        } else {
            "(function(){try{window.__kralAaMute=false;if(window.__kralMuteTimer){clearInterval(window.__kralMuteTimer);window.__kralMuteTimer=null;}document.querySelectorAll('video,audio').forEach(function(el){try{el.muted=false;}catch(e){}});}catch(e){}})();"
        }
        mainHandler.post {
            try { extWebView.evaluateJavascript(js, null) } catch (_: Exception) {}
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
        if (url == "about:blank") return
        if (url.startsWith("http://127.0.0.1:$BRIDGE_PORT")) {
            hideExtToBg()
            return
        }
        if (!url.startsWith("http://") && !url.startsWith("https://")) return
        lastExtUrl = url
        updateExtBarOffset(url)
        val aaOnline = BridgeService.isAaConnected()
        if (extVisible) {
            extBar.visibility = View.VISIBLE
            extBar.bringToFront()
        }
        extMuteBtn.visibility = if (aaOnline) View.VISIBLE else View.GONE
        updateExtMuteLabel()
        if (BridgeService.aaAutoSyncEnabled && aaOnline && isExternalPlayableUrl(url) && url != lastSyncedExtUrl) {
            sendExternalUrlToAa(url, extWebView.title ?: "Medya", false)
        }
    }

    override fun onResume() {
        super.onResume()
        BridgeService.uiForeground = true
        BridgeService.markClientBeat("phone")
        if (extBgActive) {
            try { extWebView.resumeTimers() } catch (_: Exception) {}
        }
    }
    override fun onPause() {
        BridgeService.uiForeground = false
        super.onPause()
        try { CookieManager.getInstance().flush() } catch (_: Exception) {}
        if (extBgActive) {
            try { extWebView.onResume(); extWebView.resumeTimers() } catch (_: Exception) {}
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
        if (extVisible) {
            if (extWebView.canGoBack()) extWebView.goBack()
            else hideExtToBg()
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
        extBgActive = false
        mainHandler.removeCallbacksAndMessages(null)
        try { CookieManager.getInstance().flush() } catch (_: Exception) {}
        try {
            extWebView.stopLoading()
            extWebView.destroy()
        } catch (_: Exception) {}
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
            phoneMuteExtOnAa = true
            showExtWebUrl(url)
        }

        @JavascriptInterface
        fun extMediaControl(cmd: String) {
            controlExtMedia(cmd)
        }

        @JavascriptInterface
        fun stopExtBgMedia() {
            this@MainActivity.stopExtBgMedia()
        }

        @JavascriptInterface
        fun getExtBgMediaJson(): String = lastExtMediaJson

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
