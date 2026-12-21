package com.otokokpit.bridge

import android.app.PendingIntent
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.support.v4.media.MediaBrowserCompat
import android.support.v4.media.MediaDescriptionCompat
import android.support.v4.media.MediaMetadataCompat
import android.support.v4.media.session.MediaSessionCompat
import android.support.v4.media.session.PlaybackStateCompat
import androidx.media.MediaBrowserServiceCompat
import java.util.Locale

class OtoMediaBrowserService : MediaBrowserServiceCompat() {

    private lateinit var session: MediaSessionCompat
    private lateinit var artBitmap: Bitmap
    private val handler = Handler(Looper.getMainLooper())
    private var lastStationId = "powerturk"
    private var lastMetaKey = ""
    private var lastStateCode = -1

    private val refresher = object : Runnable {
        override fun run() {
            pushSessionUpdate(force = false)
            notifyChildrenChanged("obd")
            handler.postDelayed(this, 3000L)
        }
    }

    override fun onCreate() {
        super.onCreate()
        if (!BridgeService.isRunning) {
            try {
                startForegroundService(Intent(this, BridgeService::class.java))
            } catch (_: Exception) {}
        }

        artBitmap = buildCardBitmap()
        val openPending = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            },
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        session = MediaSessionCompat(this, "OtoKokpitMedia").apply {
            setSessionActivity(openPending)
            setCallback(sessionCallback)
            isActive = true
        }
        sessionToken = session.sessionToken

