package np.sahikadam.app.data

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import np.sahikadam.app.rules.CompiledRules
import np.sahikadam.app.rules.RuleSetDto
import java.io.File

// Rule set used by the overlay: server copy when it was fetched, otherwise the
// copy bundled in assets/rules.json (exported from the web app).
class RulesRepository(private val context: Context) {
    private val cacheFile = File(context.filesDir, "rules.json")
    @Volatile private var current: CompiledRules? = null

    suspend fun get(): CompiledRules = current ?: withContext(Dispatchers.IO) {
        val set = readCache() ?: readBundled()
        CompiledRules.from(set).also { current = it }
    }

    suspend fun refresh() = withContext(Dispatchers.IO) {
        val api = Api.client ?: return@withContext
        val set = runCatching { api.rules() }.getOrNull() ?: return@withContext
        if (set.rules.isEmpty()) return@withContext
        runCatching { cacheFile.writeText(AppJson.encodeToString(RuleSetDto.serializer(), set)) }
        current = CompiledRules.from(set)
    }

    private fun readCache(): RuleSetDto? = runCatching {
        if (!cacheFile.exists()) null else AppJson.decodeFromString(RuleSetDto.serializer(), cacheFile.readText())
    }.getOrNull()

    private fun readBundled(): RuleSetDto =
        context.assets.open("rules.json").bufferedReader().use { AppJson.decodeFromString(RuleSetDto.serializer(), it.readText()) }
}
