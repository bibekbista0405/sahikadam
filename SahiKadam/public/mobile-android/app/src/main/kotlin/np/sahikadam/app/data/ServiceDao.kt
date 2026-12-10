package np.sahikadam.app.data

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import kotlinx.coroutines.flow.Flow

@Dao
interface ServiceDao {

    @Query("SELECT * FROM services ORDER BY titleEn ASC")
    fun observeAll(): Flow<List<ServiceEntity>>

    @Query("SELECT * FROM services WHERE id = :id LIMIT 1")
    suspend fun getById(id: String): ServiceEntity?

    @Query("SELECT COUNT(*) FROM services")
    suspend fun count(): Int

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(items: List<ServiceEntity>)

    @Query("DELETE FROM services")
    suspend fun clear()

    @Query("SELECT updatedAt FROM services ORDER BY updatedAt DESC LIMIT 1")
    suspend fun lastUpdatedAt(): Long?
}
