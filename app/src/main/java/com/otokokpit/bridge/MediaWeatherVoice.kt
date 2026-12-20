<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>KRAL</title>
<link rel="stylesheet" href="/style.css">
<script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.15/dist/hls.min.js"></script>
</head>
<body data-pattern="gold">

<!-- Giriş Animasyonu -->
<div id="introAnim">
  <div class="ia-crest">
    <div class="ia-ring"></div>
    <div class="ia-core">KRAL</div>
  </div>
  <div class="ia-sub">GETZ 1.5 VGT • KOKPİT</div>
</div>

<div id="shell">
  <div id="rail">
    <button id="railMic" class="rail-btn gold" onclick="triggerVoice()" title="Konuş">🎤</button>
    <button class="rail-btn" onclick="goView('home')" title="Ana Ekran">🏠</button>
  </div>

  <aside id="leftDock">
    <div>
      <div class="ld-top">
        <span class="live-pill"><span class="live-dot"></span>CANLI</span>
        <span id="ldCat" class="ld-cat">Radyo</span>
        <button id="ldFav" class="fav-ico" onclick="toggleCurrentFav()">♡</button>
      </div>
      <div id="ldArt" class="ld-art" style="margin-top:10px">📻</div>
      <div id="ldTitle" class="ld-title" style="margin-top:10px">Seçilmedi</div>
      <div id="ldSub" class="ld-sub">Bir kanal veya şarkı seçin</div>
    </div>
    <div>
      <div class="ld-ctrl" style="gap:11px">
        <button class="c-btn" onclick="mediaSkip(-1)">⏮</button>
        <button id="ldPlay" class="c-btn big" onclick="mediaToggle()">▶</button>
        <button class="c-btn" onclick="mediaSkip(1)">⏭</button>
        <button class="c-btn" style="background:rgba(220,38,38,0.28);border:1px solid #EF4444;color:#FCA5A5" onclick="stopMedia()" title="Durdur">⏹</button>
      </div>
      <div class="ld-acts" style="margin-top:10px">
        <button class="ld-pill" onclick="openSettings('eq')">🎛 Ses</button>
        <button class="ld-pill" onclick="openChannelsFromDock()">☰ Kanallar</button>
        <button id="ldOpenBtn" class="ld-pill hi" onclick="dockOpenClick()">⛶ Aç</button>
      </div>
    </div>
  </aside>

  <main id="rightPane">
    <header id="hdr">
      <div id="hdrGreetBox" class="hdr-left">
        <div id="greetTxt">İyi günler</div>
        <div id="hdrSub" class="hdr-sub">Yükleniyor...</div>
      </div>

      <!-- Üst Sağ Şık Medya Barı (Önceki / Duraklat / Sonraki / Durdur) -->
      <div id="hdrMediaBar" class="hdr-media-bar">
        <div id="hdrAudioWave" class="hdr-wave" onclick="openFullPlayer()">
          <span></span><span></span><span></span><span></span><span></span>
        </div>
        <span id="hdrMediaTitle" class="hm-name" onclick="openFullPlayer()">Medya</span>
        <button class="hm-btn" onclick="mediaSkip(-1)" title="Önceki Kanal">⏮</button>
        <button id="hdrPlayBtn" class="hm-btn play" onclick="mediaToggle()" title="Oynat / Duraklat">⏸</button>
        <button class="hm-btn" onclick="mediaSkip(1)" title="Sonraki Kanal">⏭</button>
        <button class="hm-btn stop" onclick="stopMedia()" title="Tamamen Durdur">⏹</button>
      </div>

      <div id="wWidget" onclick="refreshWeather()">
        <span id="wIco">⛅</span>
        <span id="wTemp">--°</span>
        <div class="w-meta">
          <span id="wCity">Konum alınıyor...</span>
          <span id="wDesc">Güncelleniyor</span>
        </div>
      </div>

      <div class="hdr-right">
        <span id="clockTxt">--:--</span>
        <!-- Üst köşe mini Spor Kadran: Android Auto'da görünür, telefonda gizlenir -->
        <button id="btnSpeedoHdr" class="hdr-ico sp-ico" onclick="openSpeedo()" title="NFS Spor Kadran">
          <svg viewBox="0 0 44 44" width="38" height="38" aria-hidden="true">
            <defs>
              <radialGradient id="miniDialBg" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#1E293B"/>
                <stop offset="75%" stop-color="#0A0E17"/>
                <stop offset="100%" stop-color="#020408"/>
              </radialGradient>
            </defs>
            <circle cx="22" cy="22" r="20" fill="url(#miniDialBg)" stroke="#334155" stroke-width="1.5"/>
            <path d="M 9.3 33.4 A 16.5 16.5 0 1 1 34.7 33.4" fill="none" stroke="rgba(148,163,184,0.28)" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M 28.5 7 A 16.5 16.5 0 0 1 34.7 33.4" fill="none" stroke="#EF4444" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M 9.3 33.4 A 16.5 16.5 0 0 1 11 11" fill="none" stroke="#00E5FF" stroke-width="2.2" stroke-linecap="round"/>
            <line x1="22" y1="22" x2="31" y2="12.5" stroke="#FF2A2A" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="22" cy="22" r="3" fill="#0F172A" stroke="#EF4444" stroke-width="1.2"/>
            <text x="22" y="34" fill="#F8FAFC" font-size="5.5" font-weight="900" text-anchor="middle" letter-spacing="0.5">NFS</text>
          </svg>
        </button>
        <button class="hdr-ico" onclick="openSettings('menu')" title="Ayarlar">⚙️</button>
        <button id="btnMic" class="hdr-ico mic" onclick="triggerVoice()" title="Konuş">🎤</button>
      </div>
    </header>

    <div id="alertBar"></div>
    <div id="aiBar"></div>

    <section id="viewBox"></section>

    <div id="miniBar">
      <button id="mbPlay" class="mb-play" onclick="mediaToggle()">▶</button>
      <div class="mb-info" onclick="openFullPlayer()">
        <div id="mbTitle" style="font-size:14px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Radyo</div>
        <div id="mbSub" style="font-size:11px;color:var(--muted)">Duraklatıldı</div>
      </div>
      <div style="display:flex;gap:6px;flex-shrink:0">
        <button class="c-btn" onclick="mediaSkip(-1)">⏮</button>
        <button class="c-btn" onclick="mediaSkip(1)">⏭</button>
        <button class="c-btn" style="background:rgba(220,38,38,0.28);border:1px solid #EF4444;color:#FCA5A5" onclick="stopMedia()" title="Durdur">⏹</button>
      </div>
    </div>

    <div id="poiBar">
      <button class="poi-btn" onclick="poiClick('home')"><span class="poi-ico">🏠</span>Ev</button>
      <button class="poi-btn" onclick="poiClick('work')"><span class="poi-ico">💼</span>İş</button>
      <button class="poi-btn" onclick="navGo('benzinlik')"><span class="poi-ico">⛽</span>Benzinlik</button>
      <button class="poi-btn" onclick="navGo('otopark')"><span class="poi-ico">🅿️</span>Otopark</button>
      <button class="poi-btn" onclick="navGo('sarj')"><span class="poi-ico">⚡</span>Şarj/Mola</button>
    </div>

    <div id="botBar">
      <div class="bot-pill">
        <span id="botTitle">Ana ekran</span>
      </div>
      <button id="btnEditDash" class="bot-cir" onclick="toggleEditDash()">✏️</button>
      <button class="bot-cir" onclick="goView('home')">🏠</button>
    </div>
  </main>
