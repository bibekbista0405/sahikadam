package np.sahikadam.app.data

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import np.sahikadam.app.BuildConfig
import np.sahikadam.app.rules.RuleSetDto
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import retrofit2.HttpException
import retrofit2.Retrofit
import retrofit2.converter.kotlinx.serialization.asConverterFactory
import retrofit2.http.GET
import retrofit2.http.Query
import java.io.IOException
import java.util.concurrent.TimeUnit

interface SahiKadamApi {
    @GET("api/v1/services")
    suspend fun services(@Query("expand") expand: String = "kb"): ServicesResponse

    @GET("api/v1/rules")
    suspend fun rules(): RuleSetDto
}

sealed interface RefreshResult {
    data object Ok : RefreshResult
    data object NoServerConfigured : RefreshResult
    data object Offline : RefreshResult
    data class Failed(val reason: String) : RefreshResult
}

val AppJson = Json { ignoreUnknownKeys = true; explicitNulls = false }

object Api {
    val baseUrl: String = BuildConfig.API_BASE_URL

    val client: SahiKadamApi? by lazy {
        if (baseUrl.isBlank()) return@lazy null
        Retrofit.Builder()
            .baseUrl(baseUrl)
            .client(
                OkHttpClient.Builder()
                    .connectTimeout(8, TimeUnit.SECONDS)
                    .readTimeout(12, TimeUnit.SECONDS)
                    .build()
            )
            .addConverterFactory(AppJson.asConverterFactory("application/json".toMediaType()))
            .build()
            .create(SahiKadamApi::class.java)
    }
}

// The UI always reads from the Room cache; the network only replaces it.
class ServiceRepository(context: Context) {
    private val dao = AppDatabase.get(context).serviceDao()

    fun observeAll(): Flow<List<Service>> = dao.observeAll().map { rows ->
        rows.mapNotNull { row ->
            runCatching { AppJson.decodeFromString(ServiceDto.serializer(), row.json).toDomain() }.getOrNull()
        }
    }

    fun observeLastFetched(): Flow<Long?> = dao.observeLastFetched()

    suspend fun refresh(): RefreshResult = withContext(Dispatchers.IO) {
        val api = Api.client ?: return@withContext RefreshResult.NoServerConfigured
        try {
            val response = api.services()
            val now = System.currentTimeMillis()
            val rows = response.services
                .filter { it.status == "published" }
                .map { dto -> ServiceEntity(dto.id, dto.titleEn, AppJson.encodeToString(ServiceDto.serializer(), dto), now) }
            dao.replaceAll(rows)
            RefreshResult.Ok
        } catch (e: IOException) {
            RefreshResult.Offline
        } catch (e: HttpException) {
            RefreshResult.Failed("HTTP ${e.code()}")
        } catch (e: kotlinx.serialization.SerializationException) {
            RefreshResult.Failed("Unexpected response format")
        }
    }
}
