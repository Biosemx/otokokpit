package com.otokokpit.bridge

import java.io.OutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

object HlsProxy {

    private const val UA =
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"

    private fun openFollowingRedirects(startUrl: String, withReferer: Boolean): Pair<HttpURLConnection, String> {
        var current = startUrl
        for (i in 0 until 6) {
            val u = URL(current)
            val conn = (u.openConnection() as HttpURLConnection).apply {
                connectTimeout = 7000
                readTimeout = 12000
                instanceFollowRedirects = false
                setRequestProperty("User-Agent", UA)
                setRequestProperty("Accept", "*/*")
                if (withReferer) {
                    val origin = "${u.protocol}://${u.host}"
                    setRequestProperty("Referer", "$origin/")
                    setRequestProperty("Origin", origin)
                }
            }
            val code = conn.responseCode
            if (code in 301..308) {
                val loc = conn.getHeaderField("Location")
                conn.disconnect()
                if (loc.isNullOrBlank()) throw RuntimeException("Redirect boş ($code)")
                current = URL(u, loc).toString()
                continue
            }
            return Pair(conn, current)
        }
        throw RuntimeException("Çok fazla yönlendirme")
    }

    private fun openSmart(startUrl: String): Pair<HttpURLConnection, String> {
        val (c1, u1) = openFollowingRedirects(startUrl, withReferer = false)
        val code1 = c1.responseCode
        if (code1 == 401 || code1 == 403) {
            try { c1.disconnect() } catch (_: Exception) {}
            return openFollowingRedirects(startUrl, withReferer = true)
        }
        return Pair(c1, u1)
    }

    private fun proxyUrl(absUrl: String): String =
        "/api/tv/proxy?u=" + URLEncoder.encode(absUrl, "UTF-8")

    private fun rewriteUriAttributes(line: String, baseUrl: String): String {
        val rx = Regex("URI=\"([^\"]+)\"")
        return rx.replace(line) { m ->
            val raw = m.groupValues[1]
            val abs = try { URL(URL(baseUrl), raw).toString() } catch (_: Exception) { raw }
            "URI=\"${proxyUrl(abs)}\""
        }
    }

    fun stream(out: OutputStream, targetUrl: String) {
        if (!targetUrl.startsWith("http://", true) && !targetUrl.startsWith("https://", true)) {
            writeError(out, "400 Bad Request", "Geçersiz adres")
            return
        }
        var conn: HttpURLConnection? = null
        try {
            val (opened, finalUrl) = openSmart(targetUrl)
            conn = opened
            val code = conn.responseCode
            if (code !in 200..299) {
                writeError(out, "502 Bad Gateway", "HTTP $code")
                return
            }

            val cType = conn.contentType ?: ""
            val isM3u8 = cType.contains("mpegurl", true) ||
                finalUrl.substringBefore('?').endsWith(".m3u8", true) ||
                finalUrl.contains(".m3u8", true)

            if (isM3u8) {
                val body = conn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
                val sb = StringBuilder(body.length + 1024)
                for (rawLine in body.lines()) {
                    val t = rawLine.trim()
                    if (t.isEmpty()) {
                        sb.append('\n')
                    } else if (t.startsWith("#")) {
                        sb.append(if (t.contains("URI=\"")) rewriteUriAttributes(t, finalUrl) else t)
                        sb.append('\n')
                    } else {
                        val abs = try { URL(URL(finalUrl), t).toString() } catch (_: Exception) { t }
                        sb.append(proxyUrl(abs)).append('\n')
                    }
                }
                val bytes = sb.toString().toByteArray(Charsets.UTF_8)
                val headers = "HTTP/1.1 200 OK\r\n" +
                    "Content-Type: application/vnd.apple.mpegurl; charset=utf-8\r\n" +
                    "Content-Length: ${bytes.size}\r\n" +
                    "Access-Control-Allow-Origin: *\r\n" +
                    "Cache-Control: no-store\r\n" +
                    "Connection: close\r\n\r\n"
                out.write(headers.toByteArray(Charsets.US_ASCII))
                out.write(bytes)
                out.flush()
            } else {
                val len = conn.contentLengthLong
                val mime = if (cType.isNotBlank()) cType else "video/mp2t"
                val headers = "HTTP/1.1 200 OK\r\n" +
                    "Content-Type: $mime\r\n" +
                    (if (len > 0) "Content-Length: $len\r\n" else "") +
                    "Access-Control-Allow-Origin: *\r\n" +
                    "Cache-Control: no-store\r\n" +
                    "Connection: close\r\n\r\n"
                out.write(headers.toByteArray(Charsets.US_ASCII))
                conn.inputStream.use { inp ->
                    val buf = ByteArray(32768)
                    while (true) {
                        val n = inp.read(buf)
                        if (n <= 0) break
                        out.write(buf, 0, n)
                    }
                }
                out.flush()
            }
        } catch (e: Exception) {
            try { writeError(out, "502 Bad Gateway", e.message ?: "Proxy hatası") } catch (_: Exception) {}
        } finally {
            try { conn?.disconnect() } catch (_: Exception) {}
        }
    }

    private fun writeError(out: OutputStream, status: String, msg: String) {
        val b = msg.toByteArray(Charsets.UTF_8)
        val h = "HTTP/1.1 $status\r\nContent-Type: text/plain; charset=utf-8\r\n" +
            "Content-Length: ${b.size}\r\nAccess-Control-Allow-Origin: *\r\nConnection: close\r\n\r\n"
        out.write(h.toByteArray(Charsets.US_ASCII))
        out.write(b)
        out.flush()
    }
}
