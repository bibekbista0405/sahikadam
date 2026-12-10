package np.sahikadam.app

import android.app.Application
import np.sahikadam.app.data.ServiceRepository
import np.sahikadam.app.util.LanguageManager

class SahiKadamApp : Application() {
    lateinit var repo: ServiceRepository
    lateinit var langManager: LanguageManager

    override fun onCreate() {
        super.onCreate()
        repo = ServiceRepository(this)
        langManager = LanguageManager(this)
    }
}
