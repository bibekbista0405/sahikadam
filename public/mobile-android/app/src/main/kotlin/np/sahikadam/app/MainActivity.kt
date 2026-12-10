package np.sahikadam.app

import android.Manifest
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.only
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.core.content.ContextCompat
import androidx.lifecycle.ViewModelProvider
import np.sahikadam.app.service.OverlayService
import np.sahikadam.app.ui.AppViewModel
import np.sahikadam.app.ui.AppViewModelFactory
import np.sahikadam.app.ui.SahiKadamNavigation
import np.sahikadam.app.ui.theme.SahiKadamTheme
import np.sahikadam.app.util.Permissions

class MainActivity : ComponentActivity() {

    private var overlayGranted by mutableStateOf(false)
    private var accessibilityGranted by mutableStateOf(false)

    // The helper still works without notification permission; the
    // foreground-service notification is just hidden.
    private val notificationPermission =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { startHelperIfAllowed() }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val app = application as SahiKadamApp
        val viewModel = ViewModelProvider(
            this,
            AppViewModelFactory(app.repo, app.rules, app.progress, app.langManager),
        )[AppViewModel::class.java]

        setContent {
            SahiKadamTheme {
                Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) {
                    Box(Modifier.windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Horizontal))) {
                        SahiKadamNavigation(
                            viewModel = viewModel,
                            padding = WindowInsets.safeDrawing.asPaddingValues(),
                            overlayGranted = overlayGranted,
                            accessibilityGranted = accessibilityGranted,
                            onOpenUrl = ::openUrl,
                            onStartHelper = ::startHelper,
                            onGrantOverlay = { Permissions.openOverlaySettings(this@MainActivity) },
                            onGrantAccessibility = { Permissions.openAccessibilitySettings(this@MainActivity) },
                        )
                    }
                }
            }
        }
    }

    override fun onResume() {
        super.onResume()
        overlayGranted = Permissions.canDrawOverlays(this)
        accessibilityGranted = Permissions.isAccessibilityEnabled(this)
    }

    private fun startHelper() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            notificationPermission.launch(Manifest.permission.POST_NOTIFICATIONS)
        } else {
            startHelperIfAllowed()
        }
    }

    private fun startHelperIfAllowed() {
        if (Permissions.canDrawOverlays(this)) {
            OverlayService.start(this)
            moveTaskToBack(true)
        } else {
            Permissions.openOverlaySettings(this)
        }
    }

    private fun openUrl(url: String) {
        try {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
        } catch (_: ActivityNotFoundException) {
            // No browser installed; nothing else to open it with.
        }
    }
}
