package np.sahikadam.app.ui.theme

import android.app.Activity
import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext

// Light scheme — SahiKadam brand palette
private val LightColors = lightColorScheme(
    primary = Brand,
    onPrimary = Surface,
    primaryContainer = BrandSoft,
    onPrimaryContainer = BrandDeep,
    secondary = Ink2,
    onSecondary = Surface,
    secondaryContainer = Surface2,
    onSecondaryContainer = Ink,
    tertiary = Amber,
    onTertiary = Surface,
    tertiaryContainer = AmberSoft,
    onTertiaryContainer = Ink,
    background = Surface,
    onBackground = Ink,
    surface = Surface,
    onSurface = Ink,
    surfaceVariant = Surface2,
    onSurfaceVariant = Ink2,
    surfaceTint = Brand,
    outline = Line,
    outlineVariant = Line2,
    error = Rose,
    onError = Surface,
    errorContainer = RoseSoft,
    onErrorContainer = Rose
)

// Dark scheme — calm dark variant
private val DarkColors = darkColorScheme(
    primary = Brand,
    onPrimary = Ink,
    primaryContainer = BrandDeep,
    onPrimaryContainer = BrandSoft,
    secondary = Surface2,
    onSecondary = Ink,
    secondaryContainer = Ink2,
    onSecondaryContainer = Surface,
    background = Color(0xFF0B1410),
    onBackground = Color(0xFFE8EDEA),
    surface = Color(0xFF0E1B14),
    onSurface = Color(0xFFE8EDEA),
    surfaceVariant = Color(0xFF1A2A20),
    onSurfaceVariant = Color(0xFFB5C2BB),
    outline = Color(0xFF3A4A41),
    outlineVariant = Color(0xFF2A3A30),
    error = Rose,
    errorContainer = Rose
)

@Composable
fun SahiKadamTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = false,
    content: @Composable () -> Unit
) {
    val context = LocalContext.current
    val colors = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ->
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        darkTheme -> DarkColors
        else -> LightColors
    }
    MaterialTheme(
        colorScheme = colors,
        typography = AppTypography,
        content = content
    )
}
