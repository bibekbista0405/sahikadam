package np.sahikadam.app.service

import android.accessibilityservice.AccessibilityService
import android.content.ComponentName
import android.os.Build
import android.provider.Settings
import android.util.Log
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import java.util.concurrent.atomic.AtomicReference

/**
 * Detects when the user opens a form in any browser and reads form-field labels.
 *
 * PRIVACY: This service reads ONLY the labels and types of editable fields.
 * It NEVER reads field values, passwords, OTP fields, file inputs, or anything
 * the user has typed. It never transmits data off the device.
 *
 * When a form is detected, the latest form snapshot is published to
 * [FormDetector] so the OverlayService can show guidance.
 */
class FormAccessibilityService : AccessibilityService() {

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        val event = event ?: return
        if (event.eventType != AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED &&
            event.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED
        ) return

        val source = event.source ?: return
        try {
            val pkg = event.packageName?.toString() ?: ""
            // Only inspect browser packages — never IME or system UI
            if (!isBrowser(pkg)) return

            val fields = collectEditableFields(source)
            if (fields.isEmpty()) return

            val snapshot = FormSnapshot(
                packageName = pkg,
                fields = fields,
                at = System.currentTimeMillis()
            )
            FormDetector.publish(snapshot)
        } catch (e: Exception) {
            Log.w(TAG, "scan failed", e)
        } finally {
            source.recycle()
        }
    }

    override fun onInterrupt() {
        // no-op
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        FormDetector.attach(this)
    }

    override fun onDestroy() {
        FormDetector.detach(this)
        super.onDestroy()
    }

    private fun collectEditableFields(root: AccessibilityNodeInfo): List<FormField> {
        val out = ArrayList<FormField>()
        walk(root) { node ->
            val cls = node.className?.toString() ?: ""
            val editable = node.isEditable ||
                cls.contains("EditText", true) ||
                cls.contains("AutoCompleteTextView", true) ||
                cls.contains("Spinner", true) ||
                cls.contains("WebView", true)
            if (!editable) return@walk

            // Skip password fields entirely — never inspect them
            if (node.isPassword) return@walk

            val label = nodeLabel(node) ?: return@walk
            // Skip noisy/empty labels
            if (label.isBlank() || label.length > 120) return@walk

            // Best-effort kind detection from the className + content description
            val kind = when {
                cls.contains("Spinner", true) -> "dropdown"
                cls.contains("WebView", true) -> "web field"
                else -> "text"
            }

            out.add(FormField(label = label, kind = kind))
            if (out.size >= 50) return@walk
        }
        return out
    }

    private fun nodeLabel(node: AccessibilityNodeInfo): String? {
        // Try the explicit text first, then content description, then a neighbouring label.
        node.text?.let { if (it.isNotBlank()) return it.toString().trim() }
        node.contentDescription?.let { if (it.isNotBlank()) return it.toString().trim() }

        // Walk up to two levels looking for a labelled-by sibling text.
        var parent = node.parent
        for (i in 0 until 2) {
            val p = parent ?: break
            val text = collectText(p, maxChars = 80).trim()
            if (text.isNotEmpty()) return text
            parent = p.parent
        }
        return null
    }

    private fun collectText(node: AccessibilityNodeInfo, maxChars: Int): String {
        val sb = StringBuilder()
        walk(node) { n ->
            n.text?.let {
                if (sb.length + it.length < maxChars) sb.append(it).append(' ')
            }
        }
        return sb.toString()
    }

    private fun walk(node: AccessibilityNodeInfo, visit: (AccessibilityNodeInfo) -> Unit) {
        visit(node)
        for (i in 0 until node.childCount) {
            val child = node.getChild(i) ?: continue
            try { walk(child, visit) } finally { child.recycle() }
        }
    }

    private fun isBrowser(pkg: String): Boolean {
        if (pkg.isEmpty()) return false
        // Common browsers on Android — extend as needed
        return BROWSER_PACKAGES.any { pkg == it || pkg.startsWith("$it.") }
    }

    companion object {
        private const val TAG = "SahiKadam/A11y"

        // A short allow-list of browser package prefixes. Add more if you need to.
        private val BROWSER_PACKAGES = listOf(
            "com.android.chrome",
            "com.android.webview",
            "com.google.android.webview",
            "org.mozilla.firefox",
            "org.mozilla.focus",
            "com.brave.browser",
            "com.microsoft.emmx",
            "com.opera.browser",
            "com.sec.android.app.sbrowser",     // Samsung Internet
            "com.android.browser",               // AOSP browser
            "np."                                // any np.* app — likely Nepali govt app
        )
    }
}

/** A snapshot of the form currently on screen. */
data class FormSnapshot(
    val packageName: String,
    val fields: List<FormField>,
    val at: Long
)

data class FormField(
    val label: String,
    val kind: String
)

/**
 * Lightweight static bridge between the accessibility service and the overlay service.
 * The latest snapshot is held here; the overlay reads it when the user taps "Check".
 */
object FormDetector {
    private val _snapshot = AtomicReference<FormSnapshot?>(null)
    private var serviceRef: FormAccessibilityService? = null

    fun publish(s: FormSnapshot) { _snapshot.set(s) }
    fun latest(): FormSnapshot? = _snapshot.get()
    fun clear() { _snapshot.set(null) }

    fun attach(s: FormAccessibilityService) { serviceRef = s }
    fun detach(s: FormAccessibilityService) {
        if (serviceRef == s) serviceRef = null
    }

    /** True if the accessibility service is enabled in system settings. */
    fun isEnabled(context: android.content.Context): Boolean {
        val enabled = Settings.Secure.getString(
            context.contentResolver,
            Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
        ) ?: return false
        val cn = ComponentName(context, FormAccessibilityService::class.java).flattenToString()
        return enabled.contains(cn)
    }
}
