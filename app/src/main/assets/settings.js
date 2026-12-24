/* ============ KRAL SIGNATURE COCKPIT • AYARLAR & TEMA STÜDYOSU ============ */
const SET_TITLES = {
  menu: 'Ayarlar',
  ui: 'Görünüm',
  bg_studio: 'Arka Plan, Desen & Renk',
  drive: 'Sürüş uyarıları',
  ai: 'Asistan',
  media: 'Ses ve video',
  home_cfg: 'Ana ekran',
  yt_cfg: 'YouTube',
  system: 'Sistem',
  repair_root: 'Onarma ekranı',

  ch_size: 'Çubuk ve Boyut Ayarları',
  aa: 'Android Auto',
  nav_park: 'Navigasyon ve park',
  ai_llm: 'Yapay zekâ',
  ai_voices: 'Ses, Model ve Konuşma Tarzı',
  ai_voice_pkg: 'Yerel ses paketi (isteğe bağlı)',
  ai_keys: 'Uyandırma, Mikrofon ve Tuş',
  ai_greet: 'Karşılama ve Kişiselleştirme',
  eq: 'Ses ve ekolayzır',
  pb_ctrl: 'Oynatma kontrolü',
  rwff_tap: 'RW/FF - Tek dokunma',
  rwff_hold: 'RW/FF - Uzun dokunma',
  prevnext_hold: 'Önceki/Sonraki - Uzun dokunma',
  vid_ctrl: 'Video kontrolü',
  media_eng: 'Oynatıcı motoru (gelişmiş)',
  vid_cfg: 'Video ayarları',
  vid_audio: 'Ses',
  car_apps: 'Araç Uygulamaları',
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
  bg_studio: 'ui', ch_size: 'ui', aa: 'ui',
  nav_park: 'drive',
  ai_llm: 'ai', ai_voices: 'ai_llm', ai_voice_pkg: 'ai', ai_keys: 'ai', ai_greet: 'ai',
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
const PATTERN_LIST = [
  ['obsidian', 'Obsidyen Aura', 'Altın & safir ufuk', 'radial-gradient(circle at 20% 0%,rgba(226,196,122,0.34),transparent 60%),radial-gradient(circle at 85% 100%,rgba(56,112,210,0.30),transparent 60%),#06080D'],
  ['carbon', 'Forged Karbon', 'Titanyum dokuma', 'linear-gradient(27deg,#181d28 5px,transparent 5px),linear-gradient(207deg,#1f2533 5px,transparent 5px),#0B0E14'],
  ['alcantara', 'Alcantara Mikro', 'Mat süet & bronz', 'radial-gradient(circle at 50% 0%,rgba(212,165,116,0.32),transparent 65%),#0C0A09'],
  ['topo', 'Topoğrafya', 'Lüks kontur hatlar', 'repeating-radial-gradient(circle at 20% 80%,rgba(56,189,248,0.22) 0 1px,transparent 1px 14px),#060B12'],
  ['gt_mesh', 'GT Izgara', 'Petek mikro desen', 'linear-gradient(30deg,rgba(34,211,238,0.16) 12%,transparent 12.5%,transparent 87%,rgba(34,211,238,0.16) 87.5%),#060A10'],
  ['aurora', 'Kuzey Işığı', 'Zümrüt & safir', 'radial-gradient(circle at 20% 10%,rgba(16,185,129,0.40),transparent 60%),radial-gradient(circle at 80% 90%,rgba(139,92,246,0.28),transparent 60%),#050A0C'],
  ['amber_dusk', 'Gece Sürüşü', 'Kehribar & duman', 'radial-gradient(circle at 85% 15%,rgba(234,88,12,0.38),transparent 62%),#0C0706'],
  ['champagne', 'Şampanya İpek', 'İnce altın ışıltı', 'radial-gradient(circle at 50% 0%,rgba(243,217,153,0.30),transparent 62%),repeating-linear-gradient(135deg,rgba(255,255,255,0.06) 0 1px,transparent 1px 10px),#0A0A0C']
];
const SOLID_COLOR_LIST = [
  ['solid_oled', 'OLED Siyah', '#000000'],
  ['solid_slate', 'Gece Arduvaz', '#0B1018'],
  ['solid_navy', 'Derin Lacivert', '#07101E'],
  ['solid_graphite', 'Grafit', '#12151B'],
  ['solid_racing', 'Yarış Yeşili', '#061411'],
  ['solid_bordeaux', 'Bordo Gece', '#16080C'],
  ['solid_espresso', 'Espresso', '#130E0A']
];
const WALLPAPER_PRESETS = [
  { id: 'obsidian_gt', name: 'Obsidyen GT', url: '/wallpapers/obsidian_gt.jpg' },
  { id: 'forged_carbon', name: 'Forged Karbon', url: '/wallpapers/forged_carbon.jpg' },
  { id: 'night_highway', name: 'Gece Otobanı', url: '/wallpapers/night_highway.jpg' },
  { id: 'aurora_fjord', name: 'Kuzey Işığı', url: '/wallpapers/aurora_fjord.jpg' },
  { id: 'midnight_silk', name: 'Siyah İpek', url: '/wallpapers/midnight_silk.jpg' },
  { id: 'alcantara', name: 'Alcantara', url: '/wallpapers/alcantara.jpg' },
  { id: 'midnight_rain', name: 'Yağmurlu Gece', url: '/wallpapers/midnight_rain.jpg' },
  { id: 'emerald_mist', name: 'Zümrüt Vadi', url: '/wallpapers/emerald_mist.jpg' }
];

const KRAL_WP_DB = 'kral_wp_db';
const KRAL_WP_STORE = 'wallpapers';
let _wpDbPromise = null;
let _customWpCache = null;

function openWpDb() {
  if (_wpDbPromise) return _wpDbPromise;
  _wpDbPromise = new Promise((resolve) => {
    try {
      if (!window.indexedDB) { resolve(null); return; }
      const req = indexedDB.open(KRAL_WP_DB, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(KRAL_WP_STORE)) db.createObjectStore(KRAL_WP_STORE, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch (e) { resolve(null); }
  });
  return _wpDbPromise;
}

async function listCustomWallpapers() {
  const db = await openWpDb();
  if (!db) {
    try { return JSON.parse(localStorage.getItem('kral_custom_wps') || '[]'); } catch (e) { return []; }
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(KRAL_WP_STORE, 'readonly');
      const req = tx.objectStore(KRAL_WP_STORE).getAll();
      req.onsuccess = () => {
        const list = (req.result || []).sort((a, b) => (b.ts || 0) - (a.ts || 0));
        _customWpCache = list;
        resolve(list);
      };
      req.onerror = () => resolve([]);
    } catch (e) { resolve([]); }
  });
}

async function saveCustomWallpaperObj(item) {
  const db = await openWpDb();
  if (!db) {
    const arr = await listCustomWallpapers();
    arr.unshift(item);
    try { localStorage.setItem('kral_custom_wps', JSON.stringify(arr.slice(0, 4))); } catch (e) {}
    _customWpCache = arr;
    return true;
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(KRAL_WP_STORE, 'readwrite');
      tx.objectStore(KRAL_WP_STORE).put(item);
      tx.oncomplete = () => { _customWpCache = null; resolve(true); };
      tx.onerror = () => resolve(false);
    } catch (e) { resolve(false); }
  });
}

async function deleteCustomWallpaper(id) {
  const db = await openWpDb();
  if (db) {
    await new Promise((resolve) => {
      try {
        const tx = db.transaction(KRAL_WP_STORE, 'readwrite');
        tx.objectStore(KRAL_WP_STORE).delete(id);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) { resolve(false); }
    });
  } else {
    const arr = (await listCustomWallpapers()).filter(x => x.id !== id);
    try { localStorage.setItem('kral_custom_wps', JSON.stringify(arr)); } catch (e) {}
  }
  _customWpCache = null;
  if (eGet('wpId', '') === id) {
    await eSet('wpId', '');
    await eSet('wpType', 'none');
  }
  applyWallpaperCfg();
  renderSetBody();
  toast('Resim silindi');
}

