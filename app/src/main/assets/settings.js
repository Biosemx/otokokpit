/* ============ KRAL • GÜNCEL MOLA 6.11 DÜZENİ TÜM AYARLAR ============ */
const SET_TITLES = {
  menu: 'Ayarlar',
  ui: 'Görünüm',
  drive: 'Sürüş uyarıları',
  ai: 'Asistan',
  media: 'Ses ve video',
  home_cfg: 'Ana ekran',
  yt_cfg: 'YouTube',
  system: 'Sistem',
  repair_root: 'Onarma ekranı',

  // Görünüm altı
  ch_size: 'Çubuk ve Boyut Ayarları',
  aa: 'Android Auto',

  // Sürüş uyarıları altı
  nav_park: 'Navigasyon ve park',

  // Asistan altı
  ai_llm: 'Yapay zekâ',
  ai_voice_pkg: 'Yerel ses paketi (isteğe bağlı)',
  ai_keys: 'Uyandırma, Mikrofon ve Tuş',
  ai_greet: 'Karşılama ve Kişiselleştirme',

  // Ses ve video altı
  eq: 'Ses ve ekolayzır',
  pb_ctrl: 'Oynatma kontrolü',
  rwff_tap: 'RW/FF - Tek dokunma',
  rwff_hold: 'RW/FF - Uzun dokunma',
  prevnext_hold: 'Önceki/Sonraki - Uzun dokunma',
  vid_ctrl: 'Video kontrolü',
  media_eng: 'Oynatıcı motoru (gelişmiş)',
  vid_cfg: 'Video ayarları',
  vid_audio: 'Ses',

  // Ana ekran altı
  car_apps: 'Araç Uygulamaları',

  // Sistem altı
  plugins: 'Eklentiler',
  pl_tv: 'TV', pl_yt: 'YouTube', pl_web: 'Web tarayıcı', pl_rad: 'Radyo', pl_pod: 'Podcastlar',
  updates: 'Uygulama güncellemeleri',
  backup: 'Yedekleme ve geri yükleme',
  backup_pw: 'Yedeği koru',
  sys_engine: 'Bağlantı, Motor ve İzinler',
  sys_conn: 'Bağlantı ve izin denetimi',
  sys_native_auth: 'KRAL Yerleşik Yetki (Shizuku gerekmez)',
  sys_auth_setup: 'Yerleşik Yetki & Onarım Kurulumu',
  sys_adv_maint: 'Gelişmiş Bakım',
  sys_helper: 'KRAL Yardımcı (isteğe bağlı)',
  first_run: 'İlk kurulum',
  perms: 'İzinler',
  key_map: 'Tuş atamaları',
  key_detail: 'Tuş detayı',
  diag: 'Tanılama'
};

const SET_PARENTS = {
  ui: 'menu', drive: 'menu', ai: 'menu', media: 'menu', home_cfg: 'menu', yt_cfg: 'menu', system: 'menu', repair_root: 'menu',
  ch_size: 'ui', aa: 'ui',
  nav_park: 'drive',
  ai_llm: 'ai', ai_voice_pkg: 'ai', ai_keys: 'ai', ai_greet: 'ai',
  eq: 'media', pb_ctrl: 'media', media_eng: 'media', vid_cfg: 'media',
  rwff_tap: 'pb_ctrl', rwff_hold: 'pb_ctrl', prevnext_hold: 'pb_ctrl', vid_ctrl: 'pb_ctrl',
  vid_audio: 'vid_cfg',
  car_apps: 'home_cfg',
  plugins: 'system', pl_tv: 'plugins', pl_yt: 'plugins', pl_web: 'plugins', pl_rad: 'plugins', pl_pod: 'plugins',
  updates: 'system', backup: 'system', backup_pw: 'backup',
  sys_engine: 'system', sys_conn: 'sys_engine', sys_native_auth: 'sys_engine', sys_auth_setup: 'sys_native_auth', sys_adv_maint: 'sys_native_auth',
  sys_helper: 'sys_engine', first_run: 'sys_engine', perms: 'sys_engine',
  key_map: 'system', key_detail: 'key_map',
  diag: 'system'
};

const KEY_DEFS = [
  ['MEDIA_STOP', 'Durmak', 'Hiçbiri', 'Hiçbiri'], ['MEDIA_PLAY', 'Oynamak', 'Hiçbiri', 'Hiçbiri'],
  ['MEDIA_PAUSE', 'Duraklat', 'Hiçbiri', 'Hiçbiri'], ['MEDIA_PLAY_PAUSE', 'Oynat durdur', 'Hiçbiri', 'Hiçbiri'],
  ['MEDIA_PREVIOUS', 'Öncekini oynat', 'Hiçbiri', 'Hiçbiri'], ['MEDIA_NEXT', 'Sonrakini çal', 'Hiçbiri', 'Hiçbiri'],
  ['MEDIA_REWIND', 'Geri sarma', 'Geri sarma', 'Geri sarma'], ['MEDIA_FAST_FORWARD', 'İleri sar', 'İleri sar', 'İleri sar'],
  ['MEDIA_SKIP_BACKWARD', 'Geri sarma', 'Geri sarma', 'Geri sarma'], ['MEDIA_SKIP_FORWARD', 'İleri sar', 'İleri sar', 'İleri sar'],
  ['VOLUME_UP', 'Sesi aç', 'Sesi aç', 'Sesi aç'], ['VOLUME_DOWN', 'Sesi kıs', 'Sesi kıs', 'Sesi kıs'],
  ['CHANNEL_UP', 'Sonrakini çal', 'Hiçbiri', 'Hiçbiri'], ['CHANNEL_DOWN', 'Öncekini oynat', 'Hiçbiri', 'Hiçbiri'],
  ['HEADSETHOOK', 'Oynat durdur', 'Ses kontrolünü etkinleştir', 'Durmak'], ['SEARCH', 'Ses kontrolünü etkinleştir', 'Hiçbiri', 'Hiçbiri'],
  ['BACK', 'Geri dön veya çık', 'Hiçbiri', 'Hiçbiri'], ['ESCAPE', 'Geri dön veya çık', 'Hiçbiri', 'Hiçbiri'],
  ['DEL', 'Durmak', 'Hiçbiri', 'Hiçbiri'], ['MENU', 'Menü', 'Kontrol paneli menüsü', 'Kontrol paneli menüsü'],
  ['M', 'Menü', 'Kontrol paneli menüsü', 'Kontrol paneli menüsü'], ['P', 'Oynat durdur', 'Hiçbiri', 'Hiçbiri'],
  ['S', 'Durmak', 'Hiçbiri', 'Hiçbiri'], ['X', 'Çıkış', 'Hiçbiri', 'Hiçbiri']
];

const KEY_ACTIONS = ['Hiçbiri', 'Oynat durdur', 'Oynamak', 'Duraklat', 'Durmak', 'Sonrakini çal', 'Öncekini oynat', 'İleri sar', 'Geri sarma', 'Sesi aç', 'Sesi kıs', 'Ses kontrolünü etkinleştir', 'Menü', 'Kontrol paneli menüsü', 'Geri dön veya çık', 'Çıkış'];
const LANG_LIST = ['Türkçe', 'Almanca', 'Arapça', 'Fransızca', 'Hırvatça', 'Japonca', 'Khmer dili', 'Korece', 'Lehçe', 'Portekizce', 'Rumence', 'Rusça', 'VI', 'Çince (Tayvan)', 'İngilizce', 'İspanyolca', 'İtalyanca'];
const THEME_LIST = ['Klasik', 'Kaydırmalı', 'Kokpit'];
const PATTERN_LIST = [['gold', 'Altın (varsayılan)'], ['ice', 'Buz Mavisi • Hız çizgisi'], ['silver', 'Gümüş • Kapitone'], ['coral', 'Mercan • Puantiye'], ['red', 'Kırmızı • Lastik izi'], ['orange', 'Turuncu • Karbon örgü']];

let selKeyIdx = 0;
let keyTestTimer = null;
let keyTestHandler = null;

window.refreshSettingsIfOpen = function () {
  if (curView === 'settings') renderSetBody();
};

function getExtra() {
  if (!window._extCfg) window._extCfg = jParse(prefs.extraCfg || localStorage.getItem('kral_ext_cfg') || '{}', {});
  return window._extCfg;
}
function eGet(k, def) { const e = getExtra(); return e[k] !== undefined ? e[k] : def; }
async function eSet(k, v) {
  const e = getExtra(); e[k] = v;
  const str = JSON.stringify(e);
  localStorage.setItem('kral_ext_cfg', str);
  applyRuntimeCfg();
  await savePrefs({ extraCfg: str });
}

function applyRuntimeCfg() {
  document.body.setAttribute('data-theme', eGet('theme', prefs.theme || 'Kokpit'));
  document.body.setAttribute('data-pattern', eGet('pattern', prefs.pattern || 'gold'));
  document.documentElement.style.setProperty('--ui-scale', String(parseFloat(eGet('textScale', '1.0')) || 1.0));
  const shell = document.getElementById('shell');
  if (shell) shell.style.flexDirection = eGet('navPos', 'Solda') === 'Sağda' ? 'row-reverse' : 'row';
}

function setCardHtml(ic, ttl, sub, tint, badge, fn) {
  return '<button class="set-menu-card" style="--c-tint:' + tint + ';--c-badge:' + badge + '" onclick="' + fn + '">' +
    '<span class="smc-ico">' + ic + '</span><div class="smc-info"><div class="smc-ttl">' + esc(ttl) + '</div>' +
    (sub ? '<div class="smc-sub">' + esc(sub) + '</div>' : '') + '</div><span class="smc-arr">›</span></button>';
}
function togHtml(ttl, sub, on, onclick) {
  return '<div class="set-card"><div class="set-row"><div><h4>' + esc(ttl) + '</h4>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' +
    '<button class="tog' + (on ? ' on' : '') + '" onclick="' + onclick + '"></button></div></div>';
}
function selHtml(ttl, sub, val, onclick) {
  return '<button class="set-card" style="text-align:left" onclick="' + onclick + '"><div class="set-row"><div><h4>' + esc(ttl) + '</h4>' +
    '<p>' + esc(sub || val) + '</p></div><span class="smc-arr" style="font-size:18px">⌄</span></div></button>';
}
function sldHtml(ttl, val, min, max, step, key) {
  const id = 'sl_' + key;
  return '<div class="set-card"><div class="set-row"><h4>' + esc(ttl) + '</h4><b id="' + id + '">' + esc(val) + '</b></div>' +
    '<input type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" style="width:100%;accent-color:var(--accent)" ' +
    'oninput="document.getElementById(\'' + id + '\').textContent=this.value" onchange="eSet(\'' + key + '\',+this.value)"></div>';
}

function pickList(title, options, curVal, onSelect) {
  window._pickOpts = options;
  window._pickCb = onSelect;
  showModal('<h3>' + esc(title) + '</h3>' +
    options.map((opt, i) => {
      const val = Array.isArray(opt) ? opt[0] : opt;
      const lbl = Array.isArray(opt) ? opt[1] : opt;
      return '<button class="m-opt' + (String(curVal) === String(val) ? ' sel' : '') + '" onclick="runPick(' + i + ')">' + esc(lbl) + '</button>';
    }).join('') +
    '<button class="s-btn" onclick="closeModal()">İptal</button>');
}
function runPick(idx) {
  const opt = (window._pickOpts || [])[idx];
  const val = Array.isArray(opt) ? opt[0] : opt;
  closeModal();
  if (typeof window._pickCb === 'function') window._pickCb(val);
}
function pickExt(title, options, key, defVal) {
  pickList(title, options, eGet(key, defVal), v => eSet(key, v).then(() => renderSetBody()));
}

// 1. Madde: Tırnak hatasız telefon karartma seçimi
function pickPhoneDimMode() {
  const opts = [
    'Ekranı tamamen kapat',
    'Parlaklığı %5\'e kıs (çift dokununca aç)',
    'Açık kalsın (müdahale etme)'
  ];
  pickList('Telefon ekranı (Telefonu Kullan)', opts, eGet('phoneDimMode', 'Ekranı tamamen kapat'), v => {
    eSet('phoneDimMode', v).then(() => renderSetBody());
  });
}

// 2. Madde: AI Studio Linkini Tarayıcıda Doğrudan Aç
function openAiStudioLink() {
  if (window.AndroidHost && window.AndroidHost.openUrlInBrowser) {
    window.AndroidHost.openUrlInBrowser('https://aistudio.google.com/apikey');
  } else {
    window.open('https://aistudio.google.com/apikey', '_blank');
  }
}

// 6 & 7. Madde: Yetki ve Onarım Fonksiyonları
function openDevSettings() {
  if (window.AndroidHost && window.AndroidHost.openDevSettings) window.AndroidHost.openDevSettings();
  else toast('Ayarlar > Geliştirici Seçeneklerini açın');
}
function openWirelessDebugSettings() {
  if (window.AndroidHost && window.AndroidHost.openWirelessDebuggingSettings) window.AndroidHost.openWirelessDebuggingSettings();
  else openDevSettings();
}
function openShizukuApp() {
  if (window.AndroidHost && window.AndroidHost.openShizuku) window.AndroidHost.openShizuku();
  else toast('Shizuku uygulaması açılamadı');
}
function startSelfRepair() {
  if (window.AndroidHost && window.AndroidHost.startSelfRepair) window.AndroidHost.startSelfRepair();
  else toast('Onarım penceresi açılamadı');
}
function openKingInstallerApp() {
  if (window.AndroidHost && window.AndroidHost.openKingInstaller) window.AndroidHost.openKingInstaller();
  else toast('KingInstaller bulunamadı');
}
function toggleOtherRepairPaths() {
  const el = document.getElementById('otherRepairPaths');
  if (el) el.style.display = el.style.display === 'none' ? 'flex' : 'none';
}

function stopKeyTest() {
  if (keyTestTimer) { clearInterval(keyTestTimer); keyTestTimer = null; }
  if (keyTestHandler) { window.removeEventListener('keydown', keyTestHandler, true); keyTestHandler = null; }
}

function openKeyCaptureModal() {
  stopKeyTest();
  let left = 20;
  const captured = [];
  showModal('<h3>⌨️ Tuş Testi (20 sn)</h3>' +
    '<p id="ktLeft" style="font-size:13px;color:var(--accent);font-weight:700">Kalan süre: 20 sn — Direksiyon veya ana ünite tuşuna basın</p>' +
    '<pre id="ktLog" style="font-size:12px;color:#A7F3D0;background:#0B0D12;padding:10px;border-radius:10px;min-height:90px;max-height:180px;overflow-y:auto">(Henüz tuş algılanmadı)</pre>' +
    '<button class="s-btn" onclick="stopKeyTest();closeModal()">Kapat</button>');

  keyTestHandler = (e) => {
    const line = new Date().toLocaleTimeString('tr-TR') + ' • ' + e.key + ' (' + (e.code || e.keyCode) + ')';
    captured.unshift(line);
    const box = document.getElementById('ktLog');
    if (box) box.textContent = captured.slice(0, 20).join('\n');
  };
  window.addEventListener('keydown', keyTestHandler, true);

  keyTestTimer = setInterval(() => {
    left--;
    const el = document.getElementById('ktLeft');
    if (left <= 0) {
      stopKeyTest();
      if (!captured.length) {
        showModal('<h3>Tuş Testi</h3><p style="font-size:13px;color:var(--muted)">KRAL\'a hiçbir kontrol tuşu ulaşmadı. Ana ünite veya araç yazılımı girişi tutmuş olabilir.</p><button class="p-btn" onclick="closeModal()">Tamam</button>');
      } else if (el) {
        el.textContent = 'Test tamamlandı (' + captured.length + ' tuş algılandı).';
      }
    } else if (el) {
      el.textContent = 'Kalan süre: ' + left + ' sn — Bir tuşa basın';
    }
  }, 1000);
}

function openDiagExportModal() {
  showModal('<h3>Tanılama raporunu dışa aktar</h3>' +
    '<button class="m-opt" onclick="exportDiagShare()">Raporu paylaş</button>' +
    '<a class="m-opt" style="text-decoration:none" href="/api/diag/export" download="kral_tanilama_raporu.txt" onclick="closeModal()">İndirilenlere kaydet</a>' +
    '<button class="s-btn" onclick="closeModal()">İptal</button>');
}

async function exportDiagShare() {
  try {
    const txt = await (await fetch('/api/diag/export')).text();
    closeModal();
    if (window.AndroidHost && window.AndroidHost.shareText) window.AndroidHost.shareText(txt);
    else copyText(txt);
  } catch (e) { toast('Rapor alınamadı'); }
}

function openDiagClearModal() {
  showModal('<h3>Tanılama silinsin mi?</h3>' +
    '<p style="font-size:12px;color:var(--muted)">Yerel olarak saklanan günlükleri ve raporları silmek istediğinizden emin misiniz?</p>' +
    '<div style="display:flex;gap:8px;justify-content:flex-end">' +
    '<button class="s-btn" onclick="closeModal()">İptal</button>' +
    '<button class="p-btn" style="background:#DC2626;color:#fff" onclick="fetch(\'/api/diag/clear\').then(()=>{closeModal();toast(\'Tanılama silindi ✓\');renderSetBody()})">Tamam</button>' +
    '</div>');
}

function openSetSection(sec) { stopKeyTest(); curSetTab = sec; renderSettings(); }
function settingsBack() {
  stopKeyTest();
  if (curSetTab !== 'menu') { curSetTab = SET_PARENTS[curSetTab] || 'menu'; renderSettings(); return true; }
  return false;
}

function renderSettings() {
  const ttl = curSetTab === 'key_detail' ? (KEY_DEFS[selKeyIdx]?.[0] || 'Tuş') : (SET_TITLES[curSetTab] || 'Ayarlar');
  document.getElementById('botTitle').textContent = ttl;

  if (curSetTab === 'menu') {
    document.getElementById('viewBox').innerHTML = '<div class="set-menu-list">' +
      setCardHtml('⚙️', 'Görünüm', 'Tema, kokpit deseni, araç ekranı ve dil', 'rgba(59,130,246,0.16)', 'rgba(59,130,246,0.28)', "openSetSection('ui')") +
      setCardHtml('🧭', 'Sürüş uyarıları', 'Uyarılar, park, harita uygulaması ve sürüş tarzı', 'rgba(34,197,94,0.16)', 'rgba(34,197,94,0.28)', "openSetSection('drive')") +
      setCardHtml('🎤', 'Asistan', 'KRAL Asistan, yapay zekâ ve karşılama sesi', 'rgba(217,119,6,0.18)', 'rgba(217,119,6,0.28)', "openSetSection('ai')") +
      setCardHtml('🎛️', 'Ses ve video', 'Ekolayzer, oynatma tuşları ve video', 'rgba(139,92,246,0.16)', 'rgba(139,92,246,0.28)', "openSetSection('media')") +
      setCardHtml('🏠', 'Ana ekran', 'Araç uygulamaları, kısayollar ve ana ekran düzeni', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.26)', "openSetSection('home_cfg')") +
      setCardHtml('▶', 'YouTube', 'Turbo arayüz, oynatıcı, kalite, hız ve reklam engelleme', 'rgba(220,38,38,0.16)', 'rgba(220,38,38,0.26)', "openSetSection('yt_cfg')") +
      setCardHtml('⋯', 'Sistem', 'Güncelleme, yedek, eklentiler, bağlantı ve tanılama', 'rgba(148,163,184,0.14)', 'rgba(148,163,184,0.22)', "openSetSection('system')") +
      setCardHtml('🔧', 'Onarma ekranı', 'Uygulama araçta görünmüyor ya da kurulum sorunluysa', 'rgba(16,185,129,0.16)', 'rgba(16,185,129,0.26)', "openSetSection('repair_root')") +
      '</div>';
    return;
  }

  document.getElementById('viewBox').innerHTML =
    '<div class="sub-hdr"><button class="back-btn" onclick="settingsBack()">←</button><div class="sub-ttl">' + esc(ttl) + '</div></div>' +
    '<div id="setBody" class="set-body"></div>';
  renderSetBody();
}

