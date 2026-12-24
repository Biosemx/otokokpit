package com.otokokpit.bridge

import android.app.Activity
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.DocumentsContract
import android.provider.MediaStore
import android.provider.Settings
import androidx.core.content.FileProvider
import org.json.JSONObject
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.atomic.AtomicBoolean

object AppUpdater {
    private const val PREF_FILE = "otokokpit"
    private const val KEY_DIR_URI = "upd_dir_uri"
    private const val KEY_DIR_LABEL = "upd_dir_label"
    private const val KEY_LAST_APK = "upd_last_apk_path"
    private const val KEY_LAST_VN = "upd_last_vn"
    private const val KEY_LAST_SAVED = "upd_last_saved"

    private const val VERSION_JSON_URL = "https://github.com/Biosemx/otokokpit/releases/download/latest/version.json"
    private const val APK_BASE_URL = "https://github.com/Biosemx/otokokpit/releases/download/latest/"
    const val REPO = "Biosemx/otokokpit"
    const val DEFAULT_DIR_LABEL = "İndirilenler / KRAL"

    private val busy = AtomicBoolean(false)

    private fun prefs(ctx: Context) = ctx.getSharedPreferences(PREF_FILE, Context.MODE_PRIVATE)

    fun getInstalledVersion(ctx: Context): Pair<Long, String> {
        return try {
            val pi = ctx.packageManager.getPackageInfo(ctx.packageName, 0)
            val vc = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) pi.longVersionCode else pi.versionCode.toLong()
            val vn = pi.versionName ?: "1.0"
            vc to vn
        } catch (_: Exception) {
            0L to "1.0"
        }
    }

    fun getSavedDirLabel(ctx: Context): String {
        val uri = prefs(ctx).getString(KEY_DIR_URI, "") ?: ""
        val lbl = prefs(ctx).getString(KEY_DIR_LABEL, "") ?: ""
        return if (uri.isNotBlank() && lbl.isNotBlank()) lbl else DEFAULT_DIR_LABEL
    }

    fun hasCustomDir(ctx: Context): Boolean = !prefs(ctx).getString(KEY_DIR_URI, "").isNullOrBlank()

    fun getVersionJson(ctx: Context): String {
        val (vc, vn) = getInstalledVersion(ctx)
        val lastPath = prefs(ctx).getString(KEY_LAST_APK, "") ?: ""
        val hasCached = lastPath.isNotBlank() && File(lastPath).exists()
        return JSONObject().apply {
            put("appName", "KRAL")
            put("repo", REPO)
            put("versionCode", vc)
            put("versionName", vn)
            put("autoInstall", true)
            put("dirLabel", getSavedDirLabel(ctx))
            put("hasCustomDir", hasCustomDir(ctx))
            put("hasCachedApk", hasCached)
            put("cachedVersion", if (hasCached) prefs(ctx).getString(KEY_LAST_VN, "") ?: "" else "")
            put("cachedSavedTo", if (hasCached) prefs(ctx).getString(KEY_LAST_SAVED, "") ?: "" else "")
        }.toString()
    }

    fun savePickedTreeUri(ctx: Context, uri: Uri): String {
        try {
            val flags = Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION
            ctx.contentResolver.takePersistableUriPermission(uri, flags)
        } catch (_: Exception) {}
        val label = describeTreeUri(uri)
        prefs(ctx).edit()
            .putString(KEY_DIR_URI, uri.toString())
            .putString(KEY_DIR_LABEL, label)
            .apply()
        return label
    }

    fun clearSavedDir(ctx: Context) {
        prefs(ctx).edit().remove(KEY_DIR_URI).remove(KEY_DIR_LABEL).apply()
    }

    private fun describeTreeUri(uri: Uri): String {
        return try {
            val docId = DocumentsContract.getTreeDocumentId(uri) ?: ""
            val clean = docId.substringAfter(':').trim('/')
            val vol = docId.substringBefore(':', "")
            when {
                clean.isNotBlank() && (vol.equals("primary", true) || vol.isBlank()) -> clean
                clean.isNotBlank() -> "$vol / $clean"
                vol.equals("primary", true) -> "Dahili Depolama"
                else -> uri.lastPathSegment ?: "Seçili Klasör"
            }
        } catch (_: Exception) {
            uri.lastPathSegment ?: "Seçili Klasör"
        }
    }

    private fun openFollowingRedirects(urlStr: String, timeoutMs: Int): HttpURLConnection {
        var cur = urlStr
        var hops = 0
        while (hops < 8) {
            val conn = (URL(cur).openConnection() as HttpURLConnection).apply {
                instanceFollowRedirects = false
                connectTimeout = timeoutMs
                readTimeout = timeoutMs
                requestMethod = "GET"
                setRequestProperty("User-Agent", "KRAL-Updater/1.0")
                setRequestProperty("Cache-Control", "no-cache")
            }
            val code = conn.responseCode
            if (code in 301..308) {
                val loc = conn.getHeaderField("Location")
                conn.disconnect()
                if (loc.isNullOrBlank()) throw Exception("Yönlendirme adresi boş")
                cur = if (loc.startsWith("http")) loc else URL(URL(cur), loc).toString()
                hops++
                continue
            }
            return conn
        }
        throw Exception("Çok fazla yönlendirme")
    }

    private fun isValidApkFile(file: File): Boolean {
        if (!file.exists() || file.length() < 500_000L) return false
        return try {
            FileInputStream(file).use { fis ->
                val hdr = ByteArray(4)
                fis.read(hdr) == 4 && hdr[0] == 0x50.toByte() && hdr[1] == 0x4B.toByte()
            }
        } catch (_: Exception) {
            false
        }
    }

    private fun copyToSafTree(ctx: Context, treeUri: Uri, src: File, fileName: String): String {
        val resolver = ctx.contentResolver
        val treeDocId = DocumentsContract.getTreeDocumentId(treeUri)
        val parentDocUri = DocumentsContract.buildDocumentUriUsingTree(treeUri, treeDocId)

        // Aynı isimde eski dosya varsa temizle
        try {
            val childrenUri = DocumentsContract.buildChildDocumentsUriUsingTree(treeUri, treeDocId)
            resolver.query(
                childrenUri,
                arrayOf(DocumentsContract.Document.COLUMN_DOCUMENT_ID, DocumentsContract.Document.COLUMN_DISPLAY_NAME),
                null, null, null
            )?.use { c ->
                while (c.moveToNext()) {
                    if (c.getString(1) == fileName) {
                        val oldUri = DocumentsContract.buildDocumentUriUsingTree(treeUri, c.getString(0))
                        try { DocumentsContract.deleteDocument(resolver, oldUri) } catch (_: Exception) {}
                    }
                }
            }
        } catch (_: Exception) {}

        val outUri = DocumentsContract.createDocument(
            resolver,
            parentDocUri,
            "application/vnd.android.package-archive",
            fileName
        ) ?: throw Exception("Seçili klasörde dosya oluşturulamadı")

        resolver.openOutputStream(outUri, "wt")?.use { os ->
            FileInputStream(src).use { it.copyTo(os) }
            os.flush()
        } ?: throw Exception("Seçili klasöre yazılamadı")

        return "${getSavedDirLabel(ctx)}/$fileName"
    }

    @Suppress("DEPRECATION")
    private fun copyToDefaultDownloads(ctx: Context, src: File, fileName: String): String {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val resolver = ctx.contentResolver
            val values = ContentValues().apply {
                put(MediaStore.MediaColumns.DISPLAY_NAME, fileName)
                put(MediaStore.MediaColumns.MIME_TYPE, "application/vnd.android.package-archive")
                put(MediaStore.MediaColumns.RELATIVE_PATH, "${Environment.DIRECTORY_DOWNLOADS}/KRAL")
            }
            val uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                ?: throw Exception("İndirilenler klasörü açılamadı")
            resolver.openOutputStream(uri, "wt")?.use { os ->
                FileInputStream(src).use { it.copyTo(os) }
                os.flush()
            } ?: throw Exception("İndirilenler klasörüne yazılamadı")
            "İndirilenler/KRAL/$fileName"
        } else {
            val dir = File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "KRAL")
            if (!dir.exists()) dir.mkdirs()
            val out = File(dir, fileName)
            FileInputStream(src).use { inp -> FileOutputStream(out).use { inp.copyTo(it) } }
            out.absolutePath
        }
    }

    fun installCachedApk(activity: Activity, onState: (JSONObject) -> Unit) {
        val lastPath = prefs(activity).getString(KEY_LAST_APK, "") ?: ""
        val vn = prefs(activity).getString(KEY_LAST_VN, "") ?: ""
        val savedTo = prefs(activity).getString(KEY_LAST_SAVED, "") ?: ""
        val file = File(lastPath)
        if (!isValidApkFile(file)) {
            onState(JSONObject().apply {
                put("phase", "error")
                put("msg", "Kurulum dosyası bulunamadı. Tekrar kontrol edin.")
            })
            return
        }
        launchInstaller(activity, file, vn, savedTo, onState)
    }

    private fun launchInstaller(activity: Activity, apkFile: File, vn: String, savedTo: String, onState: (JSONObject) -> Unit) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !activity.packageManager.canRequestPackageInstalls()) {
            onState(JSONObject().apply {
                put("phase", "need_perm")
                put("msg", "Kurulum izni gerekiyor. Açılan ekrandan izin verip tekrar 'KURULUMU BAŞLAT' deyin.")
                put("savedTo", savedTo)
                put("versionName", vn)
                put("progress", 100)
                put("hasCachedApk", true)
            })
            try {
                val permIntent = Intent(
                    Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:${activity.packageName}")
                )
                activity.startActivity(permIntent)
            } catch (_: Exception) {}
            return
        }
        try {
            val uri = FileProvider.getUriForFile(activity, "${activity.packageName}.fileprovider", apkFile)
            val intent = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(uri, "application/vnd.android.package-archive")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            activity.startActivity(intent)
            onState(JSONObject().apply {
                put("phase", "installing")
                put("msg", "Yükleme ekranı açıldı ✓ ($savedTo)")
                put("savedTo", savedTo)
                put("versionName", vn)
                put("progress", 100)
                put("hasCachedApk", true)
            })
        } catch (e: Exception) {
            onState(JSONObject().apply {
                put("phase", "error")
                put("msg", "Kurulum ekranı açılamadı: ${e.message ?: "bilinmeyen hata"}")
                put("savedTo", savedTo)
                put("hasCachedApk", true)
            })
        }
    }

    fun checkAndDownloadUpdate(activity: Activity, forceDownload: Boolean = false, onState: (JSONObject) -> Unit) {
        if (!busy.compareAndSet(false, true)) return
        Thread {
            try {
                val (localVc, localVn) = getInstalledVersion(activity)
                onState(JSONObject().apply {
                    put("phase", "checking")
                    put("msg", "GitHub deposu kontrol ediliyor...")
                    put("versionName", localVn)
                    put("versionCode", localVc)
                })

                val metaConn = openFollowingRedirects("$VERSION_JSON_URL?t=${System.currentTimeMillis()}", 15_000)
                val metaCode = metaConn.responseCode
                if (metaCode == 404) {
                    metaConn.disconnect()
                    onState(JSONObject().apply {
                        put("phase", "error")
                        put("msg", "GitHub'da henüz yayınlanmış sürüm (latest release) bulunamadı.")
                    })
                    return@Thread
                }
                if (metaCode !in 200..299) {
                    metaConn.disconnect()
                    throw Exception("Sunucu yanıtı: HTTP $metaCode")
                }
                val metaTxt = metaConn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
                metaConn.disconnect()

                val meta = JSONObject(metaTxt)
                val remoteVc = meta.optLong("versionCode", 0L)
                val remoteVn = meta.optString("versionName", "").ifBlank { remoteVc.toString() }
                val apkName = meta.optString("apkName", "KRAL-latest.apk").ifBlank { "KRAL-latest.apk" }

                if (!forceDownload && remoteVc > 0L && remoteVc <= localVc) {
                    onState(JSONObject().apply {
                        put("phase", "uptodate")
                        put("msg", "En güncel sürümü kullanıyorsunuz (v$localVn).")
                        put("versionName", localVn)
                        put("versionCode", localVc)
                        put("remoteVersionName", remoteVn)
                    })
                    return@Thread
                }

                onState(JSONObject().apply {
                    put("phase", "downloading")
                    put("msg", "Yeni sürüm bulundu (v$remoteVn). İndiriliyor...")
                    put("versionName", remoteVn)
                    put("versionCode", remoteVc)
                    put("progress", 0)
                })

                val cacheDir = File(activity.cacheDir, "updates").apply { mkdirs() }
                // Eski geçici APK'ları temizle
                cacheDir.listFiles()?.forEach { if (it.name.endsWith(".apk")) it.delete() }
                val safeVer = remoteVn.replace(Regex("[^a-zA-Z0-9._-]"), "_")
                val saveFileName = "KRAL-$safeVer.apk"
                val tmpApk = File(cacheDir, saveFileName)

                val dlConn = openFollowingRedirects("$APK_BASE_URL$apkName?t=${System.currentTimeMillis()}", 25_000)
                val dlCode = dlConn.responseCode
                if (dlCode !in 200..299) {
                    dlConn.disconnect()
                    throw Exception("APK indirilemedi (HTTP $dlCode)")
                }
                val total = dlConn.contentLengthLong
                var downloaded = 0L
                var lastEmit = 0L
                dlConn.inputStream.use { inp ->
                    FileOutputStream(tmpApk).use { out ->
                        val buf = ByteArray(32 * 1024)
                        while (true) {
                            val r = inp.read(buf)
                            if (r <= 0) break
                            out.write(buf, 0, r)
                            downloaded += r
                            val now = System.currentTimeMillis()
                            if (now - lastEmit > 180L) {
                                lastEmit = now
                                val pct = if (total > 0) ((downloaded * 100L) / total).toInt().coerceIn(0, 99) else 0
                                val mbDone = "%.1f".format(downloaded / (1024.0 * 1024.0))
                                val mbTot = if (total > 0) " / %.1f MB".format(total / (1024.0 * 1024.0)) else " MB"
                                onState(JSONObject().apply {
                                    put("phase", "downloading")
                                    put("msg", "İndiriliyor (v$remoteVn): %$pct ($mbDone$mbTot)")
                                    put("versionName", remoteVn)
                                    put("progress", pct)
                                })
                            }
                        }
                        out.flush()
                    }
                }
                dlConn.disconnect()

                if (!isValidApkFile(tmpApk)) {
                    tmpApk.delete()
                    throw Exception("İndirilen APK dosyası bozuk veya eksik.")
                }

                // Kullanıcının seçtiği klasöre (yoksa varsayılan İndirilenler/KRAL) kopyala
                val customUriStr = prefs(activity).getString(KEY_DIR_URI, "") ?: ""
                val savedTo = if (customUriStr.isNotBlank()) {
                    try {
                        copyToSafTree(activity, Uri.parse(customUriStr), tmpApk, saveFileName)
                    } catch (_: Exception) {
                        copyToDefaultDownloads(activity, tmpApk, saveFileName)
                    }
                } else {
                    try {
                        copyToDefaultDownloads(activity, tmpApk, saveFileName)
                    } catch (_: Exception) {
                        tmpApk.name
                    }
                }

                prefs(activity).edit()
                    .putString(KEY_LAST_APK, tmpApk.absolutePath)
                    .putString(KEY_LAST_VN, remoteVn)
                    .putString(KEY_LAST_SAVED, savedTo)
                    .apply()

                activity.runOnUiThread {
                    launchInstaller(activity, tmpApk, remoteVn, savedTo, onState)
                }
            } catch (e: Exception) {
                onState(JSONObject().apply {
                    put("phase", "error")
                    put("msg", "Güncelleme hatası: ${e.message ?: "İnternet bağlantısını kontrol edin."}")
                })
            } finally {
                busy.set(false)
            }
        }.apply {
            name = "KralUpdater"
            isDaemon = true
            start()
        }
    }
}
