package com.example

import android.annotation.SuppressLint
import android.graphics.Color
import android.os.Bundle
import android.view.View
import android.view.ViewGroup
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

class MainActivity : ComponentActivity() {
  private var gameWebView: WebView? = null
  private var lastBackPressMs: Long = 0L

  @SuppressLint("SetJavaScriptEnabled")
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    val darkBarColor = Color.parseColor("#090d14")
    enableEdgeToEdge(
      statusBarStyle = SystemBarStyle.dark(darkBarColor),
      navigationBarStyle = SystemBarStyle.dark(darkBarColor),
    )

    val rootContainer = FrameLayout(this).apply {
      layoutParams = ViewGroup.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.MATCH_PARENT,
      )
      setBackgroundColor(darkBarColor)
    }

    val webView = WebView(this).apply {
      layoutParams = FrameLayout.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.MATCH_PARENT,
      )
      setBackgroundColor(darkBarColor)
      setLayerType(View.LAYER_TYPE_HARDWARE, null)
      isVerticalScrollBarEnabled = false
      isHorizontalScrollBarEnabled = false
      overScrollMode = View.OVER_SCROLL_NEVER

      settings.apply {
        javaScriptEnabled = true
        domStorageEnabled = true
        @Suppress("DEPRECATION")
        databaseEnabled = true
        allowFileAccess = true
        allowContentAccess = true
        @Suppress("DEPRECATION")
        allowFileAccessFromFileURLs = true
        @Suppress("DEPRECATION")
        allowUniversalAccessFromFileURLs = false
        mediaPlaybackRequiresUserGesture = false
        useWideViewPort = true
        loadWithOverviewMode = true
        setSupportZoom(false)
        builtInZoomControls = false
        displayZoomControls = false
        cacheMode = WebSettings.LOAD_DEFAULT
        mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
        textZoom = 100
      }

      webChromeClient = WebChromeClient()
      webViewClient = object : WebViewClient() {
        override fun shouldOverrideUrlLoading(
          view: WebView?,
          request: WebResourceRequest?,
        ): Boolean {
          val url = request?.url?.toString() ?: return true
          return !url.startsWith("file:///android_asset/")
        }
      }
    }

    rootContainer.addView(webView)

    ViewCompat.setOnApplyWindowInsetsListener(rootContainer) { view, windowInsets ->
      val bars = windowInsets.getInsets(WindowInsetsCompat.Type.systemBars())
      view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
      WindowInsetsCompat.CONSUMED
    }

    WindowInsetsControllerCompat(window, rootContainer).apply {
      isAppearanceLightStatusBars = false
      isAppearanceLightNavigationBars = false
    }

    setContentView(rootContainer)
    gameWebView = webView

    if (savedInstanceState != null) {
      webView.restoreState(savedInstanceState)
    } else {
      webView.loadUrl("file:///android_asset/index.html")
    }

    onBackPressedDispatcher.addCallback(
      this,
      object : OnBackPressedCallback(true) {
        override fun handleOnBackPressed() {
          val wv = gameWebView
          if (wv != null && wv.canGoBack()) {
            wv.goBack()
            return
          }

          // Dispatch Escape inside the game to pause / close overlays smoothly
          wv?.evaluateJavascript(
            "window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape', bubbles: true }));",
            null,
          )

          val now = System.currentTimeMillis()
          if (now - lastBackPressMs < 2000L) {
            finish()
          } else {
            lastBackPressMs = now
            Toast.makeText(
              this@MainActivity,
              "Press back again to exit THE LAST ROOM",
              Toast.LENGTH_SHORT,
            ).show()
          }
        }
      },
    )
  }

  override fun onSaveInstanceState(outState: Bundle) {
    super.onSaveInstanceState(outState)
    gameWebView?.saveState(outState)
  }

  override fun onResume() {
    super.onResume()
    gameWebView?.onResume()
    gameWebView?.resumeTimers()
  }

  override fun onPause() {
    gameWebView?.evaluateJavascript(
      "window.dispatchEvent(new Event('blur'));",
      null,
    )
    gameWebView?.onPause()
    gameWebView?.pauseTimers()
    super.onPause()
  }

  override fun onDestroy() {
    gameWebView?.apply {
      stopLoading()
      loadUrl("about:blank")
      clearHistory()
      removeAllViews()
      destroy()
    }
    gameWebView = null
    super.onDestroy()
  }
}
