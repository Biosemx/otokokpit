package com.otokokpit.bridge

import android.content.Intent
import android.os.Handler
import android.os.Looper
import androidx.car.app.CarAppService
import androidx.car.app.CarContext
import androidx.car.app.Screen
import androidx.car.app.Session
import androidx.car.app.annotations.RequiresCarApi
import androidx.car.app.constraints.ConstraintManager
import androidx.car.app.model.Action
import androidx.car.app.model.CarColor
import androidx.car.app.model.CarIcon
import androidx.car.app.model.ItemList
import androidx.car.app.model.ListTemplate
import androidx.car.app.model.Row
import androidx.car.app.model.SectionedItemList
import androidx.car.app.model.Tab
import androidx.car.app.model.TabContents
import androidx.car.app.model.TabTemplate
import androidx.car.app.model.Template
import androidx.car.app.validation.HostValidator
import androidx.core.graphics.drawable.IconCompat
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.LifecycleOwner
import java.util.Locale

class OtokokpitCarService : CarAppService() {

    override fun createHostValidator(): HostValidator =
        HostValidator.ALLOW_ALL_HOSTS_VALIDATOR

    override fun onCreateSession(): Session = object : Session() {
        override fun onCreateScreen(intent: Intent): Screen {
            if (!BridgeService.isRunning) {
                try {
                    carContext.startForegroundService(Intent(carContext, BridgeService::class.java))
                } catch (_: Exception) {}
            }
            return OtokokpitTabScreen(carContext)
        }
    }
}

class OtokokpitTabScreen(carContext: CarContext) : Screen(carContext), DefaultLifecycleObserver {

    private val handler = Handler(Looper.getMainLooper())
    private var activeTabId = "diag"

    private val refresher = object : Runnable {
        override fun run() {
            invalidate()
            handler.postDelayed(this, 2500L)
        }
    }

    init {
        lifecycle.addObserver(this)
    }

    override fun onStart(owner: LifecycleOwner) {
        BridgeService.carUiInvalidator = { handler.post { invalidate() } }
        handler.removeCallbacks(refresher)
        handler.postDelayed(refresher, 2500L)
    }

    override fun onStop(owner: LifecycleOwner) {
        BridgeService.carUiInvalidator = null
        handler.removeCallbacks(refresher)
    }

    override fun onGetTemplate(): Template {
        val maxRows = try {
            carContext.getCarService(ConstraintManager::class.java)
                .getContentLimit(ConstraintManager.CONTENT_LIMIT_TYPE_LIST)
        } catch (_: Exception) { 12 }.coerceAtLeast(6)

        if (carContext.carAppApiLevel < 6) {
            return buildDiagList(maxRows, includeHeader = true)
        }
        return buildTabTemplate(maxRows)
    }

    @RequiresCarApi(6)
    private fun buildTabTemplate(maxRows: Int): Template {
        val tabIcon = CarIcon.Builder(IconCompat.createWithResource(carContext, R.drawable.ic_obd_gauge)).build()

        val diagTab = Tab.Builder()
            .setTitle("Araç & Teşhis")
            .setIcon(tabIcon)
            .setContentId("diag")
            .build()

        val mediaTab = Tab.Builder()
            .setTitle("Radyo & Müzik")
            .setIcon(tabIcon)
            .setContentId("media")
            .build()

        val content = if (activeTabId == "media") {
            buildMediaList(maxRows)
        } else {
            buildDiagList(maxRows, includeHeader = false)
        }

        return TabTemplate.Builder(object : TabTemplate.TabCallback {
            override fun onTabSelected(tabContentId: String) {
                activeTabId = tabContentId
                invalidate()
            }
        })
            .setHeaderAction(Action.APP_ICON)
            .addTab(diagTab)
            .addTab(mediaTab)
            .setActiveTabContentId(activeTabId)
            .setTabContents(TabContents.Builder(content).build())
            .build()
    }

