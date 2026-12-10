package np.sahikadam.app.service

import android.accessibilityservice.AccessibilityService
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityWindowInfo

sealed interface ScanResult {
    data object ServiceOff : ScanResult
    data object NoBrowser : ScanResult
    data class Fields(val fields: List<ScannedField>) : ScanResult
}

// Does no work on its own: it remembers which browser was last in front and
// reads that window only when the overlay calls scanNow().
class FormAccessibilityService : AccessibilityService() {

    @Volatile private var lastBrowser: String? = null

    override fun onServiceConnected() {
        instance = this
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        // The config limits events to browser packages.
        if (event?.eventType == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) {
            event.packageName?.toString()?.let { lastBrowser = it }
        }
    }

    override fun onInterrupt() = Unit

    override fun onDestroy() {
        if (instance === this) instance = null
        super.onDestroy()
    }

    private fun scanNowInternal(): ScanResult {
        val appWindows = runCatching { windows }.getOrNull().orEmpty()
            .filter { it.type == AccessibilityWindowInfo.TYPE_APPLICATION }
        val preferred = lastBrowser
        val candidates = appWindows.mapNotNull { w ->
            val root = w.root ?: return@mapNotNull null
            val pkg = root.packageName?.toString()
            if (pkg != null && pkg in BROWSERS) pkg to root else null
        }
        val (pkg, root) = candidates.firstOrNull { it.first == preferred } ?: candidates.firstOrNull() ?: return ScanResult.NoBrowser
        return ScanResult.Fields(FormScanner.scan(root, pkg))
    }

    companion object {
        @Volatile private var instance: FormAccessibilityService? = null

        // Keep in sync with android:packageNames in accessibility_service_config.xml.
        val BROWSERS = setOf(
            "com.android.chrome", "com.chrome.beta", "com.chrome.dev",
            "org.mozilla.firefox", "org.mozilla.firefox_beta",
            "com.microsoft.emmx", "com.brave.browser", "com.opera.browser", "com.opera.mini.native",
            "com.sec.android.app.sbrowser", "com.vivaldi.browser", "com.duckduckgo.mobile.android",
            "com.kiwibrowser.browser", "com.mi.globalbrowser",
        )

        fun scanNow(): ScanResult = instance?.scanNowInternal() ?: ScanResult.ServiceOff
    }
}
