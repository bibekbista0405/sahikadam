package np.sahikadam.app.data

import androidx.room.Entity
import androidx.room.PrimaryKey
import kotlinx.serialization.Serializable
import np.sahikadam.app.util.Language

// ---- Wire format: GET /api/v1/services?expand=kb ----

@Serializable
data class ServicesResponse(val services: List<ServiceDto>)

@Serializable
data class CategoryDto(val slug: String, val nameEn: String, val nameNe: String)

@Serializable
data class DocDto(val name: String, val description: String = "")

@Serializable
data class KnowledgeBaseDto(
    val requiredDocsEn: List<DocDto> = emptyList(),
    val requiredDocsNe: List<DocDto> = emptyList(),
    val eligibilityEn: String = "",
    val eligibilityNe: String = "",
    val feesEn: String = "",
    val feesNe: String = "",
    val processStepsEn: List<String> = emptyList(),
    val processStepsNe: List<String> = emptyList(),
    val processingTimeEn: String = "",
    val processingTimeNe: String = "",
)

@Serializable
data class PortalDto(val id: Int, val hostname: String, val officialUrl: String, val verificationStatus: String)

@Serializable
data class ServiceDto(
    val id: String,
    val titleEn: String,
    val titleNe: String,
    val descriptionEn: String = "",
    val descriptionNe: String = "",
    val status: String = "published",
    val departmentEn: String = "",
    val departmentNe: String = "",
    val officialUrl: String = "",
    val verificationStatus: String = "needs_verification",
    val lastVerifiedAt: String? = null,
    val category: CategoryDto,
    val knowledgeBase: KnowledgeBaseDto = KnowledgeBaseDto(),
    val portals: List<PortalDto> = emptyList(),
)

// ---- Room cache: one row per service, the full DTO as JSON ----

@Entity(tableName = "services")
data class ServiceEntity(
    @PrimaryKey val id: String,
    val titleEn: String,
    val json: String,
    val fetchedAt: Long,
)

// ---- Domain model for the UI ----

data class Bi(val en: String, val ne: String) {
    operator fun get(lang: Language): String = if (lang == Language.Nepali && ne.isNotBlank()) ne else en
}

data class Doc(val key: String, val name: Bi, val description: Bi)

data class Service(
    val id: String,
    val title: Bi,
    val description: Bi,
    val department: Bi,
    val category: Bi,
    val officialUrl: String,
    val verified: Boolean,
    val eligibility: Bi,
    val fees: Bi,
    val processingTime: Bi,
    val documents: List<Doc>,
    val stepsEn: List<String>,
    val stepsNe: List<String>,
    val portals: List<PortalDto>,
) {
    fun steps(lang: Language): List<String> = if (lang == Language.Nepali && stepsNe.isNotEmpty()) stepsNe else stepsEn
}

fun ServiceDto.toDomain(): Service {
    val kb = knowledgeBase
    // Ticks are keyed by the English document name so they survive a language switch.
    val docs = kb.requiredDocsEn.mapIndexed { i, en ->
        val ne = kb.requiredDocsNe.getOrNull(i)
        Doc(key = en.name, name = Bi(en.name, ne?.name ?: ""), description = Bi(en.description, ne?.description ?: ""))
    }
    return Service(
        id = id,
        title = Bi(titleEn, titleNe),
        description = Bi(descriptionEn, descriptionNe),
        department = Bi(departmentEn, departmentNe),
        category = Bi(category.nameEn, category.nameNe),
        officialUrl = officialUrl,
        verified = verificationStatus == "verified",
        eligibility = Bi(kb.eligibilityEn, kb.eligibilityNe),
        fees = Bi(kb.feesEn, kb.feesNe),
        processingTime = Bi(kb.processingTimeEn, kb.processingTimeNe),
        documents = docs,
        stepsEn = kb.processStepsEn,
        stepsNe = kb.processStepsNe,
        portals = portals,
    )
}
