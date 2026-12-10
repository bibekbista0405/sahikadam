package np.sahikadam.app.data

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Transaction
import kotlinx.coroutines.flow.Flow

@Dao
interface ServiceDao {
    @Query("SELECT * FROM services ORDER BY titleEn ASC")
    fun observeAll(): Flow<List<ServiceEntity>>

    @Query("SELECT MAX(fetchedAt) FROM services")
    fun observeLastFetched(): Flow<Long?>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(items: List<ServiceEntity>)

    @Query("DELETE FROM services")
    suspend fun clear()

    @Transaction
    suspend fun replaceAll(items: List<ServiceEntity>) {
        clear()
        insertAll(items)
    }
}
