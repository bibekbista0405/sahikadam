package np.sahikadam.app

import android.app.Application
import np.sahikadam.app.data.ProgressStore
import np.sahikadam.app.data.RulesRepository
import np.sahikadam.app.data.ServiceRepository
import np.sahikadam.app.util.LanguageManager

class SahiKadamApp : Application() {
    lateinit var repo: ServiceRepository
    lateinit var rules: RulesRepository
    lateinit var progress: ProgressStore
    lateinit var langManager: LanguageManager

    override fun onCreate() {
        super.onCreate()
        repo = ServiceRepository(this)
        rules = RulesRepository(this)
        progress = ProgressStore(this)
        langManager = LanguageManager(this)
    }
}
