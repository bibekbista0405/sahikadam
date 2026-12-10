package np.sahikadam.app.ui.screens

import android.content.Intent
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.rounded.AccessibilityNew
import androidx.compose.material.icons.rounded.Cached
import androidx.compose.material.icons.rounded.CleaningServices
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Info
import androidx.compose.material.icons.rounded.Language
import androidx.compose.material.icons.rounded.Layers
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import np.sahikadam.app.data.AppDatabase
import np.sahikadam.app.ui.components.BrandLockup
import np.sahikadam.app.ui.theme.Brand
import np.sahikadam.app.ui.theme.BrandMist
import np.sahikadam.app.ui.theme.BrandSoft
import np.sahikadam.app.ui.theme.Ink
import np.sahikadam.app.ui.theme.Line
import np.sahikadam.app.ui.theme.Muted
import np.sahikadam.app.ui.theme.Surface2
import np.sahikadam.app.util.AppStrings
import np.sahikadam.app.util.Language
import np.sahikadam.app.util.Permissions

@Composable
fun SettingsScreen(
    strings: AppStrings,
    currentLang: Language,
    onToggleLang: () -> Unit,
    onRefreshCache: () -> Unit,
    onBack: () -> Unit,
    contentPadding: PaddingValues = PaddingValues(0.dp)
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var cacheCleared by remember { mutableStateOf(false) }
    val overlayOk = Permissions.canDrawOverlays(context)
    val a11yOk = Permissions.isAccessibilityEnabled(context)

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentPadding = PaddingValues(
            start = 20.dp, end = 20.dp,
            top = contentPadding.calculateTopPadding() + 12.dp,
            bottom = contentPadding.calculateBottomPadding() + 24.dp
        ),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Surface(
                    modifier = Modifier
                        .size(34.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .clickable(onClick = onBack),
                    color = Surface2
                ) {
                    Box(
                        modifier = Modifier.fillMaxSize(),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                            contentDescription = strings.back,
                            tint = Ink,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                }
                Spacer(Modifier.width(12.dp))
                Text(
                    strings.settingsTitle,
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    color = Ink
                )
            }
        }

        // Language
        item {
            SectionCard(
                icon = Icons.Rounded.Language,
                title = strings.languageSection,
                body = null
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(10.dp))
                        .clickable(onClick = onToggleLang)
                        .border(1.dp, Line, RoundedCornerShape(10.dp))
                        .padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        if (currentLang == Language.English) "English" else "नेपाली",
                        modifier = Modifier.weight(1f),
                        style = MaterialTheme.typography.titleSmall,
                        color = Ink
                    )
                    Text(
                        if (currentLang == Language.English) "नेपाली" else "English",
                        style = MaterialTheme.typography.labelMedium,
                        color = Brand,
                        fontWeight = FontWeight.SemiBold
                    )
                    Spacer(Modifier.width(6.dp))
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.ArrowForward,
                        contentDescription = null,
                        tint = Brand,
                        modifier = Modifier.size(14.dp)
                    )
                }
            }
        }

        // Overlay
        item {
            SectionCard(
                icon = Icons.Rounded.Layers,
                title = strings.overlaySection,
                body = strings.overlayDesc
            ) {
                CtaButton(
                    text = strings.overlayGrantBtn,
                    enabled = !overlayOk
                ) {
                    Permissions.openOverlaySettings(context)
                }
                if (overlayOk) {
                    Spacer(Modifier.height(8.dp))
                    StatusChip(text = "✓ Granted", color = Brand, bg = BrandSoft)
                }
            }
        }

        // Accessibility
        item {
            SectionCard(
                icon = Icons.Rounded.AccessibilityNew,
                title = strings.accessibilitySection,
                body = strings.accessibilityDesc
            ) {
                CtaButton(
                    text = strings.accessibilityGrantBtn,
                    enabled = !a11yOk
                ) {
                    Permissions.openAccessibilitySettings(context)
                }
                if (a11yOk) {
                    Spacer(Modifier.height(8.dp))
                    StatusChip(text = "✓ Enabled", color = Brand, bg = BrandSoft)
                }
            }
        }

        // Cache
        item {
            SectionCard(
                icon = Icons.Rounded.Cached,
                title = strings.cacheSection,
                body = strings.cacheDesc
            ) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    CtaButton(
                        text = strings.cacheRefresh,
                        modifier = Modifier.weight(1f)
                    ) {
                        onRefreshCache()
                    }
                    CtaButton(
                        text = strings.cacheClear,
                        modifier = Modifier.weight(1f),
                        primary = false
                    ) {
                        scope.launch {
                            AppDatabase.get(context).serviceDao().clear()
                            cacheCleared = true
                        }
                    }
                }
                if (cacheCleared) {
                    Spacer(Modifier.height(8.dp))
                    Text(
                        strings.cacheCleared,
                        style = MaterialTheme.typography.labelMedium,
                        color = Brand
                    )
                }
            }
        }

        // About
        item {
            SectionCard(
                icon = Icons.Rounded.Info,
                title = strings.aboutTitle,
                body = strings.aboutBody
            ) {}
        }

        // Footer
        item {
            Column(
                modifier = Modifier.fillMaxWidth().padding(top = 6.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                BrandLockup(name = strings.brand, tagline = strings.tagline)
            }
        }
    }
}

@Composable
private fun SectionCard(
    icon: ImageVector,
    title: String,
    body: String?,
    content: @Composable () -> Unit
) {
    Surface(
        modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)),
        color = MaterialTheme.colorScheme.surface
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Surface(
                    modifier = Modifier.size(28.dp).clip(RoundedCornerShape(8.dp)),
                    color = BrandSoft
                ) {
                    Box(
                        modifier = Modifier.fillMaxSize(),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(icon, contentDescription = null, tint = Brand, modifier = Modifier.size(15.dp))
                    }
                }
                Spacer(Modifier.width(10.dp))
                Text(
                    title,
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.SemiBold,
                    color = Ink
                )
            }
            if (body != null) {
                Spacer(Modifier.height(8.dp))
                Text(
                    body,
                    style = MaterialTheme.typography.bodySmall,
                    color = Muted
                )
            }
            Spacer(Modifier.height(12.dp))
            content()
        }
    }
}

@Composable
private fun CtaButton(
    text: String,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    primary: Boolean = true,
    onClick: () -> Unit
) {
    val bg = if (primary) Brand else Surface2
    val fg = if (primary) Color.White else Ink
    val alpha = if (enabled) 1f else 0.4f
    Surface(
        modifier = modifier
            .clip(RoundedCornerShape(10.dp))
            .clickable(enabled = enabled, onClick = onClick),
        color = bg.copy(alpha = alpha)
    ) {
        Row(
            modifier = Modifier.padding(vertical = 12.dp, horizontal = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center
        ) {
            Text(
                text,
                color = fg,
                style = MaterialTheme.typography.labelLarge,
                fontWeight = FontWeight.SemiBold
            )
        }
    }
}

@Composable
private fun StatusChip(text: String, color: Color, bg: Color) {
    Surface(
        modifier = Modifier.clip(RoundedCornerShape(999.dp)),
        color = bg
    ) {
        Text(
            text,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
            color = color,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.SemiBold
        )
    }
}
