package com.otokokpit.bridge

import android.content.ContentUris
import android.content.Context
import android.net.Uri
import android.provider.MediaStore
import org.json.JSONArray
import org.json.JSONObject

class LocalMediaProvider(private val context: Context) {

    data class LocalItem(
        val id: Long,
        val title: String,
        val artist: String,
        val durationMs: Long,
        val type: String,
        val mime: String,
        val size: Long
    )

    fun listMedia(type: String): List<LocalItem> {
        val isVideo = type == "video"
        val uri = if (isVideo) MediaStore.Video.Media.EXTERNAL_CONTENT_URI else MediaStore.Audio.Media.EXTERNAL_CONTENT_URI
        val cols = arrayOf(
            MediaStore.MediaColumns._ID,
            MediaStore.MediaColumns.DISPLAY_NAME,
            MediaStore.MediaColumns.TITLE,
            MediaStore.MediaColumns.DURATION,
            MediaStore.MediaColumns.MIME_TYPE,
            MediaStore.MediaColumns.SIZE
        )
        val out = ArrayList<LocalItem>()
        try {
            context.contentResolver.query(uri, cols, null, null, "${MediaStore.MediaColumns.DATE_ADDED} DESC")?.use { c ->
                val iId = c.getColumnIndexOrThrow(MediaStore.MediaColumns._ID)
                val iName = c.getColumnIndexOrThrow(MediaStore.MediaColumns.DISPLAY_NAME)
                val iTitle = c.getColumnIndexOrThrow(MediaStore.MediaColumns.TITLE)
                val iDur = c.getColumnIndexOrThrow(MediaStore.MediaColumns.DURATION)
                val iMime = c.getColumnIndexOrThrow(MediaStore.MediaColumns.MIME_TYPE)
                val iSize = c.getColumnIndexOrThrow(MediaStore.MediaColumns.SIZE)
                while (c.moveToNext() && out.size < 150) {
                    val id = c.getLong(iId)
                    val title = c.getString(iTitle)?.ifBlank { c.getString(iName) } ?: "Dosya"
                    val dur = c.getLong(iDur)
                    val mime = c.getString(iMime) ?: if (isVideo) "video/mp4" else "audio/mpeg"
                    val sz = c.getLong(iSize)
                    out.add(LocalItem(id, title, if (isVideo) "Telefon Videosu" else "Telefon Müziği", dur, type, mime, sz))
                }
            }
        } catch (_: Exception) {}
        return out
    }

    fun getContentUri(type: String, id: Long): Uri {
        val base = if (type == "video") MediaStore.Video.Media.EXTERNAL_CONTENT_URI else MediaStore.Audio.Media.EXTERNAL_CONTENT_URI
        return ContentUris.withAppendedId(base, id)
    }

    fun listToJson(type: String): JSONArray {
        val arr = JSONArray()
        for (it in listMedia(type)) {
            arr.put(JSONObject().apply {
                put("id", it.id); put("title", it.title); put("artist", it.artist)
                put("dur", it.durationMs / 1000L); put("type", it.type)
                put("mime", it.mime); put("size", it.size)
            })
        }
        return arr
    }
}