</div>

<!-- Canlı Kadran Kokpiti (5 Mod: MolaDrive + 3 NFS Underground + Analog VGT) -->
<div id="speedoOverlay">
  <div id="spMapBg" class="sp-map-bg"></div>

  <div class="sp-top">
    <div class="sp-top-left">
      <button class="back-btn" onclick="closeSpeedo()">←</button>
      <span id="spClock" class="sp-clock">--:--</span>
      <span id="spGps" class="sp-gps">KONUM BEKLENİYOR</span>
    </div>
    <div id="spTopCenterTitle" class="sp-center-title">UNDERGROUND</div>
    <div class="sp-top-right">
      <button id="spTestGasBtn" class="sp-reset sp-test-btn" onclick="toggleGaugeDemo()">▶ Test</button>
      <button class="sp-reset sp-cust-btn" onclick="openGaugeCustom()">🎨 Özelleştir</button>
      <button class="sp-reset" onclick="resetTripStats()">🔄</button>
      <span id="spMotorPill" class="sp-pill">Motor Kapalı</span>
    </div>
  </div>

  <div id="spSegmentWrap" class="sp-bar-wrap" style="z-index:2">
    <div id="spBarSegs" class="sp-segs"></div>
    <div class="sp-scale" id="spBarScale"><span>0</span><span>60</span><span>120</span><span>180</span></div>
  </div>

  <div class="sp-body" id="spSwipeZone" style="z-index:2">
    <!-- Mod 0: MolaDrive Düzeni -->
    <div id="spDriveLayout" class="sp-drive-layout" style="display:none">
      <div class="sp-drive-left">
        <div class="sp-arc-meter">
          <svg viewBox="0 0 160 160">
            <circle cx="80" cy="80" r="66" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="8" stroke-dasharray="290" stroke-dashoffset="60" stroke-linecap="round"/>
            <circle id="spArcProgress" cx="80" cy="80" r="66" fill="none" stroke="#38BDF8" stroke-width="8" stroke-dasharray="290" stroke-dashoffset="290" stroke-linecap="round"/>
          </svg>
          <div class="sp-arc-center">
            <span id="spDriveNum" class="sp-arc-val">0</span>
            <small>km/s</small>
          </div>
        </div>
      </div>
      <div class="sp-drive-center"></div>
      <div class="sp-drive-right">
        <div class="sp-trip-card">
          <div class="sp-tc-header">Yolculuk</div>
          <div class="sp-tc-row">
            <span class="sp-tc-ico">⏱</span>
            <div class="sp-tc-txt"><small>Süre</small><b id="spDriveDur">0 dk</b></div>
          </div>
          <div class="sp-tc-row">
            <span class="sp-tc-ico">📍</span>
            <div class="sp-tc-txt"><small>Mesafe</small><b id="spDriveDist">0.00 km</b></div>
          </div>
          <div class="sp-tc-row">
            <span class="sp-tc-ico">🏎️</span>
            <div class="sp-tc-txt"><small>Ortalama hız</small><b id="spDriveAvg">0 km/s</b></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Mod 1-3: NFS Underground / Pro Street / JDM Drift Dinamik SVG Kadranlar -->
    <div id="spNfsLayout" class="sp-nfs-layout" style="display:none">
      <div class="sp-side">
        <div class="sp-stat sp-nfs-stat">
          <span class="sp-sl">MESAFE</span>
          <b id="spNfsDist" class="sp-sv">0,00 <small>km</small></b>
        </div>
        <div class="sp-stat sp-nfs-stat">
          <span class="sp-sl">SÜRE</span>
          <b id="spNfsDur" class="sp-sv">0 <small>dk</small></b>
        </div>
      </div>

      <div class="sp-stage">
        <div id="spNfsWrap" class="sp-nfs-wrap"></div>
      </div>

      <div class="sp-side">
        <div class="sp-stat sp-nfs-stat">
          <span class="sp-sl">ORTALAMA</span>
          <b id="spNfsAvg" class="sp-sv">0 <small>km/s</small></b>
        </div>
        <div class="sp-stat sp-nfs-stat">
          <span class="sp-sl">EN YÜKSEK</span>
          <b id="spNfsMax" class="sp-sv">0 <small>km/s</small></b>
        </div>
      </div>
    </div>

    <!-- Mod 4: Klasik Analog Spor Kadran -->
    <div id="spAnalogLayout" class="sp-analog-layout" style="display:none">
      <div class="sp-side">
        <div class="sp-stat">
          <span class="sp-sl">MESAFE</span>
          <b id="spDist" class="sp-sv">0,0 <small>km</small></b>
        </div>
        <div class="sp-stat">
          <span class="sp-sl">SÜRE</span>
          <b id="spDur" class="sp-sv">0 <small>dk</small></b>
        </div>
      </div>

      <div class="sp-stage">
        <div id="spAnalogWrap" class="sp-ana-wrap"></div>
      </div>

      <div class="sp-side">
        <div class="sp-stat">
          <span class="sp-sl">ORTALAMA</span>
          <b id="spAvg" class="sp-sv">0 <small>km/s</small></b>
        </div>
        <div class="sp-stat">
          <span class="sp-sl">EN YÜKSEK</span>
          <b id="spMax" class="sp-sv">0 <small>km/s</small></b>
        </div>
      </div>
    </div>
  </div>

  <!-- 5 Kadran Geçiş Çubuğu -->
  <div class="sp-dots-wrap" style="z-index:2">
    <div class="sp-dots-row">
      <button class="sp-nav-arr" onclick="stepSpeedoMode(-1)" title="Önceki Kadran">‹</button>
      <span id="spDot0" class="sp-dot" onclick="setSpeedoMode(0)"></span>
      <span id="spDot1" class="sp-dot on" onclick="setSpeedoMode(1)"></span>
      <span id="spDot2" class="sp-dot" onclick="setSpeedoMode(2)"></span>
      <span id="spDot3" class="sp-dot" onclick="setSpeedoMode(3)"></span>
      <span id="spDot4" class="sp-dot" onclick="setSpeedoMode(4)"></span>
      <button class="sp-nav-arr" onclick="stepSpeedoMode(1)" title="Sonraki Kadran">›</button>
    </div>
    <div id="spModeHint" class="sp-mode-hint">2 / 5 • NFS Underground</div>
  </div>

  <div class="sp-media" style="z-index:2">
    <div class="sp-media-left" onclick="closeSpeedo();openChannelsFromDock()">
      <span class="sp-med-live">●</span>
      <div class="sp-minfo">
        <b id="spMediaTitle">Medya seçilmedi</b>
        <small id="spMediaSub">Canlı yayın veya müzik</small>
      </div>
    </div>
    <div class="sp-media-ctrls">
      <button class="sp-mbtn" onclick="mediaSkip(-1)">⏮</button>
      <button id="spPlayBtn" class="sp-mbtn big" onclick="mediaToggle()">▶</button>
      <button class="sp-mbtn" onclick="mediaSkip(1)">⏭</button>
    </div>
    <div class="sp-media-prog">
      <div class="sp-prog-bg"><div id="spProgBar" class="sp-prog-fill"></div></div>
    </div>
  </div>

  <!-- Kadran Özelleştirme Çekmecesi -->
  <div id="spCustomDrawer" onclick="if(event.target.id==='spCustomDrawer')closeGaugeCustom()">
    <div class="sp-cd-panel">
      <div class="sp-cd-hdr">
        <div>
          <div class="sp-cd-title">🎨 Kadranı Özelleştir</div>
          <div id="spCdSub" class="sp-cd-sub">NFS Underground</div>
        </div>
        <button class="back-btn" onclick="closeGaugeCustom()">✕</button>
      </div>

      <div class="sp-cd-body">
        <div class="gc-group">
          <div class="gc-lbl">Neon / Tema Rengi</div>
          <div id="gcAccentRow" class="gc-swatches"></div>
        </div>

        <div class="gc-group">
          <div class="gc-lbl">İbre Rengi</div>
          <div id="gcNeedleRow" class="gc-swatches"></div>
        </div>

        <div class="gc-group">
          <div class="gc-lbl">Kadran Yüzeyi</div>
          <div id="gcFaceRow" class="gc-chips"></div>
        </div>

        <div class="gc-group">
          <div class="gc-lbl">Maksimum Hız Skalası</div>
          <div id="gcMaxRow" class="gc-chips"></div>
        </div>

        <div class="gc-group">
          <div class="gc-lbl">Rakam Stili</div>
          <div id="gcFontRow" class="gc-chips"></div>
        </div>

        <div class="gc-group">
          <div class="gc-tog-row">
            <span>Vites Göstergesi (N / 1-5)</span>
            <button id="gcTogGear" class="tog on" onclick="toggleGaugeOpt('showGear')"></button>
          </div>
          <div class="gc-tog-row">
            <span>Shift Light (Vites Işığı)</span>
            <button id="gcTogShift" class="tog on" onclick="toggleGaugeOpt('showShift')"></button>
          </div>
          <div class="gc-tog-row">
            <span>Yan Barlar (TURBO / SU)</span>
            <button id="gcTogBars" class="tog on" onclick="toggleGaugeOpt('showBars')"></button>
          </div>
        </div>
      </div>

      <div class="sp-cd-foot">
        <button class="s-btn" onclick="saveGaugeAsDefault()">⭐ Varsayılan</button>
        <button class="s-btn" onclick="resetCurrentGaugeCfg()">↺ Sıfırla</button>
        <button class="p-btn" onclick="closeGaugeCustom()">✓ Bitti</button>
      </div>
    </div>
  </div>
