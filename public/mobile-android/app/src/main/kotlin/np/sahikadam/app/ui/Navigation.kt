package np.sahikadam.app.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import np.sahikadam.app.data.Service
import np.sahikadam.app.ui.screens.ChecklistScreen
import np.sahikadam.app.ui.screens.HomeScreen
import np.sahikadam.app.ui.screens.ServiceDetailScreen
import np.sahikadam.app.ui.screens.SettingsScreen
import np.sahikadam.app.util.Strings

private sealed class Route {
    object Home : Route()
    data class Detail(val service: Service) : Route()
    data class Checklist(val title: String) : Route()
    object Settings : Route()
}

@Composable
fun SahiKadamNavigation(
    viewModel: AppViewModel,
    onOpenUrl: (String) -> Unit,
    onStartOverlay: () -> Unit,
    contentPadding: androidx.compose.foundation.layout.PaddingValues
) {
    val lang by viewModel.language.collectAsStateWithLifecycle()
    val strings = Strings[lang]
    var route by remember { mutableStateOf<Route>(Route.Home) }

    AnimatedContent(
        targetState = route,
        transitionSpec = { fadeIn() togetherWith fadeOut() },
        label = "screen"
    ) { current ->
        when (current) {
            Route.Home -> HomeScreen(
                viewModel = viewModel,
                strings = strings,
                onServiceClick = { route = Route.Detail(it) },
                onStartOverlay = { onStartOverlay() },
                onOpenSettings = { route = Route.Settings },
                contentPadding = contentPadding
            )
            is Route.Detail -> ServiceDetailScreen(
                service = current.service,
                strings = strings,
                onBack = { route = Route.Home },
                onOpenChecklist = { route = Route.Checklist(it.titleEn) },
                onOpenUrl = onOpenUrl,
                contentPadding = contentPadding
            )
            is Route.Checklist -> ChecklistScreen(
                title = current.title,
                strings = strings,
                onBack = { route = Route.Home },
                contentPadding = contentPadding
            )
            Route.Settings -> SettingsScreen(
                strings = strings,
                currentLang = lang,
                onToggleLang = { viewModel.toggleLanguage() },
                onRefreshCache = { viewModel.refresh() },
                onBack = { route = Route.Home },
                contentPadding = contentPadding
            )
        }
    }
}
