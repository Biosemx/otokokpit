package com.otokokpit.bridge

import okhttp3.OkHttpClient
import okhttp3.RequestBody.Companion.toRequestBody
import org.schabi.newpipe.extractor.NewPipe
import org.schabi.newpipe.extractor.ServiceList
import org.schabi.newpipe.extractor.downloader.Downloader
import org.schabi.newpipe.extractor.downloader.Request
import org.schabi.newpipe.extractor.downloader.Response
import org.schabi.newpipe.extractor.search.SearchInfo
import org.schabi.newpipe.extractor.stream.StreamInfo
import org.schabi.newpipe.extractor.stream.StreamInfoItem
import java.net.URLEncoder
import java.util.concurrent.TimeUnit

class YouTubeEngine {

    data class YtItem(
        val id: String,
        val title: String,
        val channel: String,
        val url: String,
        val thumb: String,
        val durationSec: Long
    )

    data class YtStreamResult(
        val id: String,
        val title: String,
        val audioUrl: String,
        val videoUrl: String
    )

    private val httpClient = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(20, TimeUnit.SECONDS)
        .build()

    @Volatile private var initialized = false

    private fun ensureInit() {
        if (initialized) return
        synchronized(this) {
            if (!initialized) {
                NewPipe.init(SimpleDownloader(httpClient))
                initialized = true
            }
        }
    }

    fun search(query: String): List<YtItem> {
        val out = ArrayList<YtItem>()
        try {
            ensureInit()
            val qh = ServiceList.YouTube.getSearchQHFactory().fromQuery(query)
            val info = SearchInfo.getInfo(ServiceList.YouTube, qh)
            for (item in info.relatedItems) {
                if (item is StreamInfoItem) {
                    val vidId = extractId(item.url)
                    if (vidId.isEmpty()) continue
                    val thumb = item.thumbnails.firstOrNull()?.url
                        ?: "https://i.ytimg.com/vi/$vidId/hqdefault.jpg"
                    out.add(YtItem(vidId, item.name ?: "", item.uploaderName ?: "", item.url, thumb, item.duration))
                    if (out.size >= 12) break
                }
            }
        } catch (_: Exception) {}

        if (out.isEmpty()) {
            out.addAll(searchWebFallback(query))
        }
        return out
    }

    private fun searchWebFallback(query: String): List<YtItem> {
        val out = ArrayList<YtItem>()
        try {
            val url = "https://www.youtube.com/results?search_query=${URLEncoder.encode(query, "UTF-8")}&hl=tr"
            val req = okhttp3.Request.Builder()
                .url(url)
                .header("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")
                .header("Accept-Language", "tr-TR,tr;q=0.9")
                .build()
            val html = httpClient.newCall(req).execute().use { it.body?.string() ?: "" }
            val rx = Regex("\"videoRenderer\":\\{\"videoId\":\"([A-Za-z0-9_-]{11})\".*?\"title\":\\{\"runs\":\\[\\{\"text\":\"([^\"]+)\"\\}\\]")
            val seen = HashSet<String>()
            for (m in rx.findAll(html)) {
                val id = m.groupValues[1]
                if (!seen.add(id)) continue
                val title = m.groupValues[2]
                    .replace("\\u0026", "&")
                    .replace("\\\"", "\"")
                out.add(
                    YtItem(
                        id = id,
                        title = title,
                        channel = "YouTube",
                        url = "https://www.youtube.com/watch?v=$id",
                        thumb = "https://i.ytimg.com/vi/$id/hqdefault.jpg",
                        durationSec = 0L
                    )
                )
                if (out.size >= 12) break
            }
        } catch (_: Exception) {}
        return out
    }

    fun extractStream(videoUrl: String, fallbackTitle: String = "YouTube Video"): YtStreamResult {
        val fallbackId = extractId(videoUrl)
        return try {
            ensureInit()
            val info = StreamInfo.getInfo(ServiceList.YouTube, videoUrl)
            val audioUrl = info.audioStreams.maxByOrNull { it.averageBitrate }?.content ?: ""
            val videoUrlDirect = info.videoStreams.firstOrNull { it.resolution == "720p" }?.content
                ?: info.videoStreams.firstOrNull { it.resolution == "360p" }?.content
                ?: info.videoStreams.firstOrNull()?.content
                ?: ""
            val vidId = info.id.ifEmpty { fallbackId }
            YtStreamResult(vidId, info.name?.ifBlank { fallbackTitle } ?: fallbackTitle, audioUrl, videoUrlDirect)
        } catch (_: Exception) {
            YtStreamResult(fallbackId, fallbackTitle, "", "")
        }
    }

    private fun extractId(url: String): String {
        val m = Regex("(?:v=|youtu\\.be/|shorts/|embed/)([A-Za-z0-9_-]{11})").find(url)
        return m?.groupValues?.getOrNull(1) ?: ""
    }

    private class SimpleDownloader(private val client: OkHttpClient) : Downloader() {
        override fun execute(request: Request): Response {
            val rb = okhttp3.Request.Builder()
                .url(request.url())
                .header("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:132.0) Gecko/20100101 Firefox/132.0")
            for ((k, vals) in request.headers()) {
                for (v in vals) rb.addHeader(k, v)
            }
            val data = request.dataToSend()
            val method = request.httpMethod()
            val body = when {
                data != null -> data.toRequestBody(null)
                method == "POST" || method == "PUT" -> ByteArray(0).toRequestBody(null)
                else -> null
            }
            rb.method(method, body)
            val resp = client.newCall(rb.build()).execute()
            val bodyStr = resp.body?.string() ?: ""
            return Response(resp.code, resp.message, resp.headers.toMultimap(), bodyStr, resp.request.url.toString())
        }
    }
}
