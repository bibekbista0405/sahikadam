package np.sahikadam.app.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import np.sahikadam.app.ui.components.SecondaryButton
import np.sahikadam.app.ui.components.TopBar
import np.sahikadam.app.ui.theme.Ink
import np.sahikadam.app.ui.theme.Leaf
import np.sahikadam.app.ui.theme.Rule
import np.sahikadam.app.ui.theme.Slate
import np.sahikadam.app.ui.theme.Stamp
import np.sahikadam.app.ui.theme.TextColor
import np.sahikadam.app.util.AppStrings
import java.text.DateFormat
import java.util.Date

@Composable
fun SettingsScreen(
    strings: AppStrings,
    padding: PaddingValues,
    overlayGranted: Boolean,
    accessibilityGranted: Boolean,
    lastFetched: Long?,
    refreshing: Boolean,
    onBack: () -> Unit,
    onToggleLang: () -> Unit,
    onGrantOverlay: () -> Unit,
    onGrantAccessibility: () -> Unit,
    onRefresh: () -> Unit,
    onClearProgress: () -> Unit,
) {
    var confirming by rememberSaveable { mutableStateOf(false) }
    Column(Modifier.fillMaxSize().padding(top = padding.calculateTopPadding())) {
        TopBar(strings.settings, onBack, strings.back)
        Column(
            Modifier.weight(1f).verticalScroll(rememberScrollState())
                .padding(start = 20.dp, end = 20.dp, bottom = padding.calculateBottomPadding() + 32.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Section(strings.language)
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(strings.language, Modifier.weight(1f), style = MaterialTheme.typography.bodyLarge, color = TextColor)
                TextButton(onClick = onToggleLang) { Text(strings.switchLang, color = Ink, fontWeight = FontWeight.Bold) }
            }
            HorizontalDivider(color = Rule)

            Section(strings.helperSection)
            PermissionRow(strings.overlayPermission, strings.overlayPermissionBody, overlayGranted, strings, onGrantOverlay)
            PermissionRow(strings.accessibilityPermission, strings.accessibilityPermissionBody, accessibilityGranted, strings, onGrantAccessibility)
            HorizontalDivider(color = Rule)

            Section(strings.dataSection)
            Text(
                lastFetched?.let { strings.lastUpdated(DateFormat.getDateTimeInstance(DateFormat.MEDIUM, DateFormat.SHORT).format(Date(it))) } ?: strings.neverUpdated,
                style = MaterialTheme.typography.bodyMedium, color = Slate,
            )
            SecondaryButton(if (refreshing) "…" else strings.refreshNow, onRefresh, Modifier.fillMaxWidth())
            Spacer(Modifier.height(8.dp))
            if (confirming) {
                Text(strings.clearProgressConfirm, style = MaterialTheme.typography.bodyLarge, color = TextColor)
                Row {
                    TextButton(onClick = { onClearProgress(); confirming = false }) { Text(strings.confirmYes, color = Stamp, fontWeight = FontWeight.Bold) }
                    TextButton(onClick = { confirming = false }) { Text(strings.cancel, color = Ink) }
                }
            } else {
                TextButton(onClick = { confirming = true }) { Text(strings.clearProgress, color = Stamp) }
            }
            HorizontalDivider(color = Rule)
            Section(strings.privacyTitle)
            Text(strings.privacyBody, style = MaterialTheme.typography.bodyMedium, color = TextColor)
        }
    }
}

@Composable
private fun Section(title: String) {
    Text(title, style = MaterialTheme.typography.titleMedium, color = Ink, modifier = Modifier.padding(top = 16.dp, bottom = 4.dp))
}

@Composable
private fun PermissionRow(title: String, body: String, granted: Boolean, strings: AppStrings, onGrant: () -> Unit) {
    Row(Modifier.fillMaxWidth().padding(vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
            Text(title, style = MaterialTheme.typography.titleSmall, color = TextColor)
            Text(body, style = MaterialTheme.typography.bodySmall, color = Slate)
        }
        if (granted) Text(strings.granted, color = Leaf, fontWeight = FontWeight.Bold, modifier = Modifier.padding(start = 12.dp))
        else TextButton(onClick = onGrant) { Text(strings.grant, color = Ink, fontWeight = FontWeight.Bold) }
    }
}
