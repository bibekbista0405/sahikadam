package np.sahikadam.app.service

// Pure helpers for turning accessibility metadata into field descriptions.
// No Android types here so they can be unit-tested on the JVM.
object FieldText {
    private const val MAX_LABEL = 120

    /** Trims, collapses whitespace, strips trailing required markers. Returns label and whether it was marked required. */
    fun cleanLabel(raw: CharSequence?): Pair<String, Boolean> {
        val s = raw?.toString()?.replace(Regex("\\s+"), " ")?.trim().orEmpty()
        val required = s.endsWith("*") || s.startsWith("*")
        val label = s.trim('*', ' ', ':').take(MAX_LABEL)
        return label to required
    }

    // android.text.InputType constants, duplicated to keep this class JVM-only.
    private const val TYPE_MASK_CLASS = 0x0000000f
    private const val TYPE_MASK_VARIATION = 0x00000ff0
    private const val TYPE_MASK_FLAGS = 0x00fff000
    private const val CLASS_TEXT = 0x1
    private const val CLASS_NUMBER = 0x2
    private const val CLASS_PHONE = 0x3
    private const val CLASS_DATETIME = 0x4
    private const val VAR_EMAIL = 0x20
    private const val VAR_WEB_EMAIL = 0xd0
    private const val VAR_PASSWORD = 0x80
    private const val VAR_WEB_PASSWORD = 0xe0
    private const val VAR_VISIBLE_PASSWORD = 0x90
    private const val NUM_VAR_PASSWORD = 0x10
    private const val FLAG_MULTI_LINE = 0x20000

    fun isPasswordInput(inputType: Int): Boolean {
        val cls = inputType and TYPE_MASK_CLASS
        val v = inputType and TYPE_MASK_VARIATION
        return (cls == CLASS_TEXT && (v == VAR_PASSWORD || v == VAR_WEB_PASSWORD || v == VAR_VISIBLE_PASSWORD)) ||
            (cls == CLASS_NUMBER && v == NUM_VAR_PASSWORD)
    }

    fun kindFor(inputType: Int, className: String?): String {
        if (className != null && className.endsWith("Spinner")) return "dropdown"
        return when (inputType and TYPE_MASK_CLASS) {
            CLASS_PHONE -> "tel"
            CLASS_DATETIME -> "date"
            CLASS_NUMBER -> "number"
            CLASS_TEXT -> when {
                (inputType and TYPE_MASK_VARIATION).let { it == VAR_EMAIL || it == VAR_WEB_EMAIL } -> "email"
                (inputType and TYPE_MASK_FLAGS) and FLAG_MULTI_LINE != 0 -> "textarea"
                else -> "text"
            }
            else -> "text"
        }
    }

    private val SENSITIVE = Regex("\\b(password|passcode|otp|one[-\\s]?time|pin|cvv|secret)\\b|पासवर्ड|ओटिपी|ओटीपी", RegexOption.IGNORE_CASE)

    fun isSensitiveLabel(label: String): Boolean = SENSITIVE.containsMatchIn(label)
}
