package com.otokokpit.bridge

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.os.Build
import android.provider.Settings
import androidx.core.content.FileProvider
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.net.InetSocketAddress
import java.net.Socket

class SystemRepairHelper(private val context: Context) {

    fun getInstalledAppsJson(): JSONArray {
        val arr = JSONArray()
        try {
            val pm = context.packageManager
            val mainIntent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
            val resolved = pm.queryIntentActivities(mainIntent, 0)
            val seen = HashSet<String>()
            val list = ArrayList<Pair<String, String>>()
            for (ri in resolved) {
                val pkg = ri.activityInfo?.packageName ?: continue
                if (pkg == context.packageName || !seen.add(pkg)) continue
                val label = ri.loadLabel(pm)?.toString() ?: pkg
                list.add(label to pkg)
            }
            list.sortBy { it.first.lowercase() }
            for ((name, pkg) in list) {
                arr.put(JSONObject().put("name", name).put("pkg", pkg))
            }
        } catch (_: Exception) {}
        return arr
    }

    fun getRepairStatusJson(): JSONObject {
        val pm = context.packageManager
        var installedBy = "Bilinmiyor"
        var requestedBy = "Bilinmiyor"
        try {
            if (Build.VERSION.SDK_INT >= 30) {
                val info = pm.getInstallSourceInfo(context.packageName)
                installedBy = info.installingPackageName ?: "Yok"
                requestedBy = info.initiatingPackageName ?: "Yok"
            } else {
                @Suppress("DEPRECATION")
                installedBy = pm.getInstallerPackageName(context.packageName) ?: "Yok"
            }
        } catch (_: Exception) {}

        val devEnabled = try {
            Settings.Global.getInt(context.contentResolver, Settings.Global.DEVELOPMENT_SETTINGS_ENABLED, 0) == 1
        } catch (_: Exception) { false }

        val adbWifi = try {
            Settings.Global.getInt(context.contentResolver, "adb_wifi_enabled", 0) == 1
        } catch (_: Exception) { false }

        val wifiOn = isWifiConnected()
        val port5555 = isTcpOpen("127.0.0.1", 5555)
        val shizukuInstalled = isPkgInstalled("moe.shizuku.privileged.api")
        val kingPkg = listOf("com.king.installer", "io.github.dev_king.kinginstaller").firstOrNull { isPkgInstalled(it) } ?: ""
        val aaInstalled = isPkgInstalled("com.google.android.projection.gearhead")

        val modelDir = File(context.filesDir, "vosk-model-small-tr-0.3")
        val voskReady = File(modelDir, ".ok").exists()

        return JSONObject().apply {
            put("installedBy", installedBy)
            put("requestedBy", requestedBy)
            put("playSourceOk", installedBy == "com.android.vending")
            put("devEnabled", devEnabled)
            put("adbWifi", adbWifi)
            put("wifiOn", wifiOn)
            put("port5555", port5555)
            put("shizukuInstalled", shizukuInstalled)
            put("kingPkg", kingPkg)
            put("aaInstalled", aaInstalled)
            put("voskReady", voskReady)
            put("versionName", getVersionName())
        }
    }

    private fun getVersionName(): String = try {
        context.packageManager.getPackageInfo(context.packageName, 0).versionName ?: "6.3"
    } catch (_: Exception) { "6.3" }

    private fun isPkgInstalled(pkg: String): Boolean = try {
        context.packageManager.getPackageInfo(pkg, 0); true
    } catch (_: Exception) { false }

    private fun isWifiConnected(): Boolean = try {
        val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        val caps = cm.getNetworkCapabilities(cm.activeNetwork)
        caps?.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) == true
    } catch (_: Exception) { false }

    private fun isTcpOpen(host: String, port: Int): Boolean = try {
        Socket().use { it.connect(InetSocketAddress(host, port), 180) }
        true
    } catch (_: Exception) { false }

    fun deleteVoskModel(): Boolean = try {
        File(context.filesDir, "vosk-model-small-tr-0.3").deleteRecursively()
    } catch (_: Exception) { false }

    fun launchSelfRepairApk(activity: Activity): Boolean = try {
        val src = File(context.applicationInfo.sourceDir)
        val dst = File(context.cacheDir, "kral_onarim.apk")
        src.copyTo(dst, overwrite = true)
        val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", dst)
        val intent = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(uri, "application/vnd.android.package-archive")
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        activity.startActivity(intent)
        true
    } catch (_: Exception) { false }

    fun openKingInstaller(activity: Activity): Boolean = try {
        val src = File(context.applicationInfo.sourceDir)
        val dst = File(context.cacheDir, "kral_onarim.apk")
        src.copyTo(dst, overwrite = true)
        val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", dst)
        val kingPkg = listOf("com.king.installer", "io.github.dev_king.kinginstaller").firstOrNull { isPkgInstalled(it) }
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = "application/vnd.android.package-archive"
            putExtra(Intent.EXTRA_STREAM, uri)
            if (kingPkg != null) setPackage(kingPkg)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        activity.startActivity(Intent.createChooser(intent, "KingInstaller ile Aç"))
        true
    } catch (_: Exception) { false }

    fun launchApp(pkg: String): Boolean = try {
        val intent = context.packageManager.getLaunchIntentForPackage(pkg)?.apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        } ?: return false
        context.startActivity(intent)
        true
    } catch (_: Exception) { false }
}
