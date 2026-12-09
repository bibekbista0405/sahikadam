package np.sahikadam.app.ui.components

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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import np.sahikadam.app.data.Service
import np.sahikadam.app.ui.theme.Amber
import np.sahikadam.app.ui.theme.AmberSoft
import np.sahikadam.app.ui.theme.Brand
import np.sahikadam.app.ui.theme.BrandSoft
import np.sahikadam.app.ui.theme.Ink
import np.sahikadam.app.ui.theme.Line
import np.sahikadam.app.ui.theme.Muted

/** A single service row card. */
@Composable
fun ServiceCard(
    service: Service,
    available: String,
    comingSoon: String,
    underReview: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val isAvailable = service.status == "published"
    val isVerified = service.verificationStatus == "verified"

    Surface(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .clickable(onClick = onClick)
            .border(1.dp, Line, RoundedCornerShape(14.dp)),
        color = MaterialTheme.colorScheme.surface
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(
                text = service.titleEn,
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.SemiBold,
                color = Ink,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )
            Spacer(Modifier.height(4.dp))
            Text(
                text = service.descriptionEn,
                style = MaterialTheme.typography.bodySmall,
                color = Muted,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
                lineHeight = MaterialTheme.typography.bodySmall.lineHeight
            )
            Spacer(Modifier.height(12.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                StatusPill(
                    text = if (isAvailable) available else comingSoon,
                    color = if (isAvailable) Brand else Muted,
                    background = if (isAvailable) BrandSoft else MaterialTheme.colorScheme.surfaceVariant
                )
                Row(verticalAlignment = Alignment.CenterVertically) {
                    if (!isVerified) {
                        StatusPill(
                            text = underReview,
                            color = Amber,
                            background = AmberSoft
                        )
                        Spacer(Modifier.width(8.dp))
                    }
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.ArrowForward,
                        contentDescription = null,
                        tint = Brand,
                        modifier = Modifier.size(16.dp)
                    )
                }
            }
        }
    }
}
