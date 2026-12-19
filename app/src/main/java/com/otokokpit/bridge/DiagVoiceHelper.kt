package com.otokokpit.bridge

import java.util.Locale
import java.util.concurrent.ExecutorService

class DiagVoiceHelper(
    private val pool: ExecutorService,
    private val aiBrain: AiBrain,
    private val obd: ObdEngine,
    private val getStats: () -> Triple<Int, Int, String>,
    private val getWeather: () -> Triple<String, String, String>,
    private val onUiAction: (tab: Int, url: String) -> Unit,
    private val onPlayRadio: (String) -> Unit,
    private val onStopRadio: () -> Unit,
    private val onPlayTvByName: (String) -> Unit,
    private val onYtVoice: (query: String, audioOnly: Boolean) -> Unit,
    private val onCloseVideo: () -> Unit,
    private val onRefreshRadios: () -> Unit,
    private val onRefreshWeather: () -> Unit,
    private val onStopAutoListen: () -> Unit,
    private val onAppControl: (cmd: String, value: String) -> Unit,
    private val onSpeak: (String) -> Unit,
    private val onReplyText: (String) -> Unit,
    private val onResumeWake: (Long) -> Unit,
    private val onFollowUpListen: () -> Unit
) {
    fun onObdDiagComplete(type: String, summary: String) {
        when (type) {
            "SCAN_VOICE" -> {
                onUiAction(4, "")
                if (obd.dtcList.isEmpty()) {
                    val msg = "Arıza kodu bulunamadı, motor beyni temiz."
                    onReplyText(msg); onSpeak(msg); onResumeWake(1500L)
                } else if (aiBrain.hasKey()) {
                    explainWithAi("dtc")
                } else {
                    val msg = obd.dtcList.joinToString(". ") { "${it.code}: ${it.desc}" }
                    onReplyText(msg); onSpeak(msg); onResumeWake(1500L)
                }
            }
            "HEALTH_VOICE" -> {
                onUiAction(4, "")
                if (aiBrain.hasKey()) {
                    explainWithAi("health")
                } else {
                    val msg = "Getz test: Akü ${"%.1f".format(Locale.US, obd.voltage)} volt, su ${obd.coolantTemp} derece, turbo ${obd.mapKpa} kilopaskal, yakıt rayı ${obd.railBar} bar."
                    onReplyText(msg); onSpeak(msg); onResumeWake(1500L)
                }
            }
            "CLEAR_VOICE", "CLEAR_DENIED", "ERROR" -> {
                onReplyText(summary); onSpeak(summary); onResumeWake(1500L)
            }
        }
        BridgeService.notifyCarUiChanged()
    }

    fun explainWithAi(mode: String) {
        pool.execute {
            if (!aiBrain.hasKey()) {
                val msg = "Lütfen önce Ayarlar'dan yapay zeka API anahtarını kaydedin."
                onReplyText(msg); onSpeak(msg); return@execute
            }
            onReplyText("Yapay zeka Getz verilerini inceliyor...")
            val prompt = if (mode == "health") {
                "Şu anki 2006 Hyundai Getz 1.5 CRDi VGT canlı sensör verilerini (Turbo MAP, Yakıt Ray Basıncı bar, MAF, Emme Havası, Akü, Su Sıcaklığı, MIL) değerlendir; sağlıklı olup olmadığını kısaca söyle."
            } else {
                if (obd.dtcList.isEmpty()) "Motor ECU'sunda kayıtlı arıza kodu yok, sürücüye kısaca durumu özetle."
                else "Okunan arıza kodlarını 2006 Hyundai Getz 1.5 CRDi VGT motoru için en olası sebepleriyle kısaca açıkla."
            }
            val res = aiBrain.ask(prompt, getStats().third)
            if (res != null) {
                onReplyText(res.reply); onSpeak(res.reply)
            } else {
                onReplyText("Yapay zeka yanıt veremedi."); onSpeak("Yapay zeka şu an yanıt veremedi.")
            }
            BridgeService.notifyCarUiChanged()
            onResumeWake(1500L)
        }
    }

    fun handleSpoken(text: String, followUpEnabled: Boolean) {
        pool.execute {
            val cleaned = text.replace(Regex("\\b(kral|kıral)\\b", RegexOption.IGNORE_CASE), "").trim()
            val query = cleaned.ifEmpty { text }
            if (aiBrain.hasKey()) {
                val res = aiBrain.ask(query, getStats().third)
                if (res != null) {
                    executeAction(res.action, res.target)
                    onReplyText(res.reply)
                    BridgeService.notifyCarUiChanged()
                    if (res.action == "stop_auto_listen") {
                        onSpeak(res.reply)
                    } else if (res.action !in listOf("scan_dtc", "health_test", "clear_dtc", "play_yt_video", "play_yt_music")) {
                        onSpeak(res.reply)
                        if (followUpEnabled && res.expectReply) {
                            onFollowUpListen()
                        } else {
                            onResumeWake(1500L)
                        }
                    }
                    return@execute
                }
            }
            processKeywordCommand(query)
        }
    }

    private fun executeAction(action: String, target: String) {
        when (action) {
            "play_radio" -> { onUiAction(2, ""); onPlayRadio(target) }
            "stop_radio" -> onStopRadio()
            "play_tv" -> onPlayTvByName(target)
            "media_pause", "media_play", "media_next", "media_prev" -> onAppControl(action, "")
            "nav_go" -> onAppControl("nav_go", target)
            "park_save" -> onAppControl("park_save", "")
            "tab_obd", "tab_diag" -> onUiAction(4, "")
            "tab_radio" -> onUiAction(2, "")
            "tab_tv" -> onUiAction(5, "")
            "open_youtube" -> onUiAction(3, "")
            "open_yt_music" -> onUiAction(6, "")
            "play_yt_video" -> if (target.isNotBlank()) onYtVoice(target, false) else onUiAction(3, "")
            "play_yt_music" -> if (target.isNotBlank()) onYtVoice(target, true) else onUiAction(6, "")
            "close_video" -> onCloseVideo()
            "set_max_speed" -> onAppControl("set_max_speed", target)
            "set_max_temp" -> onAppControl("set_max_temp", target)
            "set_alerts" -> onAppControl("set_alerts", target)
            "set_demo" -> onAppControl("set_demo", target)
            "set_volume" -> onAppControl("set_volume", target)
            "refresh_radios" -> onRefreshRadios()
            "refresh_weather" -> onRefreshWeather()
            "stop_auto_listen" -> onStopAutoListen()
            "scan_dtc" -> { onUiAction(4, ""); obd.requestDiag("SCAN", true) }
            "explain_dtc" -> onUiAction(4, "")
            "health_test" -> { onUiAction(4, ""); obd.requestDiag("HEALTH", true) }
            "clear_dtc" -> { onUiAction(4, ""); obd.requestDiag("CLEAR", true) }
        }
    }

    private fun processKeywordCommand(raw: String) {
        val cmd = raw.lowercase(Locale("tr", "TR"))
        var reply = ""
        when {
            cmd.contains("dinleme") || cmd.contains("uyu") -> {
                onStopAutoListen(); onReplyText("Dinleme kapatıldı"); onSpeak("Tamam, dinlemeyi kapattım"); return
            }
            cmd.contains("park ettim") || cmd.contains("park yeri") -> {
                onAppControl("park_save", ""); reply = "Park yeriniz kaydedildi"
            }
            cmd.contains("eve git") || cmd.contains("ev yolu") -> {
                onAppControl("nav_go", "home"); reply = "Ev yol tarifi açılıyor"
            }
            cmd.contains("işe git") || cmd.contains("iş yolu") -> {
                onAppControl("nav_go", "work"); reply = "İş yol tarifi açılıyor"
            }
            cmd.contains("benzinlik") || cmd.contains("akaryakıt") -> {
                onAppControl("nav_go", "benzinlik"); reply = "Yakındaki benzinlikler açılıyor"
            }
            cmd.contains("otopark") -> {
                onAppControl("nav_go", "otopark"); reply = "Yakındaki otoparklar açılıyor"
            }
            cmd.contains("trt 1") || cmd.contains("star tv") || cmd.contains("show tv") || cmd.contains("habertürk") || cmd.contains("halk tv") || cmd.contains("ntv") || cmd.contains("televizyon") -> {
                onPlayTvByName(cmd); reply = "TV kanalı açılıyor"
            }
            cmd.contains("sonraki") || cmd.contains("atla") || cmd.contains("şarkıyı geç") -> {
                onAppControl("media_next", ""); reply = "Sonraki parça"
            }
            cmd.contains("önceki") -> {
                onAppControl("media_prev", ""); reply = "Önceki parça"
            }
            cmd.contains("devam et") || cmd.contains("oynat") -> {
                onAppControl("media_play", ""); reply = "Devam ediliyor"
            }
            cmd.contains("duraklat") -> {
                onAppControl("media_pause", ""); reply = "Duraklatıldı"
            }
            cmd.contains("demo") && (cmd.contains("kapat") || cmd.contains("kapalı")) -> {
                onAppControl("set_demo", "0"); reply = "Demo modu kapatıldı"
            }
            cmd.contains("demo") -> { onAppControl("set_demo", "1"); reply = "Demo modu açıldı" }
            cmd.contains("ses") && (cmd.contains("kıs") || cmd.contains("azalt") || cmd.contains("düşür")) -> {
                onAppControl("set_volume", "down"); reply = "Ses kısıldı"
            }
            cmd.contains("ses") && (cmd.contains("aç") || cmd.contains("artır") || cmd.contains("yükselt")) -> {
                onAppControl("set_volume", "up"); reply = "Ses açıldı"
            }
            cmd.contains("uyarı") && cmd.contains("kapat") -> { onAppControl("set_alerts", "0"); reply = "Uyarılar kapatıldı" }
            cmd.contains("uyarı") && cmd.contains("aç") -> { onAppControl("set_alerts", "1"); reply = "Uyarılar açıldı" }
            cmd.contains("video") && cmd.contains("kapat") -> { onCloseVideo(); reply = "Video kapatıldı" }
            cmd.contains("kod") && cmd.contains("sil") -> { executeAction("clear_dtc", ""); return }
            cmd.contains("arıza") && (cmd.contains("açıkla") || cmd.contains("yorum")) -> { executeAction("explain_dtc", ""); explainWithAi("dtc"); return }
            cmd.contains("arıza") || cmd.contains("tarama") || cmd.contains("hata kod") -> { executeAction("scan_dtc", ""); return }
            cmd.contains("test") || cmd.contains("vgt") || cmd.contains("sağlık") -> { executeAction("health_test", ""); return }
            cmd.contains("youtube music") || cmd.contains("yt music") || cmd.contains("müzik") -> {
                val q = cmd.replace(Regex("youtube music|yt music|müzik|aç|çal|dinle|te|ten|dan"), "").trim()
                if (q.length > 2) { onYtVoice(q, true); return }
                executeAction("open_yt_music", ""); reply = "YouTube Music açıldı"
            }
            cmd.contains("youtube") -> {
                val q = cmd.replace(Regex("youtube|aç|izle|oynat|da|de|dan|den"), "").trim()
                if (q.length > 2) { onYtVoice(q, false); return }
                executeAction("open_youtube", ""); reply = "YouTube açıldı"
            }
            cmd.contains("kapat") || cmd.contains("durdur") || cmd.contains("sus") -> { onAppControl("media_pause", ""); reply = "Durduruldu" }
            cmd.contains("power türk") || cmd.contains("powertürk") -> { executeAction("play_radio", "powerturk"); reply = "PowerTürk açılıyor" }
            cmd.contains("power") -> { executeAction("play_radio", "powerfm"); reply = "Power FM açılıyor" }
            cmd.contains("süper") -> { executeAction("play_radio", "superfm"); reply = "Süper FM açılıyor" }
            cmd.contains("joy") -> { executeAction("play_radio", "joyturk"); reply = "JoyTürk açılıyor" }
            cmd.contains("metro") -> { executeAction("play_radio", "metrofm"); reply = "Metro FM açılıyor" }
            cmd.contains("slow") -> { executeAction("play_radio", "slowturk"); reply = "Slow Türk açılıyor" }
            cmd.contains("trt") -> { executeAction("play_radio", "trtfm"); reply = "TRT FM açılıyor" }
            cmd.contains("kafa") -> { executeAction("play_radio", "kafaradyo"); reply = "Kafa Radyo açılıyor" }
            cmd.contains("best") -> { executeAction("play_radio", "bestfm"); reply = "Best FM açılıyor" }
            cmd.contains("alem") -> { executeAction("play_radio", "alemfm"); reply = "Alem FM açılıyor" }
            cmd.contains("kral pop") || cmd.contains("pop") -> { executeAction("play_radio", "kralpop"); reply = "Kral Pop açılıyor" }
            cmd.contains("fenomen") -> { executeAction("play_radio", "fenomen"); reply = "Radyo Fenomen açılıyor" }
            cmd.contains("voyage") || cmd.contains("voyager") -> { executeAction("play_radio", "voyage"); reply = "Voyage açılıyor" }
            cmd.contains("2000") || cmd.contains("iki bin") -> { executeAction("play_radio", "radyo2000"); reply = "Radyo 2000 açılıyor" }
            cmd.contains("istanbul") -> { executeAction("play_radio", "istanbulfm"); reply = "İstanbul FM açılıyor" }
            cmd.contains("radyo") -> { executeAction("play_radio", "powerturk"); reply = "Radyo açılıyor" }
            cmd.contains("hava") -> {
                val (city, desc, temp) = getWeather()
                reply = "$city hava durumu $desc, $temp derece"
            }
            cmd.contains("sıcaklık") || cmd.contains("hararet") || cmd.contains("hız") || cmd.contains("getz") || cmd.contains("obd") -> {
                val stats = getStats(); executeAction("tab_obd", "")
                reply = "Motor suyu ${stats.first} derece, hızınız ${stats.second} kilometre"
            }
        }
        if (reply.isNotEmpty()) { onReplyText(reply); onSpeak(reply) }
        BridgeService.notifyCarUiChanged()
        onResumeWake(1500L)
    }
}
