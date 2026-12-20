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

// Telefon vs Android Auto tespiti (Üst köşe spor kadranı telefonda gizler)
function applyClientMode() {
  const isPhone = new URLSearchParams(location.search).get('client') === 'phone' ||
    !!(window.AndroidHost && typeof window.AndroidHost.isPhoneApp === 'function' && window.AndroidHost.isPhoneApp());
  document.body.classList.toggle('client-phone', isPhone);
}

// ============ KADRAN & NFS UNDERGROUND ÖZELLEŞTİRME ============
const GAUGE_META = [
  { id: 0, name: 'MolaDrive', title: 'KRALDrive' },
  { id: 1, name: 'NFS Underground', title: 'UNDERGROUND' },
  { id: 2, name: 'Pro Street Carbon', title: 'PRO STREET' },
  { id: 3, name: 'JDM Drift', title: 'JDM DRIFT' },
  { id: 4, name: 'Analog VGT 1.5', title: 'KRAL VGT 1.5' }
];
const GAUGE_DEFAULTS = {
  0: { accent: '#38BDF8', needle: '#38BDF8', face: 'stealth', maxScale: 200, italic: false, showGear: false, showShift: false, showBars: false },
  1: { accent: '#00E5FF', needle: '#FF2424', face: 'glass',   maxScale: 260, italic: true,  showGear: true,  showShift: true,  showBars: true },
  2: { accent: '#FF7A00', needle: '#FF4500', face: 'carbon',  maxScale: 240, italic: true,  showGear: true,  showShift: true,  showBars: true },
  3: { accent: '#39FF14', needle: '#FF2E93', face: 'stealth', maxScale: 260, italic: true,  showGear: true,  showShift: true,  showBars: true },
  4: { accent: '#D9B45B', needle: '#EF4444', face: 'brushed', maxScale: 260, italic: false, showGear: false, showShift: false, showBars: false }
};
const GC_ACCENTS = [['#00E5FF', 'Cyan'], ['#FF7A00', 'Turuncu'], ['#39FF14', 'Neon Yeşil'], ['#FF2E93', 'Pembe'], ['#FF2424', 'Kırmızı'], ['#FFD700', 'Altın']];
const GC_NEEDLES = [['#FF2424', 'Kırmızı'], ['#FF7A00', 'Turuncu'], ['#FFFFFF', 'Beyaz'], ['#00E5FF', 'Cyan'], ['#39FF14', 'Yeşil'], ['#FF2E93', 'Pembe']];
const GC_FACES = [['carbon', 'Karbon'], ['brushed', 'Metal'], ['glass', 'Cam'], ['stealth', 'Stealth']];
const GC_MAX_SCALES = [180, 220, 260];

let gaugeStore = loadGaugeStore();
let spMode = gaugeStore.defaultMode !== undefined ? gaugeStore.defaultMode : 1;
let tripDist = 0.0, tripSec = 0, maxSpeedHit = 0, speedSum = 0, speedSamples = 0;
let lastTripTime = Date.now();
let gaugeDemoActive = false, gaugeDemoRaf = null, gaugeDemoStart = 0, gaugeDemoSpeed = 0;
let spSwipeBound = false;

function loadGaugeStore() {
  try {
    const raw = localStorage.getItem('kral_gauge_cfg');
    if (raw) { const p = JSON.parse(raw); if (p && typeof p === 'object') return p; }
  } catch (e) {}
  return { defaultMode: 1, modes: {} };
}
function saveGaugeStore() {
  const s = JSON.stringify(gaugeStore);
  try { localStorage.setItem('kral_gauge_cfg', s); } catch (e) {}
  if (typeof savePrefs === 'function') savePrefs({ gaugeCfg: s }).catch(() => {});
}
function syncGaugeStoreFromPrefs() {
  const p = jParse(prefs.gaugeCfg, null);
  if (p && typeof p === 'object') {
    gaugeStore = Object.assign({ defaultMode: 1, modes: {} }, p);
    try { localStorage.setItem('kral_gauge_cfg', JSON.stringify(gaugeStore)); } catch (e) {}
    if (typeof gaugeStore.defaultMode === 'number') spMode = gaugeStore.defaultMode;
  }
}
function getGaugeCfg(m) {
  return Object.assign({}, GAUGE_DEFAULTS[m] || GAUGE_DEFAULTS[1], (gaugeStore.modes && gaugeStore.modes[m]) || {});
}
function setGaugeOpt(k, v) {
  if (!gaugeStore.modes) gaugeStore.modes = {};
  if (!gaugeStore.modes[spMode]) gaugeStore.modes[spMode] = {};
  gaugeStore.modes[spMode][k] = v;
  saveGaugeStore();
  applyGaugeThemeVars(getGaugeCfg(spMode));
  if (spMode >= 1 && spMode <= 3) buildNfsSvg(spMode, true);
  if (spMode === 4) buildSpeedoSvg(true);
  renderGaugeCustomDrawer();
  updateSpeedoUi();
}
function toggleGaugeOpt(k) { setGaugeOpt(k, !getGaugeCfg(spMode)[k]); }
function resetCurrentGaugeCfg() {
  if (gaugeStore.modes) delete gaugeStore.modes[spMode];
  saveGaugeStore();
  applyGaugeThemeVars(getGaugeCfg(spMode));
  if (spMode >= 1 && spMode <= 3) buildNfsSvg(spMode, true);
  if (spMode === 4) buildSpeedoSvg(true);
  renderGaugeCustomDrawer();
  updateSpeedoUi();
  toast('Kadran varsayılanına sıfırlandı');
}
function saveGaugeAsDefault() {
  gaugeStore.defaultMode = spMode;
  saveGaugeStore();
  toast('⭐ ' + (GAUGE_META[spMode]?.name || 'Kadran') + ' varsayılan yapıldı');
}
function hexToRgba(hex, a) {
  const h = (hex || '#00E5FF').replace('#', '');
  return 'rgba(' + (parseInt(h.slice(0, 2), 16) || 0) + ',' + (parseInt(h.slice(2, 4), 16) || 229) + ',' + (parseInt(h.slice(4, 6), 16) || 255) + ',' + a + ')';
}
function applyGaugeThemeVars(cfg) {
  const ov = document.getElementById('speedoOverlay'); if (!ov) return;
  ov.style.setProperty('--nfs-accent', cfg.accent);
  ov.style.setProperty('--nfs-glow', hexToRgba(cfg.accent, 0.48));
  const sc = document.getElementById('spBarScale');
  if (sc) {
    const mx = cfg.maxScale || 260;
    sc.innerHTML = '<span>0</span><span>' + Math.round(mx / 3) + '</span><span>' + Math.round((mx * 2) / 3) + '</span><span>' + mx + '</span>';
  }
}

const DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const EQ_FREQ = ['31', '62', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'];

// Varsayılan pasif (gizli) kartlar — kalem (✏️) düzenleme ekranından aktif edilir
const DEFAULT_HIDDEN = ['netflix', 'disney', 'prime', 'tabii', 'exxen', 'max', 'mirror', 'phoneapps'];

const TR_RADIOS_FALLBACK = [
  { id: 'powerturk', name: 'PowerTürk', sub: 'Türkçe Pop', builtin: true },
  { id: 'kralpop', name: 'Kral Pop', sub: 'Pop Müzik', builtin: true },
  { id: 'kralfm', name: 'Kral FM', sub: 'Arabesk / Damar', builtin: true },
  { id: 'metrofm', name: 'Metro FM', sub: 'Yabancı Hit', builtin: true },
  { id: 'joyturk', name: 'JoyTürk', sub: 'Türkçe Slow', builtin: true },
  { id: 'joyfm', name: 'Joy FM', sub: 'Yabancı Slow', builtin: true },
  { id: 'superfm', name: 'Süper FM', sub: 'Türkçe Pop', builtin: true },
  { id: 'slowturk', name: 'Slow Türk', sub: 'Romantik / Slow', builtin: true },
  { id: 'bestfm', name: 'Best FM', sub: 'Haber / Müzik', builtin: true },
  { id: 'showradyo', name: 'Show Radyo', sub: 'Türkçe Pop', builtin: true },
  { id: 'radyod', name: 'Radyo D', sub: 'Pop & Sohbet', builtin: true },
  { id: 'alemfm', name: 'Alem FM', sub: 'Eğlence / Pop', builtin: true },
  { id: 'palstation', name: 'Pal Station', sub: 'Dance / Hit', builtin: true },
  { id: 'numberone', name: 'Number One', sub: 'Yabancı Pop', builtin: true },
  { id: 'trtfm', name: 'TRT FM', sub: 'Ulusal / Pop', builtin: true }
];

const TV_BADGES = {
  'trt 1': { bg: '#E50914', txt: 'TRT 1' }, 'atv': { bg: '#EA580C', txt: 'atv' },
  'kanal d': { bg: '#0284C7', txt: 'KANAL D' }, 'show tv': { bg: 'linear-gradient(135deg,#E11D48,#F59E0B,#10B981)', txt: 'SHOW' },
  'star tv': { bg: '#DC2626', txt: 'STAR' }, 'tv8': { bg: '#475569', txt: 'TV8' },
  'now': { bg: '#F97316', txt: 'NOW' }, 'fox': { bg: '#F97316', txt: 'NOW' },
  'habertürk': { bg: '#B91C1C', txt: 'HT' }, 'ntv': { bg: '#0284C7', txt: 'NTV' },
  'cnn türk': { bg: '#DC2626', txt: 'CNN' }, 'trt spor': { bg: '#0D9488', txt: 'TRT SPOR' },
  'a spor': { bg: '#06B6D4', txt: 'A SPOR' }, 'halk tv': { bg: '#DC2626', txt: 'HALK' },
  'sözcü tv': { bg: '#E11D48', txt: 'SZC' }
};

const BASE_CARDS = [
  { id: 'getz', ico: '🚗', ttl: 'Getz', sub: 'OBD2, VGT Test ve Arıza', tint: 'rgba(16,185,129,0.22)', badge: 'rgba(16,185,129,0.25)' },
  { id: 'tv', ico: '📺', ttl: 'TV', sub: 'Canlı TV ve IPTV', tint: 'rgba(217,180,91,0.20)', badge: 'rgba(217,180,91,0.24)' },
  { id: 'youtube', ico: '▶', ttl: 'YouTube', sub: 'Video izle', tint: 'rgba(220,38,38,0.20)', badge: 'rgba(220,38,38,0.26)' },
  { id: 'ytmusic', ico: '🎵', ttl: 'YT Müzik', sub: 'music.youtube.com', url: 'https://music.youtube.com', tint: 'rgba(234,88,12,0.22)', badge: 'rgba(234,88,12,0.26)' },
  { id: 'radio', ico: '📻', ttl: 'Radyo', sub: 'İnternet Radyoları', tint: 'rgba(20,184,166,0.20)', badge: 'rgba(20,184,166,0.24)' },
  { id: 'media', ico: '🎬', ttl: 'Medya', sub: 'Telefondaki video ve müzikler', tint: 'rgba(139,92,246,0.20)', badge: 'rgba(139,92,246,0.25)' },
  { id: 'web', ico: '🌐', ttl: 'Web', sub: 'Tarayıcı ve Medya', tint: 'rgba(14,165,233,0.18)', badge: 'rgba(14,165,233,0.24)' },
  { id: 'tod', brand: 'TOD', bCls: 'brand-tod', sub: 'todtv.com.tr', url: 'https://www.todtv.com.tr', tint: 'rgba(0,229,176,0.16)' },
  { id: 'nav', ico: '🧭', ttl: 'Yol Tarifi', sub: 'Ev, iş ve kayıtlı yerler', tint: 'rgba(34,197,94,0.18)', badge: 'rgba(34,197,94,0.24)' },
  { id: 'park', ico: '🅿️', ttl: 'Arabam nerede?', sub: 'Park yeri kaydı & rota', tint: 'rgba(16,185,129,0.16)', badge: 'rgba(16,185,129,0.22)' },
  { id: 'favorites', ico: '♥', ttl: 'Favoriler', sub: 'Kaydettiğin kanallar', tint: 'rgba(217,180,91,0.15)', badge: 'rgba(255,255,255,0.12)' },
  { id: 'mirror', ico: '📲', ttl: 'Ekran Yansıtma', sub: 'Telefon ekranını araçta göster', tint: 'rgba(14,165,233,0.18)', badge: 'rgba(14,165,233,0.26)' },
  { id: 'phoneapps', ico: '📱', ttl: 'Telefon Uygulamaları', sub: 'Yüklü uygulamaları kullan', tint: 'rgba(168,85,247,0.18)', badge: 'rgba(168,85,247,0.26)' },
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
  const t = document.getElementById('toast'); if (!t) return;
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
  return { '0,75x': 0.75, '1x (normal)': 1, '1,25x': 1.25, '1,5x': 1.5, '1,75x': 1.75, '2x': 2, '3x': 3 }[s] || 1;
}
function openBrandUrl(url) {
  if (window.AndroidHost && window.AndroidHost.openExternalWeb) window.AndroidHost.openExternalWeb(url);
  else location.href = url;
}
function getHiddenIds() {
  const arr = jParse(prefs.dashHidden, []);
  if (!arr.includes('__init__')) return DEFAULT_HIDDEN.slice();
  const out = arr.filter(x => x !== '__init__' && x !== '__v2_mirror__');
  // Daha önce kayıtlı düzen varsa bile mirror & phoneapps varsayılan olarak pasif başlar
  if (!arr.includes('__v2_mirror__')) {
    if (!out.includes('mirror')) out.push('mirror');
    if (!out.includes('phoneapps')) out.push('phoneapps');
  }
  return out;
}

function updateClock() {
  const d = new Date();
  const t = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  document.getElementById('clockTxt').textContent = t;
  document.getElementById('spClock').textContent = t;
  document.getElementById('fpClock').textContent = t;
  const h = d.getHours();
  document.getElementById('greetTxt').textContent = h >= 5 && h < 12 ? 'Günaydın' : h >= 12 && h < 18 ? 'İyi günler' : h >= 18 && h < 23 ? 'İyi akşamlar' : 'İyi geceler';
  document.getElementById('hdrSub').textContent = d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + DAYS[d.getDay()] + (st.radioPlaying && st.activeRadioName ? ' • Şimdi: ' + st.activeRadioName : '');
  if (typeof eGet === 'function') {
    const show = eGet('hdrInfo', true);
    document.getElementById('hdrGreetBox').style.visibility = show ? 'visible' : 'hidden';
    document.getElementById('clockTxt').style.visibility = show ? 'visible' : 'hidden';
  }
}

async function loadPrefs() {
  try {
    prefs = await (await fetch('/api/prefs/get')).json();
    syncGaugeStoreFromPrefs();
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
  toggleFavItem({ id: st.activeRadioId, name: st.activeRadioName, type: st.activeMediaType || 'radio', url: st.activeMediaUrl || '', logo: st.activeMediaLogo || '', builtin: !st.activeMediaUrl });
}
function getShortcuts() { return jParse(prefs.shortcuts, []); }

window.kokpitBack = function () {
  const drw = document.getElementById('spCustomDrawer');
  if (drw && drw.classList.contains('show')) { closeGaugeCustom(); return true; }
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
  if (v === 'mirror') return openMirrorModal();
  if (v === 'phoneapps') return openSettings('car_apps');
  if (v === 'eq') return openSettings('eq');
  if (v === 'settings') return openSettings('menu');
  if (v === 'ytmusic') return openBrandUrl('https://music.youtube.com');

  if (v !== 'tv') { tvPlayingUi = false; tvFull = false; destroyTvHls(); }

  curView = v; editDash = false;
  document.getElementById('btnEditDash').classList.remove('on');
  document.getElementById('btnEditDash').textContent = '✏️';
  document.getElementById('rail').classList.toggle('show', v !== 'home');

  const showPoi = (v === 'home') && (typeof eGet !== 'function' || eGet('showPoiBar', true));
  document.getElementById('poiBar').style.display = showPoi ? 'grid' : 'none';

  const titles = { home: 'Ana ekran', getz: 'Getz 1.5 VGT • OBD2', tv: 'Canlı TV & IPTV', radio: 'Radyo', youtube: 'YouTube', media: 'Telefon Medyası', web: 'Web Tarayıcı', favorites: 'Favoriler', settings: 'Ayarlar' };
  document.getElementById('botTitle').textContent = titles[v] || 'KRAL';

  if (v === 'home') renderHome();
  else if (v === 'getz') renderGetz();
  else if (v === 'tv') renderTvView();
  else if (v === 'radio') renderRadioView();
  else if (v === 'youtube') renderYtView(false);
  else if (v === 'media') renderMediaView();
  else if (v === 'web') renderWebView('');
  else if (v === 'favorites') renderFavorites();
  syncDockUi();
}
function openSettings(sec) {
  tvPlayingUi = false; tvFull = false; destroyTvHls();
  curView = 'settings';
  curSetTab = (!sec || sec === 'ui') ? 'menu' : sec;
  document.getElementById('rail').classList.add('show');
  document.getElementById('poiBar').style.display = 'none';
  if (typeof renderSettings === 'function') renderSettings();
  syncDockUi();
}

/* ============ EKRAN YANSITMA MODALI ============ */
function openMirrorModal() {
  showModal(
    '<h3>📲 Ekran Yansıtma</h3>' +
    '<p style="font-size:12px;color:var(--muted);line-height:1.4">Ekran yansıtma, Android Auto / Fermata Fork &amp; Mirror köprüsüyle çalışır. Aşağıdan izinleri ve bağlantı ayarlarını açabilirsiniz.</p>' +
    '<button class="m-opt sel" onclick="closeModal();hostCall(\'openOverlaySettings\')">🪟 Üstte Gösterme İzni</button>' +
    '<button class="m-opt" onclick="closeModal();openSettings(\'sys_auth_setup\')">⚡ Yerleşik Yetki &amp; Kurulum</button>' +
    '<button class="m-opt" onclick="closeModal();hostCall(\'openAndroidAutoSettings\')">🚗 Android Auto Ayarları</button>' +
    '<button class="m-opt" onclick="copyUrl()">🔗 Yerel Adresi Kopyala (8765)</button>' +
    '<button class="s-btn" onclick="closeModal()">Kapat</button>'
  );
}

/* ============ GETZ 1.5 CRDi VGT • OBD2 MODÜLÜ ============ */
function obdNum(v, fb) { const n = Number(v); return isFinite(n) ? n : fb; }
function renderGetz() {
  const connected = !!(st.obdStatus && st.obdStatus.includes('Bağlı'));
  document.getElementById('viewBox').innerHTML = `
    <div class="sub-hdr">
      <button class="back-btn" onclick="goView('home')">←</button>
      <div class="sub-ttl">Getz 1.5 CRDi VGT <small id="gzStatus" style="font-size:12px;font-weight:700;color:${connected ? '#34D399' : '#FBBF24'}">• ${esc(st.obdStatus || 'Bağlı değil')}</small></div>
      <button class="p-btn" style="background:#0284C7;color:#fff" onclick="openSpeedo()">🏎️ Spor Kadran</button>
      <button class="s-btn" onclick="obdActionReconnect()">🔌 Bağlan</button>
    </div>

    <div class="obd-grid">
      <div class="obd-card" id="gzC_spd"><span class="obd-lbl">HIZ</span><div class="obd-val"><span id="gzV_spd">0</span> <small>km/s</small></div><div class="bar-bg"><div id="gzB_spd" class="bar-f" style="background:#38BDF8"></div></div></div>
      <div class="obd-card" id="gzC_rpm"><span class="obd-lbl">DEVİR</span><div class="obd-val"><span id="gzV_rpm">0</span> <small>RPM</small></div><div class="bar-bg"><div id="gzB_rpm" class="bar-f" style="background:#A78BFA"></div></div></div>
      <div class="obd-card" id="gzC_tmp"><span class="obd-lbl">SU SICAKLIĞI</span><div class="obd-val"><span id="gzV_tmp">--</span> <small>°C</small></div><div class="bar-bg"><div id="gzB_tmp" class="bar-f"></div></div></div>
      <div class="obd-card" id="gzC_map"><span class="obd-lbl">TURBO MAP</span><div class="obd-val"><span id="gzV_map">--</span> <small>bar</small></div><div class="bar-bg"><div id="gzB_map" class="bar-f" style="background:#00E5FF"></div></div></div>
      <div class="obd-card" id="gzC_rail"><span class="obd-lbl">YAKIT RAYI</span><div class="obd-val"><span id="gzV_rail">--</span> <small>bar</small></div><div class="bar-bg"><div id="gzB_rail" class="bar-f" style="background:#FACC15"></div></div></div>
      <div class="obd-card" id="gzC_maf"><span class="obd-lbl">HAVA AKIŞ (MAF)</span><div class="obd-val"><span id="gzV_maf">--</span> <small>g/s</small></div><div class="bar-bg"><div id="gzB_maf" class="bar-f" style="background:#2DD4BF"></div></div></div>
      <div class="obd-card" id="gzC_volt"><span class="obd-lbl">AKÜ VOLTAJI</span><div class="obd-val"><span id="gzV_volt">--</span> <small>V</small></div><div class="bar-bg"><div id="gzB_volt" class="bar-f" style="background:#34D399"></div></div></div>
      <div class="obd-card" id="gzC_load"><span class="obd-lbl">MOTOR YÜKÜ</span><div class="obd-val"><span id="gzV_load">--</span> <small>%</small></div><div class="bar-bg"><div id="gzB_load" class="bar-f" style="background:#FB923C"></div></div></div>
    </div>

    <div class="set-card">
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="p-btn" style="background:#059669;color:#fff" onclick="obdActionScan()">📡 Arıza Tara</button>
        <button id="gzClearBtn" class="s-btn red" onclick="obdActionClear()">🧹 Arıza Sil</button>
        <button class="s-btn" onclick="obdActionAi()">🤖 AI'ya Yorumlat</button>
        <button class="s-btn" onclick="openSettings('sys_conn')">🔵 Vgate Seç</button>
      </div>
    </div>

    <div class="set-card">
      <div class="set-row"><h4>Arıza Kodları & Uyarılar</h4><button class="s-btn" style="padding:5px 10px;font-size:11px" onclick="poll()">🔄 Yenile</button></div>
      <div id="gzDtcBox" style="display:flex;flex-direction:column;gap:6px"><small style="color:var(--muted)">Kayıtlı arıza kodu yok.</small></div>
    </div>`;
  updateGetzLive();
}

function updateGetzLive() {
  if (curView !== 'getz') return;
  const stEl = document.getElementById('gzStatus');
  if (stEl) {
    const ok = !!(st.obdStatus && st.obdStatus.includes('Bağlı'));
    stEl.textContent = '• ' + (st.obdStatus || 'Bağlı değil');
    stEl.style.color = ok ? '#34D399' : '#FBBF24';
  }
  const setCard = (id, val, pct, dng) => {
    const ve = document.getElementById('gzV_' + id), be = document.getElementById('gzB_' + id), ce = document.getElementById('gzC_' + id);
    if (ve) ve.textContent = val;
    if (be) {
      be.style.width = Math.max(0, Math.min(100, pct)) + '%';
      if (id === 'tmp') be.style.background = dng ? '#EF4444' : (pct > 75 ? '#FACC15' : '#22C55E');
    }
    if (ce) ce.classList.toggle('dng', !!dng);
  };
  const spd = obdNum(st.speed, 0), rpm = obdNum(st.rpm, 0);
  const tmp = st.coolantTemp !== undefined && st.coolantTemp !== null && st.coolantTemp !== '' ? obdNum(st.coolantTemp, NaN) : NaN;
  const mapV = st.map ?? st.turboMap ?? st.boost, railV = st.rail ?? st.railPressure, mafV = st.maf, voltV = st.voltage ?? st.volt, loadV = st.load ?? st.engineLoad;
  setCard('spd', Math.round(spd), (spd / 200) * 100, spd >= (st.maxSpeed || 120));
  setCard('rpm', Math.round(rpm), (rpm / 5000) * 100, rpm >= 4400);
  setCard('tmp', isFinite(tmp) ? Math.round(tmp) : '--', isFinite(tmp) ? (tmp / 120) * 100 : 0, isFinite(tmp) && tmp >= (st.maxTemp || 102));
  setCard('map', mapV !== undefined ? Number(mapV).toFixed(2) : '--', mapV !== undefined ? ((Number(mapV) - 0.8) / 1.8) * 100 : 0, false);
  setCard('rail', railV !== undefined ? Math.round(Number(railV)) : '--', railV !== undefined ? (Number(railV) / 1800) * 100 : 0, false);
  setCard('maf', mafV !== undefined ? Number(mafV).toFixed(1) : '--', mafV !== undefined ? (Number(mafV) / 150) * 100 : 0, false);
  setCard('volt', voltV !== undefined ? Number(voltV).toFixed(1) : '--', voltV !== undefined ? ((Number(voltV) - 10) / 5.5) * 100 : 0, voltV !== undefined && Number(voltV) > 0 && Number(voltV) < 11.8);
  setCard('load', loadV !== undefined ? Math.round(Number(loadV)) : '--', loadV !== undefined ? Number(loadV) : 0, false);
  const box = document.getElementById('gzDtcBox');
  if (box) {
    const dtcs = Array.isArray(st.dtcs) ? st.dtcs : (Array.isArray(st.dtcList) ? st.dtcList : []);
    const alerts = Array.isArray(st.alerts) ? st.alerts : [];
    const lines = [...dtcs.map(x => typeof x === 'string' ? x : (x.code + (x.desc ? ' • ' + x.desc : ''))), ...alerts];
    box.innerHTML = lines.length ? lines.map(l => '<div class="dtc-row">⚠️ ' + esc(l) + '</div>').join('') : '<small style="color:#34D399">Kayıtlı arıza kodu veya aktif uyarı yok ✓</small>';
  }
}
async function obdActionReconnect() { toast('Vgate iCar Pro 2S aranıyor...'); try { await fetch('/api/obd/reconnect'); } catch (e) {} setTimeout(poll, 1200); }
async function obdActionScan() { toast('Getz arıza taraması başlatıldı...'); try { await fetch('/api/obd/scan'); } catch (e) { toast('Tarama isteği gönderilemedi'); } setTimeout(poll, 1200); }
async function obdActionClear() {
  const btn = document.getElementById('gzClearBtn');
  if (!clearArm) {
    clearArm = true; if (btn) btn.textContent = '⚠️ Onayla (Sil)'; toast('Arıza kodlarını silmek için tekrar dokunun');
    clearTimeout(clearTmr); clearTmr = setTimeout(() => { clearArm = false; const b = document.getElementById('gzClearBtn'); if (b) b.textContent = '🧹 Arıza Sil'; }, 4000);
    return;
  }
  clearArm = false; clearTimeout(clearTmr); if (btn) btn.textContent = '🧹 Arıza Sil';
  try { await fetch('/api/obd/clear'); toast('Arıza silme komutu gönderildi ✓'); } catch (e) { toast('Silme isteği başarısız'); }
  setTimeout(poll, 1200);
}
async function obdActionAi() {
  toast('Yapay zekâ motor verilerini inceliyor...');
  try { await fetch('/api/ai/explain?mode=obd'); } catch (e) { try { await fetch('/api/obd/explain'); } catch (_) {} }
  setTimeout(poll, 1000);
}

/* ============ RADYO MODÜLÜ ============ */
function renderRadioView() {
  if (radioScreen === 'list') { renderRadioStations(); return; }
  document.getElementById('viewBox').innerHTML = `
    <div class="sub-hdr">
      <button class="back-btn" onclick="goView('home')">←</button>
      <input id="radSearchIn" class="inp" placeholder="Radyo ara (ör. Power, Arabesk...)" onkeydown="if(event.key==='Enter')searchRadioLive(this.value)">
      <button class="p-btn" onclick="searchRadioLive(document.getElementById('radSearchIn').value)">🔍 Ara</button>
      <button class="s-btn" onclick="refreshRadioLinks()">🔄</button>
    </div>
    <div class="card-grid">
      <div class="k-card" style="--c-tint:rgba(20,184,166,0.22);--c-badge:rgba(20,184,166,0.28)" onclick="openRadioCat('tr','Türk radyoları')"><div class="kc-top"><span class="kc-ico">🇹🇷</span><span class="kc-arr">›</span></div><div class="kc-bot"><div class="kc-ttl">Türk radyoları</div><div class="kc-sub">15 popüler + canlı liste</div></div><span class="kc-wm">📻</span></div>
      <div class="k-card" style="--c-tint:rgba(249,115,22,0.20);--c-badge:rgba(249,115,22,0.26)" onclick="openRadioCat('top','En Popüler Radyolar')"><div class="kc-top"><span class="kc-ico">🔥</span><span class="kc-arr">›</span></div><div class="kc-bot"><div class="kc-ttl">En Popüler</div><div class="kc-sub">Dünyada en çok dinlenen</div></div><span class="kc-wm">🔥</span></div>
      <div class="k-card" style="--c-tint:rgba(56,189,248,0.20);--c-badge:rgba(56,189,248,0.26)" onclick="openRadioCat('countries','Ülkeler')"><div class="kc-top"><span class="kc-ico">🌍</span><span class="kc-arr">›</span></div><div class="kc-bot"><div class="kc-ttl">Ülkelere Göre</div><div class="kc-sub">Ülke seç ve dinle</div></div><span class="kc-wm">🌍</span></div>
      <div class="k-card" style="--c-tint:rgba(168,85,247,0.20);--c-badge:rgba(168,85,247,0.26)" onclick="openRadioCat('tags','Müzik Türleri')"><div class="kc-top"><span class="kc-ico">🎵</span><span class="kc-arr">›</span></div><div class="kc-bot"><div class="kc-ttl">Türlere Göre</div><div class="kc-sub">Pop, Rock, Arabesk, Jazz</div></div><span class="kc-wm">🎵</span></div>
      <div class="k-card" style="--c-tint:rgba(217,180,91,0.18);--c-badge:rgba(217,180,91,0.24)" onclick="goView('favorites')"><div class="kc-top"><span class="kc-ico">♥</span><span class="kc-arr">›</span></div><div class="kc-bot"><div class="kc-ttl">Favorilerim</div><div class="kc-sub">Kaydettiğin istasyonlar</div></div><span class="kc-wm">♥</span></div>
      <div class="k-card" style="--c-tint:rgba(16,185,129,0.18);--c-badge:rgba(16,185,129,0.24)" onclick="refreshRadioLinks()"><div class="kc-top"><span class="kc-ico">🔄</span><span class="kc-arr">›</span></div><div class="kc-bot"><div class="kc-ttl">Linkleri Yenile</div><div class="kc-sub">Çalışan yayınları tara</div></div><span class="kc-wm">🔄</span></div>
    </div>`;
}
async function refreshRadioLinks() { toast('Radyo linkleri taranıyor...'); try { await fetch('/api/radio/refresh'); toast('Radyo kanalları güncellendi ✓'); } catch (e) { toast('Yenileme tamamlandı'); } }
async function rbFetch(path) {
  for (const h of ['https://de1.api.radio-browser.info', 'https://all.api.radio-browser.info']) {
    try { const r = await fetch(h + path); if (r.ok) return await r.json(); } catch (e) {}
  }
  return [];
}
async function openRadioCat(cat, title) {
  radioScreen = 'list'; radioListTitle = title || 'Radyolar'; radioFilter = ''; radioItems = [];
  if (cat === 'tr') {
    radioItems = TR_RADIOS_FALLBACK.slice(); renderRadioStations();
    try {
      const r = await fetch('/api/radio/list');
      if (r.ok) {
        const j = await r.json(), arr = j.stations || j.items || (Array.isArray(j) ? j : []);
        if (arr.length) {
          radioItems = arr.map(s => ({ id: s.id || s.stationuuid || s.name, name: s.name, sub: s.sub || s.tags || 'Türk radyosu', url: s.url || s.url_resolved || '', logo: s.logo || s.favicon || '', builtin: !s.url && !s.url_resolved }));
          if (curView === 'radio' && radioScreen === 'list') renderRadioStations();
        }
      }
    } catch (e) {}
    return;
  }
  renderRadioStations(true);
  if (cat === 'top') radioItems = (await rbFetch('/json/stations/topvote/48')).filter(x => x.url_resolved).map(x => ({ id: x.stationuuid, name: x.name, sub: (x.country || '') + (x.tags ? ' • ' + x.tags.split(',')[0] : ''), url: x.url_resolved, logo: x.favicon || '', builtin: false }));
  else if (cat === 'countries') { if (!radioCountries.length) radioCountries = await rbFetch('/json/countries?order=stationcount&reverse=true&limit=36'); radioItems = radioCountries.map(c => ({ isCat: 'country', name: c.name, sub: c.stationcount + ' istasyon', key: c.name })); }
  else if (cat === 'tags') radioItems = ['turkish', 'pop', 'rock', 'arabesk', 'folk', 'jazz', 'dance', 'rap', 'news', 'classical', '80s', '90s'].map(t => ({ isCat: 'tag', name: t.toUpperCase(), sub: 'Tür seçimi', key: t }));
  else if (cat.startsWith('country:')) { const cn = cat.slice(8); radioItems = (await rbFetch('/json/stations/bycountry/' + encodeURIComponent(cn) + '?limit=48&order=clickcount&reverse=true')).filter(x => x.url_resolved).map(x => ({ id: x.stationuuid, name: x.name, sub: (x.tags || '').split(',')[0] || cn, url: x.url_resolved, logo: x.favicon || '', builtin: false })); }
  else if (cat.startsWith('tag:')) { const tg = cat.slice(4); radioItems = (await rbFetch('/json/stations/bytag/' + encodeURIComponent(tg) + '?limit=48&order=clickcount&reverse=true')).filter(x => x.url_resolved).map(x => ({ id: x.stationuuid, name: x.name, sub: x.country || tg, url: x.url_resolved, logo: x.favicon || '', builtin: false })); }
  if (curView === 'radio' && radioScreen === 'list') renderRadioStations();
}
async function searchRadioLive(q) {
  const query = (q || '').trim(); if (!query) return;
  radioScreen = 'list'; radioListTitle = 'Arama: ' + query; radioFilter = ''; radioItems = []; renderRadioStations(true);
  const localMatches = TR_RADIOS_FALLBACK.filter(r => r.name.toLowerCase().includes(query.toLowerCase()));
  const mapped = (await rbFetch('/json/stations/byname/' + encodeURIComponent(query) + '?limit=36&order=clickcount&reverse=true')).filter(x => x.url_resolved).map(x => ({ id: x.stationuuid, name: x.name, sub: (x.country || '') + (x.tags ? ' • ' + x.tags.split(',')[0] : ''), url: x.url_resolved, logo: x.favicon || '', builtin: false }));
  radioItems = [...localMatches, ...mapped];
  if (curView === 'radio' && radioScreen === 'list') renderRadioStations();
}
function renderRadioStations(loading) {
  const f = radioFilter.trim().toLowerCase(), list = radioItems.filter(it => !f || (it.name || '').toLowerCase().includes(f));
  let html = '<div class="sub-hdr"><button class="back-btn" onclick="radioScreen=\'menu\';renderRadioView()">←</button><div class="sub-ttl">' + esc(radioListTitle) + '</div><input class="inp" style="max-width:200px;padding:7px 11px;font-size:13px" placeholder="Filtrele..." value="' + esc(radioFilter) + '" oninput="radioFilter=this.value;renderRadioStations()"></div>';
  if (loading) html += '<div class="set-card"><small style="color:var(--muted)">İstasyonlar yükleniyor...</small></div>';
  else if (!list.length) html += '<div class="set-card"><small style="color:var(--muted)">Sonuç bulunamadı.</small></div>';
  else html += '<div class="ch-grid">' + list.map(it => {
    const idx = radioItems.indexOf(it);
    if (it.isCat) return '<div class="ch-card" onclick="openRadioCat(\'' + esc(it.isCat + ':' + it.key).replace(/'/g, "\\'") + '\',\'' + esc(it.name).replace(/'/g, "\\'") + '\')"><div class="ch-logo">' + (it.isCat === 'country' ? '🌍' : '🎵') + '</div><div class="ch-name">' + esc(it.name) + '</div><div class="ch-info">' + esc(it.sub) + '</div></div>';
    const playing = st.activeMediaType === 'radio' && (st.activeRadioId === it.id || st.activeRadioName === it.name);
    return '<div class="ch-card' + (playing ? ' playing' : '') + '" onclick="playRadioByIdx(' + idx + ')"><button class="ch-fav" onclick="event.stopPropagation();toggleRadioFavIdx(' + idx + ')">' + (isFav(it.id) ? '♥' : '♡') + '</button><div class="ch-logo">' + (it.logo ? '<img src="' + esc(it.logo) + '" onerror="this.remove()">' : '📻') + '</div><div class="ch-name">' + esc(it.name) + '</div><div class="ch-info">' + esc(it.sub || 'Canlı') + '</div></div>';
  }).join('') + '</div>';
  document.getElementById('viewBox').innerHTML = html;
}
async function playRadioByIdx(i) { const it = radioItems[i]; if (it) await playRadioItemObj(it); }
async function playRadioItemObj(it) {
  if (!it) return; toast('Açılıyor: ' + it.name);
  if (it.builtin || !it.url) await fetch('/api/radio/play?id=' + encodeURIComponent(it.id));
  else await fetch('/api/radio/playUrl?id=' + encodeURIComponent(it.id) + '&name=' + encodeURIComponent(it.name) + '&url=' + encodeURIComponent(it.url) + '&logo=' + encodeURIComponent(it.logo || ''));
  setTimeout(poll, 400);
}
function toggleRadioFavIdx(i) { const it = radioItems[i]; if (it && !it.isCat) toggleFavItem({ id: it.id, name: it.name, type: 'radio', url: it.url || '', logo: it.logo || '', builtin: !!it.builtin }); }

/* ============ LIVE SPEEDOMETER COCKPIT (5 MOD + NFS + SWIPE + ÖZELLEŞTİR) ============ */
function openSpeedo() {
  buildSpeedoSvg(); initSpeedoSwipe();
  document.getElementById('speedoOverlay').classList.add('show');
  const mapBg = document.getElementById('spMapBg'), showMap = (typeof eGet === 'function') && eGet('spMapAnim', false);
  mapBg.style.display = showMap ? 'block' : 'none';
  if (showMap && st.hasRealGps) mapBg.style.backgroundImage = 'url("https://tile.openstreetmap.org/15/' + lon2tile(st.lon, 15) + '/' + lat2tile(st.lat, 15) + '.png")';
  setSpeedoMode(spMode, 0);
}
function closeSpeedo() { stopGaugeDemo(); closeGaugeCustom(); document.getElementById('speedoOverlay').classList.remove('show'); }
function stepSpeedoMode(dir) { setSpeedoMode((spMode + dir + GAUGE_META.length) % GAUGE_META.length, dir); }
function setSpeedoMode(m, animDir) {
  spMode = Math.max(0, Math.min(GAUGE_META.length - 1, Number(m) || 0));
  const cfg = getGaugeCfg(spMode), meta = GAUGE_META[spMode];
  applyGaugeThemeVars(cfg);
  const isDrive = spMode === 0, isNfs = spMode >= 1 && spMode <= 3, isAnalog = spMode === 4;
  const layDrive = document.getElementById('spDriveLayout'), layNfs = document.getElementById('spNfsLayout'), layAna = document.getElementById('spAnalogLayout');
  if (layDrive) layDrive.style.display = isDrive ? 'grid' : 'none';
  if (layNfs) layNfs.style.display = isNfs ? 'grid' : 'none';
  if (layAna) layAna.style.display = isAnalog ? 'grid' : 'none';
  document.getElementById('spSegmentWrap').style.display = isDrive ? 'none' : 'flex';
  document.getElementById('spTopCenterTitle').textContent = meta.title;
  document.getElementById('spModeHint').textContent = (spMode + 1) + ' / ' + GAUGE_META.length + ' • ' + meta.name;
  for (let i = 0; i < GAUGE_META.length; i++) { const d = document.getElementById('spDot' + i); if (d) d.className = 'sp-dot' + (i === spMode ? ' on' : ''); }
  if (isNfs) buildNfsSvg(spMode, true);
  if (isAnalog) buildSpeedoSvg(true);
  if (animDir) {
    const el = isDrive ? layDrive : (isNfs ? layNfs : layAna);
    if (el) { el.classList.remove('sp-slide-left', 'sp-slide-right'); void el.offsetWidth; el.classList.add(animDir > 0 ? 'sp-slide-left' : 'sp-slide-right'); }
  }
  updateSpeedoUi();
}
function initSpeedoSwipe() {
  if (spSwipeBound) return;
  const zone = document.getElementById('spSwipeZone'); if (!zone) return;
  spSwipeBound = true;
  let sx = 0, sy = 0, tracking = false;
  const start = (x, y, tgt) => {
    if (document.getElementById('spCustomDrawer')?.classList.contains('show')) return;
    if (tgt && tgt.closest && tgt.closest('button, input, select')) return;
    sx = x; sy = y; tracking = true;
  };
  const end = (x, y) => {
    if (!tracking) return; tracking = false;
    const dx = sx - x, dy = sy - y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) stepSpeedoMode(dx > 0 ? 1 : -1);
  };
  zone.addEventListener('touchstart', e => start(e.changedTouches[0].clientX, e.changedTouches[0].clientY, e.target), { passive: true });
  zone.addEventListener('touchend', e => end(e.changedTouches[0].clientX, e.changedTouches[0].clientY), { passive: true });
  zone.addEventListener('mousedown', e => start(e.clientX, e.clientY, e.target));
  window.addEventListener('mouseup', e => end(e.clientX, e.clientY));
}
function openGaugeCustom() { renderGaugeCustomDrawer(); document.getElementById('spCustomDrawer').classList.add('show'); }
function closeGaugeCustom() { document.getElementById('spCustomDrawer')?.classList.remove('show'); }
function renderGaugeCustomDrawer() {
  const cfg = getGaugeCfg(spMode);
  document.getElementById('spCdSub').textContent = GAUGE_META[spMode]?.name || 'Kadran';
  document.getElementById('gcAccentRow').innerHTML = GC_ACCENTS.map(([h, n]) => '<button class="gc-swatch' + (cfg.accent.toLowerCase() === h.toLowerCase() ? ' on' : '') + '" style="background:' + h + ';color:' + h + '" title="' + n + '" onclick="setGaugeOpt(\'accent\',\'' + h + '\')"></button>').join('');
  document.getElementById('gcNeedleRow').innerHTML = GC_NEEDLES.map(([h, n]) => '<button class="gc-swatch' + (cfg.needle.toLowerCase() === h.toLowerCase() ? ' on' : '') + '" style="background:' + h + ';color:' + h + '" title="' + n + '" onclick="setGaugeOpt(\'needle\',\'' + h + '\')"></button>').join('');
  document.getElementById('gcFaceRow').innerHTML = GC_FACES.map(([k, n]) => '<button class="gc-chip' + (cfg.face === k ? ' on' : '') + '" onclick="setGaugeOpt(\'face\',\'' + k + '\')">' + n + '</button>').join('');
  document.getElementById('gcMaxRow').innerHTML = GC_MAX_SCALES.map(mx => '<button class="gc-chip' + (Number(cfg.maxScale) === mx ? ' on' : '') + '" onclick="setGaugeOpt(\'maxScale\',' + mx + ')">' + mx + ' km/s</button>').join('');
  document.getElementById('gcFontRow').innerHTML = '<button class="gc-chip' + (cfg.italic ? ' on' : '') + '" onclick="setGaugeOpt(\'italic\',true)">Eğik Yarış</button><button class="gc-chip' + (!cfg.italic ? ' on' : '') + '" onclick="setGaugeOpt(\'italic\',false)">Düz Modern</button>';
  document.getElementById('gcTogGear')?.classList.toggle('on', !!cfg.showGear);
  document.getElementById('gcTogShift')?.classList.toggle('on', !!cfg.showShift);
  document.getElementById('gcTogBars')?.classList.toggle('on', !!cfg.showBars);
}
function toggleGaugeDemo() { if (gaugeDemoActive) stopGaugeDemo(); else startGaugeDemo(); }
function startGaugeDemo() {
  gaugeDemoActive = true; gaugeDemoStart = performance.now();
  const btn = document.getElementById('spTestGasBtn'); if (btn) { btn.classList.add('on'); btn.textContent = '■ Dur'; }
  const tick = (now) => {
    if (!gaugeDemoActive) return;
    const t = ((now - gaugeDemoStart) / 1000) % 7.5, mx = Math.min(220, getGaugeCfg(spMode).maxScale || 220);
    gaugeDemoSpeed = t < 4.5 ? Math.round(mx * Math.pow(t / 4.5, 0.85)) : (t < 5.2 ? mx : Math.round(mx * (1 - (t - 5.2) / 2.3)));
    updateSpeedoUi(); gaugeDemoRaf = requestAnimationFrame(tick);
  };
  gaugeDemoRaf = requestAnimationFrame(tick);
}
function stopGaugeDemo() {
  gaugeDemoActive = false; gaugeDemoSpeed = 0;
  if (gaugeDemoRaf) { cancelAnimationFrame(gaugeDemoRaf); gaugeDemoRaf = null; }
  const btn = document.getElementById('spTestGasBtn'); if (btn) { btn.classList.remove('on'); btn.textContent = '▶ Test'; }
  updateSpeedoUi();
}
function resetTripStats() { tripDist = 0; tripSec = 0; maxSpeedHit = 0; speedSum = 0; speedSamples = 0; lastTripTime = Date.now(); toast('Yol bilgisayarı sıfırlandı'); }
function lon2tile(lon, zoom) { return Math.floor((lon + 180) / 360 * Math.pow(2, zoom)); }
function lat2tile(lat, zoom) { return Math.floor((1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * Math.pow(2, zoom)); }
function calcGear(spd) { return spd <= 1 ? 'N' : spd < 30 ? '1' : spd < 60 ? '2' : spd < 95 ? '3' : spd < 135 ? '4' : '5'; }

function buildNfsSvg(mode, force) {
  const wrap = document.getElementById('spNfsWrap'); if (!wrap) return;
  if (!force && wrap.dataset.mode === String(mode)) return;
  wrap.dataset.mode = String(mode);
  const cfg = getGaugeCfg(mode), acc = cfg.accent || '#00E5FF', ndl = cfg.needle || '#FF2424';
  const maxS = Number(cfg.maxScale) || 260, fStyle = cfg.italic ? 'italic' : 'normal';
  const redStart = Math.round(maxS * 0.77), lblEvery = maxS <= 220 ? 20 : 40;
  const faceFill = cfg.face === 'carbon' ? 'url(#nfsCarbon)' : (cfg.face === 'glass' ? 'url(#nfsGlass)' : (cfg.face === 'brushed' ? 'url(#nfsBrushed)' : 'url(#nfsFaceGrad)'));
  let svg = '<svg viewBox="0 0 300 300" width="100%" height="100%"><defs>' +
    '<radialGradient id="nfsFaceGrad" cx="50%" cy="42%" r="60%"><stop offset="0%" stop-color="#111827"/><stop offset="72%" stop-color="#06090F"/><stop offset="100%" stop-color="#020307"/></radialGradient>' +
    '<radialGradient id="nfsGlass" cx="50%" cy="30%" r="65%"><stop offset="0%" stop-color="' + acc + '" stop-opacity="0.22"/><stop offset="55%" stop-color="#0A1220" stop-opacity="0.92"/><stop offset="100%" stop-color="#03060C" stop-opacity="0.98"/></radialGradient>' +
    '<radialGradient id="nfsBrushed" cx="50%" cy="45%" r="58%"><stop offset="0%" stop-color="#273244"/><stop offset="58%" stop-color="#0F172A"/><stop offset="100%" stop-color="#05080F"/></radialGradient>' +
    '<pattern id="nfsCarbon" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#07090E"/><rect width="4" height="4" fill="#151923"/><rect x="4" y="4" width="4" height="4" fill="#151923"/><rect x="4" width="4" height="4" fill="#0C0F16"/><rect y="4" width="4" height="4" fill="#0C0F16"/></pattern>' +
    '<linearGradient id="nfsArcGrad" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="' + acc + '"/><stop offset="72%" stop-color="' + acc + '"/><stop offset="100%" stop-color="#FF2424"/></linearGradient>' +
    '<filter id="nfsGlow"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
    '<circle cx="150" cy="150" r="144" fill="#05070C" stroke="#243045" stroke-width="3"/>' +
    '<circle cx="150" cy="150" r="139" fill="none" stroke="' + acc + '" stroke-opacity="0.52" stroke-width="2" filter="url(#nfsGlow)"/>' +
    '<circle cx="150" cy="150" r="134" fill="' + faceFill + '" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/>' +
    '<path d="M 63.73 236.27 A 122 122 0 1 1 236.27 236.27" fill="none" stroke="rgba(255,255,255,0.09)" stroke-width="12" stroke-linecap="round"/>' +
    '<path id="nfsSpeedArc" d="M 63.73 236.27 A 122 122 0 1 1 236.27 236.27" fill="none" stroke="url(#nfsArcGrad)" stroke-width="11" stroke-linecap="round" stroke-dasharray="575" stroke-dashoffset="575" filter="url(#nfsGlow)"/>';
  if (cfg.showBars) {
    svg += '<path d="M 75.5 193 A 86 86 0 0 1 75.5 107" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="6" stroke-linecap="round"/>' +
      '<path id="nfsTurboArc" d="M 75.5 193 A 86 86 0 0 1 75.5 107" fill="none" stroke="' + acc + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="90" stroke-dashoffset="90" filter="url(#nfsGlow)"/>' +
      '<text x="86" y="206" fill="' + acc + '" font-size="8" font-weight="900" font-style="italic" text-anchor="middle">TURBO</text>' +
      '<path d="M 224.5 193 A 86 86 0 0 0 224.5 107" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="6" stroke-linecap="round"/>' +
      '<path id="nfsTempArc" d="M 224.5 193 A 86 86 0 0 0 224.5 107" fill="none" stroke="#F59E0B" stroke-width="6" stroke-linecap="round" stroke-dasharray="90" stroke-dashoffset="52"/>' +
      '<text x="214" y="206" fill="#F59E0B" font-size="8" font-weight="900" font-style="italic" text-anchor="middle">SU °C</text>';
  }
  for (let s = 0; s <= maxS; s += 10) {
    const rad = (-225 + (s / maxS) * 270) * Math.PI / 180;
    const isMaj = (s % 20 === 0), isRed = s >= redStart, rIn = isMaj ? 112 : 119;
    svg += '<line x1="' + (150 + 128 * Math.cos(rad)).toFixed(1) + '" y1="' + (150 + 128 * Math.sin(rad)).toFixed(1) + '" x2="' + (150 + rIn * Math.cos(rad)).toFixed(1) + '" y2="' + (150 + rIn * Math.sin(rad)).toFixed(1) + '" stroke="' + (isRed ? '#FF2424' : (isMaj ? '#F8FAFC' : 'rgba(203,213,225,0.45)')) + '" stroke-width="' + (isMaj ? '2.8' : '1.4') + '" stroke-linecap="round"/>';
    if (s % lblEvery === 0) svg += '<text x="' + (150 + 96 * Math.cos(rad)).toFixed(1) + '" y="' + (150 + 96 * Math.sin(rad) + 5).toFixed(1) + '" fill="' + (isRed ? '#FF4D4D' : '#E2E8F0') + '" font-size="13" font-weight="900" font-style="' + fStyle + '" text-anchor="middle">' + s + '</text>';
  }
  if (cfg.showShift) svg += '<g id="nfsShiftLight" opacity="0.28"><circle cx="136" cy="70" r="4" fill="#FACC15"/><circle cx="150" cy="67" r="5" fill="#FF2424"/><circle cx="164" cy="70" r="4" fill="#FACC15"/></g>';
  svg += '<text x="150" y="96" fill="' + acc + '" font-size="9.5" font-weight="900" font-style="' + fStyle + '" text-anchor="middle" letter-spacing="2" opacity="0.9">' + esc(GAUGE_META[mode]?.title || 'UNDERGROUND') + '</text>' +
    '<rect x="108" y="196" width="84" height="44" rx="10" fill="rgba(2,6,14,0.86)" stroke="' + acc + '" stroke-opacity="0.55" stroke-width="1.3"/>' +
    '<text id="nfsSpeedTxt" x="150" y="222" fill="#FFFFFF" font-size="25" font-weight="900" font-style="' + fStyle + '" text-anchor="middle">0</text>' +
    '<text x="150" y="235" fill="' + acc + '" font-size="8" font-weight="800" text-anchor="middle" letter-spacing="1.6">KM / S</text>';
  if (cfg.showGear) svg += '<g id="nfsGearBox"><rect x="131" y="248" width="38" height="24" rx="7" fill="rgba(255,255,255,0.06)" stroke="' + acc + '" stroke-width="1.4"/><text id="nfsGearTxt" x="150" y="265" fill="#FFFFFF" font-size="15" font-weight="900" font-style="italic" text-anchor="middle">N</text></g>';
  svg += '<g id="nfsNeedle" transform="rotate(-135 150 150)"><polygon points="150,30 144,154 150,174 156,154" fill="' + ndl + '" filter="url(#nfsGlow)"/><line x1="150" y1="32" x2="150" y2="152" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="1.1"/><circle cx="150" cy="150" r="14" fill="#0B111C" stroke="' + ndl + '" stroke-width="2.5"/><circle cx="150" cy="150" r="5" fill="' + ndl + '"/></g></svg>';
  wrap.innerHTML = svg;
}

function buildSpeedoSvg(force) {
  const wrap = document.getElementById('spAnalogWrap');
  if (!wrap || (!force && wrap.innerHTML.trim())) return;
  const cfg = getGaugeCfg(4), maxS = Number(cfg.maxScale) || 260, acc = cfg.accent || '#D9B45B', ndl = cfg.needle || '#EF4444';
  let svg = '<svg viewBox="0 0 300 300" width="100%" height="100%"><circle cx="150" cy="150" r="136" fill="#090D14" stroke="#1E293B" stroke-width="6"/><circle cx="150" cy="150" r="118" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="20"/>';
  for (let s = 0; s <= maxS; s += 20) {
    const rad = (-225 + (s / maxS) * 270) * Math.PI / 180;
    const col = s >= maxS * 0.77 ? '#EF4444' : (s >= maxS * 0.54 ? '#FACC15' : acc);
    svg += '<line x1="' + (150 + 108 * Math.cos(rad)).toFixed(1) + '" y1="' + (150 + 108 * Math.sin(rad)).toFixed(1) + '" x2="' + (150 + 96 * Math.cos(rad)).toFixed(1) + '" y2="' + (150 + 96 * Math.sin(rad)).toFixed(1) + '" stroke="' + col + '" stroke-width="3" stroke-linecap="round"/>';
    if (s % 40 === 0) svg += '<text x="' + (150 + 78 * Math.cos(rad)).toFixed(1) + '" y="' + (150 + 78 * Math.sin(rad) + 5).toFixed(1) + '" fill="#94A3B8" font-size="12" font-weight="800" text-anchor="middle">' + s + '</text>';
  }
  svg += '<circle cx="150" cy="150" r="42" fill="#111827" stroke="#334155" stroke-width="3"/><text x="150" y="143" fill="' + acc + '" font-size="13" font-weight="900" text-anchor="middle" letter-spacing="1">KRAL</text><text x="150" y="162" fill="#94A3B8" font-size="10" font-weight="700" text-anchor="middle">VGT 1.5</text><g id="spNeedle" transform="rotate(-135 150 150)"><polygon points="150,42 144,150 156,150" fill="' + ndl + '"/><circle cx="150" cy="150" r="10" fill="#F8FAFC"/></g></svg>';
  wrap.innerHTML = svg;
}

function updateSpeedoUi() {
  const ov = document.getElementById('speedoOverlay'); if (!ov || !ov.classList.contains('show')) return;
  const spd = gaugeDemoActive ? gaugeDemoSpeed : (st.speed || 0);
  const cfg = getGaugeCfg(spMode), maxS = Number(cfg.maxScale) || 260, ratio = Math.max(0, Math.min(1, spd / maxS));
  document.getElementById('spDriveNum').textContent = spd;
  document.getElementById('spArcProgress').style.strokeDashoffset = String(290 - Math.min(1, spd / 200) * 230);
  document.getElementById('nfsNeedle')?.setAttribute('transform', 'rotate(' + (-135 + ratio * 270).toFixed(1) + ' 150 150)');
  document.getElementById('nfsSpeedArc')?.setAttribute('stroke-dashoffset', String((575 * (1 - ratio)).toFixed(1)));
  const nt = document.getElementById('nfsSpeedTxt'); if (nt) nt.textContent = spd;
  const ng = document.getElementById('nfsGearTxt'); if (ng) ng.textContent = calcGear(spd);
  document.getElementById('nfsShiftLight')?.classList.toggle('flash', ratio >= 0.78);
  const ta = document.getElementById('nfsTurboArc');
  if (ta) {
    const tr = gaugeDemoActive ? Math.min(1, ratio * 1.15) : (st.map ? Math.max(0, Math.min(1, (Number(st.map) - 0.9) / 1.5)) : ratio * 0.85);
    ta.style.strokeDashoffset = String((90 * (1 - tr)).toFixed(1));
  }
  const tmpA = document.getElementById('nfsTempArc');
  if (tmpA) {
    const tv = gaugeDemoActive ? 88 : (Number(st.coolantTemp) || 0);
    tmpA.style.strokeDashoffset = String((90 * (1 - Math.max(0, Math.min(1, tv / 120)))).toFixed(1));
    tmpA.setAttribute('stroke', tv >= 100 ? '#EF4444' : '#F59E0B');
  }
  const anaRatio = Math.max(0, Math.min(1, spd / (Number(getGaugeCfg(4).maxScale) || 260)));
  document.getElementById('spNeedle')?.setAttribute('transform', 'rotate(' + (-135 + anaRatio * 270).toFixed(1) + ' 150 150)');
  const segWrap = document.getElementById('spBarSegs');
  if (segWrap && !segWrap.children.length) { let h = ''; for (let i = 0; i < 36; i++) h += '<div class="sp-seg" id="seg_' + i + '"></div>'; segWrap.innerHTML = h; }
  const act = Math.round(ratio * 36);
  for (let i = 0; i < 36; i++) { const e = document.getElementById('seg_' + i); if (e) e.className = i < act ? ('sp-seg ' + (i < 22 ? 'on-low' : (i < 29 ? 'on-mid' : 'on-hi'))) : 'sp-seg'; }

  const now = Date.now(), dt = (now - lastTripTime) / 1000.0; lastTripTime = now;
  const rSpd = st.speed || 0;
  if (dt > 0 && dt < 10) { tripDist += (rSpd / 3600.0) * dt; tripSec += dt; }
  if (rSpd > maxSpeedHit) maxSpeedHit = rSpd;
  speedSum += rSpd; speedSamples++;
  const avg = speedSamples ? Math.round(speedSum / speedSamples) : 0;
  const dStr = tripDist >= 10 ? tripDist.toFixed(1) : tripDist.toFixed(2), durStr = Math.round(tripSec / 60) + ' dk', mShow = gaugeDemoActive ? Math.max(maxSpeedHit, spd) : maxSpeedHit;
  ['spDist', 'spNfsDist'].forEach(id => { const e = document.getElementById(id); if (e) e.innerHTML = dStr + ' <small>km</small>'; });
  ['spDur', 'spNfsDur'].forEach(id => { const e = document.getElementById(id); if (e) e.innerHTML = durStr; });
  ['spAvg', 'spNfsAvg'].forEach(id => { const e = document.getElementById(id); if (e) e.innerHTML = avg + ' <small>km/s</small>'; });
  ['spMax', 'spNfsMax'].forEach(id => { const e = document.getElementById(id); if (e) e.innerHTML = mShow + ' <small>km/s</small>'; });
  document.getElementById('spDriveDur').textContent = durStr;
  document.getElementById('spDriveDist').textContent = dStr + ' km';
  document.getElementById('spDriveAvg').textContent = avg + ' km/s';
  const gps = document.getElementById('spGps');
  if (st.hasRealGps) { gps.textContent = 'GPS BAĞLI • ' + st.city; gps.className = 'sp-gps ok'; } else { gps.textContent = 'KONUM BEKLENİYOR'; gps.className = 'sp-gps'; }
  const mp = document.getElementById('spMotorPill');
  mp.textContent = gaugeDemoActive ? ('TEST GAZI • ' + spd + ' km/s') : (st.obdStatus && st.obdStatus.includes('Bağlı') ? (st.coolantTemp + '°C • ' + st.voltage + 'V') : (st.demoMode ? 'Demo Modu' : 'Motor Kapalı'));
  const playing = st.radioPlaying && st.activeRadioName && st.activeRadioName !== 'Seçilmedi';
  document.getElementById('spPlayBtn').textContent = st.radioPlaying ? '⏸' : '▶';
  document.getElementById('spMediaTitle').textContent = playing ? st.activeRadioName : 'Medya seçilmedi';
  document.getElementById('spMediaSub').textContent = playing ? (st.activeMediaSub || 'Canlı akış') : 'Canlı yayın veya müzik';
  document.getElementById('spProgBar').style.width = st.radioPlaying ? '72%' : '0%';
}
setInterval(updateSpeedoUi, 400);

/* ============ HOME GRID ============ */
function getOrderedCards() {
  const scs = getShortcuts().map((s, i) => ({ id: 'sc_' + i, ico: '🌐', ttl: s.name || s.url.replace(/^https?:\/\//, '').slice(0, 18), sub: s.url, tint: 'rgba(14,165,233,0.14)', badge: 'rgba(14,165,233,0.22)', scUrl: s.url }));
  const scIdx = BASE_CARDS.findIndex(c => c.id === 'shortcut');
  const all = [...BASE_CARDS.slice(0, scIdx), ...scs, ...BASE_CARDS.slice(scIdx)];
  const order = jParse(prefs.dashOrder, []);
  if (!order.length) return all;
  const map = Object.fromEntries(all.map(c => [c.id, c]));
  const res = []; order.forEach(id => { if (map[id]) { res.push(map[id]); delete map[id]; } }); Object.values(map).forEach(c => res.push(c));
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
  const list = getOrderedCards().map(c => c.id), idx = list.indexOf(id), ni = idx + dir;
  if (idx < 0 || ni < 0 || ni >= list.length) return;
  [list[idx], list[ni]] = [list[ni], list[idx]];
  await savePrefs({ dashOrder: JSON.stringify(list) }); renderHome();
}
async function toggleHideCard(id) {
  let hid = getHiddenIds(); hid = hid.includes(id) ? hid.filter(x => x !== id) : [...hid, id];
  await savePrefs({ dashHidden: JSON.stringify(['__init__', '__v2_mirror__', ...hid]) });
  renderHome();
}
function isPluginEnabled(id) {
  if (typeof eGet !== 'function') return true;
  if (id === 'tv') return eGet('plTv', true);
  if (id === 'youtube' || id === 'ytmusic') return eGet('plYt', true);
  if (id === 'radio') return eGet('plRad', true);
  if (id === 'web') return eGet('plWeb', true);
  return true;
}
function renderHome() {
  const vb = document.getElementById('viewBox'), hid = getHiddenIds();
  const cards = getOrderedCards().filter(c => editDash || (!hid.includes(c.id) && isPluginEnabled(c.id)));
  const parkSub = st.parkSaved ? ('Park: ' + (st.parkDistM >= 0 ? '±' + st.parkDistM + ' m' : 'Kayıtlı')) : 'Park yeri kaydı & rota';
  const getzSub = st.obdStatus && st.obdStatus.includes('Bağlı') ? ('Su: ' + st.coolantTemp + '°C • ' + st.speed + ' km/s') : 'OBD2, VGT Test ve Arıza';
  let html = editDash ? '<div class="sub-hdr" style="margin-bottom:8px;background:var(--surface);padding:8px 12px;border-radius:14px;border:1px solid var(--border)"><button class="p-btn" onclick="toggleEditDash()">← Kaydet & Çık</button><div class="sub-ttl" style="font-size:14px">Düzenle <small style="color:var(--muted);font-weight:600">(Pasif kartları 🙈 ile aç)</small></div><button class="p-btn" style="background:#16A34A;color:#fff" onclick="toggleEditDash()">✓ Bitti</button></div>' : '';
  html += '<div class="card-grid">';
  cards.forEach(c => {
    const isHid = hid.includes(c.id);
    if (c.brand) {
      html += '<div class="k-card brand-card' + (isHid ? ' hidden-card' : '') + '" style="--c-tint:' + c.tint + '" ' + (editDash ? '' : 'onclick="openBrandUrl(\'' + esc(c.url) + '\')"') + '><div class="kc-top"><span></span>' +
        (editDash ? '<div class="kc-edit-row"><button class="kc-eb" onclick="event.stopPropagation();moveCard(\'' + c.id + '\',-1)">◀</button><button class="kc-eb" onclick="event.stopPropagation();moveCard(\'' + c.id + '\',1)">▶</button><button class="kc-eb" onclick="event.stopPropagation();toggleHideCard(\'' + c.id + '\')" title="' + (isHid ? 'Aktif Et' : 'Pasif Yap') + '">' + (isHid ? '🙈' : '👁') + '</button></div>' : '<span class="kc-arr">›</span>') +
        '</div><div class="brand-logo-wrap"><span class="brand-logo ' + c.bCls + '">' + esc(c.brand) + '</span></div><div class="brand-sub">' + esc(c.sub) + '</div></div>';
      return;
    }
    const isPlaying = st.radioPlaying && ((c.id === 'radio' && st.activeMediaType === 'radio') || (c.id === 'tv' && st.activeMediaType === 'tv') || (c.id === 'ytmusic' && st.activeMediaType === 'yt'));
    const sub = c.id === 'park' ? parkSub : (c.id === 'getz' ? getzSub : (isHid && editDash ? 'Pasif — açmak için 🙈' : c.sub));
    html += '<div class="k-card' + (isPlaying ? ' playing' : '') + (isHid ? ' hidden-card' : '') + '" style="--c-tint:' + c.tint + ';--c-badge:' + c.badge + '" ' + (editDash ? '' : (c.scUrl ? 'onclick="openShortcutUrl(\'' + esc(c.scUrl) + '\')"' : 'onclick="goView(\'' + c.id + '\')"')) + '><div class="kc-top"><span class="kc-ico">' + c.ico + '</span>' +
      (editDash ? '<div class="kc-edit-row"><button class="kc-eb" onclick="event.stopPropagation();moveCard(\'' + c.id + '\',-1)">◀</button><button class="kc-eb" onclick="event.stopPropagation();moveCard(\'' + c.id + '\',1)">▶</button><button class="kc-eb" onclick="event.stopPropagation();toggleHideCard(\'' + c.id + '\')" title="' + (isHid ? 'Aktif Et' : 'Pasif Yap') + '">' + (isHid ? '🙈' : '👁') + '</button></div>' : (isPlaying ? '<span class="kc-play">• OYNUYOR</span>' : '<span class="kc-arr">›</span>')) +
      '</div><div class="kc-bot"><div class="kc-ttl">' + esc(c.ttl) + '</div><div class="kc-sub">' + esc(sub) + '</div></div><span class="kc-wm">' + c.ico + '</span></div>';
  });
  vb.innerHTML = html + '</div>';
}

/* ============ LEFT DOCK & FULL PLAYER ============ */
function syncDockUi() {
  const hasMedia = st.activeMediaType && st.activeMediaType !== 'none' && st.activeRadioName && st.activeRadioName !== 'Seçilmedi';
  document.getElementById('leftDock').classList.toggle('show', hasMedia && !(curView === 'tv' && tvPlayingUi));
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
    document.getElementById('ldArt').innerHTML = artHtml; document.getElementById('fpArt').innerHTML = artHtml;
  }
  const favOn = isFav(st.activeRadioId);
  document.getElementById('ldFav').classList.toggle('on', favOn); document.getElementById('ldFav').textContent = favOn ? '♥' : '♡';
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
  else if (st.activeMediaType === 'yt') openBrandUrl('https://music.youtube.com');
  else {
    curView = 'radio'; document.getElementById('rail').classList.add('show'); document.getElementById('poiBar').style.display = 'none';
    if (radioItems.length) { radioScreen = 'list'; renderRadioView(); } else openRadioCat('tr', 'Türk radyoları');
  }
}
function dockOpenClick() { ((curView === 'radio' && radioScreen === 'list') || (curView === 'tv' && st.activeMediaType === 'tv')) ? openFullPlayer() : openChannelsFromDock(); }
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

/* ============ CANLI TV ============ */
function getTvBadgeHtml(channelName) {
  const clean = channelName.trim().toLowerCase();
  for (const [key, b] of Object.entries(TV_BADGES)) if (clean.includes(key)) return '<span class="tv-badge-text" style="background:' + b.bg + '">' + esc(b.txt) + '</span>';
  const colors = ['#E11D48', '#2563EB', '#D97706', '#059669', '#7C3AED', '#DC2626'];
  const hash = Math.abs(channelName.split('').reduce((a, b) => (a << 5) - a + b.charCodeAt(0), 0));
  return '<span class="tv-badge-text" style="background:' + colors[hash % colors.length] + '">' + esc(channelName.slice(0, 5).toUpperCase()) + '</span>';
}
function handleTvLogoError(imgEl, channelName) { if (imgEl.parentElement) imgEl.parentElement.innerHTML = getTvBadgeHtml(channelName); }
async function renderTvView() {
  document.getElementById('viewBox').innerHTML = `<div class="tv-app-wrap"><div class="tv-toolbar"><button class="back-btn" onclick="goView('home')">←</button><span style="font-size:16px;font-weight:900;color:var(--text);margin-right:2px">Canlı TV</span><input class="inp" style="min-width:110px;padding:7px 11px;font-size:13px" placeholder="Kanal ara..." oninput="tvQuery=this.value;renderTvGrid()"><button class="s-btn" style="padding:7px 10px;font-size:12px" onclick="openM3uModal()">＋ M3U</button><button class="s-btn" style="padding:7px 10px;font-size:12px" onclick="refreshTvList()">🔄</button></div><div id="tvSplit" class="tv-split${tvPlayingUi ? ' playing' : ''}${tvFull ? ' full' : ''}"><div class="tv-vid-col"><div class="vid-box"><video id="tvVid" controls autoplay playsinline></video></div><div class="tv-ctrl-bar"><b id="tvNowTitle" style="font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1">Canlı TV</b><div style="display:flex;gap:6px;flex-shrink:0"><button class="s-btn" style="padding:7px 10px;font-size:12px" onclick="tvSwitchAudioOnly()">🔊 Ses</button><button id="tvFullBtn" class="s-btn" style="padding:7px 10px;font-size:12px" onclick="toggleTvFull()">${tvFull ? '◫ Kanallar' : '⛶ Tam'}</button><button class="s-btn red" style="padding:7px 10px;font-size:12px" onclick="closeTvVideo()">✖</button></div></div></div><div class="tv-ch-col"><div id="tvCats" class="tv-cats-bar"></div><div id="tvGrid" class="tv-channels-grid"><small style="color:var(--muted)">Yükleniyor...</small></div></div></div></div>`;
  if (!tvChannels.length) await loadTvList(false);
  renderTvCats(); renderTvGrid(); syncDockUi();
}
function toggleTvFull() { tvFull = !tvFull; document.getElementById('tvSplit')?.classList.toggle('full', tvFull); const fb = document.getElementById('tvFullBtn'); if (fb) fb.textContent = tvFull ? '◫ Kanallar' : '⛶ Tam'; }
async function loadTvList(force) { try { const res = await (await fetch(force ? '/api/tv/refresh' : '/api/tv/list')).json(); tvChannels = res.channels || []; if (res.customM3u) customM3u = res.customM3u; } catch (e) {} }
async function refreshTvList() { toast('TV listesi güncelleniyor...'); await loadTvList(true); renderTvCats(); renderTvGrid(); }
function renderTvCats() {
  const cats = [['Tümü', '📺'], ['ULUSAL', '🇹🇷'], ['HABER', '📰'], ['SİNEMA', '🎬'], ['SPOR', '⚽'], ['ÇOCUK', '👶'], ['DİZİ', '🎭'], ['MÜZİK', '🎵'], ['Diğer', '⋯']];
  const el = document.getElementById('tvCats'); if (!el) return;
  el.innerHTML = cats.map(([g, ic]) => '<button class="tv-cat-btn' + (tvGroup === g ? ' on' : '') + '" onclick="tvGroup=\'' + g + '\';renderTvCats();renderTvGrid()">' + ic + ' ' + g + ' <small>(' + (g === 'Tümü' ? tvChannels.length : tvChannels.filter(c => c.group === g).length) + ')</small></button>').join('');
}
function renderTvGrid() {
  const grid = document.getElementById('tvGrid'); if (!grid) return;
  const q = tvQuery.trim().toLowerCase();
  const list = tvChannels.filter(c => (tvGroup === 'Tümü' || c.group === tvGroup) && (!q || c.name.toLowerCase().includes(q))).slice(0, 120);
  if (!list.length) { grid.innerHTML = '<small style="color:var(--muted);padding:14px">Aranan kanal bulunamadı.</small>'; return; }
  grid.innerHTML = list.map(c => {
    const on = st.activeMediaType === 'tv' && st.activeRadioId === c.id;
    return '<div class="tv-card-pro' + (on ? ' playing' : '') + '" onclick="playTvChannel(\'' + esc(c.id) + '\')">' + (on ? '<span class="tv-live-tag">CANLI</span>' : '') + '<button class="ch-fav" onclick="event.stopPropagation();toggleFavById(\'tv\',\'' + esc(c.id) + '\')">' + (isFav(c.id) ? '♥' : '♡') + '</button><div class="tv-emblem">' + (c.logo ? '<img src="' + esc(c.logo) + '" onerror="handleTvLogoError(this,\'' + esc(c.name).replace(/'/g, "\\'") + '\')">' : getTvBadgeHtml(c.name)) + '</div><div class="tv-pro-name">' + esc(c.name) + '</div><div class="tv-pro-sub"><span>' + esc(c.group) + '</span><small style="color:var(--muted)">' + (c.urls && c.urls.length > 1 ? c.urls.length + ' kaynak' : 'HD') + '</small></div></div>';
  }).join('');
}
function toggleFavById(t, id) { const c = tvChannels.find(x => x.id === id); if (c) toggleFavItem({ id: c.id, name: c.name, type: 'tv', url: c.url, logo: c.logo || '' }); }
function destroyTvHls() { if (tvHls) { tvHls.destroy(); tvHls = null; } }
function closeTvVideo() { destroyTvHls(); tvPlayingUi = false; tvFull = false; document.getElementById('tvSplit')?.classList.remove('playing', 'full'); const v = document.getElementById('tvVid'); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } syncDockUi(); }
function tryTvSource() {
  const v = document.getElementById('tvVid'), ttl = document.getElementById('tvNowTitle'); if (!v || !tvCurUrls.length) return;
  v.style.objectFit = vidFitCss();
  if (tvCurIdx >= tvCurUrls.length) { if (!tvTryDirect) { tvTryDirect = true; tvCurIdx = 0; } else { if (ttl) ttl.textContent = '❌ ' + tvCurName + ' (Yanıt vermiyor)'; toast(tvCurName + ' şu an yayın vermiyor'); return; } }
  const rawUrl = tvCurUrls[tvCurIdx], srcUrl = tvTryDirect ? rawUrl : ('/api/tv/proxy?u=' + encodeURIComponent(rawUrl));
  if (ttl) ttl.textContent = '📺 ' + tvCurName + (tvCurIdx > 0 || tvTryDirect ? ' (Yedek ' + (tvCurIdx + 1) + ')' : '');
  destroyTvHls(); v.onerror = null; let failed = false; const onFail = () => { if (failed) return; failed = true; tvCurIdx++; tryTvSource(); };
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
  if (prefs.hideVideoSpeed && st.speed >= 20) { toast('20 km/s üzeri: TV ses modunda'); await fetch('/api/tv/play?audioOnly=1&id=' + encodeURIComponent(c.id) + '&name=' + encodeURIComponent(c.name) + '&url=' + encodeURIComponent(urls[0]) + '&logo=' + encodeURIComponent(c.logo || '')); poll(); return; }
  await fetch('/api/tv/play?audioOnly=0&id=' + encodeURIComponent(c.id) + '&name=' + encodeURIComponent(c.name) + '&url=' + encodeURIComponent(urls[0]) + '&logo=' + encodeURIComponent(c.logo || ''));
  tvPlayingUi = true; tvFull = false; document.getElementById('tvSplit')?.classList.add('playing'); document.getElementById('tvSplit')?.classList.remove('full');
  const fb = document.getElementById('tvFullBtn'); if (fb) fb.textContent = '⛶ Tam';
  tvCurUrls = urls; tvCurIdx = 0; tvCurName = c.name; tvTryDirect = false; syncDockUi(); tryTvSource(); poll(); renderTvGrid();
}
async function tvSwitchAudioOnly() { if (!st.activeMediaUrl) return; closeTvVideo(); await fetch('/api/tv/play?audioOnly=1&id=' + encodeURIComponent(st.activeRadioId) + '&name=' + encodeURIComponent(st.activeRadioName) + '&url=' + encodeURIComponent(st.activeMediaUrl) + '&logo=' + encodeURIComponent(st.activeMediaLogo || '')); toast('TV arka planda ses olarak çalıyor'); poll(); }

/* ============ YOUTUBE, MEDYA, WEB, FAVORİLER ============ */
function renderYtView(isMusic) {
  if (isMusic) return openBrandUrl('https://music.youtube.com');
  document.getElementById('viewBox').innerHTML = `<div class="sub-hdr"><button class="back-btn" onclick="goView('home')">←</button><input id="ytQ" class="inp" placeholder="Ne izlemek istersin?" onkeydown="if(event.key==='Enter')ytSearch(false)"><button class="p-btn" onclick="ytSearch(false)">🔍 Ara</button><button class="s-btn" onclick="triggerVoice()">🎤</button></div><div class="chip-row"><button class="chip on" onclick="ytSearch(false,'Belgesel Türkçe')">Belgesel</button><button class="chip" onclick="ytSearch(false,'Komik Videolar')">Eğlence</button><button class="chip" onclick="ytSearch(false,'Araba İncelemeleri')">Otomobil</button><button class="chip" onclick="ytSearch(false,'Hyundai Getz 1.5')">Getz</button></div><div id="ytWrap" style="display:none;flex-direction:column;gap:6px"><div class="set-row"><b id="ytTitle">Video</b><button class="s-btn red" onclick="ytClose()">✖ Kapat</button></div><div id="ytBox" class="vid-box"></div></div><div id="ytList" style="display:flex;flex-direction:column;gap:8px"><small style="color:var(--muted)">Arama yapın veya üstten bir kategori seçin.</small></div>`;
}
async function ytSearch(isMusic, preset) {
  const inp = document.getElementById('ytQ'); if (preset && inp) inp.value = preset;
  const q = inp ? inp.value.trim() : ''; if (!q) return;
  const box = document.getElementById('ytList'); box.innerHTML = '<small style="color:var(--muted)">Aranıyor...</small>';
  try {
    const res = await (await fetch('/api/yt/search?q=' + encodeURIComponent(q))).json();
    if (!res.ok || !res.items || !res.items.length) { box.innerHTML = '<small>Sonuç bulunamadı.</small>'; return; }
    window._ytRes = res.items;
    box.innerHTML = res.items.map((it, i) => '<div class="set-card" style="flex-direction:row;align-items:center;padding:8px"><img src="' + esc(it.thumb) + '" style="width:92px;height:54px;object-fit:cover;border-radius:9px;background:#000;flex-shrink:0"><div style="flex:1;min-width:0"><div class="ch-name">' + esc(it.title) + '</div><div class="ch-info">' + esc(it.channel) + '</div></div><div style="display:flex;gap:6px;flex-shrink:0"><button class="p-btn" style="background:#059669;color:#fff" onclick="ytPlayIdx(' + i + ',\'audio\')">🎵 Dinle</button><button class="p-btn" style="background:#DC2626;color:#fff" onclick="ytPlayIdx(' + i + ',\'video\')">🎬 İzle</button></div></div>').join('');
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
    const v = document.createElement('video'); v.src = videoUrl; v.controls = true; v.autoplay = true; v.playsInline = true; v.style.objectFit = vidFitCss(); v.playbackRate = ytRateNum();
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
  else if (f.builtin || !f.url) { await fetch('/api/radio/play?id=' + encodeURIComponent(f.id)); poll(); }
  else { await fetch('/api/radio/playUrl?id=' + encodeURIComponent(f.id) + '&name=' + encodeURIComponent(f.name) + '&url=' + encodeURIComponent(f.url) + '&logo=' + encodeURIComponent(f.logo || '')); poll(); }
}
async function removeFavIdx(i) { const favs = getFavs(); favs.splice(i, 1); await savePrefs({ favorites: JSON.stringify(favs) }); renderFavorites(); }

/* ============ MODALS & HOST ============ */
function showModal(html) { document.getElementById('modalBox').innerHTML = html; document.getElementById('modalBg').classList.add('show'); }
function closeModal() { document.getElementById('modalBg').classList.remove('show'); }
function poiClick(w) { const v = w === 'home' ? prefs.navHome : prefs.navWork; if (v) navGo(w); else openAddrModal(w); }
function openAddrModal(w) { showModal(`<h3>${w === 'home' ? 'Ev adresini ayarla' : 'İş adresini ayarla'}</h3><input id="addrIn" class="inp" value="${esc(w === 'home' ? prefs.navHome : prefs.navWork)}" placeholder="Adres veya yer adı yazın"><button class="p-btn" onclick="saveAddr('${w}',document.getElementById('addrIn').value)">🔍 Adresi Kaydet</button><button class="m-opt" onclick="saveAddrCurrent('${w}')">🎯 Şu anki konumumu kullan ${st.hasRealGps ? '(' + esc(st.city) + ')' : '(GPS bekleniyor)'}</button><button class="s-btn" onclick="closeModal()">İptal</button>`); }
async function saveAddr(w, v) { if (!v || !v.trim()) return; await savePrefs(w === 'home' ? { navHome: v.trim() } : { navWork: v.trim() }); closeModal(); toast('Adres kaydedildi ✓'); }
async function saveAddrCurrent(w) { if (!st.hasRealGps) { await fetch('/api/weather/refresh'); return toast('Gerçek konum henüz alınamadı, GPS açıkken 3 sn sonra tekrar deneyin'); } await saveAddr(w, st.lat + ',' + st.lon); }
function openNavModal() { showModal(`<h3>🧭 Yol Tarifi</h3><button class="m-opt" onclick="closeModal();poiClick('home')">🏠 Ev ${prefs.navHome ? '• ' + esc(prefs.navHome.slice(0, 22)) : '(Ayarla)'}</button><button class="m-opt" onclick="closeModal();poiClick('work')">💼 İş ${prefs.navWork ? '• ' + esc(prefs.navWork.slice(0, 22)) : '(Ayarla)'}</button><button class="m-opt" onclick="openNearbyModal()">🎯 Yakınımda ›</button><button class="m-opt" onclick="openEditAddrList()">✏️ Ev / İş Düzenle ›</button><button class="s-btn" onclick="closeModal()">Kapat</button>`); }
function openNearbyModal() { showModal(`<h3>🎯 Yakınımda</h3><button class="m-opt" onclick="closeModal();navGo('benzinlik')">⛽ Benzinlik</button><button class="m-opt" onclick="closeModal();navGo('otopark')">🅿️ Otopark</button><button class="m-opt" onclick="closeModal();navGo('dinlenme')">☕ Dinlenme tesisi</button><button class="m-opt" onclick="closeModal();navGo('sarj')">⚡ Şarj istasyonu</button><button class="s-btn" onclick="openNavModal()">← Geri</button>`); }
function openEditAddrList() { showModal(`<h3>✏️ Yerleri Düzenle</h3><button class="m-opt" onclick="openAddrModal('home')">🏠 Ev adresini ayarla</button><button class="m-opt" onclick="openAddrModal('work')">💼 İş adresini ayarla</button><button class="s-btn" onclick="closeModal()">Kapat</button>`); }
function openParkModal() {
  if (st.parkSaved) showModal(`<h3>🚗 Arabam nerede?</h3><button class="m-opt sel" onclick="closeModal();fetch('/api/park/open?mode=walk')">🚶 Arabaya yürü${st.parkDistM >= 0 ? ' • ±' + st.parkDistM + ' m' : ''}</button><button class="m-opt" onclick="closeModal();fetch('/api/park/open?mode=map')">📍 Haritada göster</button><button class="m-opt" onclick="saveParkNow()">🎯 Buraya park ettim</button><button class="m-opt" style="color:#FCA5A5" onclick="fetch('/api/park/forget').then(()=>{closeModal();toast('Park yeri silindi');poll()})">🗑️ Park yerini unut</button>`);
  else showModal(`<h3>🚗 Arabam nerede?</h3><p style="font-size:12px;color:var(--muted)">Konum yalnızca bu telefonda saklanır. ${st.hasRealGps ? 'Anlık: ' + esc(st.city) : 'GPS bekleniyor...'}</p><button class="m-opt sel" onclick="saveParkNow()">🎯 Buraya park ettim</button><button class="s-btn" onclick="closeModal()">Kapat</button>`);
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
function openBluetoothSettings() { hostCall('openBluetoothSettings'); }
function copyUrl() { if (window.AndroidHost) window.AndroidHost.copyText('http://127.0.0.1:8765'); else if (navigator.clipboard) { navigator.clipboard.writeText('http://127.0.0.1:8765'); toast('Kopyalandı!'); } }
function copyText(txt) { if (window.AndroidHost) window.AndroidHost.copyText(txt); else if (navigator.clipboard) { navigator.clipboard.writeText(txt); toast('Kopyalandı!'); } }
async function copyDiagReport() { try { const txt = await (await fetch('/api/diag/export')).text(); copyText(txt); } catch (e) { toast('Rapor alınamadı'); } }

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
    const tr = (st.lastTranscript || '').trim(), rp = (st.lastAiReply || '').trim();
    const isIdleReady = !tr && (!rp || rp.toLowerCase() === 'kral dinleme hazır');
    const isActiveVoice = st.voiceState === 'listening' || st.voiceState === 'processing';
    const isImportant = /indiriliyor|kuruluyor|hata|izin|bulunamadı|veremedi|anahtar|aranıyor|inceliyor|test ediliyor|bağlantı|404|403|401/i.test(rp);
    const curAiKey = tr + '|' + rp;
    if (lastAiKey === '') { lastAiKey = curAiKey; if (isActiveVoice || isImportant) aiShowUntil = Date.now() + 6000; }
    else if (curAiKey !== lastAiKey) { lastAiKey = curAiKey; if (!isIdleReady) aiShowUntil = Date.now() + 6000; }
    if (curAiKey !== dismissedAiKey && (isActiveVoice || isImportant || (!isIdleReady && Date.now() < aiShowUntil))) {
      ai.style.display = 'block'; ai.onclick = () => { dismissedAiKey = curAiKey; aiShowUntil = 0; ai.style.display = 'none'; };
      ai.textContent = ((tr ? '🗣️ "' + tr + '" ' : '') + (rp && rp.toLowerCase() !== 'kral dinleme hazır' ? '→ 🤖 ' + rp : '')).trim() || (isActiveVoice ? '🔴 Sizi dinliyorum...' : '');
    } else ai.style.display = 'none';

    const ls = st.voiceState === 'listening';
    document.getElementById('btnMic').classList.toggle('ls', ls);
    document.getElementById('railMic').classList.toggle('ls', ls);
    document.getElementById('hdrAudioWave').classList.toggle('on', !!st.radioPlaying && ((typeof eGet === 'function') ? eGet('hdrWave', true) : true));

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
  applyClientMode();
  await loadPrefs();
  const introEl = document.getElementById('introAnim');
  if (((typeof eGet === 'function') ? eGet('introAnim', true) : true) && introEl) {
    introEl.classList.add('show');
    setTimeout(() => { introEl.classList.remove('show'); }, 1600);
  }
  goView('home');
  await poll();
  if (!greetedOnce) { greetedOnce = true; setTimeout(() => fetch('/api/greet/auto').catch(() => {}), 1500); }
  setInterval(poll, 1000);
  setInterval(updateClock, 5000);
})();
