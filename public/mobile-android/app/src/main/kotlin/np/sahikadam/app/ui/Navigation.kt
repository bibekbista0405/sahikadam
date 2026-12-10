package np.sahikadam.app.ui

import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import np.sahikadam.app.ui.screens.HomeScreen
import np.sahikadam.app.ui.screens.ServiceScreen
import np.sahikadam.app.ui.screens.SettingsScreen
import np.sahikadam.app.util.Strings

@Composable
fun SahiKadamNavigation(
    viewModel: AppViewModel,
    padding: PaddingValues,
    overlayGranted: Boolean,
    accessibilityGranted: Boolean,
    onOpenUrl: (String) -> Unit,
    onStartHelper: () -> Unit,
    onGrantOverlay: () -> Unit,
    onGrantAccessibility: () -> Unit,
) {
    val nav = rememberNavController()
    val lang by viewModel.language.collectAsStateWithLifecycle()
    val services by viewModel.services.collectAsStateWithLifecycle()
    val progress by viewModel.progress.collectAsStateWithLifecycle()
    val refreshing by viewModel.refreshing.collectAsStateWithLifecycle()
    val lastResult by viewModel.lastResult.collectAsStateWithLifecycle()
    val lastFetched by viewModel.lastFetched.collectAsStateWithLifecycle()
    val strings = Strings[lang]

    NavHost(navController = nav, startDestination = "home") {
        composable("home") {
            HomeScreen(
                services = services,
                progress = progress,
                refreshing = refreshing,
                lastResult = lastResult,
                lang = lang,
                strings = strings,
                padding = padding,
                onToggleLang = { viewModel.toggleLanguage() },
                onOpenService = { id -> nav.navigate("service/$id") },
                onOpenSettings = { nav.navigate("settings") },
                onStartHelper = onStartHelper,
                onRetry = { viewModel.refresh() },
            )
        }
        composable("service/{id}", arguments = listOf(navArgument("id") { type = NavType.StringType })) { entry ->
            val id = entry.arguments?.getString("id").orEmpty()
            val service = services?.firstOrNull { it.id == id }
            if (service == null) {
                // The cache was replaced and this service is gone.
                if (services != null) nav.popBackStack()
                return@composable
            }
            ServiceScreen(
                service = service,
                progress = progress[id],
                lang = lang,
                strings = strings,
                padding = padding,
                onBack = { nav.popBackStack() },
                onToggleDoc = { key -> viewModel.toggleDoc(id, key) },
                onClearDocs = { viewModel.clearProgress(id) },
                onSetApplied = { viewModel.setApplied(id, it) },
                onOpenUrl = onOpenUrl,
            )
        }
        composable("settings") {
            SettingsScreen(
                strings = strings,
                padding = padding,
                overlayGranted = overlayGranted,
                accessibilityGranted = accessibilityGranted,
                lastFetched = lastFetched,
                refreshing = refreshing,
                onBack = { nav.popBackStack() },
                onToggleLang = { viewModel.toggleLanguage() },
                onGrantOverlay = onGrantOverlay,
                onGrantAccessibility = onGrantAccessibility,
                onRefresh = { viewModel.refresh() },
                onClearProgress = { viewModel.clearAllProgress() },
            )
        }
    }
}
