package com.otokokpit.bridge

import android.Manifest
import android.animation.ValueAnimator
import android.annotation.SuppressLint
import android.app.Activity
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.view.GestureDetector
import android.view.Gravity
import android.view.MotionEvent
import android.view.SurfaceView
import android.view.View
import android.view.ViewGroup
import android.view.Window
import android.view.WindowManager
import android.view.animation.LinearInterpolator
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
import androidx.media3.common.MediaItem
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.common.VideoSize
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.rtsp.RtspMediaSource
import org.json.JSONObject
import java.net.InetSocketAddress
import java.net.Socket
import java.util.concurrent.atomic.AtomicBoolean

class MainActivity : Activity() {

    private lateinit var rootLayout: FrameLayout
    private lateinit var webView: WebView
    private lateinit var extWebView: BgKeepWebView
    private lateinit var extFsContainer: FrameLayout
    private lateinit var loadingOverlay: LinearLayout
    private lateinit var splashCrest: KralSplashCrestView
    private lateinit var loadingText: TextView
    private lateinit var retryButton: Button
    private lateinit var extHomeBtn: View
    private var dashcamOverlay: FrameLayout? = null
    private var dashcamSurface: SurfaceView? = null
    private var dashcamTitleTxt: TextView? = null
    private var dashcamStatusTxt: TextView? = null
    private var dashcamSwitchBtn: Button? = null
    private var dashcamPlayer: ExoPlayer? = null
    private var dashcamCurUrl: String = ""
    private var dashcamAltUrl: String = ""
    private var dashcamCurTitle: String = "Ön Kamera"
    private var dashcamTriedUdpFallback: Boolean = false

    private val mainHandler = Handler(Looper.getMainLooper())
    private val serverWaitRunning = AtomicBoolean(false)
    private var isDestroyedFlag = false
    private var pageLoadedOnce = false
    private var filePathCallback: ValueCallback<Array<Uri>>? = null
    private var lastSyncedExtUrl = ""
    private var phoneMuteExtOnAa = true
    private var phoneExtMutedForAa = false
    private var extVisible = false
    private var extBgActive = false
    private var extFullscreen = false
    private var extCustomView: View? = null
    private var extCustomCallback: WebChromeClient.CustomViewCallback? = null
    private var lastExtMediaJson = "{\"active\":false}"
    private var lastExtUrl = ""
    private val extHomeHideRunnable = Runnable {
        if (extFullscreen && ::extHomeBtn.isInitialized) {
            extHomeBtn.animate().alpha(0f).setDuration(220).withEndAction {
                if (extFullscreen) extHomeBtn.visibility = View.GONE
                extHomeBtn.alpha = 1f
            }.start()
        }
    }

    private inner class BgKeepWebView(ctx: Context) : WebView(ctx) {
        override fun onWindowVisibilityChanged(visibility: Int) {
            if (extBgActive) super.onWindowVisibilityChanged(View.VISIBLE)
            else super.onWindowVisibilityChanged(visibility)
        }
    }

