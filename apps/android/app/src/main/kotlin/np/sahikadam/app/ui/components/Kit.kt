package np.sahikadam.app.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import np.sahikadam.app.ui.theme.Ink
import np.sahikadam.app.ui.theme.Leaf
import np.sahikadam.app.ui.theme.Marigold
import np.sahikadam.app.ui.theme.Rule
import np.sahikadam.app.ui.theme.Slate
import np.sahikadam.app.ui.theme.Stamp
import np.sahikadam.app.ui.theme.Surface
import np.sahikadam.app.ui.theme.TextColor
import np.sahikadam.app.ui.theme.Wash

/** The crimson "तयार / Ready" stamp. [land] animates it in once. */
@Composable
fun ReadyStamp(main: String, sub: String, land: Boolean = false, modifier: Modifier = Modifier, scale: Float = 1f) {
    val anim = remember { Animatable(if (land) 1.6f else 1f) }
    LaunchedEffect(land) {
        if (land) anim.animateTo(1f, spring(dampingRatio = Spring.DampingRatioMediumBouncy, stiffness = Spring.StiffnessMedium))
    }
    Column(
        modifier = modifier
            .graphicsLayer {
                rotationZ = -7f
                scaleX = anim.value * scale
                scaleY = anim.value * scale
            }
            .semantics { contentDescription = "$main — $sub" }
            .border(BorderStroke(3.dp, Stamp), RoundedCornerShape(6.dp))
            .padding(3.dp)
            .border(BorderStroke(1.dp, Stamp), RoundedCornerShape(4.dp))
            .padding(horizontal = 12.dp, vertical = 4.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(main, color = Stamp, fontSize = 24.sp, fontWeight = FontWeight.ExtraBold, lineHeight = 26.sp)
        Text(sub, color = Stamp, fontSize = 11.sp, fontWeight = FontWeight.Bold, lineHeight = 12.sp)
    }
}

/** A paper file: folder tab with [tab] text above a white sheet. */
@Composable
fun PaperFile(tab: String, modifier: Modifier = Modifier, onClick: (() -> Unit)? = null, content: @Composable () -> Unit) {
    Column(modifier) {
        Box(
            Modifier
                .clip(RoundedCornerShape(topStart = 8.dp, topEnd = 8.dp))
                .background(Wash)
                .border(1.dp, Rule, RoundedCornerShape(topStart = 8.dp, topEnd = 8.dp))
                .padding(horizontal = 12.dp, vertical = 2.dp)
        ) {
            Text(tab, style = MaterialTheme.typography.labelSmall, color = Ink, fontWeight = FontWeight.Bold)
        }
        val sheet = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(topEnd = 10.dp, bottomStart = 10.dp, bottomEnd = 10.dp))
            .background(Surface)
            .border(1.dp, Rule, RoundedCornerShape(topEnd = 10.dp, bottomStart = 10.dp, bottomEnd = 10.dp))
        Box((if (onClick != null) sheet.clickable(onClick = onClick) else sheet).padding(16.dp)) { content() }
    }
}

@Composable
fun ProgressLine(ready: Int, total: Int, label: String) {
    val done = total > 0 && ready >= total
    Column(Modifier.fillMaxWidth()) {
        Text(label, style = MaterialTheme.typography.labelMedium, color = TextColor)
        Spacer(Modifier.height(4.dp))
        LinearProgressIndicator(
            progress = { if (total == 0) 0f else (ready.toFloat() / total).coerceIn(0f, 1f) },
            modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp)),
            color = if (done) Leaf else Marigold,
            trackColor = Wash,
        )
    }
}

@Composable
fun PrimaryButton(text: String, onClick: () -> Unit, modifier: Modifier = Modifier) {
    Button(
        onClick = onClick,
        modifier = modifier.heightIn(min = 52.dp),
        shape = RoundedCornerShape(10.dp),
        colors = ButtonDefaults.buttonColors(containerColor = Ink, contentColor = Surface),
    ) { Text(text, style = MaterialTheme.typography.labelLarge) }
}

@Composable
fun SecondaryButton(text: String, onClick: () -> Unit, modifier: Modifier = Modifier) {
    OutlinedButton(
        onClick = onClick,
        modifier = modifier.heightIn(min = 52.dp),
        shape = RoundedCornerShape(10.dp),
        border = BorderStroke(2.dp, Ink),
    ) { Text(text, style = MaterialTheme.typography.labelLarge, color = Ink) }
}

@Composable
fun TopBar(title: String, onBack: (() -> Unit)?, backLabel: String, trailing: @Composable () -> Unit = {}) {
    Row(
        Modifier.fillMaxWidth().heightIn(min = 56.dp).padding(horizontal = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (onBack != null) {
            IconButton(onClick = onBack, modifier = Modifier.size(48.dp)) {
                Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = backLabel, tint = Ink)
            }
        } else {
            Spacer(Modifier.width(12.dp))
        }
        Text(title, style = MaterialTheme.typography.titleMedium, color = Ink, modifier = Modifier.weight(1f))
        trailing()
    }
}

@Composable
fun Notice(text: String, background: androidx.compose.ui.graphics.Color, modifier: Modifier = Modifier) {
    Text(
        text,
        modifier = modifier.fillMaxWidth().clip(RoundedCornerShape(10.dp)).background(background).padding(14.dp),
        style = MaterialTheme.typography.bodyMedium,
        color = TextColor,
    )
}

@Composable
fun LabeledValue(label: String, value: String) {
    Column(Modifier.fillMaxWidth().padding(vertical = 10.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Text(label, style = MaterialTheme.typography.labelMedium, color = Slate)
        Text(value, style = MaterialTheme.typography.bodyLarge, color = TextColor)
    }
}
