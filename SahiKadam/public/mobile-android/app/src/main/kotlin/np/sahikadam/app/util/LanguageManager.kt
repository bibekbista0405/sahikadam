package np.sahikadam.app.util

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

enum class Language(val code: String, val label: String, val otherLabel: String) {
    English("en", "English", "नेपाली"),
    Nepali("ne", "नेपाली", "English");

    companion object {
        fun fromCode(code: String?): Language =
            entries.firstOrNull { it.code == code } ?: English

        fun toggle(current: Language): Language =
            if (current == English) Nepali else English
    }
}

private val Context.dataStore: DataStore<Preferences> by preferencesDataStore("settings")
private val LANG_KEY = stringPreferencesKey("language")

class LanguageManager(private val context: Context) {
    fun observe(): Flow<Language> =
        context.dataStore.data.map { prefs -> Language.fromCode(prefs[LANG_KEY]) }

    suspend fun set(language: Language) {
        context.dataStore.edit { it[LANG_KEY] = language.code }
    }

    suspend fun toggle(current: Language) {
        set(Language.toggle(current))
    }
}
