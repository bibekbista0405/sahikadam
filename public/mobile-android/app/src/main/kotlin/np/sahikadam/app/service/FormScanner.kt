package np.sahikadam.app.service

import android.view.accessibility.AccessibilityNodeInfo

data class ScannedField(val id: Int, val label: String, val kind: String, val required: Boolean)

// Walks one browser window and describes its form fields.
//
// Privacy invariant: the text of an editable node or a dropdown is never read,
// because for those nodes it is the person's input. Labels come only from
// hints, accessibility labels and non-editable neighbouring text.
object FormScanner {
    private const val MAX_NODES = 4000
    private const val MAX_FIELDS = 60

    fun scan(root: AccessibilityNodeInfo, browserPackage: String): List<ScannedField> {
        val out = ArrayList<ScannedField>()
        val stack = ArrayDeque<AccessibilityNodeInfo>()
        val nativeIdPrefix = "$browserPackage:id/"
        stack.addLast(root)
        var visited = 0
        while (stack.isNotEmpty() && visited < MAX_NODES && out.size < MAX_FIELDS) {
            val node = stack.removeLast()
            visited++
            try {
                if (!node.isVisibleToUser) continue
                // Native browser UI (address bar, find-in-page) has the browser's own resource ids.
                val isBrowserChrome = node.viewIdResourceName?.startsWith(nativeIdPrefix) == true
                if (!isBrowserChrome && isFormField(node)) {
                    describe(node, out.size)?.let { out.add(it) }
                    continue
                }
                for (i in node.childCount - 1 downTo 0) node.getChild(i)?.let { stack.addLast(it) }
            } finally {
                if (node !== root) recycleCompat(node)
            }
        }
        stack.forEach { if (it !== root) recycleCompat(it) }
        return out
    }

    private fun isFormField(n: AccessibilityNodeInfo): Boolean =
        n.isEditable || n.className?.toString()?.endsWith("Spinner") == true

    private fun describe(n: AccessibilityNodeInfo, id: Int): ScannedField? {
        if (n.isPassword || FieldText.isPasswordInput(n.inputType)) return null
        val raw = labelFor(n) ?: return ScannedField(id, "", FieldText.kindFor(n.inputType, n.className?.toString()), false)
        val (label, starred) = FieldText.cleanLabel(raw)
        if (FieldText.isSensitiveLabel(label)) return null
        return ScannedField(id, label, FieldText.kindFor(n.inputType, n.className?.toString()), starred)
    }

    private fun labelFor(n: AccessibilityNodeInfo): CharSequence? {
        n.hintText?.takeIf { it.isNotBlank() }?.let { return it }
        n.labeledBy?.let { l ->
            try {
                if (!l.isEditable && !l.text.isNullOrBlank()) return l.text
            } finally {
                recycleCompat(l)
            }
        }
        n.contentDescription?.takeIf { it.isNotBlank() }?.let { return it }
        return previousSiblingText(n)
    }

    // The nearest earlier non-editable sibling with text, e.g. a <label> before an <input>.
    private fun previousSiblingText(n: AccessibilityNodeInfo): CharSequence? {
        val parent = n.parent ?: return null
        try {
            var index = -1
            for (i in 0 until parent.childCount) {
                val c = parent.getChild(i) ?: continue
                val same = c == n
                recycleCompat(c)
                if (same) { index = i; break }
            }
            for (i in index - 1 downTo maxOf(0, index - 2)) {
                val c = parent.getChild(i) ?: continue
                try {
                    if (!c.isEditable && c.className?.toString()?.endsWith("Spinner") != true && !c.text.isNullOrBlank()) return c.text.toString()
                } finally {
                    recycleCompat(c)
                }
            }
            return null
        } finally {
            recycleCompat(parent)
        }
    }

    @Suppress("DEPRECATION")
    private fun recycleCompat(n: AccessibilityNodeInfo) {
        if (android.os.Build.VERSION.SDK_INT < 33) runCatching { n.recycle() }
    }
}
