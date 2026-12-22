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
    private val onUiCmd: (cmd: String) -> Unit,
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
                onUiAction(1, "")
                if (aiBrain.hasKey()) {
                    explainWithAi("dtc")
                } else if (obd.dtcList.isEmpty()) {
                    val msg = "Arıza kodu bulunamadı, motor beyni temiz. Akü ${"%.1f".format(Locale.US, obd.voltage)} volt, su ${obd.coolantTemp} derece."
                    onReplyText(msg); onSpeak(msg); onResumeWake(1500L)
                } else {
                    val msg = obd.dtcList.joinToString(". ") { "${it.code}: ${it.desc}" }
                    onReplyText(msg); onSpeak(msg); onResumeWake(1500L)
                }
            }
            "HEALTH_VOICE" -> {
                onUiAction(1, "")
                val score = obd.healthReportJson.optInt("score", -1)
                if (aiBrain.hasKey()) {
                    explainWithAi("health")
                } else {
                    val scTxt = if (score >= 0) "Getz sağlık puanı $score. " else ""
                    val msg = "${scTxt}Akü ${"%.1f".format(Locale.US, obd.voltage)} volt, su ${obd.coolantTemp} derece, turbo ${obd.mapKpa} kilopaskal, yakıt rayı ${obd.railBar} bar."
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
                "Şu anki 2006 Hyundai Getz 1.5 CRDi VGT canlı sensör verilerini (Turbo MAP, Yakıt Ray Basıncı bar, MAF, Emme Havası, Akü, Su Sıcaklığı, MIL) değerlendir; sağlıklı olup olmadığını sürücüye net özetle."
            } else {
                if (obd.dtcList.isEmpty()) "Motor ECU'sunda kayıtlı arıza kodu yok. Mevcut Getz canlı sensör değerlerini (su, akü, turbo MAP, yakıt rayı, MAF) kısaca değerlendirip her şeyin yolunda olup olmadığını söyle."
                else "Okunan arıza kodlarını 2006 Hyundai Getz 1.5 CRDi VGT motoru için en olası sebepleriyle ve canlı sensör verileriyle birlikte kısaca açıkla."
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

    private fun normTrCmd(raw: String): String = raw
        .lowercase(Locale("tr", "TR"))
        .replace(Regex("[.,!?;:'\"`’]"), " ")
        .replace(Regex("\\b(hey|kral|kıral|kralım|lütfen|bana|hemen|şimdi)\\b"), " ")
        .replace(Regex("\\s+"), " ")
        .trim()

    fun handleSpoken(text: String, followUpEnabled: Boolean) {
        pool.execute {
            val cleaned = normTrCmd(text)
            val query = cleaned.ifEmpty { text.trim() }

            // Hızlı tek adım kokpit kontrolleri (0 ms gecikme, çevrimdışı %100 garantili)
            if (tryInstantLocalControl(query)) return@execute

            if (aiBrain.hasKey()) {
                val res = aiBrain.ask(query, getStats().third)
                if (res != null) {
                    val actionList = if (res.actions.isNotEmpty()) res.actions
                    else if (res.action.isNotBlank() && res.action != "none") listOf(res.action to res.target)
                    else emptyList()

                    val hasAsyncDiag = actionList.any { it.first in listOf("scan_dtc", "health_test", "clear_dtc") }
                    val hasAsyncYt = actionList.any { it.first in listOf("play_yt_video", "play_yt_music") }
                    val hasStopAuto = actionList.any { it.first == "stop_auto_listen" }

                    for ((act, tgt) in actionList) {
                        if (act == "explain_dtc" && hasAsyncDiag) continue
                        executeAction(act, tgt)
                    }

                    onReplyText(res.reply)
                    BridgeService.notifyCarUiChanged()

                    if (hasStopAuto) {
                        onSpeak(res.reply)
                    } else if (!hasAsyncDiag && !hasAsyncYt) {
                        onSpeak(res.reply)
                        if (followUpEnabled && res.expectReply) onFollowUpListen()
                        else onResumeWake(1400L)
                    }
                    return@execute
                }
            }
            processKeywordCommand(query)
        }
    }

    // İnternet beklemeden anında %100 hatasız çalışan kokpit komutları
    private fun tryInstantLocalControl(cmd: String): Boolean {
        val exactReply = when (cmd) {
            // Ana Menü / Ana Ekran (%100 garantili)
            "ana menüyü aç", "ana menü aç", "ana menü", "ana menüye dön", "ana menüye git", "ana menüye geç",
            "ana ekranı aç", "ana ekran aç", "ana ekran", "ana ekrana dön", "ana ekrana git", "ana ekrana geç",
            "ana sayfayı aç", "ana sayfa aç", "ana sayfa", "ana sayfaya dön", "ana sayfaya git",
            "menüyü aç", "menüye dön", "başa dön", "ev ekranı", "ev ekranını aç" -> {
                onUiCmd("go_home"); "Ana menü açıldı"
            }
            "geri çık", "geri dön", "geri git" -> { onUiCmd("go_back"); "Geri dönüldü" }

            // Temel Menüler
            "getz aç", "getzi aç", "getz menüsü", "getz menüsünü aç", "getz ekranı", "obd aç", "obd menüsü", "obd ekranı" -> {
                onUiAction(1, ""); "Hyundai Getz açılıyor"
            }
            "getz sağlık", "getz sağlık testi", "vgt sağlık", "sağlık testi", "sağlık testi yap", "aracı test et" -> {
                executeAction("health_test", ""); return true
            }
            "arıza tara", "arızaları tara", "hata kodu tara", "arıza kodlarını tara", "arızalara bak" -> {
                executeAction("scan_dtc", ""); return true
            }
            "arıza sil", "arızaları sil", "arıza kodlarını sil", "hata kodlarını sil" -> {
                executeAction("clear_dtc", ""); return true
            }
            "tv aç", "televizyon aç", "tv menüsü", "kanalları aç", "canlı tv aç" -> {
                onUiAction(2, ""); "Canlı TV açılıyor"
            }
            "radyo aç", "radyoyu aç", "radyo menüsü" -> {
                onUiAction(4, ""); "Radyo açılıyor"
            }
            "youtube aç", "youtube u aç" -> {
                onUiAction(3, ""); "YouTube açılıyor"
            }
            "youtube müzik aç", "yt müzik aç", "youtube music aç", "yt music aç" -> {
                onUiAction(6, ""); "YouTube Music açılıyor"
            }
            "yol tarifi aç", "navigasyon aç", "navigasyonu aç", "haritayı aç" -> {
                onUiAction(8, ""); "Yol tarifi açılıyor"
            }
            "arabam nerede", "arabam nerede aç", "park yeri", "park yerim nerede" -> {
                onUiAction(9, ""); "Arabam nerede açılıyor"
            }
            "ayarları aç", "ayarlar", "ayarlar menüsü" -> {
                onUiAction(10, ""); "Ayarlar açılıyor"
            }
            "ekolayzır aç", "ekolayzırı aç", "ses ayarları" -> {
                onUiCmd("go:eq"); "Ekolayzır açılıyor"
            }
            "favorileri aç", "favoriler" -> {
                onUiCmd("go:fav"); "Favoriler açılıyor"
            }

            // Video / Kadran / Medya
            "tam ekran yap", "tam ekran", "ekranı büyüt", "büyüt" -> { onUiCmd("video_fullscreen"); "Tam ekran yapıldı" }
            "tam ekrandan çık", "küçült", "normal ekran" -> { onUiCmd("video_exit_fullscreen"); "Tam ekrandan çıkıldı" }
            "sadece ses", "sadece ses yap", "görüntüyü kapat" -> { onUiCmd("tv_audio_only"); "Ses moduna geçildi" }
            "kadranı aç", "kadran aç", "hız göstergesini aç", "göstergeyi aç" -> { onUiCmd("open_speedo"); "Kadran açılıyor" }
            "kadranı kapat", "kadran kapat", "göstergeyi kapat" -> { onUiCmd("close_speedo"); "Kadran kapatıldı" }
            "kadranı değiştir", "sonraki kadran", "kadran değiştir" -> { onUiCmd("speedo_next"); "Kadran değiştirildi" }
            "kadran testi yap", "kadran testi" -> { onUiCmd("speedo_demo"); "Kadran testi başlatıldı" }
            "favorilere ekle", "bunu favorilere ekle" -> { onUiCmd("fav_add_current"); "Favorilere eklendi" }
            "duraklat", "durdur", "radyoyu kapat", "radyo kapat" -> { onAppControl("media_pause", ""); "Duraklatıldı" }
            "devam et", "oynat" -> { onAppControl("media_play", ""); "Devam ediliyor" }
            "sonraki", "sonraki kanal", "sonraki parça", "atla" -> { onAppControl("media_next", ""); "Sonraki" }
            "önceki", "önceki kanal", "önceki parça" -> { onAppControl("media_prev", ""); "Önceki" }
            "sesi aç", "sesi artır", "sesi yükselt" -> { onAppControl("set_volume", "up"); "Ses açıldı" }
            "sesi kıs", "sesi azalt", "sesi düşür" -> { onAppControl("set_volume", "down"); "Ses kısıldı" }
            "dinlemeyi kapat", "uyu" -> { onStopAutoListen(); "Tamam, dinlemeyi kapattım" }
            else -> null
        } ?: return false

        onReplyText(exactReply)
        onSpeak(exactReply)
        BridgeService.notifyCarUiChanged()
        onResumeWake(1200L)
        return true
    }

    private fun executeAction(action: String, target: String) {
        when (action) {
            "play_radio" -> { onUiAction(4, ""); onPlayRadio(target.ifBlank { "powerturk" }) }
            "stop_radio" -> onStopRadio()
            "play_tv" -> onPlayTvByName(target)
            "video_fullscreen" -> onUiCmd("video_fullscreen")
            "video_exit_fullscreen" -> onUiCmd("video_exit_fullscreen")
            "tv_audio_only" -> onUiCmd("tv_audio_only")
            "media_pause", "media_play", "media_next", "media_prev" -> onAppControl(action, "")
            "nav_go" -> onAppControl("nav_go", target)
            "park_save" -> onAppControl("park_save", "")
            "tab_home", "go_home" -> onUiCmd("go_home")
            "go_back" -> onUiCmd("go_back")
            "tab_obd", "tab_diag" -> onUiAction(1, "")
            "tab_tv" -> onUiAction(2, "")
            "open_youtube" -> onUiAction(3, "")
            "tab_radio" -> onUiAction(4, "")
            "tab_media" -> onUiAction(5, "")
            "open_yt_music" -> onUiAction(6, "")
            "tab_web" -> onUiAction(7, "")
            "tab_nav" -> onUiAction(8, "")
            "tab_park" -> onUiAction(9, "")
            "tab_settings" -> onUiAction(10, "")
            "tab_eq" -> onUiCmd("go:eq")
            "open_platform" -> onUiCmd("open_platform:${target.lowercase(Locale.US)}")
            "launch_app" -> onAppControl("launch_app", target)
            "open_speedo" -> onUiCmd("open_speedo")
            "close_speedo" -> onUiCmd("close_speedo")
            "speedo_next" -> onUiCmd("speedo_next")
            "speedo_prev" -> onUiCmd("speedo_prev")
            "speedo_demo" -> onUiCmd("speedo_demo")
            "speedo_mode" -> onUiCmd("speedo_mode:${target.toIntOrNull()?.coerceIn(0, 5) ?: 0}")
            "fav_add_current" -> onUiCmd("fav_add_current")
            "eq_preset" -> onAppControl("eq_preset", target)
            "eq_bass" -> onAppControl("eq_bass", target)
            "play_yt_video" -> if (target.isNotBlank()) onYtVoice(target, false) else onUiAction(3, "")
            "play_yt_music" -> if (target.isNotBlank()) onYtVoice(target, true) else onUiAction(6, "")
            "close_video" -> { onCloseVideo(); onUiCmd("close_video") }
            "set_max_speed" -> onAppControl("set_max_speed", target)
            "set_max_temp" -> onAppControl("set_max_temp", target)
            "set_alerts" -> onAppControl("set_alerts", target)
            "set_demo" -> onAppControl("set_demo", target)
            "set_volume" -> onAppControl("set_volume", target)
            "refresh_radios" -> onRefreshRadios()
            "refresh_weather" -> onRefreshWeather()
            "stop_auto_listen" -> onStopAutoListen()
            "scan_dtc" -> { onUiAction(1, ""); obd.requestDiag("SCAN", true) }
            "explain_dtc" -> { onUiAction(1, ""); explainWithAi("dtc") }
            "health_test" -> { onUiAction(1, ""); obd.requestDiag("HEALTH", true) }
            "clear_dtc" -> { onUiAction(1, ""); obd.requestDiag("CLEAR", true) }
        }
    }

    private fun processKeywordCommand(raw: String) {
        val cmd = raw.lowercase(Locale("tr", "TR"))
        var reply = ""
        when {
            cmd.contains("dinleme") || cmd.contains("uyu") -> {
                onStopAutoListen(); onReplyText("Dinleme kapatıldı"); onSpeak("Tamam, dinlemeyi kapattım"); return
            }
            cmd.contains("ana menü") || cmd.contains("ana ekran") || cmd.contains("ana sayfa") || cmd.contains("başa dön") -> {
                onUiCmd("go_home"); reply = "Ana menü açıldı"
            }
            cmd.contains("tam ekran") && (cmd.contains("çık") || cmd.contains("kapat")) -> { onUiCmd("video_exit_fullscreen"); reply = "Tam ekrandan çıkıldı" }
            cmd.contains("tam ekran") || cmd.contains("ekranı büyüt") -> { onUiCmd("video_fullscreen"); reply = "Tam ekran yapıldı" }
            cmd.contains("sadece ses") -> { onUiCmd("tv_audio_only"); reply = "Ses moduna geçildi" }
            cmd.contains("kadran") && cmd.contains("kapat") -> { onUiCmd("close_speedo"); reply = "Kadran kapatıldı" }
            cmd.contains("kadran") && cmd.contains("test") -> { onUiCmd("speedo_demo"); reply = "Kadran testi başlatıldı" }
            cmd.contains("kadran") && (cmd.contains("bmw") || cmd.contains("turuncu")) -> { onUiCmd("speedo_mode:2"); reply = "Kadran değiştirildi" }
            cmd.contains("kadran") && (cmd.contains("mor") || cmd.contains("magenta")) -> { onUiCmd("speedo_mode:2"); reply = "Mor kadran açıldı" }
            cmd.contains("kadran") && cmd.contains("karbon") -> { onUiCmd("speedo_mode:3"); reply = "Karbon kadran açıldı" }
            cmd.contains("kadran") && (cmd.contains("hyundai") || cmd.contains("performans") || cmd.contains("buz")) -> { onUiCmd("speedo_mode:5"); reply = "Buz Mavi kadran açıldı" }
            cmd.contains("kadran") && cmd.contains("değiştir") -> { onUiCmd("speedo_next"); reply = "Kadran değiştirildi" }
            cmd.contains("kadran") || cmd.contains("hız gösterge") -> { onUiCmd("open_speedo"); reply = "Kadran açılıyor" }
            cmd.contains("ekolayzır") -> { onUiCmd("go:eq"); reply = "Ekolayzır açılıyor" }
            cmd.contains("bas") && cmd.contains("aç") -> { onAppControl("eq_bass", "1"); reply = "Bas güçlendirme açıldı" }
            cmd.contains("bas") && cmd.contains("kapat") -> { onAppControl("eq_bass", "0"); reply = "Bas güçlendirme kapatıldı" }
            cmd.contains("favori") -> { onUiCmd("fav_add_current"); reply = "Favorilere eklendi" }
            cmd.contains("ayarlar") -> { onUiAction(10, ""); reply = "Ayarlar açılıyor" }
            cmd.contains("netflix") -> { onUiCmd("open_platform:netflix"); reply = "Netflix açılıyor" }
            cmd.contains("prime") -> { onUiCmd("open_platform:prime"); reply = "Prime Video açılıyor" }
            cmd.contains("spotify") -> { onUiCmd("open_platform:spotify"); reply = "Spotify açılıyor" }
            cmd.contains("disney") -> { onUiCmd("open_platform:disney"); reply = "Disney+ açılıyor" }
            cmd.contains("tod") -> { onUiCmd("open_platform:tod"); reply = "TOD açılıyor" }
            cmd.contains("park ettim") || cmd.contains("park yeri") -> { onAppControl("park_save", ""); reply = "Park yeriniz kaydedildi" }
            cmd.contains("arabam nerede") -> { onUiAction(9, ""); reply = "Arabam nerede açılıyor" }
            cmd.contains("eve git") || cmd.contains("ev yolu") -> { onAppControl("nav_go", "home"); reply = "Ev yol tarifi açılıyor" }
            cmd.contains("işe git") || cmd.contains("iş yolu") -> { onAppControl("nav_go", "work"); reply = "İş yol tarifi açılıyor" }
            cmd.contains("benzinlik") || cmd.contains("akaryakıt") -> { onAppControl("nav_go", "benzinlik"); reply = "Yakındaki benzinlikler açılıyor" }
            cmd.contains("otopark") -> { onAppControl("nav_go", "otopark"); reply = "Yakındaki otoparklar açılıyor" }
            cmd.contains("yol tarifi") || cmd.contains("navigasyon") -> { onUiAction(8, ""); reply = "Yol tarifi açılıyor" }
            cmd.contains("trt 1") || cmd.contains("trt1") || cmd.contains("star tv") || cmd.contains("show tv") || cmd.contains("habertürk") || cmd.contains("halk tv") || cmd.contains("ntv") || cmd.contains("atv") || cmd.contains("kanal d") || cmd.contains("tv") || cmd.contains("televizyon") -> {
                onPlayTvByName(cmd)
                if (cmd.contains("tam ekran")) onUiCmd("video_fullscreen")
                reply = "TV kanalı açılıyor"
            }
            cmd.contains("sonraki") || cmd.contains("atla") || cmd.contains("şarkıyı geç") -> { onAppControl("media_next", ""); reply = "Sonraki" }
            cmd.contains("önceki") -> { onAppControl("media_prev", ""); reply = "Önceki" }
            cmd.contains("devam et") -> { onAppControl("media_play", ""); reply = "Devam ediliyor" }
            cmd.contains("duraklat") -> { onAppControl("media_pause", ""); reply = "Duraklatıldı" }
            cmd.contains("demo") && (cmd.contains("kapat") || cmd.contains("kapalı")) -> { onAppControl("set_demo", "0"); reply = "Demo modu kapatıldı" }
            cmd.contains("demo") -> { onAppControl("set_demo", "1"); reply = "Demo modu açıldı" }
            cmd.contains("ses") && (cmd.contains("kıs") || cmd.contains("azalt") || cmd.contains("düşür")) -> { onAppControl("set_volume", "down"); reply = "Ses kısıldı" }
            cmd.contains("ses") && (cmd.contains("aç") || cmd.contains("artır") || cmd.contains("yükselt")) -> { onAppControl("set_volume", "up"); reply = "Ses açıldı" }
            cmd.contains("uyarı") && cmd.contains("kapat") -> { onAppControl("set_alerts", "0"); reply = "Uyarılar kapatıldı" }
            cmd.contains("uyarı") && cmd.contains("aç") -> { onAppControl("set_alerts", "1"); reply = "Uyarılar açıldı" }
            cmd.contains("video") && cmd.contains("kapat") -> { onCloseVideo(); onUiCmd("close_video"); reply = "Video kapatıldı" }
            (cmd.contains("arıza") || cmd.contains("kod")) && cmd.contains("sil") -> { executeAction("clear_dtc", ""); return }
            cmd.contains("arıza") || cmd.contains("tarama") || cmd.contains("hata kod") -> { executeAction("scan_dtc", ""); return }
            cmd.contains("sağlık") || cmd.contains("vgt") || (cmd.contains("getz") && cmd.contains("test")) -> { executeAction("health_test", ""); return }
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
            cmd.contains("kral pop") -> { executeAction("play_radio", "kralpop"); reply = "Kral Pop açılıyor" }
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
            cmd.contains("youtube music") || cmd.contains("yt music") || cmd.contains("yt müzik") || cmd.contains("müzik") || cmd.contains("şarkı") || cmd.contains("çal") || cmd.contains("dinle") -> {
                val q = cmd.replace(Regex("\\b(youtube|yt|music|müziği|müziğini|müzik|şarkı|şarkısı|aç|çal|dinle|oynat|bana|bir|lütfen)\\b"), "").trim()
                if (q.length >= 2) { onYtVoice(q, true); return }
                executeAction("open_yt_music", ""); reply = "YouTube Music açıldı"
            }
            cmd.contains("youtube") || cmd.contains("belgesel") || cmd.contains("video") || cmd.contains("film") || cmd.contains("izle") -> {
                val q = cmd.replace(Regex("\\b(youtube|youtubeda|youtube'da|video|videoları|aç|izle|oynat|bana|bir|lütfen)\\b"), "").trim()
                if (q.length >= 2) { onYtVoice(q, false); return }
                executeAction("open_youtube", ""); reply = "YouTube açıldı"
            }
            else -> {
                reply = "Komutu tam anlayamadım, tekrar söyler misiniz?"
            }
        }
        if (reply.isNotEmpty()) { onReplyText(reply); onSpeak(reply) }
        BridgeService.notifyCarUiChanged()
        onResumeWake(1300L)
    }
}
