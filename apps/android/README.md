# SahiKadam Android — Build & Install Guide

A clean, modern native Android app built with **Kotlin + Jetpack Compose + Material 3**.
Builds the APK from the **command line** — **no Android Studio required**.

The app shows the SahiKadam service catalogue, supports **English / Nepali**,
works **offline** (Room cache), and includes a **floating overlay bubble** that
helps the user fill government forms step by step (like the browser extension).

---

## What you need (one-time setup on Windows)

You need three things on your Windows machine:

| Tool | Version | Where to get it |
|------|---------|-----------------|
| **JDK 17 or 21** | 17.x or 21.x | https://adoptium.net/temurin/releases/?version=21 — pick **Windows x64 .msi** |
| **Android Command-line tools** | latest | https://developer.android.com/studio#command-line-tools-only — pick **commandlinetools-win-XXXX_latest.zip** |
| **Git** (optional, only to clone) | any | https://git-scm.com/download/win |

> You **do not** need Android Studio. You **do not** need an emulator (you can install the APK directly on your phone).

---

## Step 1 — Install JDK 21

1. Download `Temurin 21 .msi` from https://adoptium.net/temurin/releases/?version=21
2. Run the installer. Make sure **"Set JAVA_HOME variable"** is checked.
3. Verify in a **new** PowerShell window:

```powershell
java -version
echo $env:JAVA_HOME
```

You should see `openjdk version "21..."` and a JAVA_HOME path like `C:\Program Files\Eclipse Adoptium\jdk-21...`.

---

## Step 2 — Install Android SDK (command-line tools only)

1. Create the SDK folder:
```powershell
mkdir C:\Android\Sdk\cmdline-tools
```

2. Download **commandlinetools-win-XXXX_latest.zip** from https://developer.android.com/studio#command-line-tools-only

