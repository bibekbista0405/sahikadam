package np.sahikadam.app.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import np.sahikadam.app.data.Service
import np.sahikadam.app.data.ServiceRepository
import np.sahikadam.app.util.Language
import np.sahikadam.app.util.LanguageManager

data class HomeUiState(
    val loading: Boolean = false,
    val refreshing: Boolean = false,
    val error: Boolean = false,
    val services: List<Service> = emptyList()
)

class AppViewModel(
    private val repo: ServiceRepository,
    private val langManager: LanguageManager
) : ViewModel() {

    val language: StateFlow<Language> = langManager.observe()
        .stateIn(viewModelScope, SharingStarted.Eagerly, Language.English)

    val homeState: StateFlow<HomeUiState> = combine(
        repo.observeAll(),
        MutableStateFlow(false)
    ) { services, _ ->
        HomeUiState(services = services)
    }.stateIn(viewModelScope, SharingStarted.Eagerly, HomeUiState())

    private val _refreshing = MutableStateFlow(false)
    val refreshing: StateFlow<Boolean> = _refreshing.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            _refreshing.value = true
            repo.refresh()
            _refreshing.value = false
        }
    }

    fun toggleLanguage() {
        viewModelScope.launch {
            langManager.toggle(language.value)
        }
    }

    suspend fun getService(id: String): Service? = repo.getById(id)
}

class AppViewModelFactory(
    private val repo: ServiceRepository,
    private val langManager: LanguageManager
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : ViewModel> create(modelClass: Class<T>): T =
        AppViewModel(repo, langManager) as T
}
