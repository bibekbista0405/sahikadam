package np.sahikadam.app.service

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import np.sahikadam.app.ui.theme.Brand
import np.sahikadam.app.ui.theme.BrandMist
import np.sahikadam.app.ui.theme.BrandSoft
import np.sahikadam.app.ui.theme.Ink
import np.sahikadam.app.ui.theme.Muted
import np.sahikadam.app.util.Language
import np.sahikadam.app.util.Strings

/** The collapsed bubble shown over other apps. */
@Composable
fun BubbleContent(
    onTap: () -> Unit,
    onClose: () -> Unit
) {
    val strings = Strings[Language.English]
    Row(
        modifier = Modifier
            .clip(RoundedCornerShape(999.dp))
            .background(Brand)
            .clickable(onClick = onTap)
            .padding(horizontal = 12.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(24.dp)
                .clip(CircleShape)
                .background(Color.White)
        ) {
            Text(
                "स",
                modifier = Modifier.align(Alignment.Center),
                color = Brand,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold
            )
        }
        Spacer(Modifier.width(8.dp))
        Text(
            strings.overlayHelpCta,
            color = Color.White,
            style = MaterialTheme.typography.labelMedium,
            fontWeight = FontWeight.SemiBold
        )
        Spacer(Modifier.width(6.dp))
        Box(
            modifier = Modifier
                .size(20.dp)
                .clip(CircleShape)
                .background(Color.White.copy(alpha = 0.2f))
                .clickable(onClick = onClose),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = Icons.Rounded.Close,
                contentDescription = strings.overlayClose,
                tint = Color.White,
                modifier = Modifier.size(12.dp)
            )
        }
    }
}

/** The expanded panel — a 3-step guided helper that mirrors the browser extension. */
@Composable
fun OverlayPanel(
    onClose: () -> Unit,
    onStop: () -> Unit
) {
    val strings = Strings[Language.English]
    var step by remember { mutableStateOf(1) }
    var fields by remember { mutableStateOf<List<FormField>>(emptyList()) }
    var analyzing by remember { mutableStateOf(false) }

    Surface(
        modifier = Modifier.fillMaxSize(),
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surface
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            // Header
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(28.dp)
                        .clip(RoundedCornerShape(8.dp))
                        .background(Brand),
                    contentAlignment = Alignment.Center
                ) {
                    Text("स", color = Color.White, fontWeight = FontWeight.Bold)
                }
                Spacer(Modifier.width(8.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        strings.brand,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                        color = Ink
                    )
                    Text(
                        strings.tagline,
                        style = MaterialTheme.typography.labelSmall,
                        color = Muted
                    )
                }
                Box(
                    modifier = Modifier
                        .size(28.dp)
                        .clip(CircleShape)
                        .background(BrandSoft)
                        .clickable(onClick = onClose),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Close,
                        contentDescription = strings.overlayClose,
                        tint = Brand,
                        modifier = Modifier.size(14.dp)
                    )
                }
            }

            Spacer(Modifier.height(12.dp))

            // Progress dots
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                for (i in 1..3) {
                    val active = step == i
                    val done = step > i
                    Box(
                        modifier = Modifier
                            .size(if (active) 12.dp else 8.dp)
                            .clip(CircleShape)
                            .background(if (active || done) Brand else BrandSoft)
                    )
                }
            }

            Spacer(Modifier.height(12.dp))

            when (step) {
                1 -> Step1Check(
                    strings = strings,
                    analyzing = analyzing,
                    fieldsCount = fields.size,
                    onCheck = {
                        analyzing = true
                        // Read the latest snapshot captured by the accessibility service
                        fields = FormDetector.latest()?.fields ?: emptyList()
                        analyzing = false
                        if (fields.isNotEmpty()) step = 2
                    }
                )
                2 -> Step2Guide(
                    strings = strings,
                    fields = fields,
                    onNext = { step = 3 }
                )
                else -> Step3Ready(
                    strings = strings,
                    onDone = { onStop() },
                    onRestart = { step = 1; fields = emptyList() }
                )
            }
        }
    }
}

@Composable
private fun Step1Check(
    strings: np.sahikadam.app.util.AppStrings,
    analyzing: Boolean,
    fieldsCount: Int,
    onCheck: () -> Unit
) {
    Column {
        Text(
            strings.overlayStep1Title,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold,
            color = Ink
        )
        Spacer(Modifier.height(4.dp))
        Text(
            strings.overlayStep1Desc,
            style = MaterialTheme.typography.bodySmall,
            color = Muted
        )
        Spacer(Modifier.height(14.dp))

        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(10.dp))
                .clickable(onClick = onCheck),
            color = Brand
        ) {
            Row(
                modifier = Modifier.padding(14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center
            ) {
                Text(
                    if (analyzing) strings.overlayAnalyzing else strings.overlayAnalyze,
                    color = Color.White,
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = FontWeight.SemiBold
                )
            }
        }

        if (fieldsCount == 0 && !analyzing) {
            Spacer(Modifier.height(12.dp))
            Surface(
                modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(10.dp)),
                color = BrandMist
            ) {
                Text(
                    strings.overlayNoForm,
                    modifier = Modifier.padding(12.dp),
                    style = MaterialTheme.typography.bodySmall,
                    color = Ink
                )
            }
        }
    }
}

