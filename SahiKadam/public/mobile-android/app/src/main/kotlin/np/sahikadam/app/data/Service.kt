package np.sahikadam.app.data

import androidx.room.Entity
import androidx.room.PrimaryKey
import kotlinx.serialization.Serializable

@Serializable
@Entity(tableName = "services")
data class ServiceEntity(
    @PrimaryKey val id: String,
    val titleEn: String,
    val titleNe: String,
    val descriptionEn: String,
    val descriptionNe: String,
    val category: String,
    val status: String,            // published | planned
    val verificationStatus: String, // verified | under_review
    val officialUrl: String,
    val stepsJson: String,         // JSON-encoded List<Step>
    val documentsJson: String,     // JSON-encoded List<Document>
    val feeEn: String,
    val feeNe: String,
    val updatedAt: Long
)

@Serializable
data class Step(
    val order: Int,
    val titleEn: String,
    val titleNe: String,
    val detailEn: String,
    val detailNe: String
)

@Serializable
data class ServiceDocument(
    val nameEn: String,
    val nameNe: String,
    val required: Boolean
)

@Serializable
data class ServiceDto(
    val id: String,
    val titleEn: String,
    val titleNe: String,
    val descriptionEn: String,
    val descriptionNe: String,
    val category: String,
    val status: String,
    val verificationStatus: String,
    val officialUrl: String,
    val steps: List<Step> = emptyList(),
    val documents: List<ServiceDocument> = emptyList(),
    val feeEn: String = "",
    val feeNe: String = ""
)

@Serializable
data class ServicesResponse(val services: List<ServiceDto>)

// Convenience domain model for UI consumption
data class Service(
    val id: String,
    val titleEn: String,
    val titleNe: String,
    val descriptionEn: String,
    val descriptionNe: String,
    val category: String,
    val status: String,
    val verificationStatus: String,
    val officialUrl: String,
    val steps: List<Step>,
    val documents: List<ServiceDocument>,
    val feeEn: String,
    val feeNe: String
)

fun ServiceDto.toDomain(): Service = Service(
    id, titleEn, titleNe, descriptionEn, descriptionNe, category,
    status, verificationStatus, officialUrl, steps, documents, feeEn, feeNe
)

fun ServiceEntity.toDomain(
    steps: List<Step>,
    documents: List<ServiceDocument>
): Service = Service(
    id, titleEn, titleNe, descriptionEn, descriptionNe, category,
    status, verificationStatus, officialUrl, steps, documents, feeEn, feeNe
)

fun ServiceDto.toEntity(
    stepsJson: String,
    documentsJson: String,
    now: Long
): ServiceEntity = ServiceEntity(
    id = id,
    titleEn = titleEn,
    titleNe = titleNe,
    descriptionEn = descriptionEn,
    descriptionNe = descriptionNe,
    category = category,
    status = status,
    verificationStatus = verificationStatus,
    officialUrl = officialUrl,
    stepsJson = stepsJson,
    documentsJson = documentsJson,
    feeEn = feeEn,
    feeNe = feeNe,
    updatedAt = now
)
