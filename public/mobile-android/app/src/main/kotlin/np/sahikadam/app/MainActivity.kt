package np.sahikadam.app

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.ViewModelProvider
import np.sahikadam.app.service.OverlayService
import np.sahikadam.app.ui.AppViewModel
import np.sahikadam.app.ui.AppViewModelFactory
import np.sahikadam.app.ui.SahiKadamNavigation
import np.sahikadam.app.ui.theme.SahiKadamTheme
import np.sahikadam.app.util.Permissions
import np.sahikadam.app.util.Strings

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val app = application as SahiKadamApp
        val viewModel = ViewModelProvider(
            this,
            AppViewModelFactory(app.repo, app.langManager)
        )[AppViewModel::class.java]

        setContent {
            SahiKadamTheme {
                Surface(modifier = Modifier.fillMaxSize()) {
                    val lang by viewModel.language.collectAsState()
                    val strings = Strings[lang]
                    val context = LocalContext.current

                    SahiKadamNavigation(
                        viewModel = viewModel,
                        onOpenUrl = { url ->
                            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                            context.startActivity(intent)
                        },
                        onStartOverlay = {
                            // Launch the floating helper service — it will show a bubble.
                            // Requires SYSTEM_ALERT_WINDOW + (optional) accessibility.
                            if (Permissions.canDrawOverlays(context)) {
                                OverlayService.start(context)
                            } else {
                                Permissions.openOverlaySettings(context)
                            }
                        },
                        contentPadding = androidx.compose.foundation.layout.PaddingValues(0.dp)
                    )
                }
            }
        }
    }
}
