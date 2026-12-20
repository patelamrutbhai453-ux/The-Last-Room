package com.thelastroom.game

import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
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

    // Ensure WebView remote debugging is disabled in all builds
    WebView.setWebContentsDebuggingEnabled(false)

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
        allowFileAccess = false
        allowContentAccess = false
        @Suppress("DEPRECATION")
        allowFileAccessFromFileURLs = false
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
          val uri = request?.url ?: return true
          val url = uri.toString()
          if (url.startsWith("file:///android_asset/")) {
            return false
          }

          val scheme = uri.scheme?.lowercase() ?: return true
          val host = uri.host?.lowercase() ?: ""

          // Allow official Razorpay HTTPS checkout pages inside the WebView
          if (
            scheme == "https" &&
            (host == "checkout.razorpay.com" ||
              host == "api.razorpay.com" ||
              host.endsWith(".razorpay.com"))
          ) {
            return false
          }

          // Launch verified UPI payment app intents externally when triggered by Razorpay Checkout
          if (scheme in setOf("upi", "tez", "phonepe", "paytmmp", "bhim")) {
            return try {
              val intent = Intent(Intent.ACTION_VIEW, uri).apply {
                addCategory(Intent.CATEGORY_BROWSABLE)
              }
              if (intent.resolveActivity(packageManager) != null) {
                startActivity(intent)
              } else {
                Toast.makeText(
                  this@MainActivity,
                  "No UPI app found to handle this payment.",
                  Toast.LENGTH_SHORT,
                ).show()
              }
              true
            } catch (_: ActivityNotFoundException) {
              Toast.makeText(
                this@MainActivity,
                "No UPI app found to handle this payment.",
                Toast.LENGTH_SHORT,
              ).show()
              true
            } catch (_: Exception) {
              true
            }
          }

          // Block all other external or unexpected navigation targets
          return true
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