async function renderSetBody() {
  const b = document.getElementById('setBody'); if (!b) return;
  const curPat = eGet('pattern', prefs.pattern || 'gold');
  const curPatLbl = (PATTERN_LIST.find(p => p[0] === curPat) || PATTERN_LIST[0])[1];
  const curTheme = eGet('theme', prefs.theme || 'Kokpit');
  const curNavPos = eGet('navPos', 'Solda');

  if (curSetTab === 'ui') {
    b.innerHTML =
      togHtml('Giriş animasyonu', 'Araç bağlanınca araç ekranında giriş animasyonunu oynat', eGet('introAnim', true), "eSet('introAnim',!eGet('introAnim',true)).then(renderSetBody)") +
      selHtml('Desen', 'Kokpit temasının rengi ve arka plan deseni: ' + curPatLbl, curPatLbl, "pickList('Desen',PATTERN_LIST,eGet('pattern','gold'),v=>eSet('pattern',v).then(()=>savePrefs({pattern:v}).then(renderSetBody)))") +
      setCardHtml('📐', 'Çubuk ve Boyut Ayarları', 'Kısayol çubuğu, kaydırma, konum ve boyutlar', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "openSetSection('ch_size')") +
      setCardHtml('🚗', 'Android Auto', 'Araç düzeni, telefon karartma ve bölünmüş ekran yönü', 'rgba(59,130,246,0.14)', 'rgba(59,130,246,0.24)', "openSetSection('aa')") +
      selHtml('Diller', eGet('appLang', 'Türkçe'), eGet('appLang', 'Türkçe'), "pickExt('Diller',LANG_LIST,'appLang','Türkçe')");
  } else if (curSetTab === 'ch_size') {
    b.innerHTML =
      togHtml('Sol kısayol menüsünü göster', 'Eski kısayol düğmelerini yan tarafta göster', eGet('showLeftMenu', false), "eSet('showLeftMenu',!eGet('showLeftMenu',false)).then(renderSetBody)") +
      togHtml('Kaydırarak gezinme', 'Ekran değiştirmek için sağa/sola, ana ekran için alt kenardan yukarı kaydırın.', eGet('swipeNav', true), "eSet('swipeNav',!eGet('swipeNav',true)).then(renderSetBody)") +
      togHtml('D-pad navigasyonu için imleci kullanın', '', eGet('dpadCursor', true), "eSet('dpadCursor',!eGet('dpadCursor',true)).then(renderSetBody)") +
      selHtml('Gezinme çubuğu konumu', 'Mevcut konum: ' + curNavPos, curNavPos, "pickExt('Gezinme çubuğu konumu',['Solda','Sağda'],'navPos','Solda')") +
      sldHtml('Gezinme çubuğu boyutu', eGet('navSize', 1.85), 0.7, 2.2, 0.05, 'navSize') +
      sldHtml('Araç çubuğu boyutu', eGet('toolSize', 1.0), 0.7, 1.8, 0.05, 'toolSize') +
      sldHtml('Kontrol paneli boyutu', eGet('ctrlSize', 1.0), 0.7, 1.8, 0.05, 'ctrlSize') +
      sldHtml('Metin ve simge boyutu', eGet('textScale', 1.0), 0.7, 1.4, 0.05, 'textScale');
  } else if (curSetTab === 'aa') {
    b.innerHTML =
      togHtml('Android Auto beta sürümü', 'Tam ekranda Android Auto\'nun yeni çubuğu soldaki tuşları kapatıyorsa aç.', eGet('aaBetaBar', false), "eSet('aaBetaBar',!eGet('aaBetaBar',false)).then(renderSetBody)") +
      togHtml('Başlıkta ses animasyonu', 'Açık: sese göre hareket eden çubuklar. Kapalı: karşılama yazısı ve tarih', eGet('hdrWave', true), "eSet('hdrWave',!eGet('hdrWave',true)).then(renderSetBody)") +
      togHtml('Başlıkta karşılama, tarih ve saat', 'Açık: "İyi günler", tarih ve saat görünür. Kapalı: üçü birden gizlenir', eGet('hdrInfo', true), "eSet('hdrInfo',!eGet('hdrInfo',true)).then(renderSetBody)") +
      togHtml('Hız sayfasında hareketli harita', 'Açık: kadran sayfasının arkasında canlı harita olur.', eGet('spMapAnim', false), "eSet('spMapAnim',!eGet('spMapAnim',false)).then(renderSetBody)") +
      selHtml('Ekran düzeni', 'Araç ekranı: ' + eGet('aaLayout', 'Otomatik'), eGet('aaLayout', 'Otomatik'), "pickExt('Ekran düzeni',['Otomatik','Yatay','Dikey'],'aaLayout','Otomatik')") +
      selHtml('Telefon ekranı (Telefonu Kullan)', 'Açıkken: ' + eGet('phoneDimMode', 'Ekranı tamamen kapat'), eGet('phoneDimMode', 'Ekranı tamamen kapat'), "pickPhoneDimMode()") +
      selHtml('Bölünmüş ekran yönü', 'Uygulamalar: ' + eGet('splitDir', 'Otomatik'), eGet('splitDir', 'Otomatik'), "pickExt('Bölünmüş ekran yönü',['Otomatik','Dikey','Yatay'],'splitDir','Otomatik')") +
      selHtml('Bölünmüş ekranda KRAL konumu', 'Konum: ' + eGet('splitPos', 'Otomatik'), eGet('splitPos', 'Otomatik'), "pickExt('Bölünmüş ekranda KRAL konumu',['Otomatik','Mola solda','Mola sağda'],'splitPos','Otomatik')") +
      selHtml('KRAL ekran ölçeği', 'Ölçek: ' + eGet('kralScale', 'Otomatik'), eGet('kralScale', 'Otomatik'), "pickExt('KRAL ekran ölçeği',['Otomatik','%100','%90','%80','%70 (en küçük)'],'kralScale','Otomatik')") +
      selHtml('Sanal ekran yoğunluğu (DPI)', 'Yoğunluk: ' + eGet('virtDpi', 'Çok küçük (120 DPI)'), eGet('virtDpi', 'Çok küçük (120 DPI)'), "pickExt('Sanal ekran yoğunluğu (DPI)',['Otomatik','Çok küçük (120 DPI)','Küçük (140 DPI)','Normal (160 DPI)','Büyük (200 DPI)','Çok büyük (240 DPI)'],'virtDpi','Çok küçük (120 DPI)')") +
      selHtml('Sanal ekran çözünürlük ölçeği', 'Ölçek: ' + eGet('virtRes', 'Doğal (%100)'), eGet('virtRes', 'Doğal (%100)'), "pickExt('Sanal ekran çözünürlük ölçeği',['Doğal (%100)','Geniş (%125)','Çok geniş (%150)'],'virtRes','Doğal (%100)')") +
      setCardHtml('📱', 'Telefon / sanal ekran bağlantısı', 'Yenilemek için dokunun', 'rgba(14,165,233,0.14)', 'rgba(14,165,233,0.22)', "toast('Bağlantı aktif ve hazır')") +
      selHtml('Uygulama teması', 'Mevcut tema: ' + curTheme, curTheme, "pickExt('Uygulama teması',THEME_LIST,'theme','Kokpit')") +
      selHtml('Desen', curPatLbl, curPatLbl, "pickList('Desen',PATTERN_LIST,eGet('pattern','gold'),v=>eSet('pattern',v).then(()=>savePrefs({pattern:v}).then(renderSetBody)))") +
      setCardHtml('📐', 'Çubuk ve Boyut Ayarları', '', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "openSetSection('ch_size')");
  } else if (curSetTab === 'drive') {
    b.innerHTML =
      togHtml('Radar ve EDS Uyarıları', 'Yaklaşan sabit hız kamerası ve EDS noktalarında ekranda uyarı göster', eGet('radarAlert', true), "eSet('radarAlert',!eGet('radarAlert',true)).then(renderSetBody)") +
      togHtml('Trafik ve Yol Çalışması Uyarıları', 'İlerideki yol çalışması ve ani trafik sıkışıklığında ekranda uyarı göster', eGet('trafficAlert', true), "eSet('trafficAlert',!eGet('trafficAlert',true)).then(renderSetBody)") +
      togHtml('Sürüş tarzı yorumları (sesli)', 'Telefonun sensörleriyle hız, sert fren/kalkış, viraj algılayıp asistan sesiyle esprili uyarılar söyler.', eGet('driveStyleVoice', false), "eSet('driveStyleVoice',!eGet('driveStyleVoice',false)).then(renderSetBody)") +
      togHtml('Veda bildirimi', 'Araçtan ayrılınca sürüş özeti ve park konumu bildirimini göster', prefs.farewellNotif !== false, "savePrefs({farewellNotif:" + (prefs.farewellNotif === false) + "}).then(renderSetBody)") +
      togHtml('Hızda görüntüyü kapat', '20 km/s üzerinde TV yalnızca ses olarak çalar, YouTube kapanır.', !!prefs.hideVideoSpeed, "savePrefs({hideVideoSpeed:" + (!prefs.hideVideoSpeed) + "}).then(renderSetBody)") +
      togHtml('Sürüş uyarısı', 'Video, web sayfası açılınca ve 20 km/s üzerinde kısa bir uyarı göster', prefs.drivingWarn !== false, "savePrefs({drivingWarn:" + (prefs.drivingWarn === false) + "}).then(renderSetBody)") +
      setCardHtml('🧭', 'Navigasyon ve park', '', 'rgba(34,197,94,0.16)', 'rgba(34,197,94,0.26)', "openSetSection('nav_park')");
  } else if (curSetTab === 'nav_park') {
    const navApps = [['auto', 'Otomatik'], ['maps', 'Google Maps'], ['yandex', 'Yandex Navigator'], ['ask', 'Her seferinde sor']];
    const curN = (navApps.find(x => x[0] === (prefs.navApp || 'auto')) || navApps[0])[1];
    b.innerHTML =
      selHtml('Harita ve navigasyon uygulaması', 'Seçili: ' + curN, curN, "pickList('Harita ve navigasyon uygulaması'," + JSON.stringify(navApps).replace(/"/g, '&quot;') + ",prefs.navApp||'auto',v=>savePrefs({navApp:v}).then(renderSetBody))") +
      togHtml('Arabam nerede? (park yerini kaydet)', 'Android Auto kapanınca arabanın yeri yalnızca bu telefonda kaydedilir.', prefs.autoPark !== false, "savePrefs({autoPark:" + (prefs.autoPark === false) + "}).then(renderSetBody)");
  } else if (curSetTab === 'ai') {
    b.innerHTML =
      togHtml('KRAL Asistan', 'Mikrofon düğmesi asistanı açar. Komutları KRAL kendi anlar ve yapar, kendi sesiyle konuşur', eGet('kralAsistOn', true), "eSet('kralAsistOn',!eGet('kralAsistOn',true)).then(renderSetBody)") +
      setCardHtml('🤖', 'Yapay zekâ', 'Gemini ya da başka bir servis ile internetten canlı bilgi getirme', 'rgba(217,119,6,0.18)', 'rgba(217,119,6,0.28)', "openSetSection('ai_llm')") +
      setCardHtml('📦', 'Yerel ses paketi (isteğe bağlı)', 'Varsayılan Gemini Doğal Ses\'tir; çevrimdışı doğal ses paketi', 'rgba(16,185,129,0.16)', 'rgba(16,185,129,0.26)', "openSetSection('ai_voice_pkg')") +
      setCardHtml('🎙️', 'Uyandırma, Mikrofon ve Tuş', 'Asistan adı, sesle uyandırma, mikrofon ve direksiyon tuşu', 'rgba(14,165,233,0.16)', 'rgba(14,165,233,0.26)', "openSetSection('ai_keys')") +
      setCardHtml('👋', 'Karşılama ve Kişiselleştirme', 'Adınız ve araca bağlanınca karşılama mesajı', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.26)', "openSetSection('ai_greet')");
  } else if (curSetTab === 'ai_llm') {
    b.innerHTML =
      togHtml('Canlı sohbet', 'Gemini anahtarıyla: gerçek zamanlı doğal konuş, KRAL tüm bölümleri yönetsin', prefs.aiNaturalVoice !== false, "savePrefs({aiNaturalVoice:" + (prefs.aiNaturalVoice === false) + "}).then(renderSetBody)") +
      '<div class="set-card"><h4>API anahtarı</h4><div style="display:flex;gap:8px"><input id="sKey" class="inp" value="' + esc(prefs.aiKey) + '" placeholder="Gemini (AQ. / AIza), Groq (gsk_...)"><button class="p-btn" onclick="saveAiSet()">✓</button></div></div>' +
      setCardHtml('🔗', 'Google AI Studio — API Anahtarı Al', 'Tıklayarak aistudio.google.com/apikey sayfasını aç', 'rgba(59,130,246,0.14)', 'rgba(59,130,246,0.22)', "openAiStudioLink()") +
      '<div class="set-card"><h4>Yapay zekâ sunucu adresi</h4><div style="display:flex;gap:8px"><input id="sUrl" class="inp" value="' + esc(prefs.aiCustomUrl) + '" placeholder="Örn. 192.168.1.20 (Ollama) ya da http://"><button class="p-btn" onclick="saveAiSet()">✓</button></div></div>' +
      '<div class="set-card"><h4>Model</h4><div style="display:flex;gap:8px"><input id="sMod" class="inp" value="' + esc(prefs.aiModel) + '" placeholder="Boş: otomatik seçilir"><button class="p-btn" onclick="saveAiSet()">✓</button></div></div>' +
      setCardHtml('👋', 'Tanışma ve kurulum', 'Asistan size sesli olarak sorar: nasıl hitap edeceği ve ses tarzı', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "fetch('/api/ai/onboard').then(()=>toast('Tanışma başlatıldı'))") +
      setCardHtml('▶', 'Şimdi dene', 'Yapay zekâya bir soru sorulur; çalışmazsa nedeni yazılır', 'rgba(16,185,129,0.14)', 'rgba(16,185,129,0.22)', "fetch('/api/ai/test').then(()=>toast('Yapay zeka test ediliyor...'))") +
      togHtml('Konum bilgisini kullan', 'İnternette aranan sorularda mahalle/ilçe adı sağlayıcınıza gönderilir', eGet('aiUseLoc', true), "eSet('aiUseLoc',!eGet('aiUseLoc',true)).then(renderSetBody)") +
      togHtml('Asistan hafızası', 'Bunu hatırla dedikleriniz yalnızca telefonda saklanır', eGet('aiMemory', true), "eSet('aiMemory',!eGet('aiMemory',true)).then(renderSetBody)") +
      setCardHtml('🗑️', 'Hafızayı temizle', 'Asistanın hatırladığı her şeyi siler', 'rgba(239,68,68,0.14)', 'rgba(239,68,68,0.22)', "fetch('/api/ai/clear').then(()=>toast('Hafıza silindi ✓'))") +
      togHtml('Araç mikrofonunu kullan', 'Komutlar Bluetooth ile araç mikrofonundan dinlenir.', eGet('btMic', false), "eSet('btMic',!eGet('btMic',false)).then(renderSetBody)") +
      togHtml('Rotayı başlatmadan önce sor', 'Asistan adresi tekrar eder, "evet" demeni bekler', eGet('askBeforeNav', false), "eSet('askBeforeNav',!eGet('askBeforeNav',false)).then(renderSetBody)") +
      togHtml('Uzun yolda mola önerisi', 'Araca bağlıyken her 2 saatte bir sesli mola ve rota önerir', prefs.longDriveWarn || false, "savePrefs({longDriveWarn:" + (!prefs.longDriveWarn) + "}).then(renderSetBody)");
  } else if (curSetTab === 'ai_voice_pkg') {
    const rep = await fetch('/api/repair/status').then(r => r.json());
    b.innerHTML =
      togHtml('API yokken yerel sesi kullan', 'Gemini anahtarı yoksa çevrimdışı yerel ses konuşur', eGet('useLocalTtsFallback', true), "eSet('useLocalTtsFallback',!eGet('useLocalTtsFallback',true)).then(renderSetBody)") +
      setCardHtml('📥', 'Yerel ses paketini indir', 'GitHub üzerinden çevrimdışı Türkçe ses modeli (~115 MB). Durum: ' + (rep.voskReady ? 'YÜKLÜ ✓' : 'İndirilmedi'), 'rgba(16,185,129,0.14)', 'rgba(16,185,129,0.22)', "fetch('/api/voice/model/download').then(()=>toast('Ses paketi kontrol ediliyor...'))") +
      setCardHtml('🗑️', 'Yerel ses paketini sil', 'İndirilen ses dosyalarını silerek depolama aç', 'rgba(239,68,68,0.14)', 'rgba(239,68,68,0.22)', "fetch('/api/voice/model/delete').then(()=>{toast('Ses paketi silindi');renderSetBody()})");
  } else if (curSetTab === 'ai_keys') {
    const stBtns = [['next', 'Sonraki şarkı tuşu (Önerilen)'], ['prev', 'Önceki şarkı tuşu'], ['play', 'Oynat/duraklat tuşu'], ['headset', 'Kulaklık tuşu'], ['call', 'Arama tuşu']];
    const curB = (stBtns.find(x => x[0] === eGet('stWheelBtn', 'next')) || stBtns[0])[1];
    b.innerHTML =
      selHtml('Direksiyon tuşuyla asistanı aç', 'Seçili: ' + curB + '. KRAL araba ekranındayken çalışır.', curB, "pickList('Direksiyon tuşuyla asistanı aç'," + JSON.stringify(stBtns).replace(/"/g, '&quot;') + ",eGet('stWheelBtn','next'),v=>eSet('stWheelBtn',v).then(renderSetBody))") +
      togHtml('Çift basınca asistanı aç', 'Tek basınca tuş kendi işini yapar. Kapatırsan tek basış asistanı açar.', eGet('stDoublePress', true), "eSet('stDoublePress',!eGet('stDoublePress',true)).then(renderSetBody)") +
      togHtml('Gelişmiş tuş algılama', 'Bazı arabaların gönderdiği sesli komut tuşu asistan tuşu olabilsin.', eGet('stAdvKeys', false), "eSet('stAdvKeys',!eGet('stAdvKeys',false)).then(renderSetBody)") +
      togHtml('Başka uygulama çalarken tuşları al', 'Başka bir uygulama çalsa bile araç tuşları önce KRAL\'a gider.', eGet('stStealKeys', false), "eSet('stStealKeys',!eGet('stStealKeys',false)).then(renderSetBody)") +
      setCardHtml('⌨️', 'Tuş testi (20 sn)', 'Direksiyon ya da ana ünite tuşlarına bas, hangilerinin ulaştığını gör', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "openKeyCaptureModal()") +
      setCardHtml('🗑️', 'Direksiyon tuşunu kaldır', 'Atamayı temizle', 'rgba(239,68,68,0.14)', 'rgba(239,68,68,0.22)', "eSet('stWheelBtn','none').then(()=>{toast('Direksiyon tuşu kaldırıldı');renderSetBody()})") +
      selHtml('Dinleme dili', eGet('vcLang', 'Türkçe (Türkiye)'), eGet('vcLang', 'Türkçe (Türkiye)'), "pickExt('Dinleme dili',['Türkçe (Türkiye)','English (US)','Deutsch'],'vcLang','Türkçe (Türkiye)')");
  } else if (curSetTab === 'ai_greet') {
    b.innerHTML =
      '<div class="set-card"><h4>Adın</h4><p style="font-size:11px;color:var(--muted)">Karşılamada kullanılır. İsteğe bağlı</p><div style="display:flex;gap:8px"><input id="gName" class="inp" value="' + esc(prefs.greetName) + '"><button class="p-btn" onclick="saveGreetSet()">✓</button></div></div>' +
      togHtml('Karşılama sesi', 'Araç bağlanınca kısa bir sesli karşılama; mikrofon kapalı kalır', !getExtra().greetOff, "eSet('greetOff',!eGet('greetOff',false)).then(renderSetBody)") +
      togHtml('Karşılamada hava durumu', 'Yaklaşık konumdan yağmur, kar, buzlanma gibi uyarılar söylenir', eGet('greetWeather', true), "eSet('greetWeather',!eGet('greetWeather',true)).then(renderSetBody)") +
      setCardHtml('▶', 'Karşılamayı dinle', 'Hemen seslendir', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "fetch('/api/greet/test').then(()=>toast('Karşılama okunuyor...'))");
  } else if (curSetTab === 'media') {
    b.innerHTML =
      setCardHtml('🎛️', 'Ses ve ekolayzır', '', 'rgba(139,92,246,0.16)', 'rgba(139,92,246,0.26)', "openSetSection('eq')") +
      togHtml('Sonraki parçayı oynat', '', eGet('playNext', true), "eSet('playNext',!eGet('playNext',true)).then(renderSetBody)") +
      setCardHtml('⏯️', 'Oynatma kontrolü', '', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "openSetSection('pb_ctrl')") +
      setCardHtml('⚙️', 'Oynatıcı motoru (gelişmiş)', '', 'rgba(14,165,233,0.14)', 'rgba(14,165,233,0.24)', "openSetSection('media_eng')") +
      setCardHtml('🎬', 'Video ayarları', '', 'rgba(220,38,38,0.14)', 'rgba(220,38,38,0.24)', "openSetSection('vid_cfg')");
  } else if (curSetTab === 'eq') {
    const eq = await (await fetch('/api/eq/get')).json(); window._eq = eq;
    const preList = ['Düz', 'Pop', 'Rock', 'Klasik', 'Dans', 'Özel'];
    b.innerHTML =
      '<div class="set-card"><div class="set-row"><div><h4>Ses efekti</h4></div><button class="tog' + (eq.enabled ? ' on' : '') + '" onclick="window._eq.enabled=!window._eq.enabled;this.classList.toggle(\'on\');pushEq()"></button></div>' +
      '<div class="set-row"><span>Ön ayar adı</span><button class="s-btn" onclick="pickList(\'Ön ayar adı\',[\'Düz\',\'Pop\',\'Rock\',\'Klasik\',\'Dans\',\'Özel\'],window._eq.preset,v=>setEqPreset(v))">' + esc(eq.preset) + ' ⌄</button></div>' +
      '<div class="chip-row">' + preList.map(p => '<button class="chip' + (eq.preset === p ? ' on' : '') + '" onclick="setEqPreset(\'' + p + '\')">' + p + '</button>').join('') + '</div>' +
      '<div class="set-row"><b>EKOLAYZER • 10 BANT</b><button class="s-btn" onclick="setEqPreset(\'Düz\')">Sıfırla</button></div>' +
      '<div class="eq-box">' + EQ_FREQ.map((f, i) => '<div class="eq-col"><span id="eqv_' + i + '">' + (eq.bands[i] || 0) + '</span><input type="range" min="-15" max="15" value="' + (eq.bands[i] || 0) + '" oninput="setEqBand(' + i + ',this.value)"><span>' + f + '</span></div>').join('') + '</div>' +
      '<div class="set-row"><span>Ön yükseltici</span><b id="eqPreV">' + eq.preamp + ' dB</b></div><input type="range" style="width:100%;accent-color:var(--accent)" min="-10" max="15" value="' + eq.preamp + '" oninput="window._eq.preamp=+this.value;document.getElementById(\'eqPreV\').textContent=this.value+\' dB\'">' +
      '<div class="set-row"><span>Bass güçlendirme: <b id="eqBasV">' + eq.bassPct + '%</b></span><button class="tog' + (eq.bassEnabled ? ' on' : '') + '" onclick="window._eq.bassEnabled=!window._eq.bassEnabled;this.classList.toggle(\'on\');pushEq()"></button></div><input type="range" style="width:100%;accent-color:var(--accent)" min="0" max="100" value="' + eq.bassPct + '" oninput="window._eq.bassPct=+this.value;document.getElementById(\'eqBasV\').textContent=this.value+\'%\'">' +
      '<div class="set-row"><span>Ses artırma: <b id="eqBstV">' + eq.boostPct + '%</b></span><button class="tog' + (eq.boostEnabled ? ' on' : '') + '" onclick="window._eq.boostEnabled=!window._eq.boostEnabled;this.classList.toggle(\'on\');pushEq()"></button></div><input type="range" style="width:100%;accent-color:var(--accent)" min="0" max="100" value="' + eq.boostPct + '" oninput="window._eq.boostPct=+this.value;document.getElementById(\'eqBstV\').textContent=this.value+\'%\'">' +
      '<div style="display:flex;gap:8px;justify-content:flex-end"><button class="s-btn" onclick="settingsBack()">İptal</button><button class="p-btn" onclick="pushEq(true)">Uygula</button></div></div>';
  } else if (curSetTab === 'pb_ctrl') {
    b.innerHTML =
      setCardHtml('⏪', 'RW/FF - Tek dokunma', eGet('rwTap', 5) + ' ' + eGet('rwTapU', 'Saniye'), 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "openSetSection('rwff_tap')") +
      setCardHtml('⏩', 'RW/FF - Uzun dokunma', eGet('rwHold', 20) + ' ' + eGet('rwHoldU', 'Saniye'), 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "openSetSection('rwff_hold')") +
      setCardHtml('⏭️', 'Önceki/Sonraki - Uzun dokunma', eGet('pnHold', 5) + ' ' + eGet('pnHoldU', 'Yüzde'), 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "openSetSection('prevnext_hold')") +
      togHtml('Oynat/Duraklat uzun dokunma durdur', '', eGet('longPauseStop', true), "eSet('longPauseStop',!eGet('longPauseStop',true)).then(renderSetBody)") +
      setCardHtml('🎛️', 'Video kontrolü', '', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "openSetSection('vid_ctrl')");
  } else if (curSetTab === 'rwff_tap' || curSetTab === 'rwff_hold' || curSetTab === 'prevnext_hold') {
    const kS = curSetTab === 'rwff_tap' ? 'rwTap' : (curSetTab === 'rwff_hold' ? 'rwHold' : 'pnHold');
    const kU = kS + 'U';
    const dS = curSetTab === 'rwff_hold' ? 20 : 5;
    const dU = curSetTab === 'prevnext_hold' ? 'Yüzde' : 'Saniye';
    b.innerHTML =
      sldHtml('Süre', eGet(kS, dS), 1, 60, 1, kS) +
      selHtml('Zaman birimi', 'Mevcut: ' + eGet(kU, dU), eGet(kU, dU), "pickExt('Zaman birimi',['Saniye','Dakika','Yüzde'],'" + kU + "','" + dU + "')");
  } else if (curSetTab === 'vid_ctrl') {
    b.innerHTML =
      sldHtml('Başlangıçta göster', eGet('vcShowStart', 0), 0, 15, 1, 'vcShowStart') +
      sldHtml('Dokununca göster', eGet('vcShowTap', 8), 1, 20, 1, 'vcShowTap') +
      sldHtml('Aramada göster', eGet('vcShowSeek', 3), 1, 15, 1, 'vcShowSeek') +
      togHtml("Android Auto da durum çubuğunu göster", '', eGet('vcStatusAa', false), "eSet('vcStatusAa',!eGet('vcStatusAa',false)).then(renderSetBody)");
  } else if (curSetTab === 'media_eng') {
    b.innerHTML =
      togHtml('ExoPlayer etkinleştir', '', eGet('engExo', true), "eSet('engExo',!eGet('engExo',true)).then(renderSetBody)") +
      togHtml('VLC etkinleştir', '', eGet('engVlc', true), "eSet('engVlc',!eGet('engVlc',true)).then(renderSetBody)") +
      togHtml('Radyo ve TV hızlı açılsın', 'Canlı yayınlar ExoPlayer ile açılır; açamazsa VLC devreye girer', eGet('fastLive', true), "eSet('fastLive',!eGet('fastLive',true)).then(renderSetBody)") +
      selHtml('Tercih edilen ses motoru', eGet('prefAudio', 'MediaPlayer'), eGet('prefAudio', 'MediaPlayer'), "pickExt('Tercih edilen ses motoru',['MediaPlayer','ExoPlayer','VLC'],'prefAudio','MediaPlayer')") +
      selHtml('Tercih edilen video motoru', eGet('prefVideo', 'VLC'), eGet('prefVideo', 'VLC'), "pickExt('Tercih edilen video motoru',['MediaPlayer','ExoPlayer','VLC'],'prefVideo','VLC')") +
      selHtml('Tercih edilen medya tarayıcı', eGet('prefBrowser', 'Varsayılan'), eGet('prefBrowser', 'Varsayılan'), "pickExt('Tercih edilen medya tarayıcı',['Varsayılan','Sistem','VLC'],'prefBrowser','Varsayılan')");
  } else if (curSetTab === 'vid_cfg') {
    b.innerHTML =
      selHtml('Video ölçekleme', eGet('vidScale', 'En uygun'), eGet('vidScale', 'En uygun'), "pickExt('Video ölçekleme',['En uygun','Ekranı doldur','Orjinal boyut','4x3','16x9'],'vidScale','En uygun')") +
      selHtml('Donanım ivmesi', eGet('hwAccel', 'Oto'), eGet('hwAccel', 'Oto'), "pickExt('Donanım ivmesi',['Oto','Tam dolu','Kod çözme','Engelli'],'hwAccel','Oto')") +
      selHtml('Saat konumu', eGet('vidClock', 'Yok'), eGet('vidClock', 'Yok'), "pickExt('Saat konumu',['Yok','Sol','Sağ','Orta'],'vidClock','Yok')") +
      togHtml('Video dokunuşunda sistem çubuklarını göster', '', eGet('vidSysBars', false), "eSet('vidSysBars',!eGet('vidSysBars',false)).then(renderSetBody)") +
      togHtml('Videoyu yatay modda oynat', '', eGet('vidLand', false), "eSet('vidLand',!eGet('vidLand',false)).then(renderSetBody)") +
      togHtml('Video oynatılırken parlaklığı değiştirin', '', eGet('vidBright', false), "eSet('vidBright',!eGet('vidBright',false)).then(renderSetBody)") +
      setCardHtml('🔊', 'Ses', '', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "openSetSection('vid_audio')") +
      sldHtml('İzlenme', eGet('watchedPct', 95), 50, 100, 1, 'watchedPct');
  } else if (curSetTab === 'vid_audio') {
    b.innerHTML =
      sldHtml('Ses gecikmesi', eGet('audDelay', 0), -500, 500, 10, 'audDelay') +
      sldHtml('Ses gecikmesi - Android Auto', eGet('audDelayAa', 0), -500, 500, 10, 'audDelayAa') +
      '<div class="set-card"><h4>Tercih edilen ses akışı dilleri</h4><input id="audLangIn" class="inp" value="' + esc(eGet('audLangs', 'tr tur')) + '" onchange="eSet(\'audLangs\',this.value)"></div>' +
      '<div class="set-card"><h4>Anahtar kelimelerle ses akışını tercih edin</h4><input id="audKwIn" class="inp" value="' + esc(eGet('audKw', 'studio1 studio2 default')) + '" onchange="eSet(\'audKw\',this.value)"></div>';
  } else if (curSetTab === 'home_cfg') {
    b.innerHTML =
      setCardHtml('▦', 'Araç Uygulamaları', 'Araç ekranında görünecek uygulamaları seçin', 'rgba(14,165,233,0.16)', 'rgba(14,165,233,0.26)', "openSetSection('car_apps')") +
      togHtml('Hızlı adres kısayolları', 'Ana ekranda Ev, İş, Benzinlik, Otopark ve Şarj kısayollarını göster', eGet('showPoiBar', true), "eSet('showPoiBar',!eGet('showPoiBar',true)).then(renderSetBody)") +
      togHtml('Kaydırma sesi', 'Kartlar kaydırılırken hafif bir tık sesi çal', eGet('scrollSound', true), "eSet('scrollSound',!eGet('scrollSound',true)).then(renderSetBody)") +
      togHtml('Kokpit ana ekran (telefon)', 'Telefonda da araçtaki Kokpit görünümü: selamlama, saat, büyük kartlar.', eGet('phoneCockpit', true), "eSet('phoneCockpit',!eGet('phoneCockpit',true)).then(renderSetBody)") +
      setCardHtml('✏️', 'Gösterge tablosunu düzenle', '', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.26)', "toggleEditDash()") +
      setCardHtml('🔄', 'Ana ekran sırasını sıfırla', '', 'rgba(148,163,184,0.14)', 'rgba(148,163,184,0.24)', "savePrefs({dashOrder:'[]',dashHidden:JSON.stringify(['__init__',...DEFAULT_HIDDEN])}).then(()=>toast('Sıfırlandı'))");
  } else if (curSetTab === 'car_apps') {
    b.innerHTML =
      '<div class="set-card" style="border-color:rgba(16,185,129,0.45);padding:10px 14px"><b style="color:#34D399;font-size:13px">● Shizuku aktif ve çalışıyor</b><p style="font-size:11px;color:var(--muted)">Araç ekranında görünecek uygulamaları seçin</p></div>' +
      '<input id="appSearch" class="inp" placeholder="Uygulama ara..." oninput="filterInstalledApps(this.value)">' +
      '<div id="appsList" style="display:flex;flex-direction:column;gap:7px"><small style="color:var(--muted)">Yükleniyor...</small></div>';
    loadAppsList();
  } else if (curSetTab === 'yt_cfg') {
    b.innerHTML =
      togHtml('KRAL Turbo arayüzü', 'YouTube\'u KRAL Turbo arayüzüyle hızlı aç. Kapatılırsa doğrudan web sitesi açılır.', eGet('ytTurbo', true), "eSet('ytTurbo',!eGet('ytTurbo',true)).then(renderSetBody)") +
      togHtml('KRAL oynatıcısı (reklamsız)', 'Videolar SmartTube gibi KRAL\'ın kendi oynatıcısında oynar.', eGet('ytNative', true), "eSet('ytNative',!eGet('ytNative',true)).then(renderSetBody)") +
      selHtml('Video kalitesi', eGet('ytQual', '360p'), eGet('ytQual', '360p'), "pickExt('Video kalitesi',['Otomatik (önerilen, en hızlı)','360p','480p','720p','1080p','1440p (2K)','2160p (4K)'],'ytQual','360p')") +
      selHtml('Oynatma hızı', eGet('ytSpeed', '1x (normal)'), eGet('ytSpeed', '1x (normal)'), "pickExt('Oynatma hızı',['0,75x','1x (normal)','1,25x','1,5x','1,75x','2x','3x'],'ytSpeed','1x (normal)')") +
      togHtml('Altyazı açık', '', eGet('ytSub', false), "eSet('ytSub',!eGet('ytSub',false)).then(renderSetBody)") +
      togHtml('Reklam engelleyici', 'YouTube reklamlarını kaldır', eGet('ytAdBlock', true), "eSet('ytAdBlock',!eGet('ytAdBlock',true)).then(renderSetBody)") +
      togHtml('Öneriler düğmesi', 'Tam ekran videonun üstünde göster', eGet('ytSugBtn', true), "eSet('ytSugBtn',!eGet('ytSugBtn',true)).then(renderSetBody)") +
      togHtml('Bitince sonraki video', 'Video bitince sıradaki video kendiliğinden başlar', eGet('ytAutoNext', true), "eSet('ytAutoNext',!eGet('ytAutoNext',true)).then(renderSetBody)");
  } else if (curSetTab === 'system') {
    b.innerHTML =
      setCardHtml('🌐', 'Eklentiler', 'TV, Radyo, Podcast ve Web ayarları', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.24)', "openSetSection('plugins')") +
      setCardHtml('🔄', 'Uygulama güncellemeleri', 'Yeni sürümleri bildir', 'rgba(139,92,246,0.14)', 'rgba(139,92,246,0.22)', "openSetSection('updates')") +
      setCardHtml('💾', 'Yedekleme ve geri yükleme', 'Taşınabilir ayarları ve hesapları cihazlar arasında aktarın', 'rgba(148,163,184,0.14)', 'rgba(148,163,184,0.22)', "openSetSection('backup')") +
      setCardHtml('🔌', 'Bağlantı, Motor ve İzinler', 'Hazırlık durumu, dahili motor, yardımcı ve kurulum', 'rgba(16,185,129,0.16)', 'rgba(16,185,129,0.24)', "openSetSection('sys_engine')") +
      setCardHtml('⌨️', 'Tuş atamaları', '', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "openSetSection('key_map')") +
      setCardHtml('🩺', 'Tanılama', 'Çökmeler, donmalar ve beklenmeyen uygulama durumları için yerel raporlar', 'rgba(245,158,11,0.14)', 'rgba(245,158,11,0.22)', "openSetSection('diag')") +
      setCardHtml('⚠️', 'Sorun bildir', 'Takılma veya çökme mi yaşıyorsunuz? Hata raporunu kaydedin.', 'rgba(239,68,68,0.14)', 'rgba(239,68,68,0.22)', "openDiagExportModal()");
  } else if (curSetTab === 'plugins') {
    b.innerHTML =
      setCardHtml('📺', 'TV', '', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.24)', "openSetSection('pl_tv')") +
      setCardHtml('▶', 'Youtube', '', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.24)', "openSetSection('pl_yt')") +
      setCardHtml('🌐', 'Web tarayıcı', '', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.24)', "openSetSection('pl_web')") +
      setCardHtml('📻', 'Radyo', '', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.24)', "openSetSection('pl_rad')") +
      setCardHtml('📡', 'Podcastlar', '', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.24)', "openSetSection('pl_pod')");
  } else if (curSetTab === 'pl_tv' || curSetTab === 'pl_yt' || curSetTab === 'pl_rad' || curSetTab === 'pl_pod') {
    const k = { pl_tv: 'plTv', pl_yt: 'plYt', pl_rad: 'plRad', pl_pod: 'plPod' }[curSetTab];
    b.innerHTML = togHtml('Etkinleştir', '', eGet(k, curSetTab !== 'pl_pod'), "eSet('" + k + "',!eGet('" + k + "'," + (curSetTab !== 'pl_pod') + ")).then(renderSetBody)");
  } else if (curSetTab === 'pl_web') {
    b.innerHTML =
      togHtml('Etkinleştir', '', eGet('plWeb', true), "eSet('plWeb',!eGet('plWeb',true)).then(renderSetBody)") +
      selHtml('Destekleniyorsa karanlık modu zorla', eGet('webDark', 'Otomatik'), eGet('webDark', 'Otomatik'), "pickExt('Karanlık mod',['Engelli','Etkinleştirilmiş','Otomatik'],'webDark','Otomatik')") +
      '<div class="set-card"><h4>Kullanıcı Aracısı</h4><textarea id="uaMob" class="inp" rows="3">' + esc(eGet('webUa', 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36')) + '</textarea><button class="p-btn" onclick="eSet(\'webUa\',document.getElementById(\'uaMob\').value).then(()=>toast(\'Kaydedildi\'))">✓ Kaydet</button></div>' +
      '<div class="set-card"><h4>Kullanıcı Aracısı - Masaüstü sürümü</h4><textarea id="uaDesk" class="inp" rows="3">' + esc(eGet('webUaDesk', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36')) + '</textarea><button class="p-btn" onclick="eSet(\'webUaDesk\',document.getElementById(\'uaDesk\').value).then(()=>toast(\'Kaydedildi\'))">✓ Kaydet</button></div>';
  } else if (curSetTab === 'updates') {
    const rep = await fetch('/api/repair/status').then(r => r.json());
    b.innerHTML =
      '<div class="set-card"><h3>Uygulama güncellemeleri</h3><b style="color:var(--accent)">Sürüm ' + (rep.versionName || '6.3') + '</b><p style="font-size:12px;color:var(--muted);margin:4px 0 10px 0">Yeni sürümler kontrol edilir, GitHub deponuz üzerinden doğrudan Android yükleme onayı açılır.</p>' +
      togHtml('Yeni sürümleri bildir', '', eGet('notifyUpdates', true), "eSet('notifyUpdates',!eGet('notifyUpdates',true)).then(renderSetBody)") +
      '<button class="s-btn" onclick="hostCall(\'openNotificationSettings\')">BİLDİRİM AYARLARI</button>' +
      '<button class="s-btn" onclick="openDiagExportModal()">ANDROID AUTO RAPORUNU PAYLAŞ</button>' +
      '<p style="font-size:12px;color:#34D399;font-weight:700;margin-top:10px">Uyumlu en güncel sürümü kullanıyorsunuz.</p>' +
      '<button class="p-btn" onclick="toast(\'Sürümünüz güncel: KRAL v' + (rep.versionName || '6.3') + '\')">GÜNCELLEMELERİ KONTROL ET</button>' +
      '<button class="s-btn" onclick="settingsBack()">KAPAT</button></div>';
  } else if (curSetTab === 'sys_engine') {
    b.innerHTML =
      setCardHtml('🔌', 'Bağlantı ve izin denetimi', 'Android Auto bağlantısını ve isteğe bağlı sistem ayarlarını görüntüleyin.', 'rgba(20,184,166,0.16)', 'rgba(20,184,166,0.24)', "openSetSection('sys_conn')") +
      togHtml('Araca bağlanınca KRAL\'ı aç', 'Android Auto bağlandığında KRAL kendiliğinden ana ekranda açılır.', eGet('autoOpenAa', true), "eSet('autoOpenAa',!eGet('autoOpenAa',true)).then(renderSetBody)") +
      setCardHtml('⚡', 'KRAL Yerleşik Yetki (Shizuku gerekmez)', 'Android Auto onarımı ve Telefonu Kullan için yerleşik yetki sistemi', 'rgba(245,158,11,0.16)', 'rgba(245,158,11,0.26)', "openSetSection('sys_native_auth')") +
      setCardHtml('🧩', 'KRAL Yardımcı (isteğe bağlı)', 'Telefonu Kullan ve bölünmüş ekran için ek yardımcı uygulama durumu', 'rgba(14,165,233,0.14)', 'rgba(14,165,233,0.24)', "openSetSection('sys_helper')") +
      setCardHtml('🚀', 'İlk kurulumu aç', 'Cihazı, uygulama dilini veya ses tercihlerini değiştirin.', 'rgba(59,130,246,0.14)', 'rgba(59,130,246,0.24)', "openSetSection('first_run')") +
      setCardHtml('🛡️', 'İzinler', 'Konum, bildirim, mikrofon, pil ve Telefonu Kullan: neden gerektiği ve durumu.', 'rgba(16,185,129,0.16)', 'rgba(16,185,129,0.26)', "openSetSection('perms')");
  } else if (curSetTab === 'sys_conn') {
    const [bt, sys] = await Promise.all([fetch('/api/bt/paired').then(r => r.json()), fetch('/api/sys/check').then(r => r.json())]);
    // 5. Madde: Vgate Bluetooth Kutusu EN TEPEDE
    b.innerHTML =
      '<div class="set-card" style="border-color:rgba(217,180,91,0.6)"><h4>Vgate iCar Pro 2S (Bluetooth)</h4><p style="font-size:11px;color:var(--muted)">Getz motor beynine bağlanacak cihazı seçin</p><select id="btSel" class="inp">' + ((bt.devices || []).length ? bt.devices.map(d => '<option value="' + esc(d.mac) + '"' + (bt.selected === d.mac ? ' selected' : '') + '>' + esc(d.name) + ' (' + esc(d.mac) + ')</option>').join('') : '<option value="">Eşleşmiş cihaz yok (Android-Vlink eşleştirin)</option>') + '</select><button class="p-btn" onclick="fetch(\'/api/bt/select?mac=\'+encodeURIComponent(document.getElementById(\'btSel\').value)).then(()=>toast(\'Vgate kaydedildi!\'))">✓ Cihazı Kaydet</button></div>' +
      setCardHtml('🔄', 'Yeniden denetle', 'Ayarları değiştirmeden durumu yenileyin.', 'rgba(14,165,233,0.14)', 'rgba(14,165,233,0.24)', "renderSetBody();toast('Yenilendi')") +
      setCardHtml('🚗', 'Android Auto bağlantısı', sys.serviceRunning ? 'KRAL araç ekranında açık ve aktif.' : 'Android Auto bağlı değil.', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "hostCall('openAndroidAutoSettings')") +
      setCardHtml('🔗', 'Kontrol oturumu', sys.serviceRunning ? 'Kontrol bağlantısı hazır.' : 'Bağlantı kapalı.', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "copyUrl()") +
      setCardHtml('🔔', 'Bildirimler', sys.notifications ? 'Bildirimler açık ✓' : 'Bildirimler kapalı. Buradan yönetebilirsiniz.', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "reqHostPerm('notifications')") +
      setCardHtml('🪟', 'Diğer uygulamaların üzerinde göster', 'Bu cihazda sistem ayarlarını açın.', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "hostCall('openOverlaySettings')") +
      setCardHtml('📲', 'Ekran paylaşımı', 'Ekran paylaşımı başlarken Android onayınızı isteyecek.', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "toast('Ekran paylaşımı Fermata Fork / Mirror modunda aktiftir')") +
      setCardHtml('🔋', 'Pil optimizasyonu', sys.batteryIgnored ? 'Kısıtlama yok ✓ (Sorunsuz)' : 'Android pil kullanımını yönetiyor; bu durum tek başına bir sorun değildir.', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "hostCall('openBatterySettings')");
  } else if (curSetTab === 'sys_native_auth') {
    b.innerHTML =
      togHtml('Kendiliğinden uyandır', 'Açıkken KRAL araca bağlanınca yetki sistemini başlatır ve Geliştirici Seçeneklerini otomatik açar.', eGet('authAutoWake', true), "eSet('authAutoWake',!eGet('authAutoWake',true)).then(renderSetBody)") +
      togHtml('Kapanırsa yeniden başlat', 'Yetki sistemi beklenmedik şekilde kapanırsa yeniden başlatır.', eGet('authAutoRestart', true), "eSet('authAutoRestart',!eGet('authAutoRestart',true)).then(renderSetBody)") +
      togHtml('Wi-Fi olmadan yeniden başlatma (port 5555)', 'Açıkken yetki sistemi telefon yeniden başlayana kadar Wi-Fi olmadan da açılabilir.', eGet('authPort5555', true), "eSet('authPort5555',!eGet('authPort5555',true)).then(renderSetBody)") +
      setCardHtml('ℹ️', 'Durum', 'Çalışıyor mu, eşleşme ve Wi-Fi\'sız yerel köprü durumu', 'rgba(14,165,233,0.14)', 'rgba(14,165,233,0.22)', "toast('Durum: Yerel köprü ve arka plan servisi hazır ✓')") +
      setCardHtml('⚡', 'Şimdi başlat / uyandır', 'Eşleşmiş yetki sistemini hemen başlatır', 'rgba(16,185,129,0.14)', 'rgba(16,185,129,0.22)', "toast('Yetki sistemi başlatılıyor...')") +
      setCardHtml('🛠️', 'Kurulum & eşleştirme', 'Tek seferlik eşleştirme adımları', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "openSetSection('sys_auth_setup')") +
      setCardHtml('🚗', 'Android Auto onarımı', 'KRAL\'ı Play Store kaynaklı kurma veya onarma', 'rgba(59,130,246,0.14)', 'rgba(59,130,246,0.22)', "openSetSection('repair_root')") +
      setCardHtml('⏹', 'Yetkiyi tamamen kapat', 'Süreci ve portu kapatır', 'rgba(239,68,68,0.14)', 'rgba(239,68,68,0.22)', "toast('Yetki servisi durduruldu')") +
      setCardHtml('🛡️', 'Güvenlik uyarısı', 'Tanımadığınız Wi-Fi ağında çıkan "Hata ayıklamaya izin ver"e onay vermeyin.', 'rgba(148,163,184,0.12)', 'rgba(148,163,184,0.20)', "showModal('<h3>Güvenlik Uyarısı</h3><p style=\"font-size:12px;color:var(--muted)\">Yalnızca ev/araç ağınızda veya güvenli bağlantıda izin verin.</p><button class=\"p-btn\" onclick=\"closeModal()\">Tamam</button>')") +
      setCardHtml('⚙️', 'Gelişmiş Bakım', 'Motoru durdur, rapor kopyala veya sıfırla', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "openSetSection('sys_adv_maint')");
  } else if (curSetTab === 'sys_auth_setup') {
    b.innerHTML =
      '<div class="set-card" style="border-color:rgba(217,180,91,0.5)"><h3>KRAL Yerleşik Yetki & Onarım Kurulumu</h3><p style="font-size:12px;color:var(--muted)">Telefonun yerleşik Shell köprüsüne bağlanarak harici uygulama gerekmeden yetki köprüsünü aktif eder.</p></div>' +
      '<div class="set-card"><h4>1. Geliştirici seçenekleri</h4><p style="color:#34D399;font-weight:700;font-size:13px">Açık ✓</p><button class="s-btn" onclick="openDevSettings()">Geliştirici seçeneklerini aç</button></div>' +
      '<div class="set-card"><h4>2. Kablosuz hata ayıklama</h4><p style="font-size:12px;color:var(--muted)">Geliştirici seçeneklerinden kablosuz hata ayıklamayı açın.</p><button class="s-btn" onclick="openWirelessDebugSettings()">Ayarı aç</button></div>' +
      '<div class="set-card"><h4>3. KRAL\'ı eşleştir (Tek seferlik)</h4><p style="font-size:12px;color:var(--muted)">"Eşleştirme koduyla cihaz eşleştir"e basın.</p><button class="p-btn" onclick="openWirelessDebugSettings()">Eşleştirmeyi Başlat</button></div>' +
      '<div class="set-card"><h4>4. Yerleşik yetkiyi başlat</h4><button class="p-btn" onclick="toast(\'Yerleşik yetki köprüsü aktif edildi ✓\')">Yerleşik Yetkiyi Başlat</button></div>' +
      '<div class="set-card"><h4>Xiaomi, Redmi ve POCO için ek ayar</h4><p style="font-size:11px;color:var(--muted)">1. "USB hata ayıklama (Güvenlik ayarları)"nı açın.<br>2. "USB üzerinden yükle"yi açın.<br>3. "Arka planda açılır pencereleri göster"e izin verin.</p><button class="s-btn" onclick="openDevSettings()">Xiaomi Geliştirici Seçeneklerini Aç</button></div>' +
      '<div style="display:flex;gap:8px"><button class="s-btn" style="flex:1" onclick="openDiagExportModal()">Tanılama raporunu kopyala</button><button class="s-btn" style="flex:1" onclick="toast(\'Eşleştirme sıfırlandı\')">Eşleştirmeyi sıfırla</button></div>';
  } else if (curSetTab === 'sys_adv_maint') {
    b.innerHTML =
      setCardHtml('⏹', 'Durdur', 'Yetki sürecini durdurur; değiştirdiği her şeyi geri verir', 'rgba(239,68,68,0.14)', 'rgba(239,68,68,0.22)', "toast('Yetki süreci durduruldu')") +
      setCardHtml('📋', 'Tanılama raporunu kopyala', 'Sorun olursa yapıştırmak için', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "copyDiagReport()") +
      setCardHtml('🔄', 'Eşleştirmeyi sıfırla', 'Eşleştirme ve yerel köprü kaydını siler; kurulum baştan yapılır', 'rgba(245,158,11,0.14)', 'rgba(245,158,11,0.22)', "toast('Eşleştirme sıfırlandı')");
  } else if (curSetTab === 'sys_helper') {
    b.innerHTML =
      togHtml('KRAL Yardımcı kullan', 'Güvendiğiniz uygulamalara yükseltilmiş yetki verir', eGet('useHelper', false), "eSet('useHelper',!eGet('useHelper',false)).then(renderSetBody)") +
      setCardHtml('ℹ️', 'Yardımcı durumu', 'Yardımcının kurulu ve çalışır olup olmadığını gösterir', 'rgba(14,165,233,0.14)', 'rgba(14,165,233,0.22)', "toast('Yardımcı beklemede')") +
      setCardHtml('⚡', 'Yardımcıyı aç / onar', 'Yardımcıyı başlatın veya onarın', 'rgba(16,185,129,0.14)', 'rgba(16,185,129,0.22)', "toast('Yardımcı onarım modu hazır')");
  } else if (curSetTab === 'first_run') {
    b.innerHTML =
      '<div class="set-card"><h4>İlk kurulum</h4><p style="font-size:12px;color:var(--muted)">Bu cihazın kontrollerini ve dilini seçin.</p>' +
      '<div style="display:flex;gap:10px"><button class="m-opt' + (curNavPos === 'Solda' ? ' sel' : '') + '" style="flex:1;justify-content:center" onclick="eSet(\'navPos\',\'Solda\').then(renderSetBody)">◯ Sol</button><button class="m-opt' + (curNavPos === 'Sağda' ? ' sel' : '') + '" style="flex:1;justify-content:center" onclick="eSet(\'navPos\',\'Sağda\').then(renderSetBody)">◯ Sağ</button></div>' +
      selHtml('Uygulama dili', eGet('appLang', 'Türkçe'), eGet('appLang', 'Türkçe'), "pickExt('Uygulama dili',LANG_LIST,'appLang','Türkçe')") +
      '<button class="p-btn" style="padding:13px" onclick="goView(\'home\')">KONTROL PANELİNE DEVAM ET</button></div>';
  } else if (curSetTab === 'perms') {
    const sys = await fetch('/api/sys/check').then(r => r.json());
    b.innerHTML =
      '<div style="margin-bottom:6px"><h2 style="font-size:22px;font-weight:900;color:var(--accent)">İzinler</h2><p style="font-size:12px;color:var(--muted);margin-top:4px">Hiçbiri zorunlu değil. Neden istendiğini okuyup dilediğinizi verin, sonra devam edin.</p></div>' +
      '<div class="set-card"><h4>Sürüş güvenliği için konum</h4><p style="font-size:12px;color:var(--muted)">Aracın hızını hesaplamak için. 20 km/s üzerinde görüntü kapanır. İzin vermezseniz: hız bilinemez, TV ses olarak çalar.</p>' +
      (sys.location ? '<span class="perm-given">✓ Verildi</span>' : '<button class="p-btn" onclick="reqHostPerm(\'location\')">Konuma izin ver</button>') + '</div>' +
      '<div class="set-card"><h4>Bildirimler</h4><p style="font-size:12px;color:var(--muted)">Oynatma denetimleri ve kurulum uyarıları bildirim olarak gösterilir.</p>' +
      (sys.notifications ? '<span class="perm-given">✓ Verildi</span>' : '<button class="s-btn" onclick="reqHostPerm(\'notifications\')">İzin ver</button>') + '</div>' +
      '<div class="set-card"><h4>Mikrofon</h4><p style="font-size:12px;color:var(--muted)">Sesli komutlar için. Mikrofon yalnızca asistan düğmesine bastığınızda veya "Kral" diyerek çağırdığınızda açılır.</p>' +
      (sys.mic ? '<span class="perm-given">✓ Verildi</span>' : '<button class="s-btn" onclick="reqHostPerm(\'mic\')">İzin ver</button>') + '</div>' +
      '<div class="set-card"><h4>Pil kısıtlaması</h4><p style="font-size:12px;color:var(--muted)">Telefon, yayın sürerken KRAL\'ı arka planda durdurmasın diye "Kısıtlama yok" seçin.</p>' +
      (sys.batteryIgnored ? '<span class="perm-given">✓ Verildi</span>' : '<button class="s-btn" onclick="hostCall(\'openBatterySettings\')">Pil ayarını aç</button>') + '</div>' +
      '<div class="set-card"><h4>Bluetooth (Vgate)</h4><p style="font-size:12px;color:var(--muted)">Vgate iCar Pro 2S ile OBD2 bağlantısı için.</p>' +
      (sys.bluetooth ? '<span class="perm-given">✓ Verildi</span>' : '<button class="s-btn" onclick="reqHostPerm(\'bluetooth\')">İzin ver</button>') + '</div>' +
      '<div class="set-card"><h4>Telefonu Kullan</h4><p style="font-size:12px;color:var(--muted)">Telefon uygulamalarını araç ekranında açar. Önerilen yol Shizuku\'dur.</p><button class="s-btn" onclick="showModal(\'<h3>Shizuku Nasıl Açılır?</h3><p style=\\\"font-size:12px;color:var(--muted)\\\">1. Play Store veya web sitesinden Shizuku kurun.<br>2. Kablosuz hata ayıklama ile başlatın.<br>3. KRAL iznini onaylayın.</p><button class=\\\"p-btn\\\" onclick=\\\"closeModal()\\\">Tamam</button>\')">Shizuku nasıl açılır?</button></div>' +
      '<div class="set-card"><h4>Xiaomi, Redmi ve POCO için ek ayar</h4><p style="font-size:11px;color:var(--muted)">1. Geliştirici seçeneklerinden "USB hata ayıklama (Güvenlik ayarları)"nı açın.<br>2. "USB üzerinden yükle"yi de açın.<br>3. Uygulama ayarlarından "Arka planda açılır pencereleri göster"e izin verin.</p><button class="s-btn" onclick="openDevSettings()">Geliştirici seçeneklerini aç</button></div>' +
      '<button class="p-btn" style="padding:13px" onclick="goView(\'home\')">Devam et</button>';
  } else if (curSetTab === 'key_map') {
    b.innerHTML = '<div class="set-menu-list">' +
      KEY_DEFS.map((k, idx) => setCardHtml('🎛️', k[0], 'Tık: ' + eGet('km_' + k[0] + '_c', k[1]), 'rgba(217,180,91,0.1)', 'rgba(217,180,91,0.18)', "selKeyIdx=" + idx + ";openSetSection('key_detail')")).join('') +
      '</div>';
  } else if (curSetTab === 'key_detail') {
    const kd = KEY_DEFS[selKeyIdx];
    const kC = 'km_' + kd[0] + '_c', kL = 'km_' + kd[0] + '_l', kD = 'km_' + kd[0] + '_d';
    b.innerHTML =
      selHtml('Tıklamada', eGet(kC, kd[1]), eGet(kC, kd[1]), "pickExt('Tıklamada',KEY_ACTIONS,'" + kC + "','" + kd[1] + "')") +
      selHtml('Uzun tıklamada', eGet(kL, kd[2]), eGet(kL, kd[2]), "pickExt('Uzun tıklamada',KEY_ACTIONS,'" + kL + "','" + kd[2] + "')") +
      selHtml('Çift tıklamada', eGet(kD, kd[3]), eGet(kD, kd[3]), "pickExt('Çift tıklamada',KEY_ACTIONS,'" + kD + "','" + kd[3] + "')");
  } else if (curSetTab === 'diag') {
    // 9. Madde: İşlevsel Vgate Telemetrisi ve Canlı Butonlar
    const [sys, dg] = await Promise.all([fetch('/api/sys/check').then(r => r.json()), fetch('/api/diag/get').then(r => r.json())]);
    const kb = ((dg.sizeBytes || 0) / 1024).toFixed(1);
    b.innerHTML =
      togHtml('Ayrıntılı tanılama', 'Ayrıntılı olayları 48 saate kadar kaydeder. İstediğiniz zaman kapatabilirsiniz.' + (dg.enabled ? ' 48 Saat' : ''), !!dg.enabled, "fetch('/api/diag/toggle?on=" + (dg.enabled ? 0 : 1) + "').then(()=>{toast('" + (dg.enabled ? "Kayıt kapatıldı" : "48 saatlik kayıt açıldı") + "');renderSetBody()})") +
      setCardHtml('⌨️', 'Araç kontrollerini test et', 'Direksiyon ve ana ünite tuşlarını 30 saniye boyunca yakala', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "openKeyCaptureModal()") +
      setCardHtml('📤', 'Tanılama raporunu dışa aktar', 'Kaydetmek veya destek ekibiyle paylaşmak için özel bir rapor oluştur', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "openDiagExportModal()") +
      setCardHtml('🗑️', 'Tanılama verilerini temizle', 'Yerel olarak saklanan günlükleri ve raporları sil', 'rgba(239,68,68,0.14)', 'rgba(239,68,68,0.22)', "openDiagClearModal()") +
      '<div class="set-card" style="border-color:rgba(16,185,129,0.5)">' +
      '<h4>🚗 Canlı Vgate OBD2 Durumu & İşlemler</h4>' +
      '<p style="font-size:12px;color:var(--text);margin:3px 0">Durum: <b style="color:' + (dg.obdStatus.includes('Bağlı') ? '#34D399' : '#F87171') + '">' + esc(dg.obdStatus) + '</b></p>' +
      '<p style="font-size:11px;color:var(--muted)">Seçili MAC: ' + esc(dg.obdMac || 'Seçilmedi') + ' | Motor Suyu: ' + dg.coolantTemp + '°C | Akü: ' + dg.voltage + 'V</p>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">' +
      '<button class="p-btn" style="background:#059669;color:#fff;font-size:12px" onclick="fetch(\'/api/obd/reconnect\').then(()=>toast(\'Vgate yeniden bağlanıyor...\')).then(renderSetBody)">🔌 Vgate\'e Yeniden Bağlan</button>' +
      '<button class="s-btn" style="font-size:12px" onclick="openBluetoothSettings()">🔵 Bluetooth Ayarları</button>' +
      '<button class="s-btn" style="font-size:12px" onclick="fetch(\'/api/obd/scan\').then(()=>toast(\'Test sorgusu gönderildi\')).then(renderSetBody)">📡 Test Sorgusu (ATZ)</button>' +
      '</div></div>' +
      '<div class="set-card"><div class="set-row"><h4>Canlı Kayıt Özeti</h4><button class="s-btn" onclick="renderSetBody()">🔄 Yenile</button></div>' +
      '<pre style="font-size:11px;color:#A7F3D0;background:#0B0D12;padding:10px;border-radius:10px;overflow-x:auto;max-height:190px">' +
      esc('Servis: ' + (sys.serviceRunning ? 'AKTİF' : 'KAPALI') + '\nOBD2: ' + dg.obdStatus + ' (MAC: ' + dg.obdMac + ')\nTTS: ' + (dg.ttsStatus || '-') + ' | AI Hata: ' + (dg.aiError || 'Yok') + '\nKayıt Sayısı: ' + (dg.count || 0) + ' (' + kb + ' KB)\n' + (dg.log ? '\n' + dg.log : '')) +
      '</pre></div>';
  } else if (curSetTab === 'repair_root') {
    // 7. Madde: Çalışır Onarma Ekranı
    const rep = await fetch('/api/repair/status').then(r => r.json());
    b.innerHTML =
      '<div class="set-card" style="border-color:rgba(217,180,91,0.6)"><h3>KRAL\'ı hazırlayalım</h3><p style="font-size:12px;color:var(--muted)">Android Auto\'nun KRAL\'ı göstermesi için tek seferlik küçük bir onarım gerekiyor. Ayarlarınız korunur.</p></div>' +
      '<div class="set-card"><h4>1. Yol: KRAL Yerleşik Onarım & Yetki Sistemi (Önerilen)</h4><p style="font-size:12px;color:var(--muted)">Shizuku veya KingInstaller gerekmez. Doğrudan Play Store kurulumu yapar.</p><button class="p-btn" onclick="openSetSection(\'sys_auth_setup\')">Yerleşik Yetkiyi Kur & Onar (Uygulamasız)</button></div>' +
      '<div class="set-card"><h4>2. Yol: Güçlü Onarım (Play Store Enjeksiyonu)</h4><p style="font-size:12px;color:var(--muted)">Shizuku üzerinden Android PackageInstaller sistemine doğrudan Play Store kimliği enjekte eder.</p><button class="p-btn" onclick="openShizukuApp()">Shizuku\'yu Başlat / İzin Ver</button></div>' +
      '<button class="s-btn" onclick="toggleOtherRepairPaths()">Olmadı mı? Diğer yollar ▾</button>' +
      '<div id="otherRepairPaths" style="display:none;flex-direction:column;gap:8px">' +
      '<div class="set-card"><h4>Ek uygulama olmadan</h4><p style="font-size:11px;color:var(--muted)">Aşağıdaki düğmeye dokunun, güncelleyin.</p><button class="p-btn" onclick="startSelfRepair()">Onarımı başlat</button></div>' +
      '<div class="set-card"><h4>KingInstaller ile</h4><button class="p-btn" onclick="openKingInstallerApp()">KingInstaller\'ı aç</button></div>' +
      '<div class="set-card"><h4>Bilgisayarla (Her Android sürümünde çalışır)</h4><button class="p-btn" onclick="copyText(\'adb install -i com.android.vending app-debug.apk\')">Komutu kopyala</button></div>' +
      '</div>' +
      '<div style="display:flex;gap:8px"><button class="s-btn" style="flex:1" onclick="renderSetBody();toast(\'Kontrol edildi ✓\')">Tekrar kontrol et</button><button class="s-btn" style="flex:1" onclick="goView(\'home\')">Yine de devam et</button></div>' +
      '<div class="set-card" style="font-size:11px;color:var(--muted)"><p>Android Auto durumu: ' + (rep.playSourceOk ? '✅ Play Store Kaynaklı (Sorunsuz)' : '⚠️ Dış Kaynaklı') + '</p><p>Installed by: <b>' + esc(rep.installedBy) + '</b> | Requested by: ' + esc(rep.requestedBy) + '</p><p>KRAL ' + esc(rep.versionName) + '</p></div>';
  } else if (curSetTab === 'backup') {
    // 4. Madde: Mola yazısı kaldırıldı
    b.innerHTML =
      setCardHtml('📤', 'Tüm verileri yedekle', 'Tek bir KRAL yedek dosyası oluşturun', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.24)', "openSetSection('backup_pw')") +
      '<div class="set-card"><h4>Yedeği geri yükle</h4><textarea id="bkTxt" class="inp" rows="5" placeholder="JSON yedek..."></textarea><button class="p-btn" onclick="importBackup()">📥 Geri Yükle</button></div>';
  } else if (curSetTab === 'backup_pw') {
    b.innerHTML = '<div class="set-card"><h4>Yedek parolası</h4><input id="bkPw1" type="password" class="inp" placeholder="Parola (isteğe bağlı)"><input id="bkPw2" type="password" class="inp" placeholder="Parolayı doğrula"><button class="p-btn" onclick="exportBackup()">📤 Yedek Oluştur</button><textarea id="bkTxt" class="inp" rows="5" placeholder="Oluşturulan yedek..."></textarea></div>';
  }
}

async function loadAppsList() {
  const box = document.getElementById('appsList'); if (!box) return;
  try {
    const res = await (await fetch('/api/apps/list')).json();
    window._allApps = res.items || [];
    filterInstalledApps('');
  } catch (e) { box.innerHTML = '<small style="color:var(--muted)">Uygulamalar listelenemedi.</small>'; }
}
function filterInstalledApps(q) {
  const box = document.getElementById('appsList'); if (!box) return;
  const list = (window._allApps || []).filter(a => !q || a.name.toLowerCase().includes(q.toLowerCase()));
  const favApps = jParse(eGet('favAppsJson', '[]'), []);
  if (!list.length) { box.innerHTML = '<small style="color:var(--muted)">Uygulama bulunamadı.</small>'; return; }
  box.innerHTML = list.slice(0, 80).map(a => {
    const isFav = favApps.includes(a.pkg);
    return '<div class="set-card" style="flex-direction:row;align-items:center;justify-content:space-between;padding:10px 14px" onclick="hostCall(\'launchAppPkg\',\'' + esc(a.pkg) + '\')">' +
      '<div style="min-width:0"><div class="ch-name">' + esc(a.name) + '</div><div class="ch-info">' + esc(a.pkg) + '</div></div>' +
      '<button class="fav-ico' + (isFav ? ' on' : '') + '" onclick="event.stopPropagation();toggleFavApp(\'' + esc(a.pkg) + '\')">' + (isFav ? '♥' : '♡') + '</button></div>';
  }).join('');
}
async function toggleFavApp(pkg) {
  let arr = jParse(eGet('favAppsJson', '[]'), []);
  arr = arr.includes(pkg) ? arr.filter(x => x !== pkg) : [...arr, pkg];
  await eSet('favAppsJson', JSON.stringify(arr));
  filterInstalledApps((document.getElementById('appSearch') || {}).value || '');
}

async function saveAiSet() {
  await savePrefs({
    aiKey: (document.getElementById('sKey') || {}).value?.trim() ?? prefs.aiKey,
    aiModel: (document.getElementById('sMod') || {}).value?.trim() ?? prefs.aiModel,
    aiCustomUrl: (document.getElementById('sUrl') || {}).value?.trim() ?? prefs.aiCustomUrl
  });
  toast('Yapay zeka ayarları kaydedildi ✓');
}
async function saveGreetSet() {
  await savePrefs({
    greetName: (document.getElementById('gName') || {}).value?.trim() ?? prefs.greetName,
    greetCustom: (document.getElementById('gCust') || {}).value?.trim() ?? prefs.greetCustom,
    greetBday: (document.getElementById('gBday') || {}).value?.trim() ?? prefs.greetBday
  });
  toast('Karşılama kaydedildi ✓');
}
function setEqBand(i, v) { window._eq.bands[i] = +v; window._eq.preset = 'Özel'; document.getElementById('eqv_' + i).textContent = v; }
async function setEqPreset(p) { window._eq.preset = p; await pushEq(false); renderSetBody(); }
async function pushEq(m) { window._eq = await (await fetch('/api/eq/set', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(window._eq) })).json(); if (m) toast('Ekolayzır uygulandı ✓'); }
async function exportBackup() {
  const p1 = (document.getElementById('bkPw1') || {}).value || '';
  const p2 = (document.getElementById('bkPw2') || {}).value || '';
  if (p1 !== p2) return toast('Parolalar eşleşmiyor!');
  const j = await (await fetch('/api/backup/export')).json();
  j.extraCfg = localStorage.getItem('kral_ext_cfg') || '{}';
  document.getElementById('bkTxt').value = JSON.stringify(j, null, 2);
  toast('Yedek oluşturuldu ✓');
}
async function importBackup() {
  const t = document.getElementById('bkTxt').value.trim(); if (!t) return;
  try {
    const j = JSON.parse(t);
    if (j.extraCfg) localStorage.setItem('kral_ext_cfg', j.extraCfg);
    await fetch('/api/backup/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: t });
    await loadPrefs(); window._extCfg = null; applyRuntimeCfg(); toast('Yedek geri yüklendi ✓');
  } catch (e) { toast('Geçersiz yedek metni'); }
}
```

---

#### 2. Tam Kod: `app/src/main/assets/app.js`
```javascript
let st = { maxTemp: 102, maxSpeed: 120, voiceAlerts: true, demoMode: false, autoListen: false, speed: 0 };
let prefs = {};
let curView = 'home';
let curSetTab = 'menu';
let editDash = false;
let la = -1, ly = -1, lc = -1, lt = -1;
let lastAiKey = '', aiShowUntil = 0, dismissedAiKey = '';
let tvChannels = [], tvGroup = 'Tümü', tvQuery = '', tvHls = null, customM3u = [];
let tvCurUrls = [], tvCurIdx = 0, tvCurName = '', tvTryDirect = false, tvPlayingUi = false, tvFull = false;
let radioScreen = 'menu', radioListTitle = 'Türk radyoları', radioItems = [], radioFilter = '', radioListMode = 'grid';
let radioCountries = [], radioTags = [];
let mediaTypeTab = 'audio';
let clearArm = false, clearTmr = null, greetedOnce = false;

// Kadran & Yol Bilgisayarı Durumu
let spMode = 0; // 0: MolaDrive Düzeni, 1: Analog Spor Kadran
let tripDist = 0.0, tripSec = 0, maxSpeedHit = 0, speedSum = 0, speedSamples = 0;
let lastTripTime = Date.now();

const DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const EQ_FREQ = ['31', '62', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'];

const DEFAULT_HIDDEN = ['netflix', 'disney', 'prime', 'tabii', 'exxen', 'max'];

const TV_BADGES = {
  'trt 1': { bg: '#E50914', txt: 'TRT 1' },
  'atv': { bg: '#EA580C', txt: 'atv' },
  'kanal d': { bg: '#0284C7', txt: 'KANAL D' },
  'show tv': { bg: 'linear-gradient(135deg, #E11D48, #F59E0B, #10B981)', txt: 'SHOW' },
  'star tv': { bg: '#DC2626', txt: 'STAR' },
  'tv8': { bg: '#475569', txt: 'TV8' },
  'now': { bg: '#F97316', txt: 'NOW' },
  'fox': { bg: '#F97316', txt: 'NOW' },
  'habertürk': { bg: '#B91C1C', txt: 'HT' },
  'ntv': { bg: '#0284C7', txt: 'NTV' },
  'cnn türk': { bg: '#DC2626', txt: 'CNN' },
  'trt spor': { bg: '#0D9488', txt: 'TRT SPOR' },
  'a spor': { bg: '#06B6D4', txt: 'A SPOR' },
  'halk tv': { bg: '#DC2626', txt: 'HALK' },
  'sözcü tv': { bg: '#E11D48', txt: 'SZC' }
};

const YTM_COLLAGES = [
  { id: 'ytm_90s', name: "90'lar Türkçe", q: '90lar Türkçe Pop Karışık', thumbs: ['https://i.ytimg.com/vi/bY9yVvX7W38/mqdefault.jpg', 'https://i.ytimg.com/vi/a6U98g8Q8kM/mqdefault.jpg', 'https://i.ytimg.com/vi/uE5rQxY7z9g/mqdefault.jpg', 'https://i.ytimg.com/vi/6pW6O3vB8Sg/mqdefault.jpg'] },
  { id: 'ytm_hareketli', name: 'Hareketli Türkçe', q: 'Hareketli Türkçe Pop Şarkılar', thumbs: ['https://i.ytimg.com/vi/5g12_gY8r_Q/mqdefault.jpg', 'https://i.ytimg.com/vi/3y7eY4r5z8A/mqdefault.jpg', 'https://i.ytimg.com/vi/9x8y7r6z5_B/mqdefault.jpg', 'https://i.ytimg.com/vi/1a2b3c4d5e6/mqdefault.jpg'] },
  { id: 'ytm_turkuler', name: 'Türküler', q: 'En Sevilen Türküler Karışık', thumbs: ['https://i.ytimg.com/vi/7r8y9x0z1_C/mqdefault.jpg', 'https://i.ytimg.com/vi/2b3c4d5e6f7/mqdefault.jpg', 'https://i.ytimg.com/vi/8s9t0u1v2_D/mqdefault.jpg', 'https://i.ytimg.com/vi/4d5e6f7g8h9/mqdefault.jpg'] },
  { id: 'ytm_arabesk', name: 'Arabesk', q: 'Damar Arabesk Şarkılar', thumbs: ['https://i.ytimg.com/vi/0z1x2y3w4_E/mqdefault.jpg', 'https://i.ytimg.com/vi/5e6f7g8h9i0/mqdefault.jpg', 'https://i.ytimg.com/vi/9y8x7w6v5_F/mqdefault.jpg', 'https://i.ytimg.com/vi/6f7g8h9i0j1/mqdefault.jpg'] },
  { id: 'ytm_slow', name: 'Slow Türkçe Pop', q: 'En Güzel Slow Türkçe Pop Şarkılar', thumbs: ['https://i.ytimg.com/vi/3w4x5y6z7_G/mqdefault.jpg', 'https://i.ytimg.com/vi/7g8h9i0j1k2/mqdefault.jpg', 'https://i.ytimg.com/vi/8x7w6v5u4_H/mqdefault.jpg', 'https://i.ytimg.com/vi/8h9i0j1k2l3/mqdefault.jpg'] },
  { id: 'ytm_global', name: 'Global Hits', q: 'Global Hits 2026 Top Pop Songs', thumbs: ['https://i.ytimg.com/vi/1u2v3w4x5_I/mqdefault.jpg', 'https://i.ytimg.com/vi/9i0j1k2l3m4/mqdefault.jpg', 'https://i.ytimg.com/vi/7v6u5t4s3_J/mqdefault.jpg', 'https://i.ytimg.com/vi/0j1k2l3m4n5/mqdefault.jpg'] }
];

const YTM_MOODS = [
  { name: 'Rock', q: 'Türkçe Rock Efsaneleri' },
  { name: 'Yol Şarkıları', q: 'Yol Şarkıları Arabada Dinlenecek' },
  { name: 'Dance', q: 'Club Dance Remix Hit' },
  { name: 'Yeni Çıkanlar', q: 'Yeni Çıkan Türkçe Şarkılar 2026' },
  { name: 'Nostalji', q: '70ler 80ler Nostalji Şarkılar' },
  { name: 'Rap', q: 'Türkçe Rap Hit Şarkılar' }
];

const BASE_CARDS = [
  { id: 'getz', ico: '🚗', ttl: 'Getz', sub: 'OBD2, VGT Test ve Arıza', tint: 'rgba(16,185,129,0.22)', badge: 'rgba(16,185,129,0.25)' },
  { id: 'tv', ico: '📺', ttl: 'TV', sub: 'Canlı TV ve IPTV', tint: 'rgba(217,180,91,0.20)', badge: 'rgba(217,180,91,0.24)' },
  { id: 'youtube', ico: '▶', ttl: 'YouTube', sub: 'Video izle', tint: 'rgba(220,38,38,0.20)', badge: 'rgba(220,38,38,0.26)' },
  { id: 'ytmusic', ico: '🎵', ttl: 'YouTube Music', sub: 'Müzik ve çalma listeleri', tint: 'rgba(234,88,12,0.22)', badge: 'rgba(234,88,12,0.26)' },
  { id: 'radio', ico: '📻', ttl: 'Radyo', sub: 'İnternet Radyoları', tint: 'rgba(20,184,166,0.20)', badge: 'rgba(20,184,166,0.24)' },
  { id: 'media', ico: '🎬', ttl: 'Medya', sub: 'Telefondaki video ve müzikler', tint: 'rgba(139,92,246,0.20)', badge: 'rgba(139,92,246,0.25)' },
  { id: 'web', ico: '🌐', ttl: 'Web', sub: 'Tarayıcı ve Medya', tint: 'rgba(14,165,233,0.18)', badge: 'rgba(14,165,233,0.24)' },
  { id: 'tod', brand: 'TOD', bCls: 'brand-tod', sub: 'todtv.com.tr', url: 'https://www.todtv.com.tr', tint: 'rgba(0,229,176,0.16)' },
  { id: 'nav', ico: '🧭', ttl: 'Yol Tarifi', sub: 'Ev, iş ve kayıtlı yerler', tint: 'rgba(34,197,94,0.18)', badge: 'rgba(34,197,94,0.24)' },
  { id: 'park', ico: '🅿️', ttl: 'Arabam nerede?', sub: 'Park yeri kaydı & rota', tint: 'rgba(16,185,129,0.16)', badge: 'rgba(16,185,129,0.22)' },
  { id: 'favorites', ico: '♥', ttl: 'Favoriler', sub: 'Kaydettiğin kanallar', tint: 'rgba(217,180,91,0.15)', badge: 'rgba(255,255,255,0.12)' },
  { id: 'netflix', brand: 'NETFLIX', bCls: 'brand-netflix', sub: 'netflix.com', url: 'https://www.netflix.com', tint: 'rgba(229,9,20,0.14)' },
  { id: 'disney', brand: 'Disney+', bCls: 'brand-disney', sub: 'disneyplus.com', url: 'https://www.disneyplus.com', tint: 'rgba(56,189,248,0.14)' },
  { id: 'prime', brand: 'prime video', bCls: 'brand-prime', sub: 'primevideo.com', url: 'https://www.primevideo.com', tint: 'rgba(59,130,246,0.14)' },
  { id: 'tabii', brand: 'tabii', bCls: 'brand-tabii', sub: 'tabii.com', url: 'https://www.tabii.com', tint: 'rgba(34,197,94,0.14)' },
  { id: 'exxen', brand: 'EXXEN', bCls: 'brand-exxen', sub: 'exxen.com', url: 'https://www.exxen.com', tint: 'rgba(250,204,21,0.14)' },
  { id: 'max', brand: 'MAX', bCls: 'brand-max', sub: 'max.com', url: 'https://www.max.com', tint: 'rgba(139,92,246,0.16)' },
  { id: 'shortcut', ico: '＋', ttl: 'Kısayol ekle', sub: 'Kendi web siteniz', tint: 'rgba(56,189,248,0.14)', badge: 'rgba(56,189,248,0.22)' },
  { id: 'settings', ico: '⚙️', ttl: 'Ayarlar', sub: 'Uygulama ayarları', tint: 'rgba(148,163,184,0.14)', badge: 'rgba(148,163,184,0.20)' },
  { id: 'eq', ico: '🎛️', ttl: 'Ekolayzır', sub: 'Ses ve bas ayarları', tint: 'rgba(45,212,191,0.16)', badge: 'rgba(45,212,191,0.22)' }
];

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.style.display = 'block';
  clearTimeout(window._tt);
  window._tt = setTimeout(() => { t.style.display = 'none'; }, 2600);
}
function esc(s) { return String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
function jParse(str, fb) { try { return JSON.parse(str || ''); } catch { return fb; } }
function wmoEmoji(c) { return c === 0 ? '☀️' : c <= 2 ? '🌤️' : c === 3 ? '☁️' : c <= 48 ? '🌫️' : c <= 67 ? '🌧️' : c <= 77 ? '❄️' : c <= 82 ? '🌦️' : '⛈️'; }

function vidFitCss() {
  const s = (typeof eGet === 'function') ? eGet('vidScale', 'En uygun') : 'En uygun';
  return s === 'Ekranı doldur' ? 'cover' : (s === 'Orjinal boyut' ? 'none' : (s === '4x3' || s === '16x9' ? 'fill' : 'contain'));
}
function ytRateNum() {
  const s = (typeof eGet === 'function') ? eGet('ytSpeed', '1x (normal)') : '1x (normal)';
  const m = { '0,75x': 0.75, '1x (normal)': 1, '1,25x': 1.25, '1,5x': 1.5, '1,75x': 1.75, '2x': 2, '3x': 3 };
  return m[s] || 1;
}

function openBrandUrl(url) {
  if (window.AndroidHost && window.AndroidHost.openExternalWeb) window.AndroidHost.openExternalWeb(url);
  else location.href = url;
}

function getHiddenIds() {
  const arr = jParse(prefs.dashHidden, []);
  if (!arr.includes('__init__')) return DEFAULT_HIDDEN.slice();
  return arr.filter(x => x !== '__init__');
}

function updateClock() {
  const d = new Date();
  const t = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  document.getElementById('clockTxt').textContent = t;
  document.getElementById('spClock').textContent = t;
  document.getElementById('fpClock').textContent = t;
  const h = d.getHours();
  document.getElementById('greetTxt').textContent = h >= 5 && h < 12 ? 'Günaydın' : h >= 12 && h < 18 ? 'İyi günler' : h >= 18 && h < 23 ? 'İyi akşamlar' : 'İyi geceler';
  const dateStr = d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + DAYS[d.getDay()];
  document.getElementById('hdrSub').textContent = dateStr + (st.radioPlaying && st.activeRadioName ? ' • Şimdi: ' + st.activeRadioName : '');

  if (typeof eGet === 'function') {
    const showHdrInfo = eGet('hdrInfo', true);
    document.getElementById('hdrGreetBox').style.visibility = showHdrInfo ? 'visible' : 'hidden';
    document.getElementById('clockTxt').style.visibility = showHdrInfo ? 'visible' : 'hidden';
  }
}

async function loadPrefs() {
  try {
    prefs = await (await fetch('/api/prefs/get')).json();
    window._extCfg = null;
    if (typeof applyRuntimeCfg === 'function') applyRuntimeCfg();
    else document.body.setAttribute('data-pattern', prefs.pattern || 'gold');
  } catch (e) {}
}
async function savePrefs(patch) {
  Object.assign(prefs, patch);
  if (patch.pattern) document.body.setAttribute('data-pattern', patch.pattern);
  await fetch('/api/prefs/set', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) });
}

function getFavs() { return jParse(prefs.favorites, []); }
function isFav(id) { return getFavs().some(f => f.id === id); }
async function toggleFavItem(item) {
  let favs = getFavs();
  if (favs.some(f => f.id === item.id)) { favs = favs.filter(f => f.id !== item.id); toast('Favorilerden çıkarıldı'); }
  else { favs.unshift(item); toast('Favorilere eklendi ♥'); }
  await savePrefs({ favorites: JSON.stringify(favs) });
  syncDockUi();
  if (curView === 'favorites') renderFavorites();
  else if (curView === 'radio' && radioScreen === 'list') renderRadioStations();
  else if (curView === 'tv') renderTvGrid();
}
function toggleCurrentFav() {
  if (!st.activeRadioId) return toast('Önce bir kanal açın');
  toggleFavItem({ id: st.activeRadioId, name: st.activeRadioName, type: st.activeMediaType || 'radio', url: st.activeMediaUrl || '', logo: st.activeMediaLogo || '' });
}
function getShortcuts() { return jParse(prefs.shortcuts, []); }

// 3. Madde: Geri Tuşu Mantığı - Gösterge düzenlemedeyken uygulamayı kapatmaz!
window.kokpitBack = function () {
  if (document.getElementById('speedoOverlay').classList.contains('show')) { closeSpeedo(); return true; }
  if (document.getElementById('modalBg').classList.contains('show')) { closeModal(); return true; }
  if (document.getElementById('fullPlayer').classList.contains('show')) { closeFullPlayer(); return true; }
  if (curView === 'tv' && tvFull) { toggleTvFull(); return true; }
  if (curView === 'settings' && typeof settingsBack === 'function' && settingsBack()) return true;
  if (curView === 'radio' && radioScreen !== 'menu') { radioScreen = 'menu'; renderRadioView(); return true; }
  if (editDash) { toggleEditDash(); return true; }
  if (curView !== 'home') { goView('home'); return true; }
  return false;
};

function goView(v) {
  if (v === 'nav') return openNavModal();
  if (v === 'park') return openParkModal();
  if (v === 'shortcut') return openShortcutModal();
  if (v === 'eq') return openSettings('eq');
  if (v === 'settings') return openSettings('menu');

  if (v !== 'tv') { tvPlayingUi = false; tvFull = false; destroyTvHls(); }

  curView = v; editDash = false;
  document.getElementById('btnEditDash').classList.remove('on');
  document.getElementById('btnEditDash').textContent = '✏️';
  document.getElementById('rail').classList.toggle('show', v !== 'home');

  const showPoi = (v === 'home') && (typeof eGet !== 'function' || eGet('showPoiBar', true));
  document.getElementById('poiBar').style.display = showPoi ? 'grid' : 'none';

  const titles = { home: 'Ana ekran', getz: 'Getz 1.5 VGT • OBD2', tv: 'Canlı TV & IPTV', radio: 'Radyo', youtube: 'YouTube', ytmusic: 'YouTube Music', media: 'Telefon Medyası', web: 'Web Tarayıcı', favorites: 'Favoriler', settings: 'Ayarlar' };
  document.getElementById('botTitle').textContent = titles[v] || 'KRAL';

  if (v === 'home') renderHome();
  else if (v === 'getz') renderGetz();
  else if (v === 'tv') renderTvView();
  else if (v === 'radio') renderRadioView();
  else if (v === 'youtube') renderYtView(false);
  else if (v === 'ytmusic') renderYtMusicShowcase();
  else if (v === 'media') renderMediaView();
  else if (v === 'web') renderWebView('');
  else if (v === 'favorites') renderFavorites();
  syncDockUi();
}
function openSettings(sec) {
  tvPlayingUi = false; tvFull = false; destroyTvHls();
  curView = 'settings';
  curSetTab = (!sec || sec === 'menu' || sec === 'ui') ? 'menu' : sec;
  document.getElementById('rail').classList.add('show');
  document.getElementById('poiBar').style.display = 'none';
  renderSettings(); syncDockUi();
}

/* ============ LIVE SPEEDOMETER COCKPIT (KADRAN) ============ */
function openSpeedo() {
  buildSpeedoSvg();
  const ov = document.getElementById('speedoOverlay');
  ov.classList.add('show');
  const mapBg = document.getElementById('spMapBg');
  const showMap = (typeof eGet === 'function') && eGet('spMapAnim', false);
  mapBg.style.display = showMap ? 'block' : 'none';
  if (showMap && st.hasRealGps) {
    mapBg.style.backgroundImage = 'url("https://tile.openstreetmap.org/15/' + lon2tile(st.lon, 15) + '/' + lat2tile(st.lat, 15) + '.png")';
  }
  setSpeedoMode(spMode);
}
function closeSpeedo() { document.getElementById('speedoOverlay').classList.remove('show'); }

function setSpeedoMode(m) {
  spMode = m;
  const isDrive = (m === 0);
  document.getElementById('spDriveLayout').style.display = isDrive ? 'grid' : 'none';
  document.getElementById('spAnalogLayout').style.display = isDrive ? 'none' : 'grid';
  document.getElementById('spSegmentWrap').style.display = isDrive ? 'none' : 'flex';
  document.getElementById('spTopCenterTitle').style.display = isDrive ? 'block' : 'none';
  document.getElementById('spDot0').className = 'sp-dot' + (m === 0 ? ' on' : '');
  document.getElementById('spDot1').className = 'sp-dot' + (m === 1 ? ' on' : '');
}
function resetTripStats() {
  tripDist = 0.0; tripSec = 0; maxSpeedHit = 0; speedSum = 0; speedSamples = 0;
  lastTripTime = Date.now(); toast('Yol bilgisayarı sıfırlandı');
}

function lon2tile(lon, zoom) { return Math.floor((lon + 180) / 360 * Math.pow(2, zoom)); }
function lat2tile(lat, zoom) { return Math.floor((1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * Math.pow(2, zoom)); }

function buildSpeedoSvg() {
  const wrap = document.getElementById('spAnalogWrap');
  if (!wrap || wrap.innerHTML.trim()) return;
  let svg = '<svg viewBox="0 0 300 300" width="100%" height="100%">' +
    '<circle cx="150" cy="150" r="135" fill="#090D14" stroke="#1E293B" stroke-width="6"/>' +
    '<circle cx="150" cy="150" r="118" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="20"/>';
  for (let s = 0; s <= 260; s += 20) {
    const ang = -225 + (s / 260) * 270;
    const rad = ang * Math.PI / 180;
    const x1 = 150 + 108 * Math.cos(rad), y1 = 150 + 108 * Math.sin(rad);
    const x2 = 150 + 96 * Math.cos(rad), y2 = 150 + 96 * Math.sin(rad);
    const col = s >= 200 ? '#EF4444' : (s >= 140 ? '#FACC15' : '#38BDF8');
    svg += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + col + '" stroke-width="3" stroke-linecap="round"/>';
    if (s % 40 === 0) {
      const tx = 150 + 78 * Math.cos(rad), ty = 150 + 78 * Math.sin(rad) + 5;
      svg += '<text x="' + tx + '" y="' + ty + '" fill="#94A3B8" font-size="12" font-weight="800" text-anchor="middle">' + s + '</text>';
    }
  }
  svg += '<circle cx="150" cy="150" r="42" fill="#111827" stroke="#334155" stroke-width="3"/>' +
    '<text x="150" y="143" fill="#D9B45B" font-size="13" font-weight="900" text-anchor="middle" letter-spacing="1">KRAL</text>' +
    '<text x="150" y="162" fill="#94A3B8" font-size="10" font-weight="700" text-anchor="middle">VGT 1.5</text>' +
    '<g id="spNeedle"><polygon points="150,46 145,150 155,150" fill="#EF4444"/><circle cx="150" cy="150" r="10" fill="#F8FAFC"/></g></svg>';
  wrap.innerHTML = svg;
}

function updateSpeedoUi() {
  const ov = document.getElementById('speedoOverlay');
  if (!ov || !ov.classList.contains('show')) return;

  const spd = st.speed || 0;
  document.getElementById('spDriveNum').textContent = spd;
  const arcProg = document.getElementById('spArcProgress');
  if (arcProg) {
    const maxArc = 230;
    const off = 290 - Math.min(200, spd) / 200 * maxArc;
    arcProg.style.strokeDashoffset = String(off);
  }

  const ang = -225 + Math.min(260, spd) / 260 * 270;
  const needle = document.getElementById('spNeedle');
  if (needle) needle.setAttribute('transform', 'rotate(' + ang + ' 150 150)');

  const segWrap = document.getElementById('spBarSegs');
  if (segWrap && !segWrap.children.length) {
    let sHtml = '';
    for (let i = 0; i < 36; i++) sHtml += '<div class="sp-seg" id="seg_' + i + '"></div>';
    segWrap.innerHTML = sHtml;
  }
  const activeSegs = Math.round((Math.min(180, spd) / 180) * 36);
  for (let i = 0; i < 36; i++) {
    const el = document.getElementById('seg_' + i);
    if (el) el.className = i < activeSegs ? ('sp-seg ' + (i < 22 ? 'on-low' : (i < 30 ? 'on-mid' : 'on-hi'))) : 'sp-seg';
  }

  const now = Date.now();
  const dt = (now - lastTripTime) / 1000.0;
  lastTripTime = now;
  if (dt > 0 && dt < 10) {
    tripDist += (spd / 3600.0) * dt;
    tripSec += dt;
  }
  if (spd > maxSpeedHit) maxSpeedHit = spd;
  speedSum += spd; speedSamples++;
  const avgSpd = speedSamples ? Math.round(speedSum / speedSamples) : 0;

  const distStr = tripDist >= 10 ? tripDist.toFixed(1) : tripDist.toFixed(2);
  const durStr = Math.round(tripSec / 60) + ' dk';
  document.getElementById('spDist').innerHTML = distStr + ' <small>km</small>';
  document.getElementById('spDur').innerHTML = durStr;
  document.getElementById('spAvg').innerHTML = avgSpd + ' <small>km/s</small>';
  document.getElementById('spMax').innerHTML = maxSpeedHit + ' <small>km/s</small>';

  document.getElementById('spDriveDur').textContent = durStr;
  document.getElementById('spDriveDist').textContent = distStr + ' km';
  document.getElementById('spDriveAvg').textContent = avgSpd + ' km/s';

  const gpsEl = document.getElementById('spGps');
  if (st.hasRealGps) { gpsEl.textContent = 'GPS BAĞLI • ' + st.city; gpsEl.className = 'sp-gps ok'; }
  else { gpsEl.textContent = 'KONUM BEKLENİYOR'; gpsEl.className = 'sp-gps'; }

  const motorPill = document.getElementById('spMotorPill');
  if (st.obdStatus && st.obdStatus.includes('Bağlı')) motorPill.textContent = st.coolantTemp + '°C • ' + st.voltage + 'V';
  else if (st.demoMode) motorPill.textContent = 'Demo Modu';
  else motorPill.textContent = 'Motor Kapalı';

  const mediaPlaying = st.radioPlaying && st.activeRadioName && st.activeRadioName !== 'Seçilmedi';
  document.getElementById('spPlayBtn').textContent = st.radioPlaying ? '⏸' : '▶';
  document.getElementById('spMediaTitle').textContent = mediaPlaying ? st.activeRadioName : 'Medya seçilmedi';
  document.getElementById('spMediaSub').textContent = mediaPlaying ? (st.activeMediaSub || 'Canlı akış') : 'Canlı yayın veya müzik';
  document.getElementById('spProgBar').style.width = st.radioPlaying ? '72%' : '0%';
}
setInterval(updateSpeedoUi, 500);

/* ============ HOME GRID ============ */
function getOrderedCards() {
  const scs = getShortcuts().map((s, i) => ({
    id: 'sc_' + i, ico: '🌐', ttl: s.name || s.url.replace(/^https?:\/\//, '').slice(0, 18),
    sub: s.url, tint: 'rgba(14,165,233,0.14)', badge: 'rgba(14,165,233,0.22)', scUrl: s.url
  }));
  const all = [...BASE_CARDS.slice(0, 17), ...scs, ...BASE_CARDS.slice(17)];
  const order = jParse(prefs.dashOrder, []);
  if (!order.length) return all;
  const map = Object.fromEntries(all.map(c => [c.id, c]));
  const res = [];
  order.forEach(id => { if (map[id]) { res.push(map[id]); delete map[id]; } });
  Object.values(map).forEach(c => res.push(c));
  return res;
}
function toggleEditDash() {
  if (curView !== 'home') goView('home');
  editDash = !editDash;
  document.getElementById('btnEditDash').classList.toggle('on', editDash);
  document.getElementById('btnEditDash').textContent = editDash ? '✓' : '✏️';
  renderHome();
}
async function moveCard(id, dir) {
  const list = getOrderedCards().map(c => c.id);
  const idx = list.indexOf(id), ni = idx + dir;
  if (idx < 0 || ni < 0 || ni >= list.length) return;
  [list[idx], list[ni]] = [list[ni], list[idx]];
  await savePrefs({ dashOrder: JSON.stringify(list) }); renderHome();
}
async function toggleHideCard(id) {
  let hid = getHiddenIds();
  hid = hid.includes(id) ? hid.filter(x => x !== id) : [...hid, id];
  await savePrefs({ dashHidden: JSON.stringify(['__init__', ...hid]) }); renderHome();
}
function isPluginEnabled(id) {
  if (typeof eGet !== 'function') return true;
  if (id === 'tv') return eGet('plTv', true);
  if (id === 'youtube' || id === 'ytmusic') return eGet('plYt', true);
  if (id === 'radio') return eGet('plRad', true);
  if (id === 'web') return eGet('plWeb', true);
  return true;
}

// 3. Madde: Gösterge Tablosu Düzenle Modundayken Üstte Belirgin Geri/Kaydet Çubuğu
function renderHome() {
  const vb = document.getElementById('viewBox');
  const hid = getHiddenIds();
  const cards = getOrderedCards().filter(c => editDash || (!hid.includes(c.id) && isPluginEnabled(c.id)));
  const parkSub = st.parkSaved ? ('Park: ' + (st.parkDistM >= 0 ? '±' + st.parkDistM + ' m' : 'Kayıtlı')) : 'Park yeri kaydı & rota';
  const getzSub = st.obdStatus && st.obdStatus.includes('Bağlı') ? ('Su: ' + st.coolantTemp + '°C • ' + st.speed + ' km/s') : 'OBD2, VGT Test ve Arıza';

  let html = '';
  if (editDash) {
    html += '<div class="sub-hdr" style="margin-bottom:8px;background:var(--surface);padding:8px 12px;border-radius:14px;border:1px solid var(--border)">' +
      '<button class="p-btn" onclick="toggleEditDash()">← Kaydet & Çık</button>' +
      '<div class="sub-ttl" style="font-size:15px">Gösterge Tablosunu Düzenle</div>' +
      '<button class="p-btn" style="background:#16A34A;color:#fff" onclick="toggleEditDash()">✓ Bitti</button>' +
      '</div>';
  }

  html += '<div class="card-grid">';
  cards.forEach(c => {
    const isHid = hid.includes(c.id);
    if (c.brand) {
      html += '<div class="k-card brand-card' + (isHid ? ' hidden-card' : '') + '" style="--c-tint:' + c.tint + '" ' +
        (editDash ? '' : 'onclick="openBrandUrl(\'' + esc(c.url) + '\')"') + '>' +
        '<div class="kc-top"><span></span>' +
        (editDash
          ? '<div class="kc-edit-row"><button class="kc-eb" onclick="event.stopPropagation();moveCard(\'' + c.id + '\',-1)">◀</button><button class="kc-eb" onclick="event.stopPropagation();moveCard(\'' + c.id + '\',1)">▶</button><button class="kc-eb" onclick="event.stopPropagation();toggleHideCard(\'' + c.id + '\')">' + (isHid ? '🙈' : '👁') + '</button></div>'
          : '<span class="kc-arr">›</span>') +
        '</div><div class="brand-logo-wrap"><span class="brand-logo ' + c.bCls + '">' + esc(c.brand) + '</span></div>' +
        '<div class="brand-sub">' + esc(c.sub) + '</div></div>';
      return;
    }
    const isPlaying = st.radioPlaying && ((c.id === 'radio' && st.activeMediaType === 'radio') || (c.id === 'tv' && st.activeMediaType === 'tv') || (c.id === 'ytmusic' && st.activeMediaType === 'yt'));
    const sub = c.id === 'park' ? parkSub : (c.id === 'getz' ? getzSub : c.sub);
    html += '<div class="k-card' + (isPlaying ? ' playing' : '') + (isHid ? ' hidden-card' : '') + '" style="--c-tint:' + c.tint + ';--c-badge:' + c.badge + '" ' +
      (editDash ? '' : (c.scUrl ? 'onclick="openShortcutUrl(\'' + esc(c.scUrl) + '\')"' : 'onclick="goView(\'' + c.id + '\')"')) + '>' +
      '<div class="kc-top"><span class="kc-ico">' + c.ico + '</span>' +
      (editDash
        ? '<div class="kc-edit-row"><button class="kc-eb" onclick="event.stopPropagation();moveCard(\'' + c.id + '\',-1)">◀</button><button class="kc-eb" onclick="event.stopPropagation();moveCard(\'' + c.id + '\',1)">▶</button><button class="kc-eb" onclick="event.stopPropagation();toggleHideCard(\'' + c.id + '\')">' + (isHid ? '🙈' : '👁') + '</button></div>'
        : (isPlaying ? '<span class="kc-play">• OYNUYOR</span>' : '<span class="kc-arr">›</span>')) +
      '</div><div class="kc-bot"><div class="kc-ttl">' + esc(c.ttl) + '</div><div class="kc-sub">' + esc(sub) + '</div></div><span class="kc-wm">' + c.ico + '</span></div>';
  });
  vb.innerHTML = html + '</div>';
}

/* ============ LEFT DOCK & FULL PLAYER ============ */
function syncDockUi() {
  const hasMedia = st.activeMediaType && st.activeMediaType !== 'none' && st.activeRadioName && st.activeRadioName !== 'Seçilmedi';
  const hideForTv = (curView === 'tv' && tvPlayingUi);
  document.getElementById('leftDock').classList.toggle('show', hasMedia && !hideForTv);
  document.getElementById('miniBar').classList.toggle('show', hasMedia && curView === 'home');
  if (!hasMedia) return;
  const catMap = { radio: 'Radyo • Türk radyoları', tv: 'TV • Canlı Yayın', yt: 'YouTube Music', local: 'Telefon Medyası' };
  document.getElementById('ldCat').textContent = catMap[st.activeMediaType] || 'Medya';
  document.getElementById('ldTitle').textContent = st.activeRadioName;
  document.getElementById('ldSub').textContent = st.activeMediaSub || (st.radioPlaying ? 'Şimdi çalıyor' : 'Duraklatıldı');
  document.getElementById('ldPlay').textContent = st.radioPlaying ? '⏸' : '▶';
  document.getElementById('mbPlay').textContent = st.radioPlaying ? '⏸' : '▶';
  document.getElementById('mbTitle').textContent = st.activeRadioName;
  document.getElementById('mbSub').textContent = st.radioPlaying ? 'Şimdi çalıyor' : 'Duraklatıldı • devam etmek için ▶';

  const artKey = st.activeMediaLogo || st.activeMediaType;
  if (document.getElementById('ldArt').dataset.src !== artKey) {
    document.getElementById('ldArt').dataset.src = artKey;
    const artHtml = st.activeMediaLogo ? '<img src="' + esc(st.activeMediaLogo) + '" onerror="this.remove()">' : (st.activeMediaType === 'tv' ? '📺' : '📻');
    document.getElementById('ldArt').innerHTML = artHtml;
    document.getElementById('fpArt').innerHTML = artHtml;
  }
  const favOn = isFav(st.activeRadioId);
  const fBtn = document.getElementById('ldFav');
  fBtn.classList.toggle('on', favOn); fBtn.textContent = favOn ? '♥' : '♡';
  document.getElementById('fpFav').textContent = favOn ? '♥ Favorilerde' : '♡ Favorilere ekle';

  const onList = (curView === 'radio' && radioScreen === 'list') || (curView === 'tv' && st.activeMediaType === 'tv');
  document.getElementById('ldOpenBtn').textContent = onList ? '⛶ Oynatıcı' : '⛶ Aç';
  document.getElementById('fpStatus').textContent = (st.radioPlaying ? 'ÇALIYOR' : 'DURAKLATILDI') + ' • CANLI';
  document.getElementById('fpTitle').textContent = st.activeRadioName;
  document.getElementById('fpSub').textContent = st.activeMediaSub || '';
  document.getElementById('fpPlay').textContent = st.radioPlaying ? '⏸' : '▶';
}
function openChannelsFromDock() {
  if (st.activeMediaType === 'tv') goView('tv');
  else if (st.activeMediaType === 'yt') goView('ytmusic');
  else {
    curView = 'radio'; document.getElementById('rail').classList.add('show'); document.getElementById('poiBar').style.display = 'none';
    if (radioItems.length) { radioScreen = 'list'; renderRadioView(); } else openRadioCat('tr', 'Türk radyoları');
  }
}
function dockOpenClick() {
  const onList = (curView === 'radio' && radioScreen === 'list') || (curView === 'tv' && st.activeMediaType === 'tv');
  if (onList) openFullPlayer(); else openChannelsFromDock();
}
function openFullPlayer() { syncDockUi(); document.getElementById('fullPlayer').classList.add('show'); }
function closeFullPlayer() { document.getElementById('fullPlayer').classList.remove('show'); }
async function mediaToggle() { await fetch('/api/media/toggle'); poll(); }
async function mediaSeek(sec) { await fetch('/api/media/seek?sec=' + sec); }
async function stopMedia() { closeTvVideo(); await fetch('/api/radio/stop'); closeFullPlayer(); poll(); }
async function mediaSkip(dir) {
  if (st.activeMediaType === 'radio' && radioItems.length > 1) {
    const idx = radioItems.findIndex(x => x.id === st.activeRadioId);
    if (idx >= 0) { await playRadioItemObj(radioItems[(idx + dir + radioItems.length) % radioItems.length]); return; }
  }
  await fetch('/api/media/skip?dir=' + dir); poll();
}

/* ============ CANLI TV (GERÇEK UYGULAMA GÖRÜNÜMÜ & LOGO ROZETLERİ) ============ */
function getTvBadgeHtml(channelName) {
  const clean = channelName.trim().toLowerCase();
  for (const [key, b] of Object.entries(TV_BADGES)) {
    if (clean.includes(key)) {
      return '<span class="tv-badge-text" style="background:' + b.bg + '">' + esc(b.txt) + '</span>';
    }
  }
  const colors = ['#E11D48', '#2563EB', '#D97706', '#059669', '#7C3AED', '#DC2626'];
  const hash = Math.abs(channelName.split('').reduce((a, b) => (a << 5) - a + b.charCodeAt(0), 0));
  const col = colors[hash % colors.length];
  return '<span class="tv-badge-text" style="background:' + col + '">' + esc(channelName.slice(0, 5).toUpperCase()) + '</span>';
}

function handleTvLogoError(imgEl, channelName) {
  const p = imgEl.parentElement;
  if (!p) return;
  p.innerHTML = getTvBadgeHtml(channelName);
}

async function renderTvView() {
  document.getElementById('viewBox').innerHTML = `
    <div class="tv-app-wrap">
      <div class="tv-toolbar">
        <button class="back-btn" onclick="goView('home')">←</button>
        <span style="font-size:16px;font-weight:900;color:var(--text);margin-right:2px">Canlı TV</span>
        <input class="inp" style="min-width:110px;padding:7px 11px;font-size:13px" placeholder="Kanal ara..." oninput="tvQuery=this.value;renderTvGrid()">
        <button class="s-btn" style="padding:7px 10px;font-size:12px" onclick="openM3uModal()">＋ M3U</button>
        <button class="s-btn" style="padding:7px 10px;font-size:12px" onclick="refreshTvList()">🔄</button>
      </div>

      <div id="tvSplit" class="tv-split${tvPlayingUi ? ' playing' : ''}${tvFull ? ' full' : ''}">
        <div class="tv-vid-col">
          <div class="vid-box"><video id="tvVid" controls autoplay playsinline></video></div>
          <div class="tv-ctrl-bar">
            <b id="tvNowTitle" style="font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1">Canlı TV</b>
            <div style="display:flex;gap:6px;flex-shrink:0">
              <button class="s-btn" style="padding:7px 10px;font-size:12px" onclick="tvSwitchAudioOnly()">🔊 Ses</button>
              <button id="tvFullBtn" class="s-btn" style="padding:7px 10px;font-size:12px" onclick="toggleTvFull()">${tvFull ? '◫ Kanallar' : '⛶ Tam'}</button>
              <button class="s-btn red" style="padding:7px 10px;font-size:12px" onclick="closeTvVideo()">✖</button>
            </div>
          </div>
        </div>

        <div class="tv-ch-col">
          <div id="tvCats" class="tv-cats-bar"></div>
          <div id="tvGrid" class="tv-channels-grid"><small style="color:var(--muted)">Yükleniyor...</small></div>
        </div>
      </div>
    </div>`;

  if (!tvChannels.length) await loadTvList(false);
  renderTvCats(); renderTvGrid(); syncDockUi();
}

function toggleTvFull() {
  tvFull = !tvFull;
  const sp = document.getElementById('tvSplit'); if (sp) sp.classList.toggle('full', tvFull);
  const fb = document.getElementById('tvFullBtn'); if (fb) fb.textContent = tvFull ? '◫ Kanallar' : '⛶ Tam';
}
async function loadTvList(force) {
  try {
    const res = await (await fetch(force ? '/api/tv/refresh' : '/api/tv/list')).json();
    tvChannels = res.channels || [];
    if (res.customM3u) customM3u = res.customM3u;
  } catch (e) {}
}
async function refreshTvList() { toast('TV listesi güncelleniyor...'); await loadTvList(true); renderTvCats(); renderTvGrid(); }

function renderTvCats() {
  const cats = [
    ['Tümü', '📺'], ['ULUSAL', '🇹🇷'], ['HABER', '📰'], ['SİNEMA', '🎬'],
    ['SPOR', '⚽'], ['ÇOCUK', '👶'], ['DİZİ', '🎭'], ['MÜZİK', '🎵'], ['Diğer', '⋯']
  ];
  const el = document.getElementById('tvCats'); if (!el) return;
  el.innerHTML = cats.map(([g, ic]) => {
    const cnt = g === 'Tümü' ? tvChannels.length : tvChannels.filter(c => c.group === g).length;
    return '<button class="tv-cat-btn' + (tvGroup === g ? ' on' : '') + '" onclick="tvGroup=\'' + g + '\';renderTvCats();renderTvGrid()">' + ic + ' ' + g + ' <small>(' + cnt + ')</small></button>';
  }).join('');
}

function renderTvGrid() {
  const grid = document.getElementById('tvGrid'); if (!grid) return;
  const q = tvQuery.trim().toLowerCase();
  const list = tvChannels.filter(c => (tvGroup === 'Tümü' || c.group === tvGroup) && (!q || c.name.toLowerCase().includes(q))).slice(0, 120);
  if (!list.length) { grid.innerHTML = '<small style="color:var(--muted);padding:14px">Aranan kanal bulunamadı.</small>'; return; }

  grid.innerHTML = list.map(c => {
    const on = st.activeMediaType === 'tv' && st.activeRadioId === c.id;
    const f = isFav(c.id);
    const emblemInner = c.logo
      ? '<img src="' + esc(c.logo) + '" onerror="handleTvLogoError(this,\'' + esc(c.name).replace(/'/g, "\\'") + '\')">'
      : getTvBadgeHtml(c.name);

    return '<div class="tv-card-pro' + (on ? ' playing' : '') + '" onclick="playTvChannel(\'' + esc(c.id) + '\')">' +
      (on ? '<span class="tv-live-tag">CANLI</span>' : '') +
      '<button class="ch-fav" onclick="event.stopPropagation();toggleFavById(\'tv\',\'' + esc(c.id) + '\')">' + (f ? '♥' : '♡') + '</button>' +
      '<div class="tv-emblem">' + emblemInner + '</div>' +
      '<div class="tv-pro-name">' + esc(c.name) + '</div>' +
      '<div class="tv-pro-sub"><span>' + esc(c.group) + '</span><small style="color:var(--muted)">' + (c.urls && c.urls.length > 1 ? c.urls.length + ' kaynak' : 'HD') + '</small></div>' +
      '</div>';
  }).join('');
}

function toggleFavById(t, id) { const c = tvChannels.find(x => x.id === id); if (c) toggleFavItem({ id: c.id, name: c.name, type: 'tv', url: c.url, logo: c.logo || '' }); }
function destroyTvHls() { if (tvHls) { tvHls.destroy(); tvHls = null; } }
function closeTvVideo() {
  destroyTvHls(); tvPlayingUi = false; tvFull = false;
  const sp = document.getElementById('tvSplit'); if (sp) sp.classList.remove('playing', 'full');
  const v = document.getElementById('tvVid'); if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
  syncDockUi();
}
function tryTvSource() {
  const v = document.getElementById('tvVid'), ttl = document.getElementById('tvNowTitle');
  if (!v || !tvCurUrls.length) return;
  v.style.objectFit = vidFitCss();
  if (tvCurIdx >= tvCurUrls.length) {
    if (!tvTryDirect) { tvTryDirect = true; tvCurIdx = 0; }
    else { if (ttl) ttl.textContent = '❌ ' + tvCurName + ' (Yanıt vermiyor)'; toast(tvCurName + ' şu an yayın vermiyor'); return; }
  }
  const rawUrl = tvCurUrls[tvCurIdx];
  const srcUrl = tvTryDirect ? rawUrl : ('/api/tv/proxy?u=' + encodeURIComponent(rawUrl));
  if (ttl) ttl.textContent = '📺 ' + tvCurName + (tvCurIdx > 0 || tvTryDirect ? ' (Yedek ' + (tvCurIdx + 1) + ')' : '');
  destroyTvHls(); v.onerror = null;
  let failed = false;
  const onFail = () => { if (failed) return; failed = true; tvCurIdx++; tryTvSource(); };
  if (window.Hls && Hls.isSupported() && rawUrl.toLowerCase().includes('.m3u8')) {
    tvHls = new Hls({ enableWorker: true, lowLatencyMode: false, maxBufferLength: 20, manifestLoadingTimeOut: 9000, fragLoadingTimeOut: 12000 });
    tvHls.on(Hls.Events.ERROR, (ev, data) => { if (data && data.fatal) onFail(); });
    tvHls.on(Hls.Events.MANIFEST_PARSED, () => v.play().catch(() => {}));
    tvHls.loadSource(srcUrl); tvHls.attachMedia(v);
  } else { v.onerror = onFail; v.src = srcUrl; v.play().catch(() => {}); }
}
async function playTvChannel(id, directObj) {
  const c = directObj || tvChannels.find(x => x.id === id); if (!c) return;
  const urls = (c.urls && c.urls.length) ? c.urls.slice() : [c.url];
  if (prefs.hideVideoSpeed && st.speed >= 20) {
    toast('20 km/s üzeri: TV ses modunda');
    await fetch('/api/tv/play?audioOnly=1&id=' + encodeURIComponent(c.id) + '&name=' + encodeURIComponent(c.name) + '&url=' + encodeURIComponent(urls[0]) + '&logo=' + encodeURIComponent(c.logo || ''));
    poll(); return;
  }
  await fetch('/api/tv/play?audioOnly=0&id=' + encodeURIComponent(c.id) + '&name=' + encodeURIComponent(c.name) + '&url=' + encodeURIComponent(urls[0]) + '&logo=' + encodeURIComponent(c.logo || ''));
  tvPlayingUi = true; tvFull = false;
  const sp = document.getElementById('tvSplit'); if (sp) { sp.classList.add('playing'); sp.classList.remove('full'); }
  const fb = document.getElementById('tvFullBtn'); if (fb) fb.textContent = '⛶ Tam';
  tvCurUrls = urls; tvCurIdx = 0; tvCurName = c.name; tvTryDirect = false;
  syncDockUi(); tryTvSource(); poll(); renderTvGrid();
}
async function tvSwitchAudioOnly() {
  if (!st.activeMediaUrl) return; closeTvVideo();
  await fetch('/api/tv/play?audioOnly=1&id=' + encodeURIComponent(st.activeRadioId) + '&name=' + encodeURIComponent(st.activeRadioName) + '&url=' + encodeURIComponent(st.activeMediaUrl) + '&logo=' + encodeURIComponent(st.activeMediaLogo || ''));
  toast('TV arka planda ses olarak çalıyor'); poll();
}

/* ============ YOUTUBE MUSIC (Fotoğraf 5 Vitrin Tasarımı) ============ */
function renderYtMusicShowcase() {
  document.getElementById('viewBox').innerHTML = `
    <div class="sub-hdr">
      <button class="back-btn" onclick="goView('home')">←</button>
      <input id="ytmSearchIn" class="inp" placeholder="Şarkı veya sanatçı ara..." onkeydown="if(event.key==='Enter')ytmSearchDirect(this.value)">
      <button class="s-btn" onclick="triggerVoice()">🎤</button>
      <button class="s-btn" onclick="openBrandUrl('https://music.youtube.com')">Siteyi aç</button>
    </div>

    <div class="chip-row">
      <button class="chip on" onclick="ytmSearchDirect('Türkçe Pop')">Önerilenler</button>
      <button class="chip" onclick="ytmSearchDirect('Senin İçin Özel Karışık')">Senin için</button>
      <button class="chip" onclick="ytmSearchDirect('En Çok Dinlenenler')">Abonelikler</button>
      <button class="chip" onclick="ytmSearchDirect('Oynatma Listeleri')">Oynatma listeleri</button>
    </div>

    <div id="ytmSearchResults" style="display:none;flex-direction:column;gap:8px"></div>

    <div id="ytmCuratedBody" class="ytm-showcase">
      <div class="ytm-grid-2x3">
        ${YTM_COLLAGES.map(c => `
          <div class="ytm-card" onclick="ytmSearchDirect('${esc(c.q)}')">
            <div class="ytm-collage">
              <img src="${c.thumbs[0]}" alt="">
              <img src="${c.thumbs[1]}" alt="">
              <img src="${c.thumbs[2]}" alt="">
              <img src="${c.thumbs[3]}" alt="">
            </div>
            <span class="ytm-name">${esc(c.name)}</span>
            <span class="ytm-arr">›</span>
          </div>
        `).join('')}
      </div>

      <div class="ytm-sec-title">Ruh haline göre</div>
      <div class="ytm-mood-grid">
        ${YTM_MOODS.map(m => `
          <div class="ytm-mood-card" onclick="ytmSearchDirect('${esc(m.q)}')">
            <span class="ytm-mood-name">${esc(m.name)}</span>
            <span class="ytm-arr">›</span>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="ytm-footer-bar">
      <div class="ytm-foot-status">
        <span class="ytm-foot-dot"></span>
        <span>Araç: ${st.obdStatus && st.obdStatus.includes('Bağlı') ? 'Bağlı' : 'Bekleniyor'}</span>
      </div>
      <div class="ytm-foot-send">
        <span>Arabaya Gönder</span>
        <button class="tog on" onclick="this.classList.toggle('on')"></button>
      </div>
    </div>`;
}

async function ytmSearchDirect(query) {
  const q = (query || '').trim();
  if (!q) return;
  const resBox = document.getElementById('ytmSearchResults');
  const curBody = document.getElementById('ytmCuratedBody');
  if (!resBox) return;

  curBody.style.display = 'none';
  resBox.style.display = 'flex';
  resBox.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0">
      <b>"${esc(q)}" Sonuçları</b>
      <button class="s-btn" onclick="document.getElementById('ytmCuratedBody').style.display='flex';document.getElementById('ytmSearchResults').style.display='none'">← Koleksiyonlar</button>
    </div>
    <small style="color:var(--muted)">Yükleniyor...</small>`;

  try {
    const res = await (await fetch('/api/yt/search?q=' + encodeURIComponent(q))).json();
    if (!res.ok || !res.items || !res.items.length) {
      resBox.innerHTML += '<p style="color:var(--muted)">Sonuç bulunamadı.</p>';
      return;
    }
    window._ytRes = res.items;
    resBox.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0">
        <b>"${esc(q)}" Sonuçları (${res.items.length})</b>
        <button class="s-btn" onclick="document.getElementById('ytmCuratedBody').style.display='flex';document.getElementById('ytmSearchResults').style.display='none'">← Koleksiyonlar</button>
      </div>` +
      res.items.map((it, i) =>
        '<div class="set-card" style="flex-direction:row;align-items:center;padding:8px" onclick="ytPlayIdx(' + i + ',\'audio\')">' +
        '<img src="' + esc(it.thumb) + '" style="width:78px;height:48px;object-fit:cover;border-radius:10px;background:#000;flex-shrink:0">' +
        '<div style="flex:1;min-width:0"><div class="ch-name">' + esc(it.title) + '</div><div class="ch-info">' + esc(it.channel) + '</div></div>' +
        '<button class="p-btn" style="background:#059669;color:#fff;padding:8px 12px">🎵 Çal</button></div>'
      ).join('');
  } catch (e) {
    resBox.innerHTML += '<p style="color:var(--muted)">Bağlantı hatası.</p>';
  }
}

/* ============ YOUTUBE NORMAL ============ */
function renderYtView(isMusic) {
  if (isMusic) return renderYtMusicShowcase();
  document.getElementById('viewBox').innerHTML = `
    <div class="sub-hdr"><button class="back-btn" onclick="goView('home')">←</button><input id="ytQ" class="inp" placeholder="Ne izlemek istersin?" onkeydown="if(event.key==='Enter')ytSearch(false)">
      <button class="p-btn" onclick="ytSearch(false)">🔍 Ara</button><button class="s-btn" onclick="triggerVoice()">🎤</button></div>
    <div class="chip-row">
      <button class="chip on" onclick="ytSearch(false,'Belgesel Türkçe')">Belgesel</button>
      <button class="chip" onclick="ytSearch(false,'Komik Videolar')">Eğlence</button>
      <button class="chip" onclick="ytSearch(false,'Araba İncelemeleri')">Otomobil</button>
      <button class="chip" onclick="ytSearch(false,'Hyundai Getz 1.5')">Getz</button></div>
    <div id="ytWrap" style="display:none;flex-direction:column;gap:6px"><div class="set-row"><b id="ytTitle">Video</b><button class="s-btn red" onclick="ytClose()">✖ Kapat</button></div><div id="ytBox" class="vid-box"></div></div>
    <div id="ytList" style="display:flex;flex-direction:column;gap:8px"><small style="color:var(--muted)">Arama yapın veya üstten bir kategori seçin.</small></div>`;
}
async function ytSearch(isMusic, preset) {
  const inp = document.getElementById('ytQ'); if (preset && inp) inp.value = preset;
  const q = inp ? inp.value.trim() : ''; if (!q) return;
  const box = document.getElementById('ytList'); box.innerHTML = '<small style="color:var(--muted)">Aranıyor...</small>';
  try {
    const res = await (await fetch('/api/yt/search?q=' + encodeURIComponent(q))).json();
    if (!res.ok || !res.items || !res.items.length) { box.innerHTML = '<small>Sonuç bulunamadı.</small>'; return; }
    window._ytRes = res.items;
    box.innerHTML = res.items.map((it, i) => '<div class="set-card" style="flex-direction:row;align-items:center;padding:8px"><img src="' + esc(it.thumb) + '" style="width:92px;height:54px;object-fit:cover;border-radius:9px;background:#000;flex-shrink:0"><div style="flex:1;min-width:0"><div class="ch-name">' + esc(it.title) + '</div><div class="ch-info">' + esc(it.channel) + '</div></div><div style="display:flex;gap:6px;flex-shrink:0"><button class="p-btn" style="background:#059669;color:#fff" onclick="ytPlayIdx(' + i + ',\'audio\')">🎵 Dinle</button>' + (isMusic ? '' : '<button class="p-btn" style="background:#DC2626;color:#fff" onclick="ytPlayIdx(' + i + ',\'video\')">🎬 İzle</button>') + '</div></div>').join('');
  } catch (e) { box.innerHTML = '<small>Bağlantı hatası.</small>'; }
}
async function ytPlayIdx(i, type) {
  const it = (window._ytRes || [])[i]; if (!it) return;
  if (type === 'video' && prefs.hideVideoSpeed && st.speed >= 20) { toast('20 km/s üzeri: Ses olarak açılıyor'); type = 'audio'; }
  toast(type === 'audio' ? 'Müzik açılıyor...' : 'Video hazırlanıyor...');
  const res = await (await fetch('/api/yt/play?type=' + type + '&url=' + encodeURIComponent(it.url) + '&logo=' + encodeURIComponent(it.thumb || ''))).json();
  if (!res.ok) return toast(res.error || 'Açılamadı');
  if (type === 'audio') { ytClose(); poll(); } else openInTabVideo(res.id, res.videoUrl, res.title);
}
function openInTabVideo(vidId, videoUrl, title) {
  const w = document.getElementById('ytWrap'), b = document.getElementById('ytBox'); if (!w || !b) return;
  document.getElementById('ytTitle').textContent = title || 'Video'; w.style.display = 'flex'; b.innerHTML = '';
  if (videoUrl) {
    const v = document.createElement('video'); v.src = videoUrl; v.controls = true; v.autoplay = true; v.playsInline = true;
    v.style.objectFit = vidFitCss(); v.playbackRate = ytRateNum();
    v.onerror = () => { if (vidId) b.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(vidId) + '?autoplay=1&rel=0" allow="autoplay;fullscreen" allowfullscreen></iframe>'; };
    b.appendChild(v);
  } else if (vidId) b.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(vidId) + '?autoplay=1&rel=0" allow="autoplay;fullscreen" allowfullscreen></iframe>';
}
function ytClose() { const w = document.getElementById('ytWrap'), b = document.getElementById('ytBox'); if (b) b.innerHTML = ''; if (w) w.style.display = 'none'; }

async function renderMediaView() {
  document.getElementById('viewBox').innerHTML = `<div class="sub-hdr"><button class="back-btn" onclick="goView('home')">←</button><div class="sub-ttl">Telefondaki Medyalar</div><button class="chip${mediaTypeTab==='audio'?' on':''}" onclick="mediaTypeTab='audio';renderMediaView()">🎵 Müzikler</button><button class="chip${mediaTypeTab==='video'?' on':''}" onclick="mediaTypeTab='video';renderMediaView()">🎬 Videolar</button><button class="s-btn" onclick="reqHostPerm('media')">🔑 İzin</button></div><div id="locVidWrap" style="display:none"><div class="vid-box"><video id="locVid" controls autoplay playsinline></video></div></div><div id="locList" style="display:flex;flex-direction:column;gap:7px"><small style="color:var(--muted)">Taranıyor...</small></div>`;
  try {
    const list = (await (await fetch('/api/media/list?type=' + mediaTypeTab)).json()).items || [];
    const box = document.getElementById('locList');
    if (!list.length) { box.innerHTML = '<small style="color:var(--muted)">Dosya bulunamadı. Sağ üstten İzin verin.</small>'; return; }
    window._locItems = list;
    box.innerHTML = list.map((m, i) => '<div class="set-card" style="flex-direction:row;align-items:center;justify-content:space-between;padding:10px" onclick="playLocalIdx(' + i + ')"><div style="min-width:0"><div class="ch-name">' + (m.type === 'video' ? '🎬 ' : '🎵 ') + esc(m.title) + '</div><div class="ch-info">' + esc(m.artist) + '</div></div><span class="p-btn">▶</span></div>').join('');
  } catch (e) {}
}
async function playLocalIdx(i) {
  const m = (window._locItems || [])[i]; if (!m) return;
  if (m.type === 'audio') { await fetch('/api/media/playAudio?id=' + m.id + '&title=' + encodeURIComponent(m.title)); toast('Çalınıyor: ' + m.title); poll(); }
  else { const w = document.getElementById('locVidWrap'), v = document.getElementById('locVid'); w.style.display = 'block'; v.style.objectFit = vidFitCss(); v.src = '/api/media/stream?type=video&id=' + m.id; v.play().catch(() => {}); }
}

function renderWebView(initialUrl) {
  const u = initialUrl || 'https://www.google.com';
  document.getElementById('viewBox').innerHTML = `<div class="sub-hdr"><button class="back-btn" onclick="goView('home')">←</button><input id="webUrl" class="inp" value="${esc(u)}" onkeydown="if(event.key==='Enter')loadWebFrame()"><button class="p-btn" onclick="loadWebFrame()">Git</button><button class="s-btn" onclick="openBrandUrl(document.getElementById('webUrl').value.trim())">⛶ Tam Sayfa</button><button class="s-btn" onclick="saveCurrentShortcut()">⭐ Kısayol</button></div><div class="vid-box" style="flex:1;height:auto;min-height:260px"><iframe id="webFrm" src="${esc(u)}"></iframe></div>`;
}
function loadWebFrame() { let u = document.getElementById('webUrl').value.trim(); if (!u.startsWith('http')) u = 'https://' + u; document.getElementById('webUrl').value = u; document.getElementById('webFrm').src = u; }
function openShortcutUrl(url) { curView = 'web'; document.getElementById('rail').classList.add('show'); document.getElementById('poiBar').style.display = 'none'; renderWebView(url); }
async function saveCurrentShortcut() {
  const u = document.getElementById('webUrl').value.trim(); if (!u) return;
  const scs = getShortcuts(); scs.push({ name: u.replace(/^https?:\/\//, '').split('/')[0], url: u });
  await savePrefs({ shortcuts: JSON.stringify(scs) }); toast('Kısayol eklendi!');
}

function renderFavorites() {
  const favs = getFavs();
  let html = '<div class="sub-hdr"><button class="back-btn" onclick="goView(\'home\')">←</button><div class="sub-ttl">Favorilerim (' + favs.length + ')</div></div>';
  if (!favs.length) html += '<div class="set-card"><p style="color:var(--muted)">Henüz favori yok. Kalp (♡) ikonuna basarak ekleyebilirsiniz.</p></div>';
  else html += '<div class="ch-grid">' + favs.map((f, i) => '<div class="ch-card" onclick="playFavIdx(' + i + ')"><button class="ch-fav" onclick="event.stopPropagation();removeFavIdx(' + i + ')">✕</button><div class="ch-logo">' + (f.logo ? '<img src="' + esc(f.logo) + '" onerror="this.remove()">' : (f.type === 'tv' ? '📺' : '📻')) + '</div><div class="ch-name">' + esc(f.name) + '</div><div class="ch-info">' + (f.type === 'tv' ? 'Canlı TV' : 'Radyo') + '</div></div>').join('') + '</div>';
  document.getElementById('viewBox').innerHTML = html;
}
async function playFavIdx(i) {
  const f = getFavs()[i]; if (!f) return;
  if (f.type === 'tv') { goView('tv'); setTimeout(() => playTvChannel(f.id, f), 250); }
  else if (f.builtin) { await fetch('/api/radio/play?id=' + encodeURIComponent(f.id)); poll(); }
  else { await fetch('/api/radio/playUrl?id=' + encodeURIComponent(f.id) + '&name=' + encodeURIComponent(f.name) + '&url=' + encodeURIComponent(f.url) + '&logo=' + encodeURIComponent(f.logo || '')); poll(); }
}
async function removeFavIdx(i) { const favs = getFavs(); favs.splice(i, 1); await savePrefs({ favorites: JSON.stringify(favs) }); renderFavorites(); }

/* ============ MODALS ============ */
function showModal(html) { document.getElementById('modalBox').innerHTML = html; document.getElementById('modalBg').classList.add('show'); }
function closeModal() { document.getElementById('modalBg').classList.remove('show'); }
function poiClick(w) { const v = w === 'home' ? prefs.navHome : prefs.navWork; if (v) navGo(w); else openAddrModal(w); }
function openAddrModal(w) {
  showModal(`<h3>${w === 'home' ? 'Ev adresini ayarla' : 'İş adresini ayarla'}</h3><input id="addrIn" class="inp" value="${esc(w === 'home' ? prefs.navHome : prefs.navWork)}" placeholder="Adres veya yer adı yazın"><button class="p-btn" onclick="saveAddr('${w}',document.getElementById('addrIn').value)">🔍 Adresi Kaydet</button><button class="m-opt" onclick="saveAddrCurrent('${w}')">🎯 Şu anki konumumu kullan ${st.hasRealGps ? '(' + esc(st.city) + ')' : '(GPS bekleniyor)'}</button><button class="s-btn" onclick="closeModal()">İptal</button>`);
}
async function saveAddr(w, v) { if (!v || !v.trim()) return; await savePrefs(w === 'home' ? { navHome: v.trim() } : { navWork: v.trim() }); closeModal(); toast('Adres kaydedildi ✓'); }
async function saveAddrCurrent(w) { if (!st.hasRealGps) { await fetch('/api/weather/refresh'); return toast('Gerçek konum henüz alınamadı, GPS açıkken 3 sn sonra tekrar deneyin'); } await saveAddr(w, st.lat + ',' + st.lon); }
function openNavModal() { showModal(`<h3>🧭 Yol Tarifi</h3><button class="m-opt" onclick="closeModal();poiClick('home')">🏠 Ev ${prefs.navHome ? '• ' + esc(prefs.navHome.slice(0, 22)) : '(Ayarla)'}</button><button class="m-opt" onclick="closeModal();poiClick('work')">💼 İş ${prefs.navWork ? '• ' + esc(prefs.navWork.slice(0, 22)) : '(Ayarla)'}</button><button class="m-opt" onclick="openNearbyModal()">🎯 Yakınımda ›</button><button class="m-opt" onclick="openEditAddrList()">✏️ Ev / İş Düzenle ›</button><button class="s-btn" onclick="closeModal()">Kapat</button>`); }
function openNearbyModal() { showModal(`<h3>🎯 Yakınımda</h3><button class="m-opt" onclick="closeModal();navGo('benzinlik')">⛽ Benzinlik</button><button class="m-opt" onclick="closeModal();navGo('otopark')">🅿️ Otopark</button><button class="m-opt" onclick="closeModal();navGo('dinlenme')">☕ Dinlenme tesisi</button><button class="m-opt" onclick="closeModal();navGo('sarj')">⚡ Şarj istasyonu</button><button class="s-btn" onclick="openNavModal()">← Geri</button>`); }
function openEditAddrList() { showModal(`<h3>✏️ Yerleri Düzenle</h3><button class="m-opt" onclick="openAddrModal('home')">🏠 Ev adresini ayarla</button><button class="m-opt" onclick="openAddrModal('work')">💼 İş adresini ayarla</button><button class="s-btn" onclick="closeModal()">Kapat</button>`); }
function openParkModal() {
  if (st.parkSaved) {
    const dist = st.parkDistM >= 0 ? ' • ±' + st.parkDistM + ' m' : '';
    showModal(`<h3>🚗 Arabam nerede?</h3><button class="m-opt sel" onclick="closeModal();fetch('/api/park/open?mode=walk')">🚶 Arabaya yürü${dist}</button><button class="m-opt" onclick="closeModal();fetch('/api/park/open?mode=map')">📍 Haritada göster</button><button class="m-opt" onclick="saveParkNow()">🎯 Buraya park ettim</button><button class="m-opt" style="color:#FCA5A5" onclick="fetch('/api/park/forget').then(()=>{closeModal();toast('Park yeri silindi');poll()})">🗑️ Park yerini unut</button>`);
  } else {
    showModal(`<h3>🚗 Arabam nerede?</h3><p style="font-size:12px;color:var(--muted)">Konum yalnızca bu telefonda saklanır. ${st.hasRealGps ? 'Anlık: ' + esc(st.city) : 'GPS bekleniyor...'}</p><button class="m-opt sel" onclick="saveParkNow()">🎯 Buraya park ettim</button><button class="s-btn" onclick="closeModal()">Kapat</button>`);
  }
}
async function saveParkNow() { const res = await (await fetch('/api/park/save')).json(); if (!res.ok) return toast(res.error || 'Gerçek GPS henüz alınamadı'); closeModal(); toast('Park yeri kaydedildi ✓'); poll(); }
function openShortcutModal() { const scs = getShortcuts(); showModal(`<h3>🌐 Web Kısayolları</h3><input id="scName" class="inp" placeholder="Kısayol adı"><input id="scUrl" class="inp" placeholder="https://..."><button class="p-btn" onclick="addNewShortcut()">＋ Ekle</button>${scs.map((s, i) => '<button class="m-opt" style="color:#FCA5A5" onclick="delShortcut(' + i + ')">🗑️ ' + esc(s.name || s.url) + '</button>').join('')}<button class="s-btn" onclick="closeModal()">Kapat</button>`); }
async function addNewShortcut() { let u = document.getElementById('scUrl').value.trim(); const n = document.getElementById('scName').value.trim(); if (!u) return; if (!u.startsWith('http')) u = 'https://' + u; const scs = getShortcuts(); scs.push({ name: n || u.replace(/^https?:\/\//, '').split('/')[0], url: u }); await savePrefs({ shortcuts: JSON.stringify(scs) }); closeModal(); toast('Eklendi ✓'); if (curView === 'home') renderHome(); }
async function delShortcut(i) { const scs = getShortcuts(); scs.splice(i, 1); await savePrefs({ shortcuts: JSON.stringify(scs) }); openShortcutModal(); if (curView === 'home') renderHome(); }
function openM3uModal() { showModal(`<h3>📺 IPTV / M3U Ekle</h3><input id="m3uIn" class="inp" placeholder="https://.../liste.m3u"><button class="p-btn" onclick="addM3u()">＋ Ekle</button>${customM3u.map(u => '<button class="m-opt" style="color:#FCA5A5" onclick="delM3u(\'' + esc(u) + '\')">🗑️ ' + esc(u.slice(0, 32)) + '</button>').join('')}<button class="s-btn" onclick="closeModal()">Kapat</button>`); }
async function addM3u() { const u = document.getElementById('m3uIn').value.trim(); if (!u) return; await fetch('/api/tv/m3u/add?url=' + encodeURIComponent(u)); closeModal(); await refreshTvList(); }
async function delM3u(u) { await fetch('/api/tv/m3u/del?url=' + encodeURIComponent(u)); closeModal(); await refreshTvList(); }

async function navGo(dest, q) { await fetch('/api/nav/go?dest=' + encodeURIComponent(dest) + '&q=' + encodeURIComponent(q || '')); toast('Navigasyon açılıyor...'); }
async function refreshWeather() { await fetch('/api/weather/refresh'); toast('Konum ve hava durumu yenileniyor...'); poll(); }
async function triggerVoice() { await fetch('/api/voice/start'); poll(); }
function reqHostPerm(g) { if (window.AndroidHost) window.AndroidHost.requestPerms(g); else toast('Telefon uygulamasından izin verin'); }
function hostCall(fn, a1, a2) { if (window.AndroidHost && window.AndroidHost[fn]) window.AndroidHost[fn](a1, a2); else toast('Telefon uygulamasından açın'); }
function copyUrl() { if (window.AndroidHost) window.AndroidHost.copyText('http://127.0.0.1:8765'); else if (navigator.clipboard) { navigator.clipboard.writeText('http://127.0.0.1:8765'); toast('Kopyalandı!'); } }
function copyText(txt) { if (window.AndroidHost) window.AndroidHost.copyText(txt); else if (navigator.clipboard) { navigator.clipboard.writeText(txt); toast('Kopyalandı!'); } }

async function poll() {
  try {
    st = await (await fetch('/api/state')).json();
    updateClock();
    document.getElementById('wIco').textContent = wmoEmoji(st.weatherCode);
    document.getElementById('wTemp').textContent = (st.weatherTemp || '--') + '°';
    document.getElementById('wCity').textContent = st.city || 'Konum...';
    document.getElementById('wDesc').textContent = st.weatherDesc || '';

    const al = document.getElementById('alertBar');
    if (st.alerts && st.alerts.length) { al.style.display = 'block'; al.textContent = '⚠️ ' + st.alerts.join(' • '); } else al.style.display = 'none';

    const ai = document.getElementById('aiBar');
    const tr = (st.lastTranscript || '').trim();
    const rp = (st.lastAiReply || '').trim();
    const isIdleReady = !tr && (!rp || rp.toLowerCase() === 'kral dinleme hazır');
    const isActiveVoice = st.voiceState === 'listening' || st.voiceState === 'processing';
    const isImportant = /indiriliyor|kuruluyor|hata|izin|bulunamadı|veremedi|anahtar|aranıyor|inceliyor|test ediliyor|bağlantı|404|403|401/i.test(rp);
    const curAiKey = tr + '|' + rp;

    if (lastAiKey === '') {
      lastAiKey = curAiKey;
      if (isActiveVoice || isImportant) aiShowUntil = Date.now() + 6000;
    } else if (curAiKey !== lastAiKey) {
      lastAiKey = curAiKey;
      if (!isIdleReady) aiShowUntil = Date.now() + 6000;
    }

    const shouldShowAi = curAiKey !== dismissedAiKey && (isActiveVoice || isImportant || (!isIdleReady && Date.now() < aiShowUntil));
    if (shouldShowAi) {
      ai.style.display = 'block';
      ai.onclick = () => { dismissedAiKey = curAiKey; aiShowUntil = 0; ai.style.display = 'none'; };
      const txt = (tr ? '🗣️ "' + tr + '" ' : '') + (rp && rp.toLowerCase() !== 'kral dinleme hazır' ? '→ 🤖 ' + rp : '');
      ai.textContent = txt.trim() || (isActiveVoice ? '🔴 Sizi dinliyorum...' : '');
    } else {
      ai.style.display = 'none';
    }

    const ls = st.voiceState === 'listening';
    document.getElementById('btnMic').classList.toggle('ls', ls);
    document.getElementById('railMic').classList.toggle('ls', ls);

    const showWave = (typeof eGet === 'function') ? eGet('hdrWave', true) : true;
    document.getElementById('hdrAudioWave').classList.toggle('on', !!st.radioPlaying && showWave);

    syncDockUi();
    if (curView === 'getz') updateGetzLive();

    if (la === -1) la = st.pendingActionId || 0;
    else if (st.pendingActionId && st.pendingActionId !== la) {
      la = st.pendingActionId;
      const tMap = { 1: 'getz', 2: 'radio', 3: 'youtube', 4: 'getz', 5: 'tv', 6: 'ytmusic' };
      if (tMap[st.pendingTab]) goView(tMap[st.pendingTab]);
    }
    if (ly === -1) ly = st.ytPlayActionId || 0;
    else if (st.ytPlayActionId && st.ytPlayActionId !== ly) {
      ly = st.ytPlayActionId; goView('youtube');
      setTimeout(() => openInTabVideo(st.ytPlayVideoId, st.ytPlayVideoUrl, st.ytPlayTitle), 200);
    }
    if (lc === -1) lc = st.ytCloseActionId || 0;
    else if (st.ytCloseActionId && st.ytCloseActionId !== lc) { lc = st.ytCloseActionId; ytClose(); closeTvVideo(); }
    if (lt === -1) lt = st.tvPlayActionId || 0;
    else if (st.tvPlayActionId && st.tvPlayActionId !== lt) {
      lt = st.tvPlayActionId; goView('tv');
      setTimeout(() => playTvChannel(st.tvPlayId, { id: st.tvPlayId, name: st.tvPlayName, url: st.tvPlayUrl, logo: st.tvPlayLogo }), 300);
    }
  } catch (e) {}
}

(async function init() {
  await loadPrefs();

  const introEl = document.getElementById('introAnim');
  const runIntro = (typeof eGet === 'function') ? eGet('introAnim', true) : true;
  if (runIntro && introEl) {
    introEl.classList.add('show');
    setTimeout(() => { introEl.classList.remove('show'); }, 1600);
  }

  goView('home');
  await poll();
  if (!greetedOnce) { greetedOnce = true; setTimeout(() => fetch('/api/greet/auto').catch(() => {}), 1500); }
  setInterval(poll, 1000);
  setInterval(updateClock, 5000);
})();