        BridgeService.carUiInvalidator = {
            handler.post {
                pushSessionUpdate(force = true)
                notifyChildrenChanged("root")
                notifyChildrenChanged("radios")
                notifyChildrenChanged("obd")
            }
        }
        pushSessionUpdate(force = true)
        handler.postDelayed(refresher, 3000L)
    }

    override fun onDestroy() {
        BridgeService.carUiInvalidator = null
        handler.removeCallbacks(refresher)
        session.release()
        super.onDestroy()
    }

    override fun onGetRoot(
        clientPackageName: String,
        clientUid: Int,
        rootHints: Bundle?
    ): BrowserRoot = BrowserRoot("root", null)

    override fun onLoadChildren(
        parentId: String,
        result: Result<MutableList<MediaBrowserCompat.MediaItem>>
    ) {
        val items = mutableListOf<MediaBrowserCompat.MediaItem>()
        when (parentId) {
            "root" -> {
                items.add(browsable("radios", "📻 Radyolar (${BridgeService.radioStationsSnapshot.size} Kanal)", "Popüler Türk radyoları"))
                items.add(browsable("obd", "🚗 Canlı Araç & Getz OBD2", "Su: ${BridgeService.coolantTemp}°C • Hız: ${BridgeService.speed} km/h"))
                items.add(playable("action_scan", "🔍 Getz Arıza Tara (03/07)", BridgeService.diagMessageText))
                items.add(playable("action_demo", "🧪 Demo Modunu Aç / Kapat", BridgeService.obdStatusText))
            }
            "radios" -> {
                val activeId = BridgeService.activeRadioIdText
                val playing = BridgeService.radioPlayingFlag
                for (st in BridgeService.radioStationsSnapshot) {
                    val isThis = playing && activeId == st.id
                    items.add(
                        playable(
                            "radio:${st.id}",
                            if (isThis) "▶ ${st.name} (ÇALIYOR)" else st.name,
                            if (isThis) "Çalıyor • Durdurmak/değiştirmek için dokun" else "Canlı radyo yayını"
                        )
                    )
                }
            }
            "obd" -> {
                val temp = BridgeService.coolantTemp
                val spd = BridgeService.speed
                val rpm = BridgeService.rpm
                val volt = "%.1f".format(Locale.US, BridgeService.voltage)
                val turbo = "%.2f".format(Locale.US, BridgeService.mapKpa / 100.0)
                val rail = BridgeService.railBar
                val maf = "%.1f".format(Locale.US, BridgeService.mafGs)
                val dtcs = BridgeService.dtcListSnapshot
                val mil = BridgeService.milOn

                items.add(playable("obd:1", "Su: $temp °C  |  Hız: $spd km/h", "Devir: $rpm RPM  •  Akü: $volt V"))
                items.add(playable("obd:2", "Turbo: $turbo bar  |  Yakıt Rayı: $rail bar", "MAF: $maf g/s  •  Gaz: %${BridgeService.throttle}"))
                items.add(playable("obd:3", if (dtcs.isEmpty()) "✅ Arıza Kodu Yok" else "⚠️ ${dtcs.size} Arıza Kodu", "${if (mil) "MIL YANIK" else "MIL Sönük"} • ${BridgeService.obdStatusText}"))
                for (d in dtcs) {
                    items.add(playable("obd:dtc:${d.code}", "${d.code} ${if (d.pending) "[Bekleyen]" else ""}", d.desc))
                }
                items.add(playable("action_scan", "🔍 Şimdi Arıza Kodlarını Tara", BridgeService.diagMessageText))
            }
        }
        result.sendResult(items)
    }

    private fun browsable(id: String, title: String, sub: String): MediaBrowserCompat.MediaItem {
        val desc = MediaDescriptionCompat.Builder()
            .setMediaId(id).setTitle(title).setSubtitle(sub).setIconBitmap(artBitmap).build()
        return MediaBrowserCompat.MediaItem(desc, MediaBrowserCompat.MediaItem.FLAG_BROWSABLE)
    }

    private fun playable(id: String, title: String, sub: String): MediaBrowserCompat.MediaItem {
        val desc = MediaDescriptionCompat.Builder()
            .setMediaId(id).setTitle(title).setSubtitle(sub).setIconBitmap(artBitmap).build()
        return MediaBrowserCompat.MediaItem(desc, MediaBrowserCompat.MediaItem.FLAG_PLAYABLE)
    }

    private fun pushSessionUpdate(force: Boolean) {
        if (!session.isActive) session.isActive = true

        val playing = BridgeService.radioPlayingFlag
        val activeId = BridgeService.activeRadioIdText.ifEmpty { "kral_live" }
        val activeName = BridgeService.activeRadioNameText
        val temp = BridgeService.coolantTemp
        val spd = BridgeService.speed
        val rpm = BridgeService.rpm
        val volt = "%.1f".format(Locale.US, BridgeService.voltage)

        val title = if (activeName.isNotBlank() && activeName != "Seçilmedi") {
            activeName
        } else {
            "KRAL • Su $temp°C | $spd km/h"
        }
        val subtitle = if (playing) {
            "CANLI • Su:$temp°C • ${spd}km/h • ${volt}V"
        } else {
            "Su:$temp°C • ${spd}km/h • ${rpm}rpm • ${volt}V"
        }
        val album = "Getz 1.5 VGT • ${BridgeService.cityName}"

        val metaKey = "$activeId|$title|$subtitle|$album"
        if (force || metaKey != lastMetaKey) {
            lastMetaKey = metaKey
            val meta = MediaMetadataCompat.Builder()
                .putString(MediaMetadataCompat.METADATA_KEY_MEDIA_ID, activeId)
                .putString(MediaMetadataCompat.METADATA_KEY_TITLE, title)
                .putString(MediaMetadataCompat.METADATA_KEY_ARTIST, subtitle)
                .putString(MediaMetadataCompat.METADATA_KEY_ALBUM, album)
                .putString(MediaMetadataCompat.METADATA_KEY_DISPLAY_TITLE, title)
                .putString(MediaMetadataCompat.METADATA_KEY_DISPLAY_SUBTITLE, subtitle)
                .putString(MediaMetadataCompat.METADATA_KEY_DISPLAY_DESCRIPTION, album)
                .putBitmap(MediaMetadataCompat.METADATA_KEY_ALBUM_ART, artBitmap)
                .putBitmap(MediaMetadataCompat.METADATA_KEY_DISPLAY_ICON, artBitmap)
                .build()
            session.setMetadata(meta)
        }

        val stateCode = if (playing) PlaybackStateCompat.STATE_PLAYING else PlaybackStateCompat.STATE_PAUSED
        if (force || stateCode != lastStateCode) {
            lastStateCode = stateCode
            val pb = PlaybackStateCompat.Builder()
                .setActions(
                    PlaybackStateCompat.ACTION_PREPARE or
                        PlaybackStateCompat.ACTION_PLAY or
                        PlaybackStateCompat.ACTION_PAUSE or
                        PlaybackStateCompat.ACTION_PLAY_PAUSE or
                        PlaybackStateCompat.ACTION_STOP or
                        PlaybackStateCompat.ACTION_SKIP_TO_NEXT or
                        PlaybackStateCompat.ACTION_SKIP_TO_PREVIOUS or
                        PlaybackStateCompat.ACTION_PLAY_FROM_MEDIA_ID or
                        PlaybackStateCompat.ACTION_PLAY_FROM_SEARCH
                )
                .setState(stateCode, PlaybackStateCompat.PLAYBACK_POSITION_UNKNOWN, if (playing) 1.0f else 0.0f)
                .addCustomAction("CUSTOM_SCAN", "Arıza Tara", R.drawable.ic_obd_gauge)
                .addCustomAction("CUSTOM_DEMO", "Demo Aç/Kapa", R.drawable.ic_obd_gauge)
                .build()
            session.setPlaybackState(pb)
        }
    }

    private val sessionCallback = object : MediaSessionCompat.Callback() {
        override fun onPrepare() {
            pushSessionUpdate(force = true)
        }

        override fun onPlay() {
            BridgeService.playRadioFromCar(lastStationId)
            pushSessionUpdate(force = true)
        }

        override fun onPause() {
            BridgeService.stopRadioFromCar()
            pushSessionUpdate(force = true)
        }

        override fun onStop() {
            BridgeService.stopRadioFromCar()
            pushSessionUpdate(force = true)
        }

        override fun onSkipToNext() = skipStation(1)
        override fun onSkipToPrevious() = skipStation(-1)

        override fun onPlayFromMediaId(mediaId: String?, extras: Bundle?) {
            val id = mediaId ?: return
            when {
                id == "action_scan" -> BridgeService.triggerScanFromCar()
                id == "action_demo" -> BridgeService.toggleDemoFromCar()
                id.startsWith("radio:") -> {
                    val stId = id.removePrefix("radio:")
                    lastStationId = stId
                    BridgeService.playRadioFromCar(stId)
                }
                id.startsWith("obd:") -> notifyChildrenChanged("obd")
            }
            pushSessionUpdate(force = true)
        }

        override fun onPlayFromSearch(query: String?, extras: Bundle?) {
            val q = (query ?: "").lowercase(Locale("tr", "TR"))
            val match = BridgeService.radioStationsSnapshot.firstOrNull {
                q.contains(it.name.lowercase(Locale("tr", "TR"))) || q.contains(it.id)
            } ?: BridgeService.radioStationsSnapshot.firstOrNull()
            if (match != null) {
                lastStationId = match.id
                BridgeService.playRadioFromCar(match.id)
                pushSessionUpdate(force = true)
            }
        }

        override fun onCustomAction(action: String?, extras: Bundle?) {
            when (action) {
                "CUSTOM_SCAN" -> BridgeService.triggerScanFromCar()
                "CUSTOM_DEMO" -> BridgeService.toggleDemoFromCar()
            }
            pushSessionUpdate(force = true)
        }
    }

    private fun skipStation(delta: Int) {
        val list = BridgeService.radioStationsSnapshot
        if (list.isEmpty()) return
        val curId = BridgeService.activeRadioIdText.ifEmpty { lastStationId }
        val idx = list.indexOfFirst { it.id == curId }.let { if (it < 0) 0 else it }
        val nextIdx = (idx + delta + list.size) % list.size
        val next = list[nextIdx]
        lastStationId = next.id
        BridgeService.playRadioFromCar(next.id)
        pushSessionUpdate(force = true)
    }

    private fun buildCardBitmap(): Bitmap {
        val bmp = Bitmap.createBitmap(256, 256, Bitmap.Config.ARGB_8888)
        val c = Canvas(bmp)
        c.drawColor(Color.parseColor("#07090E"))
        val ring = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#D9B45B")
            style = Paint.Style.STROKE
            strokeWidth = 10f
        }
        c.drawCircle(128f, 128f, 102f, ring)
        val fill = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#111827")
            style = Paint.Style.FILL
        }
        c.drawCircle(128f, 128f, 94f, fill)
        val tp = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#D9B45B")
            textSize = 52f
            textAlign = Paint.Align.CENTER
            isFakeBoldText = true
        }
        c.drawText("KRAL", 128f, 128f, tp)
        tp.color = Color.parseColor("#94A3B8")
        tp.textSize = 22f
        c.drawText("GETZ 1.5 VGT", 128f, 166f, tp)
        return bmp
    }
}
