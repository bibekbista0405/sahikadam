package np.sahikadam.app.rules

import kotlinx.serialization.Serializable

// Mirrors src/lib/rules on the web: same JSON, same first-match-wins order.

@Serializable
data class RuleDefDto(
    val key: String,
    val include: String,
    val exclude: String? = null,
    val titleEn: String,
    val titleNe: String,
    val explanationEn: String,
    val explanationNe: String,
    val exampleEn: String? = null,
    val exampleNe: String? = null,
    val checksEn: List<String> = emptyList(),
    val checksNe: List<String> = emptyList(),
    val order: Int,
)

@Serializable
data class RuleSetDto(val version: String, val source: String = "builtin", val rules: List<RuleDefDto>)

class CompiledRules(val version: String, private val rules: List<Triple<RuleDefDto, Regex, Regex?>>, val fallback: RuleDefDto) {

    fun classify(label: String, kind: String): RuleDefDto {
        val text = label.replace(Regex("\\s+"), " ").trim()
        if (text.isNotEmpty()) {
            for ((def, include, exclude) in rules) {
                if (include.containsMatchIn(text) && (exclude == null || !exclude.containsMatchIn(text))) return def
            }
        }
        val byKind = when (kind.lowercase()) {
            "email", "tel" -> "contact"
            "date" -> "date"
            "file" -> "document"
            else -> null
        }
        return rules.firstOrNull { it.first.key == byKind }?.first ?: fallback
    }

    companion object {
        private const val MAX_PATTERN = 500

        private fun compile(source: String?): Regex? {
            if (source.isNullOrEmpty() || source.length > MAX_PATTERN) return null
            return runCatching { Regex(source, setOf(RegexOption.IGNORE_CASE)) }.getOrNull()
        }

        fun from(set: RuleSetDto): CompiledRules {
            val sorted = set.rules.sortedBy { it.order }
            val fallback = sorted.firstOrNull { it.key == "other" } ?: RuleDefDto(
                key = "other", include = "", titleEn = "Other information", titleNe = "अन्य विवरण",
                explanationEn = "Read the help text next to this field before you fill it in.",
                explanationNe = "भर्नुअघि यस फाँटको छेउको निर्देशन पढ्नुहोस्।", order = 99,
            )
            val compiled = sorted.filter { it.key != "other" }.mapNotNull { def ->
                compile(def.include)?.let { Triple(def, it, compile(def.exclude)) }
            }
            return CompiledRules(set.version, compiled, fallback)
        }
    }
}