3. Unzip it. Inside the zip you'll find a folder called `cmdline-tools`. Move that folder so the final path is:
```
C:\Android\Sdk\cmdline-tools\latest\
```
(The folder you just moved must be **renamed** to `latest`. Inside `latest\` you should see `bin\sdkmanager.bat`.)

4. Set environment variables (run once in PowerShell as Administrator):
```powershell
[System.Environment]::SetEnvironmentVariable("ANDROID_HOME", "C:\Android\Sdk", "User")
[System.Environment]::SetEnvironmentVariable("ANDROID_SDK_ROOT", "C:\Android\Sdk", "User")
$oldPath = [System.Environment]::GetEnvironmentVariable("Path", "User")
$newPath = "$oldPath;C:\Android\Sdk\cmdline-tools\latest\bin;C:\Android\Sdk\platform-tools"
[System.Environment]::SetEnvironmentVariable("Path", $newPath, "User")
```

5. **Close and reopen** PowerShell so the new env vars take effect. Then accept licenses and install the platform + build-tools:

```powershell
sdkmanager --licenses
sdkmanager "platform-tools" "platforms;android-34" "build-tools;34.0.0"
```

(When prompted, type `y` to accept each license.)

6. Verify:
```powershell
sdkmanager --list_installed
```

You should see `platform-tools`, `platforms;android-34`, `build-tools;34.0.0`.

---

## Step 3 — Point the project at the SDK

In the project folder `mobile-android\`, copy `local.properties.example` to `local.properties`:

```powershell
cd mobile-android
copy local.properties.example local.properties
```

Then edit `local.properties` and set the path to your SDK. Use forward slashes or double backslashes:

```properties
sdk.dir=C:/Android/Sdk
```

Save the file. (Gradle will read this on every build.)

---

## Step 4 — Build the APK

In the project folder `mobile-android\`:

```powershell
.\gradlew.bat :app:assembleDebug
```

The first build downloads all dependencies (Compose, Room, Retrofit, etc.) — **it takes 5–15 minutes** the first time. Subsequent builds take ~30 seconds.

When it finishes, the APK is at:

```
app\build\outputs\apk\debug\app-debug.apk
```

---

## Step 5 — Install the APK on your phone

**Option A — via USB (recommended):**

1. On your phone: **Settings → About phone → tap "Build number" 7 times** to enable Developer options.
2. **Settings → System → Developer options → enable USB debugging**.
3. Connect your phone via USB. Accept the "Allow USB debugging?" prompt.
4. From the project folder:

```powershell
adb install -r app\build\outputs\apk\debug\app-debug.apk
```

(`adb` is in `C:\Android\Sdk\platform-tools\` which you added to PATH in Step 2.)

**Option B — copy the APK manually:**

1. Copy `app\build\outputs\apk\debug\app-debug.apk` to your phone (email, Drive, USB transfer, etc.).
2. On your phone, open the file (File Manager → tap the APK).
3. Allow "Install from unknown sources" when prompted.

---

## Step 6 — Grant the three permissions (in the app)

Open **SahiKadam** from your app drawer. On the **Settings** screen inside the app, grant the three permissions:

1. **Floating helper (overlay)** — tap "Grant overlay permission". This opens Android's "Display over other apps" screen. Toggle SahiKadam **on**. This lets the app show the floating bubble on top of other apps.

2. **Form detection (accessibility)** — tap "Open accessibility settings". Find **SahiKadam Form Helper** in the list, toggle it **on**, accept the confirmation dialog. This lets the app detect when a form is open in your browser and read field labels. (It never reads passwords, OTPs, or what you type.)

3. **Notifications** — when you start the overlay, Android will ask for notification permission. Allow it (needed so the overlay can run as a foreground service).

---

## Step 7 — Use it

1. On the home screen, tap **"Start form helper"**. A green floating bubble appears.
2. Open any government website / form in your browser.
3. Tap the floating bubble. The expanded panel shows the 3-step flow:
   - **Step 1 — Check**: tap "Check this page". The app reads the form fields (labels only — never values).
   - **Step 2 — Understand**: see a plain-language explanation of each field.
   - **Step 3 — Ready**: a pre-submit checklist.
4. Drag the bubble anywhere on screen.
5. Tap the **×** on the bubble, or tap the notification, to stop the helper.

---

## Common build issues

| Problem | Fix |
|---------|-----|
| `'gradlew.bat' is not recognized` | Make sure you're in the `mobile-android\` folder. Run `cd mobile-android` first. |
| `sdk.dir not set` | Create `local.properties` as described in Step 3. |
| `Failed to transform ... jlink executable does not exist` | JDK is missing — install Temurin 21 (Step 1) and restart PowerShell. |
| `Could not resolve all files for configuration` | Network/proxy issue. Re-run `.\gradlew.bat --refresh-dependencies :app:assembleDebug`. |
| `License not accepted` | Re-run `sdkmanager --licenses` and type `y` to each prompt. |
| Build is slow first time | Normal — it downloads ~500 MB of Compose / AndroidX artifacts. Be patient. |
| ADB doesn't see phone | Enable USB debugging (Step 5), use a data cable (not charge-only), accept the prompt on the phone. |

---

## Build a release (signed) APK

For distribution you want a signed release build. Generate a keystore once:

```powershell
keytool -genkey -v -keystore sahikadam.keystore -alias sahikadam -keyalg RSA -keysize 2048 -validity 10000
```

(Keep this file safe — losing it means you can't update the app on Play Store.)

Add to `app\build.gradle.kts` inside `android { signingConfigs { ... } }`:

```kotlin
signingConfigs {
    create("release") {
        storeFile = file("../sahikadam.keystore")
        storePassword = System.getenv("KEYSTORE_PASSWORD")
        keyAlias = "sahikadam"
        keyPassword = System.getenv("KEY_PASSWORD")
    }
}
```

Then:

```powershell
$env:KEYSTORE_PASSWORD="your_keystore_password"
$env:KEY_PASSWORD="your_key_password"
.\gradlew.bat :app:assembleRelease
```

The signed APK is at `app\build\outputs\apk\release\app-release.apk`.

---

## Project structure

```
mobile-android/
├── build.gradle.kts              # Root build
├── settings.gradle.kts           # Project layout
├── gradle.properties             # Heap size, AndroidX flags
├── local.properties.example      # Template — copy to local.properties and set sdk.dir
├── gradlew.bat                   # Windows build script (use this)
├── gradlew                       # macOS/Linux build script
├── gradle/wrapper/               # Wrapper jar + version config
└── app/
    ├── build.gradle.kts          # App module + dependencies
    ├── proguard-rules.pro
    └── src/main/
        ├── AndroidManifest.xml   # Permissions: INTERNET, SYSTEM_ALERT_WINDOW, FOREGROUND_SERVICE, accessibility
        ├── res/
        │   ├── values/           # strings.xml, colors.xml, themes.xml
        │   ├── xml/              # accessibility_service_config.xml, backup rules
        │   ├── drawable/         # Vector launcher icon
        │   └── mipmap-anydpi-v26/# Adaptive icon
        └── kotlin/np/sahikadam/app/
            ├── SahiKadamApp.kt          # Application
            ├── MainActivity.kt          # Compose host
            ├── data/                    # Room + Retrofit
            │   ├── Service.kt
            │   ├── ServiceDao.kt
            │   ├── AppDatabase.kt
            │   └── ServiceRepository.kt
            ├── ui/
            │   ├── theme/               # Brand colors + Material 3
            │   ├── components/           # Brand mark, language toggle, service card
            │   ├── screens/             # Home, ServiceDetail, Checklist, Settings
            │   ├── AppViewModel.kt
            │   └── Navigation.kt
            ├── service/
            │   ├── OverlayService.kt          # Floating bubble + panel
            │   ├── OverlayComposables.kt      # Compose UI for the overlay
            │   └── FormAccessibilityService.kt # Detects forms in browser
            └── util/
                ├── LanguageManager.kt         # DataStore-backed EN/NE
                ├── Strings.kt                 # Bilingual copy
                └── Permissions.kt             # Overlay + accessibility helpers
```

---

## Privacy

- The app **never** reads passwords, OTPs, file inputs, or anything the user has typed.
- The accessibility service reads only field **labels** and **types**.
- The overlay never transmits data off the device.
- All cached service data stays in the local Room database.

## License

Same as the parent SahiKadam project.
