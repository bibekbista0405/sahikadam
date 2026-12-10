package np.sahikadam.app.service

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.PixelFormat
import android.os.Build
import android.view.Gravity
import android.view.WindowManager
import androidx.compose.runtime.mutableStateOf
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.platform.ViewCompositionStrategy
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import androidx.lifecycle.LifecycleService
import androidx.lifecycle.ViewModelStore
import androidx.lifecycle.ViewModelStoreOwner
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.setViewTreeLifecycleOwner
import androidx.lifecycle.setViewTreeViewModelStoreOwner
import androidx.savedstate.SavedStateRegistry
import androidx.savedstate.SavedStateRegistryController
import androidx.savedstate.SavedStateRegistryOwner
import androidx.savedstate.setViewTreeSavedStateRegistryOwner
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import np.sahikadam.app.R
import np.sahikadam.app.SahiKadamApp
import np.sahikadam.app.util.Language
import np.sahikadam.app.util.Permissions

// Hosts the floating helper. A ComposeView in a WindowManager window needs a
// lifecycle, saved-state and view-model owner set on its view tree; this
// service provides all three.
class OverlayService : LifecycleService(), SavedStateRegistryOwner, ViewModelStoreOwner {

    private val savedStateController = SavedStateRegistryController.create(this)
    override val savedStateRegistry: SavedStateRegistry get() = savedStateController.savedStateRegistry
    override val viewModelStore = ViewModelStore()

    private lateinit var wm: WindowManager
    private var view: ComposeView? = null
    private lateinit var params: WindowManager.LayoutParams

    private val state = OverlayState()

    override fun onCreate() {
        savedStateController.performAttach()
        savedStateController.performRestore(null)
        super.onCreate()
        wm = getSystemService(WINDOW_SERVICE) as WindowManager
        val app = application as SahiKadamApp
        lifecycleScope.launch { app.langManager.observe().collect { state.lang.value = it } }
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        super.onStartCommand(intent, flags, startId)
        if (intent?.action == ACTION_STOP || !Permissions.canDrawOverlays(this)) {
            stopSelf()
            return START_NOT_STICKY
        }
        startInForeground()
        if (view == null) addOverlay()
        return START_NOT_STICKY
    }

    private fun startInForeground() {
        val nm = getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(
            NotificationChannel(CHANNEL, getString(R.string.overlay_channel_name), NotificationManager.IMPORTANCE_LOW)
                .apply { description = getString(R.string.overlay_channel_desc) }
        )
        val stop = PendingIntent.getService(
            this, 0, Intent(this, OverlayService::class.java).setAction(ACTION_STOP),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )
        val notification: Notification = NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(getString(R.string.overlay_notification_title))
            .setContentText(getString(R.string.overlay_notification_text))
            .setContentIntent(stop)
            .setOngoing(true)
            .build()
        val type = if (Build.VERSION.SDK_INT >= 34) ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE else 0
        ServiceCompat.startForeground(this, NOTIFICATION_ID, notification, type)
    }

    private fun bubbleParams() = WindowManager.LayoutParams(
        WindowManager.LayoutParams.WRAP_CONTENT,
        WindowManager.LayoutParams.WRAP_CONTENT,
        WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
        PixelFormat.TRANSLUCENT,
    ).apply {
        gravity = Gravity.TOP or Gravity.START
        x = resources.displayMetrics.widthPixels - (88 * resources.displayMetrics.density).toInt()
        y = (resources.displayMetrics.heightPixels * 0.55f).toInt()
    }

    // The panel stays non-focusable so the browser remains the active window
    // and keeps the keyboard.
    private fun panelParams() = WindowManager.LayoutParams(
        WindowManager.LayoutParams.MATCH_PARENT,
        (resources.displayMetrics.heightPixels * 0.62f).toInt(),
        WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
        PixelFormat.TRANSLUCENT,
    ).apply { gravity = Gravity.BOTTOM }

    private fun addOverlay() {
        params = bubbleParams()
        val v = ComposeView(this).apply {
            setViewTreeLifecycleOwner(this@OverlayService)
            setViewTreeSavedStateRegistryOwner(this@OverlayService)
            setViewTreeViewModelStoreOwner(this@OverlayService)
            setViewCompositionStrategy(ViewCompositionStrategy.DisposeOnDetachedFromWindow)
            setContent {
                OverlayRoot(
                    state = state,
                    onDrag = ::moveBubble,
                    onExpand = { setExpanded(true) },
                    onCollapse = { setExpanded(false) },
                    onStop = { stopSelf() },
                    onScan = ::scan,
                    onOpenAccessibility = { Permissions.openAccessibilitySettings(this@OverlayService) },
                )
            }
        }
        wm.addView(v, params)
        view = v
    }

    private fun moveBubble(dx: Float, dy: Float) {
        val v = view ?: return
        if (state.expanded.value) return
        val dm = resources.displayMetrics
        params.x = (params.x + dx.toInt()).coerceIn(0, dm.widthPixels - v.width.coerceAtLeast(1))
        params.y = (params.y + dy.toInt()).coerceIn(0, dm.heightPixels - v.height.coerceAtLeast(1))
        runCatching { wm.updateViewLayout(v, params) }
    }

    private var bubbleX = 0
    private var bubbleY = 0

    private fun setExpanded(expanded: Boolean) {
        val v = view ?: return
        if (expanded == state.expanded.value) return
        if (expanded) {
            bubbleX = params.x
            bubbleY = params.y
            params = panelParams()
        } else {
            params = bubbleParams().apply { x = bubbleX; y = bubbleY }
        }
        state.expanded.value = expanded
        runCatching { wm.updateViewLayout(v, params) }
    }

    private fun scan() {
        if (state.scanning.value) return
        state.scanning.value = true
        lifecycleScope.launch {
            val rules = (application as SahiKadamApp).rules.get()
            val result = withContext(Dispatchers.Default) { FormAccessibilityService.scanNow() }
            state.result.value = when (result) {
                ScanResult.ServiceOff -> OverlayResult.NeedsAccessibility
                ScanResult.NoBrowser -> OverlayResult.NoBrowser
                is ScanResult.Fields ->
                    if (result.fields.isEmpty()) OverlayResult.NoFields
                    else OverlayResult.Fields(result.fields.map { f -> f to rules.classify(f.label, f.kind) })
            }
            state.scanning.value = false
        }
    }

    override fun onDestroy() {
        view?.let { runCatching { wm.removeViewImmediate(it) } }
        view = null
        viewModelStore.clear()
        super.onDestroy()
    }

    companion object {
        private const val CHANNEL = "sahikadam_overlay"
        private const val NOTIFICATION_ID = 1001
        private const val ACTION_STOP = "np.sahikadam.app.STOP_OVERLAY"

        fun start(context: Context) {
            ContextCompat.startForegroundService(context, Intent(context, OverlayService::class.java))
        }
    }
}

class OverlayState {
    val lang = mutableStateOf(Language.English)
    val expanded = mutableStateOf(false)
    val scanning = mutableStateOf(false)
    val result = mutableStateOf<OverlayResult?>(null)
}

sealed interface OverlayResult {
    data object NeedsAccessibility : OverlayResult
    data object NoBrowser : OverlayResult
    data object NoFields : OverlayResult
    data class Fields(val items: List<Pair<ScannedField, np.sahikadam.app.rules.RuleDefDto>>) : OverlayResult
}