    private inner class KralSplashCrestView(ctx: Context) : View(ctx) {
        private var angle = 0f
        private val discPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#0D131F")
            style = Paint.Style.FILL
        }
        private val haloPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
        }
        private val baseRingPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#1822D3EE")
            style = Paint.Style.STROKE
        }
        private val arcPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeCap = Paint.Cap.ROUND
        }
        private val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            textAlign = Paint.Align.CENTER
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
            letterSpacing = 0.22f
        }
        private val arcRect = RectF()
        private var lastSize = 0
        private val animator = ValueAnimator.ofFloat(0f, 360f).apply {
            duration = 1300L
            repeatCount = ValueAnimator.INFINITE
            interpolator = LinearInterpolator()
            addUpdateListener {
                angle = it.animatedValue as Float
                invalidate()
            }
        }

        fun startAnim() {
            if (!animator.isStarted) animator.start()
            else if (animator.isPaused) animator.resume()
        }

        fun stopAnim() {
            try { animator.cancel() } catch (_: Exception) {}
        }

        override fun onAttachedToWindow() {
            super.onAttachedToWindow()
            startAnim()
        }

        override fun onDetachedFromWindow() {
            stopAnim()
            super.onDetachedFromWindow()
        }

        override fun onDraw(canvas: Canvas) {
            super.onDraw(canvas)
            val d = resources.displayMetrics.density
            val cx = width / 2f
            val cy = height / 2f
            val radius = (Math.min(width, height) / 2f) - 22f * d
            if (radius <= 0f) return

            if (width != lastSize) {
                lastSize = width
                arcPaint.shader = LinearGradient(
                    cx - radius, cy - radius, cx + radius, cy + radius,
                    intArrayOf(Color.parseColor("#0284C7"), Color.parseColor("#22D3EE"), Color.parseColor("#7DD3FC")),
                    floatArrayOf(0f, 0.55f, 1f),
                    Shader.TileMode.CLAMP
                )
                textPaint.textSize = 26f * d
                textPaint.shader = LinearGradient(
                    cx - 48f * d, cy - 10f * d, cx + 48f * d, cy + 12f * d,
                    intArrayOf(Color.parseColor("#E0F2FE"), Color.parseColor("#7DD3FC"), Color.parseColor("#22D3EE")),
                    floatArrayOf(0f, 0.55f, 1f),
                    Shader.TileMode.CLAMP
                )
                discPaint.shader = RadialGradient(
                    cx, cy, radius,
                    Color.parseColor("#131B2B"),
                    Color.parseColor("#0B1019"),
                    Shader.TileMode.CLAMP
                )
            }

            // Soft cyan ambient glow halo
            haloPaint.color = Color.parseColor("#1222D3EE")
            haloPaint.strokeWidth = 22f * d
            canvas.drawCircle(cx, cy, radius + 3f * d, haloPaint)
            haloPaint.color = Color.parseColor("#1E22D3EE")
            haloPaint.strokeWidth = 11f * d
            canvas.drawCircle(cx, cy, radius + 1.5f * d, haloPaint)
            haloPaint.color = Color.parseColor("#2E38BDF8")
            haloPaint.strokeWidth = 5f * d
            canvas.drawCircle(cx, cy, radius, haloPaint)

            // Dark circular core
            canvas.drawCircle(cx, cy, radius, discPaint)

            // Faint base ring
            baseRingPaint.strokeWidth = 2.6f * d
            canvas.drawCircle(cx, cy, radius, baseRingPaint)

            // Rotating glowing cyan arc
            arcPaint.strokeWidth = 3.2f * d
            arcRect.set(cx - radius, cy - radius, cx + radius, cy + radius)
            canvas.drawArc(arcRect, angle - 90f, 165f, false, arcPaint)

            // Centered bluish KRAL wordmark
            val fm = textPaint.fontMetrics
            val ty = cy - (fm.ascent + fm.descent) / 2f
            canvas.drawText("KRAL", cx + (textPaint.letterSpacing * textPaint.textSize) * 0.45f, ty, textPaint)
        }
    }

    private inner class HomeCircleView(ctx: Context) : View(ctx) {
        private val strokePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#FEF3C7")
            style = Paint.Style.STROKE
            strokeCap = Paint.Cap.ROUND
            strokeJoin = Paint.Join.ROUND
        }
        private val housePath = Path()
        override fun onDraw(canvas: Canvas) {
            super.onDraw(canvas)
            val d = resources.displayMetrics.density
            val iconSize = 22f * d
            val ox = (width - iconSize) / 2f
            val oy = (height - iconSize) / 2f
            val s = iconSize / 24f
            strokePaint.strokeWidth = 2.2f * s
            housePath.reset()
            housePath.moveTo(ox + 3f * s, oy + 10.5f * s)
            housePath.lineTo(ox + 12f * s, oy + 3f * s)
            housePath.lineTo(ox + 21f * s, oy + 10.5f * s)
            housePath.moveTo(ox + 5f * s, oy + 9.5f * s)
            housePath.lineTo(ox + 5f * s, oy + 20f * s)
            housePath.quadTo(ox + 5f * s, oy + 21f * s, ox + 6f * s, oy + 21f * s)
            housePath.lineTo(ox + 10.5f * s, oy + 21f * s)
            housePath.lineTo(ox + 10.5f * s, oy + 15f * s)
            housePath.lineTo(ox + 13.5f * s, oy + 15f * s)
            housePath.lineTo(ox + 13.5f * s, oy + 21f * s)
            housePath.lineTo(ox + 18f * s, oy + 21f * s)
            housePath.quadTo(ox + 19f * s, oy + 21f * s, ox + 19f * s, oy + 20f * s)
            housePath.lineTo(ox + 19f * s, oy + 9.5f * s)
            canvas.drawPath(housePath, strokePaint)
        }
    }

    private inner class FullScreenTouchFrame(ctx: Context) : FrameLayout(ctx) {
        private val detector = GestureDetector(ctx, object : GestureDetector.SimpleOnGestureListener() {
            override fun onDoubleTap(e: MotionEvent): Boolean {
                if (extFullscreen) {
                    exitExtFullscreen()
                    return true
                }
                return false
            }
        })
        override fun dispatchTouchEvent(ev: MotionEvent): Boolean {
            if (extFullscreen) {
                if (ev.actionMasked == MotionEvent.ACTION_DOWN) {
                    showExtHomeTemporarily()
                }
                detector.onTouchEvent(ev)
            }
            return super.dispatchTouchEvent(ev)
        }
    }

    companion object {
        private const val PERM_REQ_CODE = 1001
        private const val FILE_CHOOSER_REQ_CODE = 1002
        private const val UPDATE_DIR_PICKER_REQ_CODE = 1003
        private const val BRIDGE_HOST = "127.0.0.1"
        private const val BRIDGE_PORT = 8765
        private const val HOME_URL = "http://127.0.0.1:8765?client=phone"
        @Volatile var hostExtCloser: ((stopMedia: Boolean) -> Unit)? = null
        @Volatile var hostExtMediaCtrl: ((cmd: String) -> Unit)? = null
        @Volatile var hostExtIsActive: (() -> Boolean)? = null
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
        hostExtCloser = { stop -> if (stop) stopExtBgMedia() else hideExtToBg() }
        hostExtMediaCtrl = { cmd -> controlExtMedia(cmd) }
        hostExtIsActive = { extVisible || extBgActive }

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
        startPhoneHeartbeat()
    }

    private val phoneBeatRunnable: Runnable = object : Runnable {
        override fun run() {
            if (isDestroyedFlag) return
            if (BridgeService.uiForeground || extVisible || extBgActive) {
                BridgeService.markClientBeat("phone")
            }
            if (phoneExtMutedForAa && !BridgeService.isAaConnected()) {
                applyPhoneWebMuteState(false)
            }
            mainHandler.postDelayed(this, 3000L)
        }
    }

    private fun startPhoneHeartbeat() {
        mainHandler.removeCallbacks(phoneBeatRunnable)
        BridgeService.markClientBeat("phone")
        mainHandler.postDelayed(phoneBeatRunnable, 3000L)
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

        val d = resources.displayMetrics.density
        fun dp(v: Int) = (v * d).toInt()

        loadingOverlay = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            background = GradientDrawable().apply {
                gradientType = GradientDrawable.RADIAL_GRADIENT
                colors = intArrayOf(Color.parseColor("#141926"), Color.parseColor("#080B12"), Color.parseColor("#05070B"))
                gradientRadius = resources.displayMetrics.heightPixels.coerceAtLeast(1000) * 0.58f
            }
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        }

        splashCrest = KralSplashCrestView(this).apply {
            layoutParams = LinearLayout.LayoutParams(dp(184), dp(184))
        }

        loadingText = TextView(this).apply {
            text = ""
            textSize = 13f
            setTextColor(Color.parseColor("#94A3B8"))
            gravity = Gravity.CENTER
            visibility = View.GONE
            setPadding(32, 16, 32, 12)
        }

        retryButton = Button(this).apply {
            text = "Tekrar Dene"
            visibility = View.GONE
            setOnClickListener {
                visibility = View.GONE
                loadingText.visibility = View.GONE
                splashCrest.startAnim()
                startBridgeAndLoad()
            }
        }

        loadingOverlay.addView(splashCrest)
        loadingOverlay.addView(loadingText)
        loadingOverlay.addView(retryButton)
        extFsContainer = FullScreenTouchFrame(this).apply {
            setBackgroundColor(Color.BLACK)
            visibility = View.GONE
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        }

        extHomeBtn = HomeCircleView(this).apply {
            contentDescription = "Ana Ekran"
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(Color.parseColor("#CC121620"))
                setStroke((1.6f * resources.displayMetrics.density).toInt().coerceAtLeast(2), Color.parseColor("#D9B45B"))
            }
            elevation = dp(12).toFloat()
            visibility = View.GONE
            isClickable = true
            isFocusable = true
            layoutParams = FrameLayout.LayoutParams(dp(44), dp(44), Gravity.BOTTOM or Gravity.END).apply {
                rightMargin = dp(16)
                bottomMargin = dp(78)
            }
            setOnClickListener {
                if (extFullscreen) exitExtFullscreen()
                hideExtToBg(goHome = true)
            }
        }

        rootLayout.addView(extWebView)
        rootLayout.addView(webView)
        rootLayout.addView(extFsContainer)
        rootLayout.addView(extHomeBtn)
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
                    loadingText.visibility = View.VISIBLE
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
                    extHomeBtn.visibility = View.GONE
                }
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                try { CookieManager.getInstance().flush() } catch (_: Exception) {}
                if (url != null && url.startsWith("http://127.0.0.1:$BRIDGE_PORT")) {
                    if (!extVisible) extHomeBtn.visibility = View.GONE
                    pageLoadedOnce = true
                    loadingOverlay.animate()
                        .alpha(0f)
                        .setDuration(260)
                        .withEndAction {
                            loadingOverlay.visibility = View.GONE
                            loadingOverlay.alpha = 1f
                            loadingText.visibility = View.GONE
                            retryButton.visibility = View.GONE
                            splashCrest.stopAnim()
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
                        loadingText.visibility = View.GONE
                        retryButton.visibility = View.GONE
                        splashCrest.startAnim()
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

        extWebView.isVerticalScrollBarEnabled = false
        extWebView.isHorizontalScrollBarEnabled = false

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

            override fun onShowCustomView(view: View?, callback: CustomViewCallback?) {
                if (view == null) return
                if (extCustomView != null) {
                    callback?.onCustomViewHidden()
                    return
                }
                extCustomView = view
                extCustomCallback = callback
                extFsContainer.removeAllViews()
                extFsContainer.addView(view, FrameLayout.LayoutParams(
                    FrameLayout.LayoutParams.MATCH_PARENT,
                    FrameLayout.LayoutParams.MATCH_PARENT
                ))
                extFsContainer.visibility = View.VISIBLE
                extFsContainer.bringToFront()
                setExtFullscreenState(true)
            }

            override fun onHideCustomView() {
                if (extCustomView == null) return
                extFsContainer.removeAllViews()
                extFsContainer.visibility = View.GONE
                val cb = extCustomCallback
                extCustomView = null
                extCustomCallback = null
                cb?.onCustomViewHidden()
                setExtFullscreenState(false)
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
                BridgeService.updateExtMedia("phone", lastExtMediaJson)
                mainHandler.post { pushExtMediaToKokpit() }
            } catch (_: Exception) {}
        }

        @JavascriptInterface
        fun onWebFullscreen(isFs: Boolean) {
            if (isDestroyedFlag) return
            mainHandler.post { setExtFullscreenState(isFs) }
        }

        @JavascriptInterface
        fun exitFullscreen() {
            if (isDestroyedFlag) return
            mainHandler.post { exitExtFullscreen() }
        }

        @JavascriptInterface
        fun onUserTap() {
            if (isDestroyedFlag) return
            mainHandler.post { if (extFullscreen) showExtHomeTemporarily() }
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
                      if (typeof window.__kralExtVol === 'number' && !window.__kralAaMute) {
                        var vv = Math.max(0, Math.min(1, window.__kralExtVol));
                        els.forEach(function(e){ try { if (Math.abs((e.volume||0)-vv)>0.02) e.volume=vv; var mt=!!window.__kralExtMuted; if(e.muted!==mt) e.muted=mt; } catch(ex){} });
                      }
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
                      if (isMediaSite && p.indexOf('/watch') >= 0 && window.__kralAutoPlayUrl !== location.href) {
                        var apEl = document.querySelector('video,audio');
                        if (apEl && apEl.paused && (apEl.currentSrc || apEl.readyState >= 1)) {
                          window.__kralAutoPlayUrl = location.href;
                          apEl.play().catch(function(){});
                        }
                      }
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
                if (!window.__kralYtFsInit) {
                  window.__kralYtFsInit = true;
                  window.__kralSpeedGuardUntil = 0;
                  window.__kralDblSuppressUntil = 0;
                  window.__kralSelfClick = false;
                  window.__kralNativeFs = false;
                  window.__kralLastFsToggle = 0;

                  var clampSpeed = function() {
                    try {
                      if (Date.now() > (window.__kralSpeedGuardUntil || 0)) return;
                      document.querySelectorAll('video').forEach(function(v) {
                        if (v && v.playbackRate && v.playbackRate !== 1) v.playbackRate = 1;
                      });
                    } catch(e){}
                  };
                  document.addEventListener('ratechange', clampSpeed, true);

                  var isDocFs = function() {
                    return !!(document.fullscreenElement || document.webkitFullscreenElement || window.__kralNativeFs);
                  };
                  var reportFs = function() {
                    var domFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
                    window.__kralNativeFs = domFs;
                    if (window.AndroidExt && window.AndroidExt.onWebFullscreen) window.AndroidExt.onWebFullscreen(domFs);
                  };
                  document.addEventListener('fullscreenchange', reportFs, true);
                  document.addEventListener('webkitfullscreenchange', reportFs, true);

                  var lastTapTime = 0, lastTapX = 0, lastTapY = 0, pendingDbl = false, touchStartX = 0, touchStartY = 0;
                  var isYtSite = function() {
                    var h = (location.hostname || '').toLowerCase();
                    return h.indexOf('youtube.com') >= 0 && h.indexOf('music.youtube.com') < 0;
                  };
                  var isOnPlayer = function(t, x, y) {
                    if (!t) return false;
                    if (t.closest && t.closest('#movie_player, .html5-video-player, #player-container-id, .player-container, ytm-player, #player, video')) return true;
                    var v = document.querySelector('video');
                    if (v) {
                      var r = v.getBoundingClientRect();
                      return r.width > 120 && r.height > 80 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
                    }
                    return false;
                  };
                  var guardSpeed = function() {
                    window.__kralSpeedGuardUntil = Date.now() + 2000;
                    clampSpeed();
                    setTimeout(clampSpeed, 120);
                    setTimeout(clampSpeed, 400);
                    setTimeout(clampSpeed, 850);
                  };
                  var clickSafe = function(el) {
                    if (!el) return false;
                    try {
                      window.__kralSelfClick = true;
                      el.click();
                      return true;
                    } catch(e) {
                      return false;
                    } finally {
                      window.__kralSelfClick = false;
                    }
                  };
                  var isVisible = function(el) {
                    if (!el) return false;
                    try {
                      var r = el.getBoundingClientRect();
                      return r.width > 8 && r.height > 8;
                    } catch(e) { return false; }
                  };
                  var enterFs = function() {
                    var now = Date.now();
                    if (now - (window.__kralLastFsToggle || 0) < 650) return;
                    window.__kralLastFsToggle = now;
                    guardSpeed();
                    var p = document.getElementById('movie_player') || document.querySelector('.html5-video-player, #player-container-id, video');
                    if (p) {
                      if (typeof p.requestFullscreen === 'function') {
                        try {
                          var pr = p.requestFullscreen();
                          if (pr && typeof pr.catch === 'function') {
                            pr.catch(function() {
                              var b = document.querySelector('button.fullscreen-icon, button[aria-label*="Tam ekran"], button[aria-label*="Full screen"], .ytp-fullscreen-button');
                              if (b) clickSafe(b);
                            });
                          }
                          return;
                        } catch(e) {}
                      } else if (typeof p.webkitRequestFullscreen === 'function') {
                        try { p.webkitRequestFullscreen(); return; } catch(e) {}
                      }
                    }
                    var btn = document.querySelector('button.fullscreen-icon, .fullscreen-icon, button[aria-label*="Tam ekran"], button[aria-label*="Full screen"], .ytp-fullscreen-button');
                    if (btn && isVisible(btn)) { clickSafe(btn); return; }
                    var v = document.querySelector('video');
                    if (v) {
                      if (typeof v.requestFullscreen === 'function') v.requestFullscreen().catch(function(){});
                      else if (typeof v.webkitRequestFullscreen === 'function') try { v.webkitRequestFullscreen(); } catch(e) {}
                    }
                  };
                  var exitFs = function() {
                    var now = Date.now();
                    if (now - (window.__kralLastFsToggle || 0) < 650) return;
                    window.__kralLastFsToggle = now;
                    guardSpeed();
                    var exBtn = document.querySelector('button[aria-label*="Tam ekrandan çık"], button[aria-label*="Exit full screen"], button[aria-label*="Küçült"], button.fullscreen-icon[aria-pressed="true"]');
                    if (exBtn && isVisible(exBtn)) {
                      window.__kralLastExitClick = Date.now();
                      clickSafe(exBtn);
                    }
                    try {
                      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function(){});
                      else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
                    } catch(e){}
                    if (window.AndroidExt && window.AndroidExt.exitFullscreen) window.AndroidExt.exitFullscreen();
                  };
                  ['pointerdown', 'mousedown', 'click', 'dblclick'].forEach(function(evt) {
                    document.addEventListener(evt, function(ev) {
                      if (!window.__kralSelfClick && Date.now() < (window.__kralDblSuppressUntil || 0)) {
                        ev.preventDefault();
                        ev.stopImmediatePropagation();
                      }
                    }, true);
                  });
                  document.addEventListener('touchstart', function(ev) {
                    try {
                      if (!ev.touches || ev.touches.length !== 1) return;
                      var tc = ev.touches[0];
                      touchStartX = tc.clientX;
                      touchStartY = tc.clientY;
                      if (!isYtSite()) return;
                      var fsNow = isDocFs();
                      var now = Date.now();
                      var dx = Math.abs(tc.clientX - lastTapX);
                      var dy = Math.abs(tc.clientY - lastTapY);
                      if (now - lastTapTime < 350 && dx < 65 && dy < 65 && (fsNow || isOnPlayer(ev.target, tc.clientX, tc.clientY))) {
                        pendingDbl = true;
                        window.__kralDblSuppressUntil = now + 500;
                        guardSpeed();
                        ev.preventDefault();
                        ev.stopImmediatePropagation();
                      } else {
                        pendingDbl = false;
                      }
                    } catch(e){}
                  }, { capture: true, passive: false });
                  document.addEventListener('touchend', function(ev) {
                    try {
                      if (!ev.changedTouches || !ev.changedTouches.length) return;
                      var tc = ev.changedTouches[0];
                      var fsNow = isDocFs();
                      if (fsNow && window.AndroidExt && window.AndroidExt.onUserTap) window.AndroidExt.onUserTap();
                      if (!isYtSite()) return;
                      if (pendingDbl) {
                        pendingDbl = false;
                        lastTapTime = 0;
                        window.__kralDblSuppressUntil = Date.now() + 450;
                        ev.preventDefault();
                        ev.stopImmediatePropagation();
                        if (fsNow) exitFs();
                        else enterFs();
                        return;
                      }
                      var moveDist = Math.abs(tc.clientX - touchStartX) + Math.abs(tc.clientY - touchStartY);
                      if (moveDist < 32) {
                        lastTapTime = Date.now();
                        lastTapX = tc.clientX;
                        lastTapY = tc.clientY;
                      }
                    } catch(e){}
                  }, { capture: true, passive: false });
                }
              } catch(e){}
            })();
        """.trimIndent()
        mainHandler.post {
            try { extWebView.evaluateJavascript(js, null) } catch (_: Exception) {}
        }
    }

    private fun positionExtHomeBtn(url: String, fullscreen: Boolean) {
        if (!::extHomeBtn.isInitialized) return
        val d = resources.displayMetrics.density
        val lp = FrameLayout.LayoutParams(
            (44 * d).toInt(),
            (44 * d).toInt(),
            if (fullscreen) (Gravity.TOP or Gravity.START) else (Gravity.BOTTOM or Gravity.END)
        )
        if (fullscreen) {
            lp.topMargin = (16 * d).toInt()
            lp.leftMargin = (16 * d).toInt()
        } else {
            val u = url.lowercase()
            val isYtOrYtm = u.contains("music.youtube.com") || u.contains("m.youtube.com") || u.contains("youtube.com")
            lp.rightMargin = (16 * d).toInt()
            lp.bottomMargin = if (isYtOrYtm) (78 * d).toInt() else (18 * d).toInt()
        }
        extHomeBtn.layoutParams = lp
    }

    private var lastSyncedExtFsState: Boolean? = null
    private var lastSyncedExtFsUrl = ""

    private fun setExtFullscreenState(isFs: Boolean) {
        extFullscreen = isFs
        try { extWebView.evaluateJavascript("window.__kralNativeFs=${if (isFs) "true" else "false"};", null) } catch (_: Exception) {}
        val curUrl = extWebView.url ?: lastExtUrl
        if (extVisible && curUrl.startsWith("http") && BridgeService.aaAutoSyncEnabled && BridgeService.isAaConnected()) {
            if (lastSyncedExtFsState != isFs || (isFs && lastSyncedExtFsUrl != curUrl)) {
                lastSyncedExtFsState = isFs
                lastSyncedExtFsUrl = curUrl
                val payload = JSONObject().apply {
                    put("on", isFs)
                    put("url", curUrl)
                    put("type", BridgeService.guessExtType(curUrl))
                    put("label", extWebView.title ?: "")
                }
                BridgeService.emitSyncEvent("phone", "aa", "ext_fs", payload)
            }
        }
        mainHandler.removeCallbacks(extHomeHideRunnable)
        if (!::extHomeBtn.isInitialized) return
        if (!extVisible) {
            extHomeBtn.visibility = View.GONE
            return
        }
        positionExtHomeBtn(curUrl, isFs)
        extHomeBtn.animate().cancel()
        extHomeBtn.alpha = 1f
        if (isFs) {
            extHomeBtn.visibility = View.GONE
        } else {
            extHomeBtn.visibility = View.VISIBLE
            extHomeBtn.bringToFront()
        }
    }

    private fun showExtHomeTemporarily() {
        if (!extVisible || !::extHomeBtn.isInitialized) return
        mainHandler.removeCallbacks(extHomeHideRunnable)
        positionExtHomeBtn(extWebView.url ?: lastExtUrl, true)
        extHomeBtn.animate().cancel()
        extHomeBtn.alpha = 1f
        extHomeBtn.visibility = View.VISIBLE
        extHomeBtn.bringToFront()
        mainHandler.postDelayed(extHomeHideRunnable, 5000L)
    }

    private fun exitExtFullscreen() {
        mainHandler.removeCallbacks(extHomeHideRunnable)
        if (extCustomView != null) {
            extFsContainer.removeAllViews()
            extFsContainer.visibility = View.GONE
            val cb = extCustomCallback
            extCustomView = null
            extCustomCallback = null
            try { cb?.onCustomViewHidden() } catch (_: Exception) {}
        }
        try {
            extWebView.evaluateJavascript(
                "(function(){try{window.__kralNativeFs=false;window.__kralLastFsToggle=Date.now();window.__kralSpeedGuardUntil=Date.now()+2000;document.querySelectorAll('video').forEach(function(v){if(v&&v.playbackRate!==1)v.playbackRate=1;});if(Date.now()-(window.__kralLastExitClick||0)>600){var ex=document.querySelector('button[aria-label*=\"Tam ekrandan çık\"],button[aria-label*=\"Exit full screen\"],button[aria-label*=\"Küçült\"],button.fullscreen-icon[aria-pressed=\"true\"]');if(ex){window.__kralLastExitClick=Date.now();window.__kralSelfClick=true;try{ex.click();}finally{window.__kralSelfClick=false;}}}if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(function(){});else if(document.webkitFullscreenElement&&document.webkitExitFullscreen)document.webkitExitFullscreen();}catch(e){}})();",
                null
            )
        } catch (_: Exception) {}
        extWebView.visibility = if (extVisible) View.VISIBLE else View.INVISIBLE
        if (extVisible) extWebView.bringToFront()
        setExtFullscreenState(false)
    }

    private fun notifyKokpitExtState(visible: Boolean, goHome: Boolean) {
        if (isDestroyedFlag || !::webView.isInitialized || !pageLoadedOnce) return
        val js = "(function(){try{window.__kralExtVisible=${if (visible) "true" else "false"};" +
            (if (goHome) "if(typeof window.kralGoHomeFromHost==='function')window.kralGoHomeFromHost(true);" else "") +
            "if(typeof window._resetIdleToSpeedo==='function')window._resetIdleToSpeedo();" +
            "}catch(e){}})();"
        mainHandler.post {
            try { webView.evaluateJavascript(js, null) } catch (_: Exception) {}
        }
    }

    private fun showExtWebUrl(url: String) {
        val target = if (url.startsWith("http://") || url.startsWith("https://")) url else "https://$url"
        mainHandler.post {
            try {
                extVisible = true
                notifyKokpitExtState(true, false)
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
                positionExtHomeBtn(if (isSameRootHome && cur.isNotEmpty()) cur else target, extFullscreen)
                if (!extFullscreen) {
                    extHomeBtn.alpha = 1f
                    extHomeBtn.visibility = View.VISIBLE
                    extHomeBtn.bringToFront()
                } else {
                    extHomeBtn.visibility = View.GONE
                }
                extWebView.onResume()
                extWebView.resumeTimers()
            } catch (_: Exception) {
                showToast("Sayfa açılamadı")
            }
        }
    }

    private fun hideExtToBg(goHome: Boolean = false) {
        mainHandler.post {
            mainHandler.removeCallbacks(extHomeHideRunnable)
            if (extFullscreen) exitExtFullscreen()
            extVisible = false
            lastSyncedExtFsState = null
            lastSyncedExtFsUrl = ""
            extHomeBtn.visibility = View.GONE
            extWebView.visibility = View.INVISIBLE
            webView.bringToFront()
            if (extBgActive) {
                try { extWebView.resumeTimers() } catch (_: Exception) {}
            }
            notifyKokpitExtState(false, goHome)
            pushExtMediaToKokpit()
        }
    }

    private fun stopExtBgMedia() {
        mainHandler.post {
            mainHandler.removeCallbacks(extHomeHideRunnable)
            if (extFullscreen) exitExtFullscreen()
            extBgActive = false
            extVisible = false
            lastSyncedExtFsState = null
            lastSyncedExtFsUrl = ""
            lastExtMediaJson = "{\"active\":false}"
            BridgeService.updateExtMedia("phone", lastExtMediaJson)
            lastExtUrl = ""
            lastSyncedExtUrl = ""
            extHomeBtn.visibility = View.GONE
            extWebView.visibility = View.INVISIBLE
            try {
                extWebView.evaluateJavascript(
                    "(function(){try{window.__kralExtKeepUntil=0;window.__kralLastGood=null;document.querySelectorAll('video,audio').forEach(function(el){el.pause();});window.__kralLastPayload='';}catch(e){}})();",
                    null
                )
                extWebView.loadUrl("about:blank")
            } catch (_: Exception) {}
            webView.bringToFront()
            notifyKokpitExtState(false, false)
            pushExtMediaToKokpit()
        }
    }

    private fun controlExtMedia(cmd: String) {
        when (cmd) {
            "reopen" -> {
                mainHandler.post {
                    if (lastExtUrl.startsWith("http") || (extWebView.url ?: "").startsWith("http")) {
                        extVisible = true
                        notifyKokpitExtState(true, false)
                        extWebView.visibility = View.VISIBLE
                        extWebView.bringToFront()
                        positionExtHomeBtn(extWebView.url ?: lastExtUrl, extFullscreen)
                        if (!extFullscreen) {
                            extHomeBtn.alpha = 1f
                            extHomeBtn.visibility = View.VISIBLE
                            extHomeBtn.bringToFront()
                        }
                        extWebView.onResume()
                        extWebView.resumeTimers()
                    }
                }
            }
            "hide" -> hideExtToBg()
            "stop" -> stopExtBgMedia()
            "pause" -> {
                val js = """
                    (function(){
                      try {
                        window.__kralExtKeepUntil = 0;
                        var ms = window.__kralMsHandlers || {};
                        var els = Array.prototype.slice.call(document.querySelectorAll('video,audio'));
                        var v = els.find(function(e){ return !e.paused && !e.ended && (e.currentSrc || e.readyState >= 2); })
                             || els.find(function(e){ return !!(e.currentSrc || e.src) && e.readyState >= 1; })
                             || els[0] || null;
                        if (v && !v.paused) {
                          if (typeof ms.pause === 'function') { try { ms.pause(); return; } catch(e){} }
                          v.pause();
                          return;
                        }
                        var btn = document.querySelector('#play-pause-button[aria-label*="Duraklat" i], #play-pause-button[aria-label*="Pause" i], button[aria-label*="Duraklat" i], button[aria-label*="Pause" i]');
                        if (btn) btn.click();
                      } catch(e){}
                    })();
                """.trimIndent()
                mainHandler.post { try { extWebView.evaluateJavascript(js, null) } catch (_: Exception) {} }
            }
            "play" -> {
                val js = """
                    (function(){
                      try {
                        window.__kralExtKeepUntil = Date.now() + 3500;
                        var ms = window.__kralMsHandlers || {};
                        var els = Array.prototype.slice.call(document.querySelectorAll('video,audio'));
                        var v = els.find(function(e){ return !!(e.currentSrc || e.src) && e.readyState >= 1; })
                             || els[0] || null;
                        if (v && v.paused) {
                          if (typeof ms.play === 'function') { try { ms.play(); return; } catch(e){} }
                          v.play().catch(function(){});
                          return;
                        }
                        var btn = document.querySelector('#play-pause-button[aria-label*="Oynat" i], #play-pause-button[aria-label*="Play" i], button[aria-label*="Oynat" i], button[aria-label*="Play" i]');
                        if (btn) btn.click();
                      } catch(e){}
                    })();
                """.trimIndent()
                mainHandler.post { try { extWebView.evaluateJavascript(js, null) } catch (_: Exception) {} }
            }
            "toggle" -> {
                val js = """
                    (function(){
                      try {
                        window.__kralExtKeepUntil = Date.now() + 3500;
                        var els = Array.prototype.slice.call(document.querySelectorAll('video,audio'));
                        var v = els.find(function(e){ return !e.paused && !e.ended && (e.currentSrc || e.readyState >= 2); })
                             || els.find(function(e){ return !!(e.currentSrc || e.src) && e.readyState >= 1; })
                             || els[0] || null;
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

    private fun applyPhoneWebMuteState(mute: Boolean) {
        phoneExtMutedForAa = mute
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
            put("type", BridgeService.guessExtType(url))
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
        BridgeService.markClientBeat("phone")
        lastExtUrl = url
        positionExtHomeBtn(url, extFullscreen)
        if (extVisible && !extFullscreen) {
            extHomeBtn.alpha = 1f
            extHomeBtn.visibility = View.VISIBLE
            extHomeBtn.bringToFront()
        }
        val aaOnline = BridgeService.isAaConnected()
        if (BridgeService.aaAutoSyncEnabled && aaOnline && isExternalPlayableUrl(url) && url != lastSyncedExtUrl) {
            sendExternalUrlToAa(url, extWebView.title ?: "Medya", false)
        }
    }

    override fun onResume() {
        super.onResume()
        BridgeService.phoneExtBgActive = extBgActive
        BridgeService.activeInstance?.onPhoneUiChanged(true, false) ?: run { BridgeService.uiForeground = true }
        startPhoneHeartbeat()
        if (extBgActive) {
            try { extWebView.resumeTimers() } catch (_: Exception) {}
        }
    }
    override fun onPause() {
        BridgeService.phoneExtBgActive = extBgActive
        BridgeService.activeInstance?.onPhoneUiChanged(false, isFinishing) ?: run { BridgeService.uiForeground = false }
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
        } else if (requestCode == UPDATE_DIR_PICKER_REQ_CODE) {
            val uri = data?.data
            if (resultCode == RESULT_OK && uri != null) {
                val label = AppUpdater.savePickedTreeUri(this, uri)
                showToast("İndirme klasörü: $label")
                pushUpdateState(JSONObject().apply {
                    put("phase", "dir_changed")
                    put("dirLabel", label)
                    put("hasCustomDir", true)
                    put("msg", "İndirme konumu kaydedildi: $label")
                })
            }
        }
    }

    private fun pushUpdateState(state: JSONObject) {
        val json = state.toString()
        mainHandler.post {
            if (isDestroyedFlag || !::webView.isInitialized) return@post
            try {
                webView.evaluateJavascript("if(window.onUpdateState){try{window.onUpdateState($json);}catch(e){}}", null)
            } catch (_: Exception) {}
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (extVisible) {
            if (extFullscreen) {
                exitExtFullscreen()
                return
            }
            if (extWebView.canGoBack()) extWebView.goBack()
            else hideExtToBg(goHome = true)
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

    override fun dispatchKeyEvent(event: android.view.KeyEvent): Boolean {
        val code = event.keyCode
        if (code == android.view.KeyEvent.KEYCODE_VOLUME_UP ||
            code == android.view.KeyEvent.KEYCODE_VOLUME_DOWN ||
            code == android.view.KeyEvent.KEYCODE_VOLUME_MUTE
        ) {
            mainHandler.postDelayed({
                try {
                    BridgeService.activeInstance?.let { srv ->
                        BridgeService.notifyVolumeChanged(srv, "phone", forceEmit = true)
                    }
                } catch (_: Exception) {}
            }, 90L)
        }
        return super.dispatchKeyEvent(event)
    }

    override fun onDestroy() {
        BridgeService.phoneExtBgActive = false
        BridgeService.activeInstance?.onPhoneUiChanged(false, true) ?: run { BridgeService.uiForeground = false }
        hostExtCloser = null
        hostExtMediaCtrl = null
        hostExtIsActive = null
        isDestroyedFlag = true
        extBgActive = false
        if (::splashCrest.isInitialized) splashCrest.stopAnim()
        mainHandler.removeCallbacksAndMessages(null)
        try { closeDashcamLive() } catch (_: Exception) {}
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
            if (!BridgeService.isAaConnected() && phoneExtMutedForAa) {
                applyPhoneWebMuteState(false)
            }
            showExtWebUrl(url)
        }

        @JavascriptInterface
        fun extMediaControl(cmd: String) {
            controlExtMedia(cmd)
        }

        @JavascriptInterface
        fun setExtVolume(pct: Int) {
            val clamped = pct.coerceIn(0, 100)
            val volStr = (clamped / 100.0).toString()
            val muteStr = if (clamped == 0) "true" else "false"
            mainHandler.post {
                if (isDestroyedFlag || !::extWebView.isInitialized) return@post
                try {
                    extWebView.evaluateJavascript(
                        "(function(){try{window.__kralExtVol=$volStr;window.__kralExtVolPct=$clamped;window.__kralExtMuted=$muteStr;" +
                            "if(!window.__kralAaMute){" +
                            "document.querySelectorAll('video,audio').forEach(function(e){try{e.volume=window.__kralExtVol;e.muted=window.__kralExtMuted;}catch(ex){}});" +
                            "var mp=document.getElementById('movie_player');if(mp){try{if(typeof mp.setVolume==='function')mp.setVolume(window.__kralExtVolPct);if(window.__kralExtMuted&&typeof mp.mute==='function')mp.mute();else if(!window.__kralExtMuted&&typeof mp.unMute==='function')mp.unMute();}catch(ex){}}" +
                            "var pb=document.querySelector('ytmusic-player-bar');if(pb&&pb.playerApi){try{if(typeof pb.playerApi.setVolume==='function')pb.playerApi.setVolume(window.__kralExtVolPct);if(window.__kralExtMuted&&typeof pb.playerApi.mute==='function')pb.playerApi.mute();else if(!window.__kralExtMuted&&typeof pb.playerApi.unMute==='function')pb.playerApi.unMute();}catch(ex){}}" +
                            "}}catch(e){}})();",
                        null
                    )
                } catch (_: Exception) {}
            }
        }

        @JavascriptInterface
        fun hideExtToBg() {
            this@MainActivity.hideExtToBg()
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

        @JavascriptInterface
        fun getAppVersionJson(): String = AppUpdater.getVersionJson(this@MainActivity)

        @JavascriptInterface
        fun getUpdateDownloadDirLabel(): String = AppUpdater.getSavedDirLabel(this@MainActivity)

        @JavascriptInterface
        fun pickUpdateDownloadDir() {
            mainHandler.post {
                try {
                    val i = Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).apply {
                        addFlags(
                            Intent.FLAG_GRANT_READ_URI_PERMISSION or
                                Intent.FLAG_GRANT_WRITE_URI_PERMISSION or
                                Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION or
                                Intent.FLAG_GRANT_PREFIX_URI_PERMISSION
                        )
                    }
                    startActivityForResult(i, UPDATE_DIR_PICKER_REQ_CODE)
                } catch (_: Exception) {
                    showToast("Dosya yöneticisi açılamadı")
                }
            }
        }

        @JavascriptInterface
        fun clearUpdateDownloadDir() {
            AppUpdater.clearSavedDir(this@MainActivity)
            pushUpdateState(JSONObject().apply {
                put("phase", "dir_changed")
                put("dirLabel", AppUpdater.DEFAULT_DIR_LABEL)
                put("hasCustomDir", false)
                put("msg", "İndirme konumu varsayılana döndürüldü: ${AppUpdater.DEFAULT_DIR_LABEL}")
            })
        }

        @JavascriptInterface
        fun checkAndDownloadUpdate() {
            AppUpdater.checkAndDownloadUpdate(this@MainActivity, forceDownload = false) { pushUpdateState(it) }
        }

        @JavascriptInterface
        fun forceDownloadUpdate() {
            AppUpdater.checkAndDownloadUpdate(this@MainActivity, forceDownload = true) { pushUpdateState(it) }
        }

        @JavascriptInterface
        fun installCachedUpdate() {
            AppUpdater.installCachedApk(this@MainActivity) { pushUpdateState(it) }
        }

        @JavascriptInterface
        fun openDashcamLive(rtspUrl: String, title: String, altRtspUrl: String) {
            mainHandler.post { openDashcamLiveOverlay(rtspUrl, title, altRtspUrl) }
        }

        @JavascriptInterface
        fun closeDashcamLive() {
            mainHandler.post { this@MainActivity.closeDashcamLive() }
        }
    }

    private fun findWifiNetworkForDashcam(): Network? {
        return try {
            val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
            cm.allNetworks.firstOrNull { net ->
                val caps = cm.getNetworkCapabilities(net)
                caps != null && caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)
            }
        } catch (_: Exception) {
            null
        }
    }

    private fun ensureDashcamOverlay() {
        if (dashcamOverlay != null) return
        val d = resources.displayMetrics.density
        fun dp(v: Int) = (v * d).toInt()

        val wrap = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor("#EE05070C"))
            visibility = View.GONE
            isClickable = true
            isFocusable = true
            layoutParams = FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        }
        val sv = SurfaceView(this).apply {
            layoutParams = FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT, Gravity.CENTER)
        }
        val topBar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setBackgroundColor(Color.parseColor("#B80A0F1A"))
            setPadding(dp(14), dp(10), dp(14), dp(10))
            layoutParams = FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.TOP)
        }
        val titleCol = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f)
        }
        val tView = TextView(this).apply {
            text = "📹 Canlı Kamera"
            textSize = 15f
            setTextColor(Color.WHITE)
            setTypeface(typeface, Typeface.BOLD)
        }
        val sView = TextView(this).apply {
            text = "Bağlanıyor..."
            textSize = 11.5f
            setTextColor(Color.parseColor("#94A3B8"))
        }
        titleCol.addView(tView)
        titleCol.addView(sView)

        val swBtn = Button(this).apply {
            text = "🔄 Arka / Ön"
            textSize = 12f
            setTextColor(Color.WHITE)
            setBackgroundColor(Color.parseColor("#1E293B"))
            setPadding(dp(12), dp(6), dp(12), dp(6))
            setOnClickListener {
                if (dashcamAltUrl.isNotBlank()) {
                    val nextUrl = dashcamAltUrl
                    val prevUrl = dashcamCurUrl
                    val nextTitle = if (dashcamCurTitle.contains("Arka", true)) "Ön Kamera (Canlı)" else "Arka Kamera (Canlı)"
                    openDashcamLiveOverlay(nextUrl, nextTitle, prevUrl)
                }
            }
        }
        val closeBtn = Button(this).apply {
            text = "✕ Kapat"
            textSize = 12f
            setTextColor(Color.WHITE)
            setBackgroundColor(Color.parseColor("#991B1B"))
            setPadding(dp(12), dp(6), dp(12), dp(6))
            setOnClickListener { closeDashcamLive() }
        }
        val btnParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply {
            leftMargin = dp(8)
        }
        topBar.addView(titleCol)
        topBar.addView(swBtn, btnParams)
        topBar.addView(closeBtn, btnParams)

        wrap.addView(sv)
        wrap.addView(topBar)
        rootLayout.addView(wrap)

        dashcamOverlay = wrap
        dashcamSurface = sv
        dashcamTitleTxt = tView
        dashcamStatusTxt = sView
        dashcamSwitchBtn = swBtn
    }

    private fun openDashcamLiveOverlay(rtspUrl: String, title: String, altRtspUrl: String) {
        if (rtspUrl.isBlank()) {
            showToast("Canlı RTSP akışı bulunamadı")
            return
        }
        ensureDashcamOverlay()
        dashcamCurUrl = rtspUrl
        dashcamAltUrl = altRtspUrl
        dashcamCurTitle = title.ifBlank { "Canlı Kamera" }
        dashcamTriedUdpFallback = false

        dashcamTitleTxt?.text = "📹 $dashcamCurTitle"
        dashcamStatusTxt?.text = "RTSP bağlanıyor ($rtspUrl)..."
        dashcamSwitchBtn?.visibility = if (altRtspUrl.isNotBlank()) View.VISIBLE else View.GONE
        dashcamOverlay?.visibility = View.VISIBLE

        try {
            val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
            findWifiNetworkForDashcam()?.let { cm.bindProcessToNetwork(it) }
        } catch (_: Exception) {}

        startRtspPlayer(rtspUrl, useTcp = true)
    }

    private fun startRtspPlayer(rtspUrl: String, useTcp: Boolean) {
        try {
            dashcamPlayer?.release()
            dashcamPlayer = null
        } catch (_: Exception) {}

        val player = ExoPlayer.Builder(this).build()
        dashcamPlayer = player
        dashcamSurface?.let { player.setVideoSurfaceView(it) }

        player.addListener(object : Player.Listener {
            override fun onPlaybackStateChanged(playbackState: Int) {
                when (playbackState) {
                    Player.STATE_BUFFERING -> dashcamStatusTxt?.text = "Görüntü yükleniyor (${if (useTcp) "TCP" else "UDP"})..."
                    Player.STATE_READY -> dashcamStatusTxt?.text = "● CANLI YAYIN"
                    Player.STATE_ENDED -> dashcamStatusTxt?.text = "Yayın sonlandı"
                }
            }

            override fun onVideoSizeChanged(videoSize: VideoSize) {
                val sv = dashcamSurface ?: return
                val parent = dashcamOverlay ?: return
                if (videoSize.width <= 0 || videoSize.height <= 0 || parent.width <= 0 || parent.height <= 0) return
                val pw = parent.width.toFloat()
                val ph = parent.height.toFloat()
                val vr = videoSize.width.toFloat() / videoSize.height.toFloat()
                val pr = pw / ph
                val lp = sv.layoutParams as FrameLayout.LayoutParams
                if (vr > pr) {
                    lp.width = pw.toInt()
                    lp.height = (pw / vr).toInt()
                } else {
                    lp.height = ph.toInt()
                    lp.width = (ph * vr).toInt()
                }
                lp.gravity = Gravity.CENTER
                sv.layoutParams = lp
            }

            override fun onPlayerError(error: PlaybackException) {
                if (useTcp && !dashcamTriedUdpFallback) {
                    dashcamTriedUdpFallback = true
                    dashcamStatusTxt?.text = "UDP modu deneniyor..."
                    startRtspPlayer(rtspUrl, useTcp = false)
                } else {
                    dashcamStatusTxt?.text = "Akış açılamadı: ${error.errorCodeName}"
                }
            }
        })

        try {
            val mediaSource = RtspMediaSource.Factory()
                .setForceUseRtpTcp(useTcp)
                .setTimeoutMs(5000L)
                .createMediaSource(MediaItem.fromUri(rtspUrl))
            player.setMediaSource(mediaSource)
            player.prepare()
            player.playWhenReady = true
        } catch (e: Exception) {
            dashcamStatusTxt?.text = "RTSP başlatılamadı: ${e.message ?: "hata"}"
        }
    }

    private fun closeDashcamLive() {
        try {
            dashcamPlayer?.release()
            dashcamPlayer = null
        } catch (_: Exception) {}
        dashcamOverlay?.visibility = View.GONE
        try {
            val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
            cm.bindProcessToNetwork(null)
        } catch (_: Exception) {}
    }
}