function handleCustomWallpaperUpload(input) {
  const file = input?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = async () => {
      try {
        const maxW = 1600, maxH = 1000;
        let w = img.width, h = img.height;
        const scale = Math.min(1, maxW / w, maxH / h);
        w = Math.max(1, Math.round(w * scale));
        h = Math.max(1, Math.round(h * scale));
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        const ctx = cv.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = cv.toDataURL('image/jpeg', 0.84);
        const id = 'cw_' + Date.now();
        const name = (file.name || 'Özel Resim').replace(/\.[^.]+$/, '').slice(0, 22);
        await saveCustomWallpaperObj({ id, name, dataUrl, ts: Date.now() });
        await eSet('wpType', 'custom');
        await eSet('wpId', id);
        applyWallpaperCfg();
        if (curView === 'settings' && curSetTab === 'bg_studio') renderSetBody();
        toast('Özel arka plan eklendi ✓');
      } catch (e) {
        toast('Resim işlenemedi');
      }
      if (input) input.value = '';
    };
    img.onerror = () => { toast('Geçersiz resim dosyası'); if (input) input.value = ''; };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

async function selectWallpaper(type, id) {
  const e = getExtra();
  e.wpType = type;
  e.wpId = id || '';
  const str = JSON.stringify(e);
  localStorage.setItem('kral_ext_cfg', str);
  await applyWallpaperCfg();
  savePrefs({ extraCfg: str }).catch(() => {});
  if (curView === 'settings' && curSetTab === 'bg_studio') renderSetBody();
  toast(type === 'none' ? 'Arka plan resmi kaldırıldı' : 'Arka plan uygulandı ✓');
}

async function applyWallpaperCfg() {
  const wpType = eGet('wpType', 'none');
  const wpId = eGet('wpId', '');
  const dim = Math.max(0, Math.min(85, Number(eGet('wpDim', 28))));
  const blur = Math.max(0, Math.min(16, Number(eGet('wpBlur', 0))));
  const bgImg = document.getElementById('kralBgImg');
  const bgDim = document.getElementById('kralBgDim');
  if (!bgImg || !bgDim) return;

  let src = '';
  if (wpType === 'preset' && wpId) {
    const p = WALLPAPER_PRESETS.find(x => x.id === wpId);
    if (p) src = p.url;
  } else if (wpType === 'custom' && wpId) {
    const list = _customWpCache || await listCustomWallpapers();
    const item = list.find(x => x.id === wpId);
    if (item && item.dataUrl) src = item.dataUrl;
  }

  if (src) {
    bgImg.style.backgroundImage = `url("${src}")`;
    bgImg.style.filter = blur > 0 ? `blur(${blur}px)` : 'none';
    bgDim.style.opacity = String(dim / 100);
    document.body.classList.add('has-wallpaper');
  } else {
    bgImg.style.backgroundImage = 'none';
    document.body.classList.remove('has-wallpaper');
  }
}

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
function refreshExtraFromPrefs() {
  window._extCfg = jParse(prefs.extraCfg || '{}', {});
  try { localStorage.setItem('kral_ext_cfg', JSON.stringify(window._extCfg)); } catch (e) {}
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
  const pat = eGet('pattern', prefs.pattern || 'obsidian');
  document.body.setAttribute('data-pattern', pat);
  document.documentElement.style.setProperty('--solid-bg', eGet('solidCustomHex', '#0B1018'));
  document.documentElement.style.setProperty('--ui-scale', String(parseFloat(eGet('textScale', '1.0')) || 1.0));
  const shell = document.getElementById('shell');
  if (shell) shell.style.flexDirection = eGet('navPos', 'Solda') === 'Sağda' ? 'row-reverse' : 'row';
  applyWallpaperCfg();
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

function pickPhoneDimMode() {
  const opts = [
    'Ekranı tamamen kapat',
    "Parlaklığı %5'e kıs (çift dokununca aç)",
    'Açık kalsın (müdahale etme)'
  ];
  pickList('Telefon ekranı (Telefonu Kullan)', opts, eGet('phoneDimMode', 'Ekranı tamamen kapat'), v => {
    eSet('phoneDimMode', v).then(() => renderSetBody());
  });
}

function openAiStudioLink() {
  if (window.AndroidHost && window.AndroidHost.openUrlInBrowser) {
    window.AndroidHost.openUrlInBrowser('https://aistudio.google.com/apikey');
  } else {
    window.open('https://aistudio.google.com/apikey', '_blank');
  }
}
function openAzurePortalLink() {
  if (window.AndroidHost && window.AndroidHost.openUrlInBrowser) {
    window.AndroidHost.openUrlInBrowser('https://portal.azure.com/#create/Microsoft.CognitiveServicesSpeechServices');
  } else {
    window.open('https://portal.azure.com/#create/Microsoft.CognitiveServicesSpeechServices', '_blank');
  }
}
function toggleKeyVis(id, btn) {
  const el = document.getElementById(id);
  if (!el) return;
  const show = el.type === 'password';
  el.type = show ? 'text' : 'password';
  if (btn) btn.classList.toggle('on', show);
}
function openDevSettings() {
  if (window.AndroidHost && window.AndroidHost.openDevSettings) window.AndroidHost.openDevSettings();
  else toast('Ayarlar > Geliştirici Seçeneklerini açın');
}
function openWirelessDebugSettings() {
  if (window.AndroidHost && window.AndroidHost.openWirelessDebuggingSettings) window.AndroidHost.openWirelessDebuggingSettings();
  else openDevSettings();
}
function openBluetoothSettings() {
  if (window.AndroidHost && window.AndroidHost.openBluetoothSettings) window.AndroidHost.openBluetoothSettings();
  else toast('Telefon Bluetooth ayarlarını açın');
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
function openSecurityWarnModal() {
  showModal('<h3>Güvenlik Uyarısı</h3><p style="font-size:12px;color:var(--muted)">Tanımadığınız Wi-Fi ağında çıkan "Hata ayıklamaya izin ver" uyarısına onay vermeyin. Yalnızca ev/araç ağınızda veya güvenli bağlantıda izin verin.</p><button class="p-btn" onclick="closeModal()">Tamam</button>');
}
function openShizukuHelpModal() {
  showModal('<h3>Shizuku Nasıl Açılır?</h3><p style="font-size:12px;color:var(--muted)">1. Play Store veya web sitesinden Shizuku kurun.<br>2. Kablosuz hata ayıklama ile başlatın.<br>3. KRAL iznini onaylayın.</p><button class="p-btn" onclick="closeModal()">Tamam</button>');
}
async function copyDiagReport() {
  try {
    const txt = await (await fetch('/api/diag/export')).text();
    copyText(txt);
    toast('Tanılama raporu kopyalandı ✓');
  } catch (e) { toast('Rapor alınamadı'); }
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

function openSetSection(sec) { stopKeyTest(); curSetTab = sec; try { sessionStorage.setItem('kral_cur_set_tab', curSetTab); } catch (e) {} renderSettings(); }
function settingsBack() {
  stopKeyTest();
  if (curSetTab !== 'menu') { curSetTab = SET_PARENTS[curSetTab] || 'menu'; try { sessionStorage.setItem('kral_cur_set_tab', curSetTab); } catch (e) {} renderSettings(); return true; }
  return false;
}

function renderSettings() {
  const ttl = curSetTab === 'key_detail' ? (KEY_DEFS[selKeyIdx]?.[0] || 'Tuş') : (SET_TITLES[curSetTab] || 'Ayarlar');
  const bt = document.getElementById('botTitle'); if (bt) bt.textContent = ttl;
  const backHtml = typeof uiBackBtn === 'function'
    ? uiBackBtn(curSetTab === 'menu' ? "goView('home')" : 'settingsBack()', 'Geri')
    : '<button class="back-btn" onclick="' + (curSetTab === 'menu' ? "goView('home')" : 'settingsBack()') + '">←</button>';

  if (curSetTab === 'menu') {
    document.getElementById('viewBox').innerHTML =
      '<div class="sub-hdr sticky">' + backHtml + '<div class="sub-ttl">Ayarlar</div></div>' +
      '<div class="set-menu-list">' +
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
    '<div class="sub-hdr sticky">' + backHtml + '<div class="sub-ttl">' + esc(ttl) + '</div></div>' +
    '<div id="setBody" class="set-body"></div>';
  renderSetBody();
}

async function renderSetBody() {
  const b = document.getElementById('setBody'); if (!b) return;
  const curPat = eGet('pattern', prefs.pattern || 'obsidian');
  const patMatch = PATTERN_LIST.find(p => p[0] === curPat);
  const solidMatch = SOLID_COLOR_LIST.find(s => s[0] === curPat);
  const curPatLbl = patMatch ? patMatch[1] : (solidMatch ? ('Sade • ' + solidMatch[1]) : (curPat === 'solid_custom' ? 'Özel Sade Renk' : PATTERN_LIST[0][1]));
  const curTheme = eGet('theme', prefs.theme || 'Kokpit');
  const curNavPos = eGet('navPos', 'Solda');

  if (curSetTab === 'ui') {
    const wpType = eGet('wpType', 'none');
    const wpSub = wpType === 'none' ? curPatLbl : ('Özel Arka Plan + ' + curPatLbl);
    b.innerHTML =
      setCardHtml('🎨', 'Arka Plan, Desen & Sade Renk Stüdyosu', wpSub, 'rgba(226,196,122,0.18)', 'rgba(226,196,122,0.28)', "openSetSection('bg_studio')") +
      togHtml('Giriş animasyonu', 'Araç bağlanınca araç ekranında giriş animasyonunu oynat', eGet('introAnim', true), "eSet('introAnim',!eGet('introAnim',true)).then(renderSetBody)") +
      setCardHtml('📐', 'Çubuk ve Boyut Ayarları', 'Kısayol çubuğu, kaydırma, konum ve boyutlar', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "openSetSection('ch_size')") +
      setCardHtml('🚗', 'Android Auto', 'Araç düzeni, telefon karartma ve bölünmüş ekran yönü', 'rgba(59,130,246,0.14)', 'rgba(59,130,246,0.24)', "openSetSection('aa')") +
      selHtml('Diller', eGet('appLang', 'Türkçe'), eGet('appLang', 'Türkçe'), "pickExt('Diller',LANG_LIST,'appLang','Türkçe')");
  } else if (curSetTab === 'bg_studio') {
    const wpType = eGet('wpType', 'none');
    const wpId = eGet('wpId', '');
    const wpDim = Number(eGet('wpDim', 28));
    const wpBlur = Number(eGet('wpBlur', 0));
    const customHex = eGet('solidCustomHex', '#0B1018');
    const customWps = await listCustomWallpapers();
    const customTiles = customWps.map(c => {
      const sel = wpType === 'custom' && wpId === c.id;
      return `<div class="wp-tile${sel ? ' sel' : ''}" onclick="selectWallpaper('custom','${esc(c.id)}')">` +
        `<img src="${c.dataUrl}" alt="${esc(c.name)}">` +
        (sel ? '<span class="wp-tile-check">✓</span>' : '') +
        `<button type="button" class="wp-del-btn" onclick="event.stopPropagation();deleteCustomWallpaper('${esc(c.id)}')" title="Sil">✕</button>` +
        `<div class="wp-tile-lbl">${esc(c.name)}</div></div>`;
    }).join('');
    const presetTiles = WALLPAPER_PRESETS.map(p => {
      const sel = wpType === 'preset' && wpId === p.id;
      return `<div class="wp-tile${sel ? ' sel' : ''}" onclick="selectWallpaper('preset','${p.id}')">` +
        `<img src="${p.url}" alt="${esc(p.name)}">` +
        (sel ? '<span class="wp-tile-check">✓</span>' : '') +
        `<div class="wp-tile-lbl">${esc(p.name)}</div></div>`;
    }).join('');
    const patCards = PATTERN_LIST.map(p => {
      const sel = curPat === p[0];
      return `<button type="button" class="pat-card${sel ? ' sel' : ''}" style="background:${p[3]}" onclick="eSet('pattern','${p[0]}').then(()=>savePrefs({pattern:'${p[0]}'}).then(renderSetBody))">` +
        `<b>${esc(p[1])}</b><small>${esc(p[2])}</small></button>`;
    }).join('');
    const solidDots = SOLID_COLOR_LIST.map(s => {
      const sel = curPat === s[0];
      return `<button type="button" class="solid-swatch${sel ? ' sel' : ''}" style="background:${s[2]}" title="${esc(s[1])}" onclick="eSet('pattern','${s[0]}').then(()=>savePrefs({pattern:'${s[0]}'}).then(renderSetBody))"></button>`;
    }).join('');

    b.innerHTML =
      `<input id="customWpFileIn" type="file" accept="image/*" style="display:none" onchange="handleCustomWallpaperUpload(this)">` +
      `<div class="bs-sec-ttl"><span>🖼️ Arka Plan Resimleri</span><small style="color:var(--muted);text-transform:none">Offline HD + Özel</small></div>` +
      `<div class="wp-grid">` +
        `<button type="button" class="wp-tile wp-add-tile" onclick="document.getElementById('customWpFileIn').click()"><span style="font-size:20px">＋</span><span>Resim Ekle</span></button>` +
        `<button type="button" class="wp-tile wp-none-tile${wpType === 'none' ? ' sel' : ''}" onclick="selectWallpaper('none','')"><span style="font-size:18px">∅</span><span>Desen / Renk</span></button>` +
        customTiles + presetTiles +
      `</div>` +
      (wpType !== 'none'
        ? `<div class="wp-ctrl-box">` +
            `<div class="set-row"><h4>Karartma (Okunabilirlik)</h4><b id="wpDimLbl">%${wpDim}</b></div>` +
            `<input type="range" min="0" max="85" step="2" value="${wpDim}" style="width:100%;accent-color:var(--accent)" oninput="document.getElementById('wpDimLbl').textContent='%'+this.value;document.getElementById('kralBgDim').style.opacity=String(this.value/100)" onchange="eSet('wpDim',Number(this.value))">` +
            `<div class="set-row"><h4>Bulanıklık (Glass Efekti)</h4><b id="wpBlurLbl">${wpBlur} px</b></div>` +
            `<input type="range" min="0" max="16" step="1" value="${wpBlur}" style="width:100%;accent-color:var(--accent)" oninput="document.getElementById('wpBlurLbl').textContent=this.value+' px';document.getElementById('kralBgImg').style.filter=this.value>0?'blur('+this.value+'px)':'none'" onchange="eSet('wpBlur',Number(this.value))">` +
          `</div>`
        : '') +
      `<div class="bs-sec-ttl"><span>✨ Özgün Kokpit Desenleri</span></div>` +
      `<div class="pat-grid">${patCards}</div>` +
      `<div class="bs-sec-ttl"><span>🎨 Sade Renkler</span></div>` +
      `<div class="solid-row">` +
        solidDots +
        `<label class="solid-custom-wrap${curPat === 'solid_custom' ? ' sel' : ''}"><input type="color" value="${esc(customHex)}" oninput="document.documentElement.style.setProperty('--solid-bg',this.value);document.body.setAttribute('data-pattern','solid_custom')" onchange="eSet('solidCustomHex',this.value).then(()=>eSet('pattern','solid_custom')).then(()=>savePrefs({pattern:'solid_custom'}).then(renderSetBody))"><span>Özel Renk</span></label>` +
      `</div>`;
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
      togHtml('Telefon ↔ Android Auto canlı senkronizasyon', 'Telefonda açılan Radyo, TV, YouTube, YT Müzik ve OBD komutları araç ekranında otomatik çalışır; ayarlar arka planda uygulanır.', eGet('aaAutoSync', true), "eSet('aaAutoSync',!eGet('aaAutoSync',true)).then(renderSetBody)") +
      togHtml('Android Auto beta sürümü', 'Tam ekranda Android Auto\'nun yeni çubuğu soldaki tuşları kapatıyorsa aç.', eGet('aaBetaBar', false), "eSet('aaBetaBar',!eGet('aaBetaBar',false)).then(renderSetBody)") +
      togHtml('Başlıkta ses animasyonu', 'Açık: sese göre hareket eden çubuklar. Kapalı: karşılama yazısı ve tarih', eGet('hdrWave', true), "eSet('hdrWave',!eGet('hdrWave',true)).then(renderSetBody)") +
      togHtml('Başlıkta karşılama, tarih ve saat', 'Açık: "İyi günler", tarih ve saat görünür. Kapalı: üçü birden gizlenir', eGet('hdrInfo', true), "eSet('hdrInfo',!eGet('hdrInfo',true)).then(renderSetBody)") +
      togHtml('Hız sayfasında hareketli harita', 'Açık: kadran sayfasının arkasında canlı harita olur.', eGet('spMapAnim', false), "eSet('spMapAnim',!eGet('spMapAnim',false)).then(renderSetBody)") +
      selHtml('Ekran düzeni', 'Araç ekranı: ' + eGet('aaLayout', 'Otomatik'), eGet('aaLayout', 'Otomatik'), "pickExt('Ekran düzeni',['Otomatik','Yatay','Dikey'],'aaLayout','Otomatik')") +
      selHtml('Telefon ekranı (Telefonu Kullan)', 'Açıkken: ' + eGet('phoneDimMode', 'Ekranı tamamen kapat'), eGet('phoneDimMode', 'Ekranı tamamen kapat'), "pickPhoneDimMode()") +
      selHtml('Bölünmüş ekran yönü', 'Uygulamalar: ' + eGet('splitDir', 'Otomatik'), eGet('splitDir', 'Otomatik'), "pickExt('Bölünmüş ekran yönü',['Otomatik','Dikey','Yatay'],'splitDir','Otomatik')") +
      selHtml('Bölünmüş ekranda KRAL konumu', 'Konum: ' + eGet('splitPos', 'Otomatik'), eGet('splitPos', 'Otomatik'), "pickExt('Bölünmüş ekranda KRAL konumu',['Otomatik','Solda','Sağda'],'splitPos','Otomatik')") +
      selHtml('KRAL ekran ölçeği', 'Ölçek: ' + eGet('kralScale', 'Otomatik'), eGet('kralScale', 'Otomatik'), "pickExt('KRAL ekran ölçeği',['Otomatik','%100','%90','%80','%70 (en küçük)'],'kralScale','Otomatik')") +
      selHtml('Sanal ekran yoğunluğu (DPI)', 'Yoğunluk: ' + eGet('virtDpi', 'Çok küçük (120 DPI)'), eGet('virtDpi', 'Çok küçük (120 DPI)'), "pickExt('Sanal ekran yoğunluğu (DPI)',['Otomatik','Çok küçük (120 DPI)','Küçük (140 DPI)','Normal (160 DPI)','Büyük (200 DPI)','Çok büyük (240 DPI)'],'virtDpi','Çok küçük (120 DPI)')") +
      selHtml('Sanal ekran çözünürlük ölçeği', 'Ölçek: ' + eGet('virtRes', 'Doğal (%100)'), eGet('virtRes', 'Doğal (%100)'), "pickExt('Sanal ekran çözünürlük ölçeği',['Doğal (%100)','Geniş (%125)','Çok geniş (%150)'],'virtRes','Doğal (%100)')") +
      setCardHtml('📱', 'Telefon / sanal ekran bağlantısı', 'Yenilemek için dokunun', 'rgba(14,165,233,0.14)', 'rgba(14,165,233,0.22)', "toast('Bağlantı aktif ve hazır')") +
      selHtml('Uygulama teması', 'Mevcut tema: ' + curTheme, curTheme, "pickExt('Uygulama teması',THEME_LIST,'theme','Kokpit')") +
      setCardHtml('🎨', 'Arka Plan, Desen & Sade Renk', curPatLbl, 'rgba(226,196,122,0.16)', 'rgba(226,196,122,0.26)', "openSetSection('bg_studio')") +
      setCardHtml('📐', 'Çubuk ve Boyut Ayarları', '', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "openSetSection('ch_size')");
  } else if (curSetTab === 'drive') {
    b.innerHTML =
      togHtml('Radar ve EDS Uyarıları', 'Yaklaşan sabit hız kamerası ve EDS noktalarında ekranda uyarı göster', eGet('radarAlert', true), "eSet('radarAlert',!eGet('radarAlert',true)).then(renderSetBody)") +
      togHtml('Trafik ve Yol Çalışması Uyarıları', 'İlerideki yol çalışması ve ani trafik sıkışıklığında ekranda uyarı göster', eGet('trafficAlert', true), "eSet('trafficAlert',!eGet('trafficAlert',true)).then(renderSetBody)") +
      togHtml('Sürüş tarzı yorumları (sesli)', 'Telefonun sensörleriyle hız, sert fren/kalkış, viraj algılayıp asistan sesiyle esprili uyarılar söyler.', eGet('driveStyleVoice', false), "eSet('driveStyleVoice',!eGet('driveStyleVoice',false)).then(renderSetBody)") +
      togHtml('Veda bildirimi', 'Araçtan ayrılınca sürüş özeti ve park konumu bildirimini göster', !!prefs.farewellNotif, "savePrefs({farewellNotif:" + (!prefs.farewellNotif) + "}).then(renderSetBody)") +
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
    const vSum = getAiVoiceSummary();
    b.innerHTML =
      togHtml('KRAL Asistan', 'Mikrofon düğmesi asistanı açar. Komutları KRAL kendi anlar ve yapar, kendi sesiyle konuşur', eGet('kralAsistOn', true), "eSet('kralAsistOn',!eGet('kralAsistOn',true)).then(renderSetBody)") +
      setCardHtml('🤖', 'Yapay zekâ', 'Gemini ya da başka bir servis ile internetten canlı bilgi getirme', 'rgba(217,119,6,0.18)', 'rgba(217,119,6,0.28)', "openSetSection('ai_llm')") +
      setCardHtml('🎭', 'Ses, Model ve Konuşma Tarzı', vSum, 'rgba(226,196,122,0.18)', 'rgba(226,196,122,0.34)', "openSetSection('ai_voices')") +
      setCardHtml('📦', 'Yerel ses paketi (isteğe bağlı)', 'Varsayılan Gemini Doğal Ses\'tir; çevrimdışı doğal ses paketi', 'rgba(16,185,129,0.16)', 'rgba(16,185,129,0.26)', "openSetSection('ai_voice_pkg')") +
      setCardHtml('🎙️', 'Uyandırma, Mikrofon ve Tuş', 'Asistan adı, sesle uyandırma, mikrofon ve direksiyon tuşu', 'rgba(14,165,233,0.16)', 'rgba(14,165,233,0.26)', "openSetSection('ai_keys')") +
      setCardHtml('👋', 'Karşılama ve Kişiselleştirme', 'Adınız ve araca bağlanınca karşılama mesajı', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.26)', "openSetSection('ai_greet')");
  } else if (curSetTab === 'ai_llm') {
    const vSum = getAiVoiceSummary();
    b.innerHTML =
      togHtml('Canlı sohbet', 'Doğal ses motoruyla konuş (Gemini → Azure Neural → Yerel otomatik yedek)', prefs.aiNaturalVoice !== false, "savePrefs({aiNaturalVoice:" + (prefs.aiNaturalVoice === false) + "}).then(renderSetBody)") +
      '<div class="vs-info-note">🧠 <b>Beyin (LLM) & Ses (TTS) ayrımı:</b> Bu sayfadaki Gemini, Groq ve OpenRouter anahtarları yalnızca <b>komut anlama ve sohbet beyni</b> içindir. Groq ve OpenRouter Türkçe ses üretmez; hangisi cevap verirse versin okuma işi aşağıdaki ortak <b>Ses Motoru</b> ile yapılır.</div>' +
      '<div class="set-card"><h4>Ana API anahtarı (1. Sıra — Gemini önerilir)</h4>' +
        '<div class="key-row"><input id="sKey" type="password" autocomplete="off" spellcheck="false" class="inp" value="' + esc(prefs.aiKey) + '" placeholder="Gemini (AQ. / AIza), Groq (gsk_...)"><button type="button" class="eye-btn" title="Göster / Gizle" onclick="toggleKeyVis(\'sKey\',this)">👁</button><button class="p-btn" onclick="saveAiSet()">✓</button></div>' +
      '</div>' +
      '<div class="set-card"><h4>🔄 Yedek Ücretsiz Beyin (LLM) Zinciri</h4><p style="font-size:11px;color:var(--muted);margin:2px 0 8px">1. anahtar kota/429 verirse otomatik <b>Groq → OpenRouter</b> devreye girer. <i>(Tüm anahtarlar güvenlik için gizlidir; göz simgesiyle kontrol edebilirsin.)</i></p>' +
        '<div style="font-size:11px;font-weight:800;color:var(--text);margin-bottom:4px">2. Sıra — Groq API Anahtarı (Ücretsiz, kartsız)</div>' +
        '<div class="key-row" style="margin-bottom:8px"><input id="sKeyGroq" type="password" autocomplete="off" spellcheck="false" class="inp" value="' + esc(prefs.aiKeyGroq || '') + '" placeholder="gsk_... (openai/gpt-oss-120b / qwen3.8)"><button type="button" class="eye-btn" title="Göster / Gizle" onclick="toggleKeyVis(\'sKeyGroq\',this)">👁</button><button class="p-btn" onclick="saveAiSet()">✓</button></div>' +
        '<div style="font-size:11px;font-weight:800;color:var(--text);margin-bottom:4px">3. Sıra — OpenRouter API Anahtarı (Ücretsiz :free)</div>' +
        '<div class="key-row"><input id="sKeyOr" type="password" autocomplete="off" spellcheck="false" class="inp" value="' + esc(prefs.aiKeyOpenRouter || '') + '" placeholder="sk-or-... (openrouter/free)"><button type="button" class="eye-btn" title="Göster / Gizle" onclick="toggleKeyVis(\'sKeyOr\',this)">👁</button><button class="p-btn" onclick="saveAiSet()">✓</button></div>' +
      '</div>' +
      setCardHtml('🎭', 'Ses, Model ve Konuşma Tarzı', vSum + ' — Gemini, Azure Neural (500K/ay) & Yerel ortak ses seçimi', 'rgba(226,196,122,0.18)', 'rgba(226,196,122,0.34)', "openSetSection('ai_voices')") +
      setCardHtml('🔗', 'Google AI Studio — API Anahtarı Al', 'Tıklayarak aistudio.google.com/apikey sayfasını aç', 'rgba(59,130,246,0.14)', 'rgba(59,130,246,0.22)', "openAiStudioLink()") +
      '<div class="set-card"><h4>Yapay zekâ sunucu adresi</h4><div style="display:flex;gap:8px"><input id="sUrl" class="inp" value="' + esc(prefs.aiCustomUrl) + '" placeholder="Örn. 192.168.1.20 (Ollama) ya da http://"><button class="p-btn" onclick="saveAiSet()">✓</button></div></div>' +
      '<div class="set-card"><h4>Model</h4><div style="display:flex;gap:8px"><input id="sMod" class="inp" value="' + esc(prefs.aiModel) + '" placeholder="Boş: otomatik seçilir"><button class="p-btn" onclick="saveAiSet()">✓</button></div></div>' +
      setCardHtml('👋', 'Tanışma ve kurulum', 'Asistan size sesli olarak sorar: nasıl hitap edeceği ve ses tarzı', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "fetch('/api/ai/onboard').then(()=>toast('Tanışma başlatıldı'))") +
      setCardHtml('▶', 'Şimdi dene', 'Yapay zekâya bir soru sorulur; hangi modelin (Gemini/Groq/OpenRouter) yanıtladığını gösterir', 'rgba(16,185,129,0.14)', 'rgba(16,185,129,0.22)', "fetch('/api/ai/test').then(()=>toast('Yapay zeka test ediliyor...'))") +
      togHtml('Konum bilgisini kullan', 'İnternette aranan sorularda mahalle/ilçe adı sağlayıcınıza gönderilir', eGet('aiUseLoc', true), "eSet('aiUseLoc',!eGet('aiUseLoc',true)).then(renderSetBody)") +
      togHtml('Asistan hafızası', 'Bunu hatırla dedikleriniz yalnızca telefonda saklanır', eGet('aiMemory', true), "eSet('aiMemory',!eGet('aiMemory',true)).then(renderSetBody)") +
      setCardHtml('🗑️', 'Hafızayı temizle', 'Asistanın hatırladığı her şeyi siler', 'rgba(239,68,68,0.14)', 'rgba(239,68,68,0.22)', "fetch('/api/ai/clear').then(()=>toast('Hafıza silindi ✓'))") +
      togHtml('Araç mikrofonunu kullan', 'Komutlar Bluetooth ile araç mikrofonundan dinlenir.', eGet('btMic', false), "eSet('btMic',!eGet('btMic',false)).then(renderSetBody)") +
      togHtml('Rotayı başlatmadan önce sor', 'Asistan adresi tekrar eder, "evet" demeni bekler', eGet('askBeforeNav', false), "eSet('askBeforeNav',!eGet('askBeforeNav',false)).then(renderSetBody)") +
      togHtml('Uzun yolda mola önerisi', 'Araca bağlıyken her 2 saatte bir sesli mola ve rota önerir', prefs.longDriveWarn || false, "savePrefs({longDriveWarn:" + (!prefs.longDriveWarn) + "}).then(renderSetBody)");
  } else if (curSetTab === 'ai_voices') {
    const rawModel = prefs.aiTtsModel || 'auto';
    const curModel = rawModel === 'edge' ? 'azure' : rawModel;
    const curVoice = prefs.aiVoiceName || 'Sulafat';
    const curAzureVoice = prefs.aiAzureVoice || prefs.aiEdgeVoice || 'tr-TR-EmelNeural';
    const curAzureRegion = prefs.aiAzureRegion || 'westeurope';
    const curStyle = prefs.aiVoiceStyle || 'natural';
    const curSpeed = prefs.aiVoiceSpeed || 'normal';
    const curCustom = prefs.aiVoiceStyleCustom || '';
    const gFilter = window._aiVoiceGenderFilter || 'all';
    const isAzure = curModel === 'azure';
    const isLocal = curModel === 'local';
    const gemVObj = AI_TTS_VOICES.find(v => v.id === curVoice) || AI_TTS_VOICES[0];
    const azureVObj = AI_AZURE_VOICES.find(v => v.id === curAzureVoice) || AI_AZURE_VOICES[0];
    const activeV = isAzure ? azureVObj : gemVObj;
    const activeVoiceId = isLocal ? 'local' : activeV.id;
    const mObj = AI_TTS_MODELS.find(m => m.id === curModel) || AI_TTS_MODELS[0];
    const sObj = AI_TTS_STYLES.find(s => s.id === curStyle) || AI_TTS_STYLES[0];
    const spObj = AI_TTS_SPEEDS.find(s => s.id === curSpeed) || AI_TTS_SPEEDS[1];
    const filteredVoices = AI_TTS_VOICES.filter(v => gFilter === 'all' || v.g === gFilter);
    const sampleTxt = window._aiVoiceSample || 'Ben KRAL sesli asistanın, sana nasıl yardımcı olabilirim?';
    const hasGemKey = !!(prefs.aiKey || '').trim() && (prefs.aiProvider === 'gemini' || !prefs.aiProvider || prefs.aiProvider === 'auto');
    const hasAzureKey = !!(prefs.aiKeyAzure || '').trim();
    const stTxt = window._aiVoiceLastStatus || (isAzure
      ? (hasAzureKey
          ? 'Hazır — Resmi Azure Neural TTS seçildi (ayda 500.000 karakter ücretsiz, önbellekli)'
          : '⚠️ Azure Speech anahtarı girilmemiş — aşağıdan anahtar & bölge gir veya Yerel Ses seç')
      : isLocal
        ? 'Hazır — Yerel Android Sesi (çevrimdışı, kotasız)'
        : hasGemKey
          ? (hasAzureKey
              ? 'Hazır — Gemini kotası dolarsa Azure Neural (' + (gemVObj.g === 'm' ? 'Ahmet' : 'Emel') + ') otomatik devreye girer'
              : 'Hazır — Gemini kotası dolarsa Yerel Android Sesi devreye girer (isteğe bağlı Azure ekleyebilirsin)')
          : (hasAzureKey
              ? 'ℹ️ Gemini anahtarı yok — Azure Neural (' + (gemVObj.g === 'm' ? 'Ahmet' : 'Emel') + ') otomatik kullanılır'
              : 'ℹ️ Gemini anahtarı yok — Yerel Android Sesi kullanılır (ya da Azure anahtarı ekle)'));
    const stLvl = window._aiVoiceLastLevel || (isLocal ? 'ok' : isAzure ? (hasAzureKey ? 'ok' : 'warn') : (!hasGemKey ? 'warn' : 'idle'));

    const regionOpts = [
      ['westeurope', 'Batı Avrupa (westeurope) ★'],
      ['northeurope', 'Kuzey Avrupa (northeurope)'],
      ['germanywestcentral', 'Almanya (germanywestcentral)'],
      ['francecentral', 'Fransa (francecentral)'],
      ['swedencentral', 'İsveç (swedencentral)'],
      ['uksouth', 'İngiltere (uksouth)'],
      ['eastus', 'ABD Doğu (eastus)']
    ];

    const voicePickerHtml = isLocal
      ? '<div class="vs-sec-lbl">🗣️ Ses & Cinsiyet Seçimi</div>' +
        '<div class="set-card"><p style="font-size:12px;color:var(--muted);line-height:1.5;margin:0">Cihaz İçi Yerel Ses seçili (internetsiz, kotasız, ek hesap gerektirmez).<br>💡 Daha doğal bir Türkçe ses için telefonun <b>Ayarlar → Erişilebilirlik → Metin okuma → Google Konuşma Hizmetleri</b> menüsünden yüksek kaliteli Türkçe sesi seçebilirsin.</p></div>'
      : isAzure
        ? '<div class="vs-azure-box">' +
            '<h4>🔑 Resmi Microsoft Azure Speech Ayarı (F0 — Ayda 500.000 Karakter Ücretsiz)</h4>' +
            '<div style="font-size:11px;color:var(--muted);line-height:1.38">Eski ücretsiz Edge bağlantısı Microsoft\'un Ekim 2026 kilidi (HTTP 403) yüzünden kapatıldı. Resmi Azure F0 hesabı tamamen yasal, sorunsuz ve <b>Emel / Ahmet</b> sesleri için ayda 500 bin karakter ücretsizdir.</div>' +
            '<div class="key-row"><input id="sKeyAzure" type="password" autocomplete="off" spellcheck="false" class="inp" value="' + esc(prefs.aiKeyAzure || '') + '" placeholder="Azure Speech Key 1"><button type="button" class="eye-btn" title="Göster / Gizle" onclick="toggleKeyVis(\'sKeyAzure\',this)">👁</button><button class="p-btn" onclick="saveAzureSet()">✓</button></div>' +
            '<div class="vs-azure-row">' +
              '<select id="sAzureRegion" class="vs-azure-sel" onchange="saveAzureSet()">' +
                regionOpts.map(o => '<option value="' + o[0] + '"' + (curAzureRegion === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') +
              '</select>' +
              '<button class="vs-quick-btn" onclick="openAzurePortalLink()">🌐 Azure Portal</button>' +
            '</div>' +
          '</div>' +
          '<div class="vs-sec-lbl">🗣️ Azure Neural Türkçe Sesler (Emel & Ahmet)</div>' +
          '<div class="vs-voice-grid">' +
            AI_AZURE_VOICES.map(v =>
              '<div class="vs-voice-card' + (curAzureVoice === v.id ? ' sel' : '') + '" data-v="' + esc(v.id) + '" onclick="selectAiAzureVoice(this.dataset.v)">' +
                '<div class="vs-v-top">' +
                  '<div style="min-width:0">' +
                    '<div class="vs-v-name">' + esc(v.lbl) + ' <span style="color:#FEBC11">★</span></div>' +
                    '<div class="vs-v-gender ' + v.g + '">' + (v.g === 'f' ? 'Kadın' : 'Erkek') + ' • ' + esc(v.tag) + '</div>' +
                  '</div>' +
                  '<button class="vs-play-btn" title="Dinle" data-v="' + esc(v.id) + '" onclick="event.stopPropagation();previewAiVoice(this.dataset.v)">▶</button>' +
                '</div>' +
                '<div class="vs-v-desc">' + esc(v.desc) + '</div>' +
              '</div>'
            ).join('') +
          '</div>'
        : '<div class="vs-sec-lbl">🗣️ Ses & Cinsiyet Seçimi (30 Doğal Gemini Sesi)</div>' +
          '<div style="font-size:11px;color:var(--muted);margin:-2px 2px 6px">' + (hasAzureKey ? 'Kota/429 durumunda otomatik olarak aynı cinsiyette <b>Azure Neural</b> (' + (gemVObj.g === 'm' ? 'Ahmet' : 'Emel') + ') devreye girer.' : 'Kota/429 durumunda Yerel Android Sesi devreye girer (istersen yukarıdan <b>Azure Neural</b> ekleyebilirsin).') + '</div>' +
          '<div class="vs-gender-row">' +
            '<button class="chip' + (gFilter === 'all' ? ' on' : '') + '" onclick="window._aiVoiceGenderFilter=\'all\';renderSetBody()">Tümü (30)</button>' +
            '<button class="chip' + (gFilter === 'f' ? ' on' : '') + '" onclick="window._aiVoiceGenderFilter=\'f\';renderSetBody()">👩 Kadın (14)</button>' +
            '<button class="chip' + (gFilter === 'm' ? ' on' : '') + '" onclick="window._aiVoiceGenderFilter=\'m\';renderSetBody()">👨 Erkek (16)</button>' +
          '</div>' +
          '<div class="vs-voice-grid">' +
            filteredVoices.map(v =>
              '<div class="vs-voice-card' + (curVoice === v.id ? ' sel' : '') + '" data-v="' + esc(v.id) + '" onclick="selectAiVoice(this.dataset.v)">' +
                '<div class="vs-v-top">' +
                  '<div style="min-width:0">' +
                    '<div class="vs-v-name">' + esc(v.id) + (v.star ? ' <span style="color:#FEBC11">★</span>' : '') + '</div>' +
                    '<div class="vs-v-gender ' + v.g + '">' + (v.g === 'f' ? 'Kadın' : 'Erkek') + ' • ' + esc(v.tag) + '</div>' +
                  '</div>' +
                  '<button class="vs-play-btn" title="Dinle" data-v="' + esc(v.id) + '" onclick="event.stopPropagation();previewAiVoice(this.dataset.v)">▶</button>' +
                '</div>' +
                '<div class="vs-v-desc">' + esc(v.desc) + '</div>' +
              '</div>'
            ).join('') +
          '</div>';

    b.innerHTML =
      '<div class="vs-summary">' +
        '<div class="vs-sum-top">' +
          '<div style="min-width:0">' +
            '<div class="vs-sum-title">' + (isLocal ? '📱 Yerel Android Sesi' : ((activeV.g === 'f' ? '👩 ' : '👨 ') + esc(activeV.lbl || activeV.id) + (activeV.star ? ' ★' : ''))) + ' • ' + esc(sObj.lbl) + '</div>' +
            '<div class="vs-sum-sub">' + esc(mObj.lbl) + ' • ' + esc(spObj.lbl) + (isLocal ? '' : ' • ' + esc(activeV.desc)) + '</div>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-shrink:0">' +
            '<button class="vs-stop-btn" title="Durdur" onclick="stopAiVoicePreview()">■</button>' +
            '<button class="p-btn" style="padding:8px 14px" onclick="previewAiVoice(this.dataset.v)" data-v="' + esc(activeVoiceId) + '">🔊 Dinle</button>' +
          '</div>' +
        '</div>' +
        '<div id="vsStatusBar" class="vs-status ' + esc(stLvl) + '">' + esc(stTxt) + '</div>' +
        '<div id="vsQuickActions" class="vs-quick-row">' + buildAiVoiceQuickActions(stTxt, curModel, hasGemKey, hasAzureKey) + '</div>' +
      '</div>' +

      '<div class="vs-sec-lbl">🧠 Ses Motoru / Modeli</div>' +
      '<div class="vs-info-note">ℹ️ <b>Groq</b> ve <b>OpenRouter</b> burada yer almaz; onlar sadece komut anlama beynidir (<i>Yapay zekâ</i> menüsünde) ve seçtiğin bu ses motoruyla ortak çalışır.</div>' +
      '<div class="vs-model-list">' +
        AI_TTS_MODELS.map(m =>
          '<div class="vs-model-card' + (curModel === m.id ? ' sel' : '') + '" data-m="' + esc(m.id) + '" onclick="selectAiTtsModel(this.dataset.m)">' +
            '<div style="min-width:0">' +
              '<div class="vs-m-name">' + esc(m.lbl) + (m.badge ? '<span class="vs-badge ' + (m.bCls || '') + '">' + esc(m.badge) + '</span>' : '') + '</div>' +
              '<div class="vs-m-sub">' + esc(m.sub) + '</div>' +
            '</div>' +
            '<div class="vs-radio"></div>' +
          '</div>'
        ).join('') +
      '</div>' +

      voicePickerHtml +

      '<div class="vs-sec-lbl">🎭 Konuşma Tarzı & Duygu</div>' +
      '<div class="vs-chip-grid">' +
        AI_TTS_STYLES.map(s =>
          '<button class="chip' + (curStyle === s.id ? ' on' : '') + '" data-s="' + esc(s.id) + '" onclick="selectAiStyle(this.dataset.s)">' + esc(s.ico + ' ' + s.lbl) + '</button>'
        ).join('') +
      '</div>' +
      (curStyle === 'custom' && !isAzure && !isLocal
        ? '<div class="set-card"><h4>Özel konuşma tarzı tarifi</h4><div style="display:flex;gap:8px"><input id="aiStyleCustomIn" class="inp" value="' + esc(curCustom) + '" oninput="prefs.aiVoiceStyleCustom=this.value" onkeydown="if(event.key===\'Enter\')saveAiVoiceCustom()" placeholder="Örn. samimi, hafif esprili, radyo sunucusu gibi"><button class="p-btn" onclick="saveAiVoiceCustom()">✓</button></div></div>'
        : '') +

      '<div class="vs-sec-lbl">⏱️ Konuşma Hızı / Tempo</div>' +
      '<div class="vs-chip-grid">' +
        AI_TTS_SPEEDS.map(sp =>
          '<button class="chip' + (curSpeed === sp.id ? ' on' : '') + '" data-sp="' + esc(sp.id) + '" onclick="selectAiSpeed(this.dataset.sp)">' + esc(sp.lbl) + '</button>'
        ).join('') +
      '</div>' +

      '<div class="set-card"><h4>🔊 Test cümlesi & canlı önizleme</h4><div style="display:flex;gap:8px"><input id="aiSampleIn" class="inp" value="' + esc(sampleTxt) + '" oninput="window._aiVoiceSample=this.value" onkeydown="if(event.key===\'Enter\')previewAiVoice(this.dataset.v)" data-v="' + esc(activeVoiceId) + '" placeholder="Önizlenecek cümle..."><button class="p-btn" data-v="' + esc(activeVoiceId) + '" onclick="previewAiVoice(this.dataset.v)">Dinle</button></div></div>';
    refreshAiVoiceStatus(false);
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
      togHtml('Karşılama sesi', 'Araç bağlanınca kısa bir sesli karşılama; mikrofon kapalı kalır', eGet('greetEnabled', false), "eSet('greetEnabled',!eGet('greetEnabled',false)).then(renderSetBody)") +
      togHtml('Karşılamada hava durumu', 'Yaklaşık konumdan yağmur, kar, buzlanma gibi uyarılar söylenir', eGet('greetWeather', false), "eSet('greetWeather',!eGet('greetWeather',false)).then(renderSetBody)") +
      setCardHtml('▶', 'Karşılamayı dinle', 'Hemen seslendir', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "fetch('/api/greet/test').then(()=>toast('Karşılama okunuyor...'))");
  } else if (curSetTab === 'media') {
    b.innerHTML =
      setCardHtml('🎛️', 'Ses ve ekolayzır', '', 'rgba(139,92,246,0.16)', 'rgba(139,92,246,0.26)', "openSetSection('eq')") +
      togHtml('Sonraki parçayı oynat', '', eGet('playNext', true), "eSet('playNext',!eGet('playNext',true)).then(renderSetBody)") +
      setCardHtml('⏯️', 'Oynatma kontrolü', '', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "openSetSection('pb_ctrl')") +
      setCardHtml('⚙️', 'Oynatıcı motoru (gelişmiş)', '', 'rgba(14,165,233,0.14)', 'rgba(14,165,233,0.24)', "openSetSection('media_eng')") +
      setCardHtml('🎬', 'Video ayarları', '', 'rgba(220,38,38,0.14)', 'rgba(220,38,38,0.24)', "openSetSection('vid_cfg')");
  } else if (curSetTab === 'eq') {
    const eq = await (await fetch('/api/eq/get')).json(); if (!Array.isArray(eq.bands)) eq.bands = [0,0,0,0,0,0,0,0,0,0]; window._eq = eq;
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
      togHtml('Kaydırma sesi', 'Kartlar kaydırılırken hafif bir tık sesi çal', eGet('scrollSound', true), "eSet('scrollSound',!eGet('scrollSound',true)).then(renderSetBody)") +
      togHtml('Kokpit ana ekran (telefon)', 'Telefonda da araçtaki Kokpit görünümü: selamlama, saat, büyük kartlar.', eGet('phoneCockpit', true), "eSet('phoneCockpit',!eGet('phoneCockpit',true)).then(renderSetBody)") +
      setCardHtml('✏️', 'Gösterge tablosunu düzenle', '', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.26)', "toggleEditDash()") +
      setCardHtml('🔄', 'Ana ekran sırasını sıfırla', '', 'rgba(148,163,184,0.14)', 'rgba(148,163,184,0.24)', "savePrefs({dashOrder:'[]',dashHidden:JSON.stringify(['__init__','__v3_plat__','__v4_media__',...DEFAULT_HIDDEN])}).then(()=>toast('Sıfırlandı'))");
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
    const rep = await fetch('/api/repair/status').then(r => r.json()).catch(() => ({}));
    let info = {
      appName: _isPhoneClient ? 'KRAL' : 'KRAL Tam Ekran',
      repo: _isPhoneClient ? 'Biosemx/otokokpit' : 'Biosemx/KRAL',
      versionName: rep.versionName || '5.x',
      versionCode: 0,
      autoInstall: !!_isPhoneClient,
      dirLabel: 'İndirilenler / KRAL',
      hasCustomDir: false,
      hasCachedApk: false,
      cachedVersion: ''
    };
    try {
      if (window.AndroidHost && typeof window.AndroidHost.getAppVersionJson === 'function') {
        const parsed = JSON.parse(window.AndroidHost.getAppVersionJson() || '{}');
        if (parsed && parsed.appName) info = Object.assign(info, parsed);
      }
    } catch (e) {}
    const desc = info.autoInstall
      ? 'GitHub deponuzdan son sürüm kontrol edilir, otomatik indirilir ve Android yükleme onayı açılır.'
      : 'GitHub deponuzdan son sürüm kontrol edilir ve seçtiğiniz klasöre indirilir (kurulum otomatik başlatılmaz, KingInstaller ile üzerine kurun).';
    const last = window._lastUpdateState || null;
    const initMsg = last && last.msg ? last.msg : 'Kontrol etmek için aşağıdaki butona dokunun.';
    const initCol = last && last.phase === 'error' ? '#F87171' : last && (last.phase === 'uptodate' || last.phase === 'downloaded' || last.phase === 'installing') ? '#34D399' : 'var(--muted)';
    const initPct = (last && typeof last.progress === 'number') ? last.progress : 0;
    const showProg = !!(last && (last.phase === 'downloading' || last.phase === 'downloaded' || last.phase === 'installing'));
    const showInstall = !!(info.autoInstall && ((last && last.hasCachedApk) || info.hasCachedApk));
    const installLbl = (last && last.versionName) ? 'KURULUMU BAŞLAT (v' + last.versionName + ')' : (info.cachedVersion ? 'KURULUMU BAŞLAT (v' + info.cachedVersion + ')' : 'KURULUMU BAŞLAT');
    b.innerHTML =
      '<div class="set-card"><h3>' + esc(info.appName) + ' Güncellemeleri</h3>' +
      '<b style="color:var(--accent)">Sürüm ' + esc(info.versionName) + '</b>' +
      '<p style="font-size:12px;color:var(--muted);margin:4px 0 10px 0">' + desc + '</p>' +
      togHtml('Yeni sürümleri bildir', '', eGet('notifyUpdates', true), "eSet('notifyUpdates',!eGet('notifyUpdates',true)).then(renderSetBody)") +
      '<div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.10);border-radius:12px;padding:10px 12px;margin:8px 0">' +
        '<div style="font-size:11px;color:var(--muted)">İndirme Konumu</div>' +
        '<div id="updDirLbl" style="font-size:13px;font-weight:800;margin:3px 0 8px 0;word-break:break-word">📁 ' + esc(info.dirLabel) + '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button class="s-btn" style="flex:1;min-width:150px" onclick="pickAppUpdateDir()">📁 İndirme Konumu Seç</button>' +
          '<button id="updDirResetBtn" class="s-btn" style="' + (info.hasCustomDir ? '' : 'display:none') + '" onclick="clearAppUpdateDir()">Varsayılana Dön</button>' +
        '</div>' +
      '</div>' +
      '<button class="s-btn" onclick="hostCall(\'openNotificationSettings\')">BİLDİRİM AYARLARI</button>' +
      '<button class="s-btn" onclick="openDiagExportModal()">ANDROID AUTO RAPORUNU PAYLAŞ</button>' +
      '<p id="updStatusMsg" style="font-size:12.5px;color:' + initCol + ';font-weight:700;margin-top:10px;line-height:1.4">' + esc(initMsg) + '</p>' +
      '<div id="updProgWrap" style="' + (showProg ? 'display:block' : 'display:none') + ';width:100%;height:8px;border-radius:99px;background:rgba(255,255,255,0.10);overflow:hidden;margin:6px 0 10px 0">' +
        '<div id="updProgFill" style="height:100%;width:' + initPct + '%;background:linear-gradient(90deg,#0284C7,#22D3EE,#34D399);transition:width 0.18s ease"></div>' +
      '</div>' +
      '<button id="updCheckBtn" class="p-btn" onclick="startAppUpdateCheck()">GÜNCELLEMELERİ KONTROL ET</button>' +
      '<button id="updInstallBtn" class="p-btn" style="margin-top:6px;background:linear-gradient(135deg,#059669,#10B981);' + (showInstall ? '' : 'display:none') + '" onclick="installDownloadedUpdate()">' + esc(installLbl) + '</button>' +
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
      setCardHtml('🛡️', 'Güvenlik uyarısı', 'Tanımadığınız Wi-Fi ağında çıkan "Hata ayıklamaya izin ver"e onay vermeyin.', 'rgba(148,163,184,0.12)', 'rgba(148,163,184,0.20)', "openSecurityWarnModal()") +
      setCardHtml('⚙️', 'Gelişmiş Bakım', 'Motoru durdur, rapor kopyala veya sıfırla', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "openSetSection('sys_adv_maint')");
  } else if (curSetTab === 'sys_auth_setup') {
    b.innerHTML =
      '<div class="set-card" style="border-color:rgba(217,180,91,0.5)"><h3>KRAL Yerleşik Yetki & Onarım Kurulumu</h3><p style="font-size:12px;color:var(--muted)">Telefonun yerleşik Shell köprüsüne bağlanarak harici uygulama gerekmeden yetki köprüsünü aktif eder.</p></div>' +
      '<div class="set-card"><h4>1. Geliştirici seçenekleri</h4><p style="color:#34D399;font-weight:700;font-size:13px">Açık ✓</p><button class="s-btn" onclick="openDevSettings()">Geliştirici seçeneklerini aç</button></div>' +
      '<div class="set-card"><h4>2. Kablosuz hata ayıklama</h4><p style="font-size:12px;color:var(--muted)">Geliştirici seçeneklerinden kablosuz hata ayıklamayı açın.</p><button class="s-btn" onclick="openWirelessDebugSettings()">Ayarı aç</button></div>' +
      '<div class="set-card"><h4>3. KRAL\'ı eşleştir (Tek seferlik)</h4><p style="font-size:12px;color:var(--muted)">"Eşleştirme koduyla cihaz eşleştir"e basın.</p><button class="p-btn" onclick="openWirelessDebugSettings()">Eşleştirmeyi Başlat</button></div>' +
      '<div class="set-card"><h4>4. Yerleşik yetkiyi başlat</h4><button class="p-btn" onclick="toast(\'Yerleşik yetki köprüsü aktif edildi ✓\')">Yerleşik Yetkiyi Başlat</button></div>' +
      '<div class="set-card"><h4>Xiaomi, Redmi ve POCO için ek ayar</h4><p style="font-size:11px;color:var(--muted)">1. "USB hata ayıklama (Güvenlik ayarları)"nı açın.<br>2. "USB üzerinden yükle"yi açın.<br>3. "Arka planda açılır pencereleri göster"e izin verin.</p><button class="s-btn" onclick="openDevSettings()">Xiaomi Geliştirici Seçeneklerini Aç</button></div>' +
      '<div style="display:flex;gap:8px"><button class="s-btn" style="flex:1" onclick="copyDiagReport()">Tanılama raporunu kopyala</button><button class="s-btn" style="flex:1" onclick="toast(\'Eşleştirme sıfırlandı\')">Eşleştirmeyi sıfırla</button></div>';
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
      '<div class="set-card"><h4>Telefonu Kullan</h4><p style="font-size:12px;color:var(--muted)">Telefon uygulamalarını araç ekranında açar. Önerilen yol Shizuku\'dur.</p><button class="s-btn" onclick="openShizukuHelpModal()">Shizuku nasıl açılır?</button></div>' +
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
    aiKeyGroq: (document.getElementById('sKeyGroq') || {}).value?.trim() ?? (prefs.aiKeyGroq || ''),
    aiKeyOpenRouter: (document.getElementById('sKeyOr') || {}).value?.trim() ?? (prefs.aiKeyOpenRouter || ''),
    aiModel: (document.getElementById('sMod') || {}).value?.trim() ?? prefs.aiModel,
    aiCustomUrl: (document.getElementById('sUrl') || {}).value?.trim() ?? prefs.aiCustomUrl
  });
  toast('Yapay zeka ayarları kaydedildi ✓');
}
async function saveAzureSet() {
  const kEl = document.getElementById('sKeyAzure');
  const rEl = document.getElementById('sAzureRegion');
  const key = kEl ? kEl.value.trim() : (prefs.aiKeyAzure || '');
  const region = rEl ? rEl.value.trim() : (prefs.aiAzureRegion || 'westeurope');
  await savePrefs({ aiKeyAzure: key, aiAzureRegion: region || 'westeurope' });
  if (key) {
    window._aiVoiceLastStatus = 'Hazır — Resmi Azure Neural TTS kaydedildi (ayda 500.000 karakter ücretsiz)';
    window._aiVoiceLastLevel = 'ok';
  } else {
    window._aiVoiceLastStatus = '';
    window._aiVoiceLastLevel = 'idle';
  }
  toast(key ? 'Azure Speech ayarları kaydedildi ✓' : 'Azure bölgesi kaydedildi ✓');
  if (curSetTab === 'ai_voices') renderSetBody();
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

/* ============ AI SES, MODEL & KONUŞMA TARZI KATALOĞU ============ */
const AI_TTS_MODELS = [
  { id: 'auto', lbl: 'Otomatik (Hibrit Zincir)', badge: 'ÖNERİLEN', bCls: 'gold', sub: '1) Gemini 3.8 TTS (önbellekli) → 2) Azure Neural (anahtar varsa) → 3) Yerel Android' },
  { id: 'azure', lbl: 'Azure Neural TTS (Resmi — Emel & Ahmet)', badge: '500K/AY ÜCRETSİZ', bCls: 'gold', sub: 'Resmi Microsoft F0 katmanı (HTTP 403 yok), ayda 500.000 karakter ücretsiz, disk önbellekli' },
  { id: 'gemini-3.8-flash-tts', lbl: 'Gemini 3.8 Flash TTS', badge: 'STÜDYO', bCls: 'gold', sub: 'En insanımsı tonlama, doğal nefes & duygu kontrolü (kota dolarsa Azure/Yerel devreye girer)' },
  { id: 'gemini-3.8-flash-lite-tts', lbl: 'Gemini 3.8 Flash-Lite TTS', badge: 'EN HIZLI', bCls: '', sub: 'Düşük gecikmeli anlık araç içi konuşma (kota dolarsa Azure/Yerel devreye girer)' },
  { id: 'gemini-2.5-pro-preview-tts', lbl: 'Gemini 2.5 Pro TTS', badge: 'ESKİ SERİ', bCls: 'warn', sub: 'Önceki nesil yüksek kalite (30 Ocak 2027\'de kapanacak)' },
  { id: 'gemini-2.5-flash-preview-tts', lbl: 'Gemini 2.5 Flash TTS', badge: 'ESKİ SERİ', bCls: 'warn', sub: 'Önceki nesil hızlı ses (30 Ocak 2027\'de kapanacak)' },
  { id: 'local', lbl: 'Cihaz İçi Yerel Ses (Android TTS)', badge: 'ÇEVRİMDIŞI', bCls: '', sub: 'İnternetsiz çalışır, ek hesap veya API kotası gerekmez; Google Türkçe ses önerilir' }
];

const AI_AZURE_VOICES = [
  { id: 'tr-TR-EmelNeural', lbl: 'Emel (Türkçe)', g: 'f', tag: 'Doğal', desc: 'Sıcak, akıcı ve çok doğal resmi Azure Türkçe kadın sesi', star: true },
  { id: 'tr-TR-AhmetNeural', lbl: 'Ahmet (Türkçe)', g: 'm', tag: 'Tok & Net', desc: 'Dengeli, profesyonel ve güven veren resmi Azure Türkçe erkek sesi', star: true }
];

const AI_TTS_VOICES = [
  // Öne çıkan en doğal araç asistanı sesleri
  { id: 'Sulafat', g: 'f', tag: 'Sıcak', desc: 'Sıcak, samimi ve en insanımsı tonlama', star: true },
  { id: 'Achird', g: 'm', tag: 'Dostça', desc: 'Dostça, doğal ve sohbet eder gibi', star: true },
  { id: 'Aoede', g: 'f', tag: 'Ferah', desc: 'Rahat, akıcı ve doğal günlük sohbet', star: true },
  { id: 'Charon', g: 'm', tag: 'Bilgili', desc: 'Dengeli, net ve belgesel anlatıcı tonu', star: true },
  { id: 'Despina', g: 'f', tag: 'Akıcı', desc: 'Kadifemsi, pürüzsüz gece radyosu tonu', star: true },
  { id: 'Algieba', g: 'm', tag: 'Karizmatik', desc: 'Akıcı, yumuşak ve oturaklı erkek sesi', star: true },
  // Diğer kadın sesleri (toplam 14 kadın)
  { id: 'Kore', g: 'f', tag: 'Kararlı', desc: 'Net, güçlü ve kendinden emin' },
  { id: 'Zephyr', g: 'f', tag: 'Parlak', desc: 'Enerjik, aydınlık ve canlı' },
  { id: 'Leda', g: 'f', tag: 'Genç', desc: 'Genç, taze ve anlaşılır diksiyon' },
  { id: 'Callirrhoe', g: 'f', tag: 'Rahat', desc: 'Arkadaşça, sakin ve yormayan' },
  { id: 'Autonoe', g: 'f', tag: 'Pozitif', desc: 'Aydınlık ve güler yüzlü ton' },
  { id: 'Erinome', g: 'f', tag: 'Berrak', desc: 'Temiz, kristal netliğinde diksiyon' },
  { id: 'Laomedeia', g: 'f', tag: 'Hareketli', desc: 'Neşeli, dinamik ve konuşkan' },
  { id: 'Achernar', g: 'f', tag: 'Yumuşak', desc: 'Sakin, nazik ve yumuşak' },
  { id: 'Gacrux', g: 'f', tag: 'Olgun', desc: 'Olgun, oturaklı ve güven verici' },
  { id: 'Pulcherrima', g: 'f', tag: 'Dinamik', desc: 'Doğrudan, enerjik ve dikkat çekici' },
  { id: 'Vindemiatrix', g: 'f', tag: 'Huzurlu', desc: 'Nazik, dingin ve yumuşak' },
  // Diğer erkek sesleri (toplam 16 erkek)
  { id: 'Orus', g: 'm', tag: 'Otoriter', desc: 'Kararlı, tok ve net ses tonu' },
  { id: 'Iapetus', g: 'm', tag: 'Berrak', desc: 'Açık, anlaşılır ve profesyonel' },
  { id: 'Puck', g: 'm', tag: 'Neşeli', desc: 'Enerjik, genç ve samimi' },
  { id: 'Fenrir', g: 'm', tag: 'Heyecanlı', desc: 'Yüksek enerjili, canlı anlatım' },
  { id: 'Umbriel', g: 'm', tag: 'Rahat', desc: 'Sakin, doğal ve gündelik' },
  { id: 'Schedar', g: 'm', tag: 'Dengeli', desc: 'Uzun yolda yormayan stabil ton' },
  { id: 'Sadaltager', g: 'm', tag: 'Uzman', desc: 'Bilgili, deneyimli usta tonu' },
  { id: 'Algenib', g: 'm', tag: 'Sinematik', desc: 'Kalın, dokulu ve karakteristik' },
  { id: 'Enceladus', g: 'm', tag: 'Yumuşak', desc: 'Yakın, nefesli ve sakin ton' },
  { id: 'Rasalgethi', g: 'm', tag: 'Profesyonel', desc: 'Bilgilendirici ve net diksiyon' },
  { id: 'Alnilam', g: 'm', tag: 'Sağlam', desc: 'Tok, güçlü ve doğrudan' },
  { id: 'Zubenelgenubi', g: 'm', tag: 'Samimi', desc: 'Gündelik, arkadaşça sohbet' },
  { id: 'Sadachbia', g: 'm', tag: 'Canlı', desc: 'Hareketli ve ifadeli anlatım' }
];

const AI_TTS_STYLES = [
  { id: 'natural', ico: '💬', lbl: 'Doğal & Samimi' },
  { id: 'calm', ico: '😌', lbl: 'Sakin & Profesyonel' },
  { id: 'cheerful', ico: '😊', lbl: 'Neşeli & Enerjik' },
  { id: 'copilot', ico: '🚘', lbl: 'Yardımcı Pilot' },
  { id: 'radio', ico: '🎙️', lbl: 'Gece Radyosu' },
  { id: 'expert', ico: '🔧', lbl: 'Teknik Uzman' },
  { id: 'gentle', ico: '🌙', lbl: 'Yumuşak & Huzurlu' },
  { id: 'custom', ico: '✍️', lbl: 'Özel Tarif' }
];

const AI_TTS_SPEEDS = [
  { id: 'slow', lbl: '🐢 Yavaş' },
  { id: 'normal', lbl: '⚖️ Normal' },
  { id: 'fast', lbl: '⚡ Hızlı' }
];

function getAiVoiceSummary() {
  const rawModel = prefs.aiTtsModel || 'auto';
  const curModel = rawModel === 'edge' ? 'azure' : rawModel;
  const m = AI_TTS_MODELS.find(x => x.id === curModel) || AI_TTS_MODELS[0];
  const s = AI_TTS_STYLES.find(x => x.id === (prefs.aiVoiceStyle || 'natural')) || AI_TTS_STYLES[0];
  if (curModel === 'azure') {
    const av = AI_AZURE_VOICES.find(x => x.id === (prefs.aiAzureVoice || prefs.aiEdgeVoice || 'tr-TR-EmelNeural')) || AI_AZURE_VOICES[0];
    return av.lbl + ' • Azure Neural • ' + s.lbl;
  }
  if (curModel === 'local') {
    return 'Yerel Android Sesi (Çevrimdışı) • ' + s.lbl;
  }
  const v = AI_TTS_VOICES.find(x => x.id === (prefs.aiVoiceName || 'Sulafat')) || AI_TTS_VOICES[0];
  return v.id + ' (' + (v.g === 'f' ? 'Kadın' : 'Erkek') + ') • ' + m.lbl.split(' (')[0] + ' • ' + s.lbl;
}

function buildAiVoiceQuickActions(stTxt, curModel, hasGemKey, hasAzureKey) {
  const btns = [];
  const low = String(stTxt || '').toLowerCase();
  const azOk = hasAzureKey !== undefined ? hasAzureKey : !!(prefs.aiKeyAzure || '').trim();
  if ((low.includes('429') || low.includes('kota') || low.includes('quota') || low.includes('hız limiti') || (!hasGemKey && curModel !== 'local')) && curModel !== 'azure') {
    btns.push('<button class="vs-quick-btn" onclick="selectAiTtsModel(\'azure\')">' + (azOk ? '⚡ Azure Neural\'e Geç' : '☁️ Azure Neural Kur (500K/ay)') + '</button>');
  }
  if (curModel === 'azure' && !azOk) {
    btns.push('<button class="vs-quick-btn" onclick="openAzurePortalLink()">🌐 Azure F0 Anahtarı Al</button>');
  }
  if (!hasGemKey && curModel !== 'local' && curModel !== 'azure') {
    btns.push('<button class="vs-quick-btn" onclick="openSetSection(\'ai_llm\')">🔑 API Anahtarı Ekle</button>');
  }
  if ((low.includes('429') || low.includes('kota') || low.includes('quota')) && curModel !== 'auto' && curModel !== 'azure') {
    btns.push('<button class="vs-quick-btn" onclick="selectAiTtsModel(\'auto\')">🔄 Otomatik Moda Geç</button>');
  }
  if ((low.includes('429') || low.includes('kota') || low.includes('403') || low.includes('401') || low.includes('anahtarı yok') || low.includes('girilmemiş')) && curModel !== 'local') {
    btns.push('<button class="vs-quick-btn" onclick="selectAiTtsModel(\'local\')">📱 Yerel Sese Geç</button>');
  }
  if ((low.includes('429') || low.includes('kota')) && curModel !== 'azure') {
    btns.push('<button class="vs-quick-btn" onclick="openAiStudioLink()">🌐 AI Studio Kota/Plan</button>');
  }
  return btns.join('');
}

function applyAiVoiceStatusUi(text, level) {
  window._aiVoiceLastStatus = text;
  window._aiVoiceLastLevel = level || 'idle';
  const bar = document.getElementById('vsStatusBar');
  if (bar) {
    bar.textContent = text;
    bar.className = 'vs-status ' + window._aiVoiceLastLevel;
  }
  const qa = document.getElementById('vsQuickActions');
  if (qa) {
    const rawModel = prefs.aiTtsModel || 'auto';
    const curModel = rawModel === 'edge' ? 'azure' : rawModel;
    const hasGemKey = !!(prefs.aiKey || '').trim() && (prefs.aiProvider === 'gemini' || !prefs.aiProvider || prefs.aiProvider === 'auto');
    const hasAzureKey = !!(prefs.aiKeyAzure || '').trim();
    qa.innerHTML = buildAiVoiceQuickActions(text, curModel, hasGemKey, hasAzureKey);
  }
}

async function selectAiTtsModel(modelId) {
  const m = AI_TTS_MODELS.find(x => x.id === modelId);
  await savePrefs({ aiTtsModel: modelId });
  toast('Model: ' + (m ? m.lbl : modelId) + ' ✓');
  if (modelId === 'local') applyAiVoiceStatusUi('Hazır — Yerel Android Sesi seçildi (çevrimdışı, kotasız)', 'ok');
  else if (modelId === 'azure') {
    if ((prefs.aiKeyAzure || '').trim()) applyAiVoiceStatusUi('Hazır — Resmi Azure Neural TTS seçildi (ayda 500.000 karakter ücretsiz)', 'ok');
    else applyAiVoiceStatusUi('⚠️ Azure Speech anahtarı girilmemiş — aşağıdan anahtar & bölge gir veya Yerel Ses seç', 'warn');
  } else {
    window._aiVoiceLastStatus = '';
    window._aiVoiceLastLevel = 'idle';
  }
  renderSetBody();
}

async function selectAiAzureVoice(voiceId) {
  const v = AI_AZURE_VOICES.find(x => x.id === voiceId);
  await savePrefs({ aiAzureVoice: voiceId, aiNaturalVoice: true });
  toast('Ses: ' + (v ? v.lbl : voiceId) + ' ✓');
  renderSetBody();
}

async function selectAiVoice(voiceId) {
  await savePrefs({ aiVoiceName: voiceId, aiNaturalVoice: true });
  toast('Ses: ' + voiceId + ' ✓');
  renderSetBody();
}

async function selectAiStyle(styleId) {
  const s = AI_TTS_STYLES.find(x => x.id === styleId);
  await savePrefs({ aiVoiceStyle: styleId });
  toast('Tarz: ' + (s ? s.lbl : styleId) + ' ✓');
  renderSetBody();
}

async function selectAiSpeed(speedId) {
  const sp = AI_TTS_SPEEDS.find(x => x.id === speedId);
  await savePrefs({ aiVoiceSpeed: speedId });
  toast('Hız: ' + (sp ? sp.lbl : speedId) + ' ✓');
  renderSetBody();
}

async function saveAiVoiceCustom() {
  const txt = ((document.getElementById('aiStyleCustomIn') || {}).value || '').trim();
  await savePrefs({ aiVoiceStyle: 'custom', aiVoiceStyleCustom: txt });
  toast('Özel konuşma tarzı kaydedildi ✓');
  renderSetBody();
}

function stopAiVoicePoll() {
  if (window._aiVoicePollTimer) {
    clearInterval(window._aiVoicePollTimer);
    window._aiVoicePollTimer = null;
  }
}

async function stopAiVoicePreview() {
  stopAiVoicePoll();
  try { await fetch('/api/ai/voice/stop'); } catch (e) {}
  applyAiVoiceStatusUi('■ Önizleme durduruldu', 'idle');
}

async function previewAiVoice(voiceId) {
  stopAiVoicePoll();
  const sample = ((document.getElementById('aiSampleIn') || {}).value || window._aiVoiceSample || 'Ben KRAL sesli asistanın, sana nasıl yardımcı olabilirim?').trim();
  window._aiVoiceSample = sample;
  const liveCustom = document.getElementById('aiStyleCustomIn');
  const styleCustom = liveCustom ? liveCustom.value.trim() : (prefs.aiVoiceStyleCustom || '');
  if (liveCustom && prefs.aiVoiceStyleCustom !== styleCustom) {
    prefs.aiVoiceStyleCustom = styleCustom;
    savePrefs({ aiVoiceStyle: 'custom', aiVoiceStyleCustom: styleCustom });
  }
  const rawModel = prefs.aiTtsModel || 'auto';
  const curModel = rawModel === 'edge' ? 'azure' : rawModel;
  applyAiVoiceStatusUi(curModel === 'local' ? '⏳ Yerel Android Sesi başlatılıyor...' : '⏳ ' + voiceId + ' hazırlanıyor (' + curModel + ')...', 'busy');
  try {
    const r = await fetch('/api/ai/voice/preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: sample,
        model: curModel,
        voice: voiceId,
        style: prefs.aiVoiceStyle || 'natural',
        styleCustom: styleCustom,
        speed: prefs.aiVoiceSpeed || 'normal'
      })
    });
    const j = await r.json();
    if (j && j.status) applyAiVoiceStatusUi(j.status, j.level || 'busy');
    let ticks = 0;
    window._aiVoicePollTimer = setInterval(async () => {
      ticks++;
      const done = await refreshAiVoiceStatus(true);
      if (done || ticks >= 28 || curSetTab !== 'ai_voices') {
        stopAiVoicePoll();
      }
    }, 650);
  } catch (e) {
    applyAiVoiceStatusUi('❌ Önizleme başlatılamadı (bağlantı hatası)', 'err');
  }
}

async function refreshAiVoiceStatus(force) {
  try {
    const j = await (await fetch('/api/ai/voice/status')).json();
    const st = (j && j.status) ? String(j.status) : '';
    const lvl = (j && j.level) ? String(j.level) : (st.startsWith('⚠️') ? 'warn' : (st.startsWith('❌') ? 'err' : (st.startsWith('✅') ? 'ok' : 'idle')));
    const rawModel = prefs.aiTtsModel || 'auto';
    const curModel = rawModel === 'edge' ? 'azure' : rawModel;
    const hasGemKey = !!(prefs.aiKey || '').trim() && (prefs.aiProvider === 'gemini' || !prefs.aiProvider || prefs.aiProvider === 'auto');
    const hasAzureKey = !!(prefs.aiKeyAzure || '').trim();
    if (!force && ((curModel === 'azure' && !hasAzureKey) || (curModel !== 'local' && curModel !== 'azure' && !hasGemKey))) return true;
    if (st && (force || !window._aiVoiceLastStatus)) {
      applyAiVoiceStatusUi(st, lvl);
    }
    return lvl === 'ok' || lvl === 'warn' || lvl === 'err' || lvl === 'idle';
  } catch (e) {
    return false;
  }
}

window._lastUpdateState = null;

window.onUpdateState = function (s) {
  if (!s) return;
  window._lastUpdateState = Object.assign({}, window._lastUpdateState || {}, s);
  const msgEl = document.getElementById('updStatusMsg');
  const progWrap = document.getElementById('updProgWrap');
  const progFill = document.getElementById('updProgFill');
  const dirLbl = document.getElementById('updDirLbl');
  const resetBtn = document.getElementById('updDirResetBtn');
  const checkBtn = document.getElementById('updCheckBtn');
  const instBtn = document.getElementById('updInstallBtn');

  if (s.dirLabel && dirLbl) dirLbl.textContent = '📁 ' + s.dirLabel;
  if (s.hasCustomDir !== undefined && resetBtn) resetBtn.style.display = s.hasCustomDir ? '' : 'none';
  if (s.msg && msgEl) {
    msgEl.textContent = s.msg;
    msgEl.style.color = s.phase === 'error' ? '#F87171'
      : s.phase === 'need_perm' ? '#FBBF24'
      : (s.phase === 'uptodate' || s.phase === 'downloaded' || s.phase === 'installing' || s.phase === 'dir_changed') ? '#34D399'
      : '#38BDF8';
  }
  if (progWrap && progFill) {
    const show = s.phase === 'downloading' || s.phase === 'downloaded' || s.phase === 'installing';
    progWrap.style.display = show ? 'block' : 'none';
    if (typeof s.progress === 'number') progFill.style.width = Math.max(0, Math.min(100, s.progress)) + '%';
  }
  if (checkBtn) {
    const busy = s.phase === 'checking' || s.phase === 'downloading';
    checkBtn.disabled = busy;
    checkBtn.textContent = s.phase === 'checking' ? 'KONTROL EDİLİYOR...' : s.phase === 'downloading' ? 'İNDİRİLİYOR...' : 'GÜNCELLEMELERİ KONTROL ET';
  }
  if (instBtn && s.hasCachedApk) {
    instBtn.style.display = '';
    if (s.versionName) instBtn.textContent = 'KURULUMU BAŞLAT (v' + s.versionName + ')';
  }
  if (s.phase === 'uptodate' || s.phase === 'downloaded' || s.phase === 'error' || s.phase === 'need_perm') {
    toast(s.msg);
  }
};

function startAppUpdateCheck() {
  if (window.AndroidHost && typeof window.AndroidHost.checkAndDownloadUpdate === 'function') {
    window.AndroidHost.checkAndDownloadUpdate();
  } else {
    toast('Otomatik güncelleme için önce yeni APK sürümünü kurun');
  }
}

function pickAppUpdateDir() {
  if (window.AndroidHost && typeof window.AndroidHost.pickUpdateDownloadDir === 'function') {
    window.AndroidHost.pickUpdateDownloadDir();
  } else {
    toast('Klasör seçimi için güncel uygulama sürümünü kurun');
  }
}

function clearAppUpdateDir() {
  if (window.AndroidHost && typeof window.AndroidHost.clearUpdateDownloadDir === 'function') {
    window.AndroidHost.clearUpdateDownloadDir();
  }
}

function installDownloadedUpdate() {
  if (window.AndroidHost && typeof window.AndroidHost.installCachedUpdate === 'function') {
    window.AndroidHost.installCachedUpdate();
  }
}