</div>

<!-- Tam Ekran Oynatıcı -->
<div id="fullPlayer">
  <div class="fp-top">
    <div style="display:flex;align-items:center;gap:12px">
      <button class="back-btn" onclick="closeFullPlayer()">⌄</button>
      <span id="fpStatus" style="font-size:13px;font-weight:700;color:var(--muted)">CANLI</span>
    </div>
    <span id="fpClock" style="font-size:20px;font-weight:700">--:--</span>
  </div>
  <div class="fp-mid">
    <div id="fpArt" class="fp-art">📻</div>
    <div class="fp-info">
      <div id="fpTitle" style="font-size:30px;font-weight:900">Kanal</div>
      <div id="fpSub" style="font-size:15px;color:var(--muted)">Türk radyoları</div>
      <div class="ld-ctrl" style="justify-content:flex-start">
        <button class="c-btn" onclick="mediaSkip(-1)">⏮</button>
        <button id="fpPlay" class="c-btn big" onclick="mediaToggle()">▶</button>
        <button class="c-btn" onclick="mediaSkip(1)">⏭</button>
      </div>
      <div class="fp-pills">
        <button id="fpFav" class="s-btn" onclick="toggleCurrentFav()">♡ Favorilere ekle</button>
        <button class="s-btn" onclick="closeFullPlayer();openSettings('eq')">🎛 Ses</button>
        <button class="s-btn" onclick="mediaSeek(-10)">⏪ -10s</button>
        <button class="s-btn" onclick="mediaSeek(10)">⏩ +10s</button>
        <button class="s-btn" onclick="closeFullPlayer();openChannelsFromDock()">☰ Kaynağa git</button>
        <button class="s-btn red" onclick="stopMedia()">⏹ Durdur</button>
      </div>
    </div>
  </div>
  <div></div>
</div>

<div id="modalBg" onclick="if(event.target.id==='modalBg')closeModal()">
  <div id="modalBox"></div>
</div>

<div id="toast"></div>

<script src="/settings.js"></script>
<script src="/app.js"></script>
</body>
</html>
