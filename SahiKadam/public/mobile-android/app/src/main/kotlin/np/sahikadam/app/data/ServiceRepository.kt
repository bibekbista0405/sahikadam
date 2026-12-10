package np.sahikadam.app.data

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.withContext
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import retrofit2.Retrofit
import retrofit2.converter.kotlinx.serialization.asConverterFactory
import retrofit2.http.GET
import java.util.concurrent.TimeUnit

interface SahiKadamApi {
    @GET("api/v1/services")
    suspend fun services(): ServicesResponse
}

/**
 * Repository: tries the network first, falls back to the local Room cache.
 * Always serves the UI from the cache so the screen renders instantly even
 * when offline — the network only refreshes the cache in the background.
 */
class ServiceRepository(context: Context) {

    private val dao = AppDatabase.get(context).serviceDao()
    private val json = Json { ignoreUnknownKeys = true; encodeDefaults = true }

    private val client = OkHttpClient.Builder()
        .connectTimeout(8, TimeUnit.SECONDS)
        .readTimeout(10, TimeUnit.SECONDS)
        .build()

    // NOTE: change this to your deployed backend when building for production.
    // For local dev, use http://10.0.2.2:3000 (Android emulator maps host loopback).
    private val baseUrl = "http://10.0.2.2:3000/"

    private val api: SahiKadamApi = Retrofit.Builder()
        .baseUrl(baseUrl)
        .client(client)
        .addConverterFactory(json.asConverterFactory("application/json".toMediaType()))
        .build()
        .create(SahiKadamApi::class.java)

    fun observeAll(): Flow<List<Service>> =
        dao.observeAll().map { rows ->
            rows.map { row ->
                val steps = json.decodeFromString<List<Step>>(row.stepsJson)
                val docs = json.decodeFromString<List<ServiceDocument>>(row.documentsJson)
                row.toDomain(steps, docs)
            }
        }

    suspend fun refresh(): Result<Unit> = withContext(Dispatchers.IO) {
        try {
            val response = api.services()
            val now = System.currentTimeMillis()
            val entities = response.services.map { dto ->
                dto.toEntity(
                    stepsJson = json.encodeToString(dto.steps),
                    documentsJson = json.encodeToString(dto.documents),
                    now = now
                )
            }
            dao.clear()
            dao.insertAll(entities)
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getById(id: String): Service? = withContext(Dispatchers.IO) {
        dao.getById(id)?.let { row ->
            val steps = json.decodeFromString<List<Step>>(row.stepsJson)
            val docs = json.decodeFromString<List<ServiceDocument>>(row.documentsJson)
            row.toDomain(steps, docs)
        }
    }
}
