package np.sahikadam.app.ui.theme

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import np.sahikadam.app.R

// Mukta covers Devanagari and Latin in one family (SIL OFL, see assets/OFL-Mukta.txt).
val Mukta = FontFamily(
    Font(R.font.mukta_regular, FontWeight.Normal),
    Font(R.font.mukta_medium, FontWeight.Medium),
    Font(R.font.mukta_bold, FontWeight.Bold),
    Font(R.font.mukta_extrabold, FontWeight.ExtraBold),
)

private fun style(size: Int, line: Int, weight: FontWeight) =
    TextStyle(fontFamily = Mukta, fontSize = size.sp, lineHeight = line.sp, fontWeight = weight)

val AppTypography = Typography(
    displaySmall = style(32, 38, FontWeight.ExtraBold),
    headlineMedium = style(26, 32, FontWeight.ExtraBold),
    headlineSmall = style(22, 28, FontWeight.Bold),
    titleLarge = style(20, 26, FontWeight.Bold),
    titleMedium = style(17, 24, FontWeight.Bold),
    titleSmall = style(15, 21, FontWeight.Bold),
    bodyLarge = style(17, 26, FontWeight.Normal),
    bodyMedium = style(16, 24, FontWeight.Normal),
    bodySmall = style(14, 20, FontWeight.Normal),
    labelLarge = style(16, 22, FontWeight.Bold),
    labelMedium = style(14, 20, FontWeight.Medium),
    labelSmall = style(12, 16, FontWeight.Medium),
)
