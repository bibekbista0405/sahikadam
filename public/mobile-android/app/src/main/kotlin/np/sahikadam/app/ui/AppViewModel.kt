package np.sahikadam.app.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import np.sahikadam.app.data.Progress
import np.sahikadam.app.data.ProgressStore
import np.sahikadam.app.data.RefreshResult
import np.sahikadam.app.data.RulesRepository
import np.sahikadam.app.data.Service
import np.sahikadam.app.data.ServiceRepository
import np.sahikadam.app.util.Language
import np.sahikadam.app.util.LanguageManager

class AppViewModel(
    private val repo: ServiceRepository,
    private val rules: RulesRepository,
    private val progressStore: ProgressStore,
    private val langManager: LanguageManager,
) : ViewModel() {

    val language: StateFlow<Language> =
        langManager.observe().stateIn(viewModelScope, SharingStarted.Eagerly, Language.English)

    val services: StateFlow<List<Service>?> =
        repo.observeAll().stateIn(viewModelScope, SharingStarted.Eagerly, null)

    val lastFetched: StateFlow<Long?> =
        repo.observeLastFetched().stateIn(viewModelScope, SharingStarted.Eagerly, null)

    val progress: StateFlow<Map<String, Progress>> =
        progressStore.observeAll().stateIn(viewModelScope, SharingStarted.Eagerly, emptyMap())

    private val _refreshing = MutableStateFlow(false)
    val refreshing: StateFlow<Boolean> = _refreshing.asStateFlow()

    private val _lastResult = MutableStateFlow<RefreshResult?>(null)
    val lastResult: StateFlow<RefreshResult?> = _lastResult.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        if (_refreshing.value) return
        viewModelScope.launch {
            _refreshing.value = true
            _lastResult.value = repo.refresh()
            rules.refresh()
            _refreshing.value = false
        }
    }

    fun toggleLanguage() = viewModelScope.launch { langManager.toggle(language.value) }
    fun toggleDoc(serviceId: String, docKey: String) = viewModelScope.launch { progressStore.toggle(serviceId, docKey) }
    fun setApplied(serviceId: String, applied: Boolean) = viewModelScope.launch { progressStore.setApplied(serviceId, applied) }
    fun clearProgress(serviceId: String) = viewModelScope.launch { progressStore.clear(serviceId) }
    fun clearAllProgress() = viewModelScope.launch { progressStore.clearAll() }
}

class AppViewModelFactory(
    private val repo: ServiceRepository,
    private val rules: RulesRepository,
    private val progress: ProgressStore,
    private val langManager: LanguageManager,
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : ViewModel> create(modelClass: Class<T>): T =
        AppViewModel(repo, rules, progress, langManager) as T
}
