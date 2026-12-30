plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val ciRunNumber = System.getenv("GITHUB_RUN_NUMBER")?.toIntOrNull()
val computedVersionCode = if (ciRunNumber != null) 5 + ciRunNumber else 6
val computedVersionName = if (ciRunNumber != null) "5.$ciRunNumber" else "5.1"

val ksPath = System.getenv("KRAL_KEYSTORE_PATH")
val ksStorePass = System.getenv("KRAL_STORE_PASS")
val ksKeyAlias = System.getenv("KRAL_KEY_ALIAS")
val ksKeyPass = System.getenv("KRAL_KEY_PASS")
val hasFixedKeystore = !ksPath.isNullOrBlank() && file(ksPath).exists() &&
    !ksStorePass.isNullOrBlank() && !ksKeyAlias.isNullOrBlank() && !ksKeyPass.isNullOrBlank()

android {
    namespace = "com.otokokpit.bridge"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.otokokpit.bridge"
        minSdk = 26
        targetSdk = 34
        versionCode = computedVersionCode
        versionName = computedVersionName
    }

    signingConfigs {
        if (hasFixedKeystore) {
            create("kralFixed") {
                storeFile = file(ksPath!!)
                storePassword = ksStorePass
                keyAlias = ksKeyAlias
                keyPassword = ksKeyPass
            }
        }
    }

    buildTypes {
        debug {
            if (hasFixedKeystore) {
                signingConfig = signingConfigs.getByName("kralFixed")
            }
        }
        release {
            isMinifyEnabled = false
            if (hasFixedKeystore) {
                signingConfig = signingConfigs.getByName("kralFixed")
            }
        }
    }

    compileOptions {
        isCoreLibraryDesugaringEnabled = true
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    coreLibraryDesugaring("com.android.tools:desugar_jdk_libs_nio:2.1.5")
    implementation("androidx.media3:media3-exoplayer:1.4.1")
    implementation("androidx.media3:media3-exoplayer-hls:1.4.1")
    implementation("androidx.media3:media3-exoplayer-rtsp:1.4.1")
    implementation("com.alphacephei:vosk-android:0.3.75")
    implementation("com.squareup.okhttp3:okhttp:4.12.0")
    implementation("com.github.TeamNewPipe:NewPipeExtractor:v0.27.1")
    implementation("androidx.media:media:1.7.0")
}
