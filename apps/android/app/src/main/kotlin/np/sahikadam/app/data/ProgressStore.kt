package np.sahikadam.app.data

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringSetPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

data class Progress(val ticked: Set<String> = emptySet(), val applied: Boolean = false)

private val Context.progressStore: DataStore<Preferences> by preferencesDataStore("progress")

// Which documents are ticked and whether the person applied, per service.
// Stored on the device only; never form values.
class ProgressStore(private val context: Context) {
    private fun docsKey(id: String) = stringSetPreferencesKey("docs:$id")
    private fun appliedKey(id: String) = booleanPreferencesKey("applied:$id")

    fun observeAll(): Flow<Map<String, Progress>> = context.progressStore.data.map { prefs ->
        val out = mutableMapOf<String, Progress>()
        for ((k, v) in prefs.asMap()) {
            val name = k.name
            when {
                name.startsWith("docs:") -> {
                    val id = name.removePrefix("docs:")
                    @Suppress("UNCHECKED_CAST")
                    out[id] = (out[id] ?: Progress()).copy(ticked = v as Set<String>)
                }
                name.startsWith("applied:") -> {
                    val id = name.removePrefix("applied:")
                    out[id] = (out[id] ?: Progress()).copy(applied = v as Boolean)
                }
            }
        }
        out
    }

    suspend fun toggle(id: String, docKey: String) {
        context.progressStore.edit { p ->
            val cur = p[docsKey(id)] ?: emptySet()
            p[docsKey(id)] = if (docKey in cur) cur - docKey else cur + docKey
        }
    }

    suspend fun setApplied(id: String, applied: Boolean) {
        context.progressStore.edit { it[appliedKey(id)] = applied }
    }

    suspend fun clear(id: String) {
        context.progressStore.edit {
            it.remove(docsKey(id))
            it.remove(appliedKey(id))
        }
    }

    suspend fun clearAll() {
        context.progressStore.edit { it.clear() }
    }
}