    private fun buildDiagList(maxRows: Int, includeHeader: Boolean): ListTemplate {
        val temp = BridgeService.coolantTemp
        val spd = BridgeService.speed
        val rpm = BridgeService.rpm
        val volt = "%.1f".format(Locale.US, BridgeService.voltage)
        val turboBar = "%.2f".format(Locale.US, BridgeService.mapKpa / 100.0)
        val railBar = BridgeService.railBar
        val mil = BridgeService.milOn
        val dtcs = BridgeService.dtcListSnapshot
        val status = BridgeService.obdStatusText
        val diagMsg = BridgeService.diagMessageText

        val builder = ListTemplate.Builder()
        if (includeHeader) {
            builder.setTitle("OtoKokpit • Vgate OBD2").setHeaderAction(Action.APP_ICON)
        }

        if (maxRows <= 8) {
            val compact = ItemList.Builder()
                .addItem(row("Su: $temp °C • Hız: $spd km/h", "Devir: $rpm RPM • Akü: $volt V",
                    if (temp >= 102) CarColor.RED else CarColor.GREEN))
                .addItem(row("Turbo: $turboBar bar • Yakıt Rayı: $railBar bar", "Durum: $status", CarColor.BLUE))
                .addItem(row(
                    if (dtcs.isEmpty()) "Motor Arıza: Temiz (${if (mil) "MIL YANIK" else "MIL Sönük"})"
                    else "${dtcs.size} Arıza: ${dtcs.first().code}",
                    if (dtcs.isEmpty()) diagMsg else dtcs.first().desc,
                    if (mil || dtcs.isNotEmpty()) CarColor.RED else CarColor.GREEN
                ))
                .addItem(row("🔍 Arıza Kodlarını Tara (03/07)", "Motor ECU kalıcı ve bekleyen kodlar", CarColor.PRIMARY) {
                    BridgeService.triggerScanFromCar(); invalidate()
                })
                .addItem(row("🗑️ Arıza Kodlarını Sil (04)", "Sadece araç dururken (0 km/h)", CarColor.RED) {
                    BridgeService.clearDtcFromCar(); invalidate()
                })
                .build()
            return builder.setSingleList(compact).build()
        }

        val sensorList = ItemList.Builder()
            .addItem(row("Su Sıcaklığı: $temp °C", if (temp >= 102) "YÜKSEK HARARET!" else "Normal ($status)",
                if (temp >= 102) CarColor.RED else CarColor.GREEN))
            .addItem(row("Turbo Basıncı: $turboBar bar", "Emme manifoldu mutlak basıncı", CarColor.BLUE))
            .addItem(row("Yakıt Rayı: $railBar bar", "Common-Rail yüksek basınç hattı", CarColor.PRIMARY))
            .addItem(row("Motor Devri: $rpm RPM", "Getz 1.5 CRDi VGT", CarColor.PRIMARY))
            .addItem(row("Araç Hızı: $spd km/h", "OBD2 anlık hız", if (spd >= 120) CarColor.RED else CarColor.BLUE))
            .addItem(row("Akü Voltajı: $volt V", if (BridgeService.voltage in 0.1..11.6) "DÜŞÜK AKÜ!" else "Şarj normal",
                if (BridgeService.voltage in 0.1..11.6) CarColor.RED else CarColor.GREEN))
            .build()

        val diagBuilder = ItemList.Builder()
            .addItem(row("🔍 Arıza Kodlarını Tara (03/07)", diagMsg, CarColor.PRIMARY) {
                BridgeService.triggerScanFromCar(); invalidate()
            })
            .addItem(row("🗑️ Arıza Kodlarını Sil (04)", if (spd > 0) "Önce aracı durdurun!" else "Motor lambasını söndürür", CarColor.RED) {
                BridgeService.clearDtcFromCar(); invalidate()
            })

        var remaining = (maxRows - 8).coerceAtLeast(1)
        if (dtcs.isEmpty()) {
            diagBuilder.addItem(row("✅ Motor Arıza Kodu Yok", if (mil) "MIL Lambası YANIK" else "MIL Sönük", CarColor.GREEN))
        } else {
            for (d in dtcs) {
                if (remaining <= 0) break
                diagBuilder.addItem(row("⚠️ ${d.code} ${if (d.pending) "[Bekleyen]" else "[Kalıcı]"}", d.desc, CarColor.RED))
                remaining--
            }
        }

        return builder
            .addSectionedList(SectionedItemList.create(sensorList, "Vgate Canlı Sensörler"))
            .addSectionedList(SectionedItemList.create(diagBuilder.build(), "Motor Arıza & Teşhis"))
            .build()
    }

    private fun buildMediaList(maxRows: Int): ListTemplate {
        val listBuilder = ItemList.Builder()
        listBuilder.addItem(
            row("🎵 YouTube Music: Durdur / Devam Et", "Arka plan medya kontrolü için dokunun", CarColor.RED) {
                BridgeService.toggleYtMusicPlayPause()
                invalidate()
            }
        )

        val stations = BridgeService.radioStationsSnapshot
        val activeId = BridgeService.activeRadioIdText
        val playing = BridgeService.radioPlayingFlag
        val activeName = BridgeService.activeRadioNameText

        val maxRadios = (maxRows - 1).coerceAtLeast(1)
        for ((idx, st) in stations.withIndex()) {
            if (idx >= maxRadios) break
            val isThis = playing && activeId == st.id
            listBuilder.addItem(
                row(
                    title = if (isThis) "▶ ${st.name} (ÇALIYOR)" else st.name,
                    text = if (isThis) "$activeName • Durdurmak için dokun" else "Canlı radyo yayını",
                    tint = if (isThis) CarColor.GREEN else CarColor.PRIMARY
                ) {
                    if (isThis) BridgeService.stopRadioFromCar() else BridgeService.playRadioFromCar(st.id)
                    invalidate()
                }
            )
        }

        return ListTemplate.Builder()
            .setSingleList(listBuilder.build())
            .build()
    }

    private fun row(title: String, text: String, tint: CarColor, onClick: (() -> Unit)? = null): Row {
        val icon = CarIcon.Builder(IconCompat.createWithResource(carContext, R.drawable.ic_obd_gauge))
            .setTint(tint)
            .build()
        val rb = Row.Builder()
            .setTitle(title)
            .addText(text)
            .setImage(icon)
        if (onClick != null) rb.setOnClickListener { onClick() }
        return rb.build()
    }
}
