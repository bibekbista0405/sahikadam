# Keep Kotlin metadata
-keep class kotlin.Metadata { *; }
# Keep Compose runtime
-dontwarn androidx.compose.**
# Keep Room entities
-keep class np.sahikadam.app.data.** { *; }