@Composable
private fun Step2Guide(
    strings: np.sahikadam.app.util.AppStrings,
    fields: List<FormField>,
    onNext: () -> Unit
) {
    Column(modifier = Modifier.fillMaxSize()) {
        Text(
            strings.overlayStep2Title,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold,
            color = Ink
        )
        Spacer(Modifier.height(2.dp))
        Text(
            "${fields.size} ${strings.overlayFieldsFound}",
            style = MaterialTheme.typography.labelMedium,
            color = Brand,
            fontWeight = FontWeight.SemiBold
        )
        Spacer(Modifier.height(12.dp))

        // List of fields — show at most 6
        fields.take(6).forEach { field ->
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 4.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(BrandMist)
                    .padding(8.dp),
                verticalAlignment = Alignment.Top
            ) {
                Text(
                    "•",
                    color = Brand,
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.Bold
                )
                Spacer(Modifier.width(8.dp))
                Column {
                    Text(
                        field.label,
                        style = MaterialTheme.typography.bodySmall,
                        color = Ink,
                        fontWeight = FontWeight.SemiBold
                    )
                    Text(
                        "${strings.beforeFill}: ${guidanceFor(field)}",
                        style = MaterialTheme.typography.labelSmall,
                        color = Muted
                    )
                }
            }
        }

        Spacer(Modifier.weight(1f))
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(10.dp))
                .clickable(onClick = onNext),
            color = Brand
        ) {
            Text(
                strings.overlayChecklist,
                modifier = Modifier.padding(14.dp),
                color = Color.White,
                style = MaterialTheme.typography.labelLarge,
                fontWeight = FontWeight.SemiBold
            )
        }
    }
}

@Composable
private fun Step3Ready(
    strings: np.sahikadam.app.util.AppStrings,
    onDone: () -> Unit,
    onRestart: () -> Unit
) {
    val checks = remember {
        listOf(
            "Read the instructions at the top of the official page.",
            "Keep your supporting documents nearby.",
            "Check spellings and dates before you submit.",
            "Never share your password or one-time code with anyone.",
            "Review the government website's final confirmation before proceeding."
        )
    }
    Column(modifier = Modifier.fillMaxSize()) {
        Text(
            strings.overlayStep3Title,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold,
            color = Ink
        )
        Spacer(Modifier.height(8.dp))
        checks.forEachIndexed { idx, item ->
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 3.dp),
                verticalAlignment = Alignment.Top
            ) {
                Text("${idx + 1}.", color = Brand, fontWeight = FontWeight.Bold)
                Spacer(Modifier.width(6.dp))
                Text(item, style = MaterialTheme.typography.bodySmall, color = Ink)
            }
        }
        Spacer(Modifier.weight(1f))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Surface(
                modifier = Modifier
                    .weight(1f)
                    .clip(RoundedCornerShape(10.dp))
                    .clickable(onClick = onRestart),
                color = BrandSoft
            ) {
                Row(
                    modifier = Modifier.padding(10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.Center
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Refresh,
                        contentDescription = null,
                        tint = Brand,
                        modifier = Modifier.size(14.dp)
                    )
                    Spacer(Modifier.width(6.dp))
                    Text("Restart", color = Brand, style = MaterialTheme.typography.labelMedium)
                }
            }
            Surface(
                modifier = Modifier
                    .weight(1f)
                    .clip(RoundedCornerShape(10.dp))
                    .clickable(onClick = onDone),
                color = Brand
            ) {
                Text(
                    strings.overlayDone,
                    modifier = Modifier.padding(10.dp),
                    color = Color.White,
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.SemiBold
                )
            }
        }
    }
}

private fun guidanceFor(field: FormField): String {
    val label = field.label.lowercase()
    return when {
        "email" in label -> "Use an email you can open."
        "phone" in label || "mobile" in label -> "Use a number you control."
        "date" in label || "birth" in label -> "Check Bikram vs Gregorian."
        "name" in label -> "Match the spelling on your document."
        "address" in label || "district" in label -> "Pick the location on your document."
        else -> "Read the nearby instruction."
    }
}
