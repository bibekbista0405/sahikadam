package np.sahikadam.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.selection.toggleable
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.TabRowDefaults
import androidx.compose.material3.TabRowDefaults.tabIndicatorOffset
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import np.sahikadam.app.data.Progress
import np.sahikadam.app.data.Service
import np.sahikadam.app.ui.components.LabeledValue
import np.sahikadam.app.ui.components.Notice
import np.sahikadam.app.ui.components.PaperFile
import np.sahikadam.app.ui.components.PrimaryButton
import np.sahikadam.app.ui.components.ReadyStamp
import np.sahikadam.app.ui.components.SecondaryButton
import np.sahikadam.app.ui.components.TopBar
import np.sahikadam.app.ui.theme.Ink
import np.sahikadam.app.ui.theme.Leaf
import np.sahikadam.app.ui.theme.LeafSoft
import np.sahikadam.app.ui.theme.MarigoldSoft
import np.sahikadam.app.ui.theme.Rule
import np.sahikadam.app.ui.theme.Slate
import np.sahikadam.app.ui.theme.TextColor
import np.sahikadam.app.ui.theme.Wash
import np.sahikadam.app.util.AppStrings
import np.sahikadam.app.util.Language

private fun httpsOrNull(url: String): String? =
    runCatching { android.net.Uri.parse(url) }.getOrNull()?.takeIf { it.scheme == "https" && !it.host.isNullOrBlank() }?.toString()

