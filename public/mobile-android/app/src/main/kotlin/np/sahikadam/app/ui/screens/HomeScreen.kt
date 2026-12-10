package np.sahikadam.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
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
import np.sahikadam.app.data.Progress
import np.sahikadam.app.data.RefreshResult
import np.sahikadam.app.data.Service
import np.sahikadam.app.ui.components.PaperFile
import np.sahikadam.app.ui.components.ProgressLine
import np.sahikadam.app.ui.components.ReadyStamp
import np.sahikadam.app.ui.components.SecondaryButton
import np.sahikadam.app.ui.theme.Ink
import np.sahikadam.app.ui.theme.MarigoldSoft
import np.sahikadam.app.ui.theme.Slate
import np.sahikadam.app.ui.theme.Surface
import np.sahikadam.app.ui.theme.TextColor
import np.sahikadam.app.ui.theme.Wash
import np.sahikadam.app.util.AppStrings
import np.sahikadam.app.util.Language

fun matches(s: Service, q: String): Boolean {
    val words = q.lowercase().split(Regex("\\s+")).filter { it.isNotBlank() }
    if (words.isEmpty()) return true
    val hay = listOf(s.title.en, s.title.ne, s.category.en, s.category.ne, s.department.en, s.department.ne)
        .joinToString(" ").lowercase()
    return words.all { hay.contains(it) }
}

@Composable
fun HomeScreen(
    services: List<Service>?,
    progress: Map<String, Progress>,
    refreshing: Boolean,
    lastResult: RefreshResult?,
    lang: Language,
    strings: AppStrings,
    padding: PaddingValues,
    onToggleLang: () -> Unit,
    onOpenService: (String) -> Unit,
    onOpenSettings: () -> Unit,
    onStartHelper: () -> Unit,
    onRetry: () -> Unit,
) {
    var q by rememberSaveable { mutableStateOf("") }
    val list = services.orEmpty().filter { matches(it, q) }
    val started = services.orEmpty().filter { progress[it.id]?.let { p -> p.ticked.isNotEmpty() || p.applied } == true }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = padding.calculateTopPadding(), bottom = padding.calculateBottomPadding() + 24.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        item {
            Row(Modifier.fillMaxWidth().padding(top = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text("सहीकदम", style = MaterialTheme.typography.headlineSmall, color = Ink, fontWeight = FontWeight.ExtraBold)
                    Text("SahiKadam", style = MaterialTheme.typography.labelSmall, color = Slate)
                }
                TextButton(onClick = onToggleLang) { Text(strings.switchLang, color = Ink, fontWeight = FontWeight.Bold) }
                IconButton(onClick = onOpenSettings) { Icon(Icons.Rounded.Settings, contentDescription = strings.settings, tint = Ink) }
            }
        }
        item {
            Text(strings.heroTitle, style = MaterialTheme.typography.displaySmall, color = Ink, modifier = Modifier.padding(top = 8.dp))
            Spacer(Modifier.height(8.dp))
            Text(strings.heroSub, style = MaterialTheme.typography.bodyLarge, color = Slate)
        }
        item {
            OutlinedTextField(
                value = q,
                onValueChange = { q = it },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
                leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
                placeholder = { Text(strings.search) },
                label = { Text(strings.search) },
                shape = RoundedCornerShape(10.dp),
                colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = Ink, unfocusedBorderColor = Ink.copy(alpha = 0.6f), focusedContainerColor = Surface, unfocusedContainerColor = Surface),
            )
        }
        if (lastResult == RefreshResult.Offline && !services.isNullOrEmpty()) {
            item { Text(strings.offlineBanner, style = MaterialTheme.typography.bodySmall, color = Slate) }
        }
        if (started.isNotEmpty() && q.isBlank()) {
            item { Text(strings.continueTitle, style = MaterialTheme.typography.titleLarge, color = Ink, modifier = Modifier.padding(top = 8.dp)) }
            items(started, key = { "c-" + it.id }) { s -> ServiceRow(s, progress[s.id], lang, strings) { onOpenService(s.id) } }
            item { Text(strings.services, style = MaterialTheme.typography.titleLarge, color = Ink, modifier = Modifier.padding(top = 8.dp)) }
        }
        when {
            services == null || (services.isEmpty() && refreshing) -> item {
                Row(Modifier.fillMaxWidth().padding(24.dp), horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
                    CircularProgressIndicator(color = Ink, modifier = Modifier.padding(end = 12.dp))
                    Text(strings.loading, color = Slate)
                }
            }
            services.isEmpty() -> item {
                Column(Modifier.fillMaxWidth().padding(vertical = 16.dp)) {
                    Text(
                        when (lastResult) {
                            RefreshResult.NoServerConfigured -> strings.emptyNoServer
                            RefreshResult.Offline -> strings.emptyOffline
                            else -> strings.emptyFailed
                        },
                        style = MaterialTheme.typography.bodyLarge, color = TextColor,
                    )
                    if (lastResult != RefreshResult.NoServerConfigured) {
                        Spacer(Modifier.height(12.dp))
                        SecondaryButton(strings.retry, onRetry)
                    }
                }
            }
            list.isEmpty() -> item { Text(strings.noMatch, color = Slate) }
            else -> items(list, key = { it.id }) { s -> ServiceRow(s, progress[s.id], lang, strings) { onOpenService(s.id) } }
        }
        item {
            Column(
                Modifier.fillMaxWidth().padding(top = 12.dp)
                    .background(MarigoldSoft, RoundedCornerShape(12.dp)).padding(16.dp)
            ) {
                Text(strings.helperCardTitle, style = MaterialTheme.typography.titleMedium, color = Ink)
                Spacer(Modifier.height(4.dp))
                Text(strings.helperCardBody, style = MaterialTheme.typography.bodyMedium, color = TextColor)
                Spacer(Modifier.height(12.dp))
                SecondaryButton(strings.helperCardButton, onStartHelper)
            }
        }
        item {
            Column(Modifier.fillMaxWidth().padding(top = 8.dp).background(Wash, RoundedCornerShape(12.dp)).padding(16.dp)) {
                Text(strings.privacyTitle, style = MaterialTheme.typography.titleSmall, color = Ink)
                Spacer(Modifier.height(4.dp))
                Text(strings.privacyBody, style = MaterialTheme.typography.bodySmall, color = TextColor)
            }
        }
    }
}

@Composable
private fun ServiceRow(s: Service, p: Progress?, lang: Language, strings: AppStrings, onClick: () -> Unit) {
    val total = s.documents.size
    val ready = s.documents.count { p?.ticked?.contains(it.key) == true }
    PaperFile(tab = s.category[lang], onClick = onClick) {
        Column {
            Row(verticalAlignment = Alignment.Top) {
                Column(Modifier.weight(1f)) {
                    Text(s.title[lang], style = MaterialTheme.typography.titleMedium, color = Ink)
                    Text(if (lang == Language.English) s.title.ne else s.title.en, style = MaterialTheme.typography.bodySmall, color = Slate)
                }
                if (total > 0 && ready >= total) Box { ReadyStamp(strings.stampMain, strings.stampSub, scale = 0.6f) }
            }
            if (s.department[lang].isNotBlank()) {
                Spacer(Modifier.height(6.dp))
                Text(s.department[lang], style = MaterialTheme.typography.bodySmall, color = Slate)
            }
            if (p != null && total > 0 && (ready > 0 || p.applied)) {
                Spacer(Modifier.height(10.dp))
                ProgressLine(ready, total, if (p.applied) strings.applied.substringBefore('.') else strings.docsReady(ready, total))
            }
        }
    }
}
