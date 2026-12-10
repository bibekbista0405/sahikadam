package np.sahikadam.app.service

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.ExpandMore
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import np.sahikadam.app.rules.RuleDefDto
import np.sahikadam.app.ui.components.PrimaryButton
import np.sahikadam.app.ui.components.SecondaryButton
import np.sahikadam.app.ui.theme.Ink
import np.sahikadam.app.ui.theme.Paper
import np.sahikadam.app.ui.theme.Rule
import np.sahikadam.app.ui.theme.SahiKadamTheme
import np.sahikadam.app.ui.theme.Slate
import np.sahikadam.app.ui.theme.Stamp
import np.sahikadam.app.ui.theme.Surface
import np.sahikadam.app.ui.theme.TextColor
import np.sahikadam.app.ui.theme.Wash
import np.sahikadam.app.util.Language
import np.sahikadam.app.util.Strings

@Composable
fun OverlayRoot(
    state: OverlayState,
    onDrag: (Float, Float) -> Unit,
    onExpand: () -> Unit,
    onCollapse: () -> Unit,
    onStop: () -> Unit,
    onScan: () -> Unit,
    onOpenAccessibility: () -> Unit,
) {
    SahiKadamTheme {
        val lang = state.lang.value
        val s = Strings[lang]
        if (!state.expanded.value) {
            // Drag past the touch slop moves the bubble; a tap opens the panel.
            Box(
                Modifier
                    .padding(6.dp)
                    .size(64.dp)
                    .shadow(8.dp, CircleShape)
                    .clip(CircleShape)
                    .background(Ink)
                    .border(3.dp, Surface, CircleShape)
                    .pointerInput(Unit) {
                        detectDragGestures { change, drag ->
                            change.consume()
                            onDrag(drag.x, drag.y)
                        }
                    }
                    .clickable(role = Role.Button, onClick = onExpand)
                    .semantics { contentDescription = s.overlayTitle },
                contentAlignment = Alignment.Center,
            ) {
                Text("स", color = Surface, fontSize = 28.sp, fontWeight = FontWeight.ExtraBold)
            }
        } else {
            Column(
                Modifier
                    .fillMaxSize()
                    .shadow(16.dp, RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp))
                    .clip(RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp))
                    .background(Paper)
            ) {
                Row(
                    Modifier.fillMaxWidth().background(Surface).padding(start = 16.dp, end = 4.dp, top = 4.dp, bottom = 4.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(s.overlayTitle, style = MaterialTheme.typography.titleMedium, color = Ink, modifier = Modifier.weight(1f))
                    IconButton(onClick = onCollapse) { Icon(Icons.Rounded.ExpandMore, contentDescription = s.overlayCollapse, tint = Ink) }
                    IconButton(onClick = onStop) { Icon(Icons.Rounded.Close, contentDescription = s.overlayStop, tint = Ink) }
                }
                LazyColumn(
                    Modifier.weight(1f),
                    contentPadding = PaddingValues(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    item {
                        Text(s.overlayPrivacy, style = MaterialTheme.typography.bodySmall, color = Slate)
                        Spacer(Modifier.height(10.dp))
                        PrimaryButton(if (state.scanning.value) s.overlayChecking else s.overlayCheck, onScan, Modifier.fillMaxWidth())
                    }
                    if (state.scanning.value) {
                        item { Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = Ink) } }
                    }
                    when (val r = state.result.value) {
                        null -> Unit
                        OverlayResult.NeedsAccessibility -> item {
                            Text(s.overlayNeedsAccessibility, style = MaterialTheme.typography.bodyLarge, color = TextColor)
                            Spacer(Modifier.height(8.dp))
                            SecondaryButton(s.overlayOpenSettings, onOpenAccessibility)
                        }
                        OverlayResult.NoBrowser -> item { Text(s.overlayNoBrowser, style = MaterialTheme.typography.bodyLarge, color = TextColor) }
                        OverlayResult.NoFields -> item { Text(s.overlayNoFields, style = MaterialTheme.typography.bodyLarge, color = TextColor) }
                        is OverlayResult.Fields -> {
                            item { Text(s.overlayFields(r.items.size), style = MaterialTheme.typography.titleSmall, color = TextColor) }
                            items(r.items, key = { it.first.id }) { (field, rule) -> FieldCard(field, rule, lang, s.overlayRequired) }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun FieldCard(field: ScannedField, rule: RuleDefDto, lang: Language, requiredLabel: String) {
    val ne = lang == Language.Nepali
    val example = if (ne) rule.exampleNe else rule.exampleEn
    val checks = if (ne) rule.checksNe else rule.checksEn
    Column(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(10.dp)).background(Surface)
            .border(1.dp, Rule, RoundedCornerShape(10.dp)).padding(14.dp)
    ) {
        Text(
            if (ne) rule.titleNe else rule.titleEn,
            style = MaterialTheme.typography.labelSmall,
            color = Ink,
            modifier = Modifier.clip(RoundedCornerShape(4.dp)).background(Wash).padding(horizontal = 8.dp, vertical = 2.dp),
        )
        Spacer(Modifier.height(6.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(field.label.ifBlank { "—" }, style = MaterialTheme.typography.titleSmall, color = TextColor, modifier = Modifier.weight(1f, fill = false))
            if (field.required) Text("  $requiredLabel", style = MaterialTheme.typography.labelSmall, color = Stamp, fontWeight = FontWeight.Bold)
        }
        Spacer(Modifier.height(4.dp))
        Text(if (ne) rule.explanationNe else rule.explanationEn, style = MaterialTheme.typography.bodySmall, color = Slate)
        if (!example.isNullOrBlank()) {
            Spacer(Modifier.height(4.dp))
            Text(example, style = MaterialTheme.typography.bodySmall, color = TextColor)
        }
        checks.forEach { Text("• $it", style = MaterialTheme.typography.bodySmall, color = TextColor) }
    }
}
