package np.sahikadam.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable

private val Colors = lightColorScheme(
    primary = Ink,
    onPrimary = Surface,
    primaryContainer = Wash,
    onPrimaryContainer = Ink,
    secondary = Slate,
    onSecondary = Surface,
    tertiary = Marigold,
    background = Paper,
    onBackground = TextColor,
    surface = Surface,
    onSurface = TextColor,
    surfaceVariant = Wash,
    onSurfaceVariant = Slate,
    outline = Rule,
    error = Stamp,
    onError = Surface,
    errorContainer = StampSoft,
    onErrorContainer = Stamp,
)

// Light only: the paper-file visual language depends on it.
@Composable
fun SahiKadamTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = Colors, typography = AppTypography, content = content)
}