@Composable
fun ServiceScreen(
    service: Service,
    progress: Progress?,
    lang: Language,
    strings: AppStrings,
    padding: PaddingValues,
    onBack: () -> Unit,
    onToggleDoc: (String) -> Unit,
    onClearDocs: () -> Unit,
    onSetApplied: (Boolean) -> Unit,
    onOpenUrl: (String) -> Unit,
) {
    var tab by rememberSaveable { mutableIntStateOf(0) }
    val total = service.documents.size
    val ready = service.documents.count { progress?.ticked?.contains(it.key) == true }
    val complete = total > 0 && ready >= total
    // Animate the stamp only when the last document gets ticked on this screen.
    var wasComplete by remember { mutableStateOf(complete) }
    var land by remember { mutableStateOf(false) }
    LaunchedEffect(complete) {
        if (complete && !wasComplete) land = true
        wasComplete = complete
    }
    val official = httpsOrNull(service.officialUrl)

    Column(Modifier.fillMaxSize().padding(top = padding.calculateTopPadding())) {
        TopBar(title = service.category[lang], onBack = onBack, backLabel = strings.back)
        LazyColumn(
            modifier = Modifier.weight(1f),
            contentPadding = PaddingValues(start = 20.dp, end = 20.dp, bottom = padding.calculateBottomPadding() + 32.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            item {
                PaperFile(tab = service.category[lang]) {
                    Row(verticalAlignment = Alignment.Top) {
                        Column(Modifier.weight(1f)) {
                            Text(service.title[lang], style = MaterialTheme.typography.headlineMedium, color = Ink)
                            Text(if (lang == Language.English) service.title.ne else service.title.en, style = MaterialTheme.typography.bodyMedium, color = Slate)
                            Spacer(Modifier.height(10.dp))
                            Text(service.description[lang], style = MaterialTheme.typography.bodyMedium, color = TextColor)
                        }
                        if (complete) Box(Modifier.padding(start = 8.dp, top = 4.dp)) { ReadyStamp(strings.stampMain, strings.stampSub, land = land, scale = 0.8f) }
                    }
                }
            }
            item {
                TabRow(
                    selectedTabIndex = tab,
                    containerColor = MaterialTheme.colorScheme.background,
                    contentColor = Ink,
                    indicator = { pos -> TabRowDefaults.SecondaryIndicator(Modifier.tabIndicatorOffset(pos[tab]), color = Ink, height = 3.dp) },
                ) {
                    listOf(strings.step1, strings.step2, strings.step3).forEachIndexed { i, label ->
                        val suffix = if (i == 1 && total > 0) " $ready/$total" else ""
                        Tab(selected = tab == i, onClick = { tab = i }, modifier = Modifier.heightIn(min = 52.dp), text = {
                            Text("${i + 1}. $label$suffix", style = MaterialTheme.typography.labelMedium, maxLines = 2)
                        })
                    }
                }
            }
            when (tab) {
                0 -> {
                    if (!service.verified) item { Notice(strings.notVerified, MarigoldSoft) } else item { Notice(strings.verified, LeafSoft) }
                    item {
                        Column {
                            listOf(
                                strings.eligibility to service.eligibility[lang],
                                strings.fee to service.fees[lang],
                                strings.time to service.processingTime[lang],
                                strings.department to service.department[lang],
                            ).filter { it.second.isNotBlank() }.forEach { (k, v) ->
                                LabeledValue(k, v)
                                HorizontalDivider(color = Rule)
                            }
                        }
                    }
                    item { PrimaryButton("${strings.next}: ${strings.step2}", { tab = 1 }, Modifier.fillMaxWidth()) }
                }
                1 -> {
                    if (total == 0) {
                        item { Text(strings.docsEmpty, color = Slate) }
                    } else {
                        item {
                            Text(if (complete) strings.allDocsReady else strings.docsReady(ready, total), style = MaterialTheme.typography.titleSmall, color = TextColor)
                        }
                        itemsIndexed(service.documents, key = { _, d -> d.key }) { _, d ->
                            val checked = progress?.ticked?.contains(d.key) == true
                            Row(
                                Modifier
                                    .fillMaxWidth()
                                    .border(BorderStroke(1.dp, if (checked) Leaf else Rule), RoundedCornerShape(10.dp))
                                    .toggleable(value = checked, role = Role.Checkbox, onValueChange = { onToggleDoc(d.key) })
                                    .padding(12.dp),
                                verticalAlignment = Alignment.Top,
                            ) {
                                Checkbox(checked = checked, onCheckedChange = null, colors = CheckboxDefaults.colors(checkedColor = Leaf, uncheckedColor = Ink))
                                Column(Modifier.padding(start = 10.dp)) {
                                    Text(
                                        d.name[lang],
                                        style = MaterialTheme.typography.titleSmall,
                                        color = if (checked) Slate else TextColor,
                                        textDecoration = if (checked) TextDecoration.LineThrough else null,
                                    )
                                    if (d.description[lang].isNotBlank()) Text(d.description[lang], style = MaterialTheme.typography.bodySmall, color = Slate)
                                }
                            }
                        }
                        if (ready > 0) item { TextButton(onClick = onClearDocs) { Text(strings.clearTicks, color = Ink) } }
                    }
                    item { PrimaryButton("${strings.next}: ${strings.step3}", { tab = 2 }, Modifier.fillMaxWidth()) }
                }
                else -> {
                    val steps = service.steps(lang)
                    if (steps.isNotEmpty()) {
                        item { Text(strings.stepsOnSite, style = MaterialTheme.typography.titleMedium, color = TextColor) }
                        itemsIndexed(steps) { i, line ->
                            Row(verticalAlignment = Alignment.Top) {
                                Box(Modifier.size(28.dp).background(Wash, CircleShape), contentAlignment = Alignment.Center) {
                                    Text("${i + 1}", style = MaterialTheme.typography.labelMedium, color = Ink)
                                }
                                Text(line, style = MaterialTheme.typography.bodyMedium, color = TextColor, modifier = Modifier.padding(start = 12.dp, top = 2.dp))
                            }
                        }
                    }
                    if (official != null) {
                        item { PrimaryButton(strings.openOfficial, { onOpenUrl(official) }, Modifier.fillMaxWidth()) }
                        item { Text(android.net.Uri.parse(official).host.orEmpty(), style = MaterialTheme.typography.bodySmall, color = Slate) }
                    }
                    item {
                        if (progress?.applied == true) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Rounded.Check, contentDescription = null, tint = Leaf)
                                Text(strings.applied, style = MaterialTheme.typography.bodyMedium, color = TextColor, modifier = Modifier.weight(1f).padding(start = 8.dp))
                                TextButton(onClick = { onSetApplied(false) }) { Text(strings.undo, color = Ink) }
                            }
                        } else {
                            SecondaryButton(strings.markApplied, { onSetApplied(true) }, Modifier.fillMaxWidth())
                        }
                    }
                }
            }
        }
    }
}
