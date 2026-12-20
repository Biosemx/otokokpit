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

const GC_ACCENTS = [
  ['#00E5FF', 'Cyan'], ['#FF7A00', 'Turuncu'], ['#39FF14', 'Neon Yeşil'],
  ['#FF2E93', 'Pembe'], ['#FF2424', 'Kırmızı'], ['#FFD700', 'Altın']
];
const GC_NEEDLES = [
  ['#FF2424', 'Kırmızı'], ['#FF7A00', 'Turuncu'], ['#FFFFFF', 'Beyaz'],
  ['#00E5FF', 'Cyan'], ['#39FF14', 'Yeşil'], ['#FF2E93', 'Pembe']
];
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
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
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
  const def = GAUGE_DEFAULTS[m] || GAUGE_DEFAULTS[1];
  const ov = (gaugeStore.modes && gaugeStore.modes[m]) || {};
  return Object.assign({}, def, ov);
}
function setGaugeOpt(k, v) {
  if (!gaugeStore.modes) gaugeStore.modes = {};
  if (!gaugeStore.modes[spMode]) gaugeStore.modes[spMode] = {};
  gaugeStore.modes[spMode][k] = v;
  saveGaugeStore();
  applyGaugeThemeVars(getGaugeCfg(spMode));
  if (spMode >= 1 && spMode <= 3) buildNfsSvg(spMode, true);
  renderGaugeCustomDrawer();
  updateSpeedoUi();
}
function toggleGaugeOpt(k) {
  const c = getGaugeCfg(spMode);
  setGaugeOpt(k, !c[k]);
}
function resetCurrentGaugeCfg() {
  if (gaugeStore.modes) delete gaugeStore.modes[spMode];
  saveGaugeStore();
  applyGaugeThemeVars(getGaugeCfg(spMode));
  if (spMode >= 1 && spMode <= 3) buildNfsSvg(spMode, true);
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
  const r = parseInt(h.slice(0, 2), 16) || 0;
  const g = parseInt(h.slice(2, 4), 16) || 229;
  const b = parseInt(h.slice(4, 6), 16) || 255;
  return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
}
function applyGaugeThemeVars(cfg) {
  const ov = document.getElementById('speedoOverlay');
  if (!ov) return;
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
  toggleFavItem({ id: st.activeRadioId, name: st.activeRadioName, type: st.activeMediaType || 'radio', url: st.activeMediaUrl || '', logo: st.activeMediaLogo || '' });
}
function getShortcuts() { return jParse(prefs.shortcuts, []); }

// Geri tuşu: Özelleştirme paneli -> Kadran -> Modal -> Tam oynatıcı -> TV tam -> Ayarlar -> Radyo -> Düzenleme -> Ana ekran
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

  const titles = { home: 'Ana ekran', getz: 'Getz 1.5 VGT • OBD2', tv: 'Canlı TV & IPTV', radio: 'Radyo', youtube: 'YouTube', ytmusic: 'YT Müzik', media: 'Telefon Medyası', web: 'Web Tarayıcı', favorites: 'Favoriler', settings: 'Ayarlar' };
  document.getElementById('botTitle').textContent = titles[v] || 'KRAL';

  if (v === 'home') renderHome();
  else if (v === 'getz') { if (typeof renderGetz === 'function') renderGetz(); else toast('Getz modülü yüklenemedi'); }
  else if (v === 'tv') renderTvView();
  else if (v === 'radio') { if (typeof renderRadioView === 'function') renderRadioView(); else toast('Radyo modülü yüklenemedi'); }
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

/* ============ LIVE SPEEDOMETER COCKPIT (5 MOD + NFS + SWIPE + ÖZELLEŞTİR) ============ */
function openSpeedo() {
  buildSpeedoSvg();
  initSpeedoSwipe();
  const ov = document.getElementById('speedoOverlay');
  ov.classList.add('show');
  const mapBg = document.getElementById('spMapBg');
  const showMap = (typeof eGet === 'function') && eGet('spMapAnim', false);
  mapBg.style.display = showMap ? 'block' : 'none';
  if (showMap && st.hasRealGps) {
    mapBg.style.backgroundImage = 'url("https://tile.openstreetmap.org/15/' + lon2tile(st.lon, 15) + '/' + lat2tile(st.lat, 15) + '.png")';
  }
  setSpeedoMode(spMode, 0);
}
function closeSpeedo() {
  stopGaugeDemo();
  closeGaugeCustom();
  document.getElementById('speedoOverlay').classList.remove('show');
}

function stepSpeedoMode(dir) {
  const next = (spMode + dir + GAUGE_META.length) % GAUGE_META.length;
  setSpeedoMode(next, dir);
}

function setSpeedoMode(m, animDir) {
  spMode = Math.max(0, Math.min(GAUGE_META.length - 1, Number(m) || 0));
  const cfg = getGaugeCfg(spMode);
  const meta = GAUGE_META[spMode];
  applyGaugeThemeVars(cfg);

  const isDrive = spMode === 0;
  const isNfs = spMode >= 1 && spMode <= 3;
  const isAnalog = spMode === 4;

  const layDrive = document.getElementById('spDriveLayout');
  const layNfs = document.getElementById('spNfsLayout');
  const layAna = document.getElementById('spAnalogLayout');

  if (layDrive) layDrive.style.display = isDrive ? 'grid' : 'none';
  if (layNfs) layNfs.style.display = isNfs ? 'grid' : 'none';
  if (layAna) layAna.style.display = isAnalog ? 'grid' : 'none';

  document.getElementById('spSegmentWrap').style.display = isDrive ? 'none' : 'flex';
  const titleEl = document.getElementById('spTopCenterTitle');
  if (titleEl) titleEl.textContent = meta.title;
  const hintEl = document.getElementById('spModeHint');
  if (hintEl) hintEl.textContent = (spMode + 1) + ' / ' + GAUGE_META.length + ' • ' + meta.name;

  for (let i = 0; i < GAUGE_META.length; i++) {
    const d = document.getElementById('spDot' + i);
    if (d) d.className = 'sp-dot' + (i === spMode ? ' on' : '');
  }

  if (isNfs) buildNfsSvg(spMode, true);
  if (isAnalog) buildSpeedoSvg(true);

  if (animDir) {
    const activeEl = isDrive ? layDrive : (isNfs ? layNfs : layAna);
    if (activeEl) {
      activeEl.classList.remove('sp-slide-left', 'sp-slide-right');
      void activeEl.offsetWidth;
      activeEl.classList.add(animDir > 0 ? 'sp-slide-left' : 'sp-slide-right');
    }
  }
  updateSpeedoUi();
}

// Dokunmatik swipe (telefon & Android Auto dokunmatik + mouse sürükleme)
function initSpeedoSwipe() {
  if (spSwipeBound) return;
  const zone = document.getElementById('spSwipeZone');
  if (!zone) return;
  spSwipeBound = true;

  let sx = 0, sy = 0, tracking = false;
  const start = (x, y, tgt) => {
    const drw = document.getElementById('spCustomDrawer');
    if (drw && drw.classList.contains('show')) return;
    if (tgt && tgt.closest && tgt.closest('button, input, select')) return;
    sx = x; sy = y; tracking = true;
  };
  const end = (x, y) => {
    if (!tracking) return;
    tracking = false;
    const dx = sx - x, dy = sy - y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      stepSpeedoMode(dx > 0 ? 1 : -1);
    }
  };

  zone.addEventListener('touchstart', e => {
    const t = e.changedTouches[0];
    start(t.clientX, t.clientY, e.target);
  }, { passive: true });
  zone.addEventListener('touchend', e => {
    const t = e.changedTouches[0];
    end(t.clientX, t.clientY);
  }, { passive: true });

  zone.addEventListener('mousedown', e => start(e.clientX, e.clientY, e.target));
  window.addEventListener('mouseup', e => end(e.clientX, e.clientY));
}

// Özelleştirme çekmecesi
function openGaugeCustom() {
  renderGaugeCustomDrawer();
  document.getElementById('spCustomDrawer').classList.add('show');
}
function closeGaugeCustom() {
  const drw = document.getElementById('spCustomDrawer');
  if (drw) drw.classList.remove('show');
}
function renderGaugeCustomDrawer() {
  const cfg = getGaugeCfg(spMode);
  const sub = document.getElementById('spCdSub');
  if (sub) sub.textContent = GAUGE_META[spMode]?.name || 'Kadran';

  const aRow = document.getElementById('gcAccentRow');
  if (aRow) aRow.innerHTML = GC_ACCENTS.map(([hex, nm]) =>
    '<button class="gc-swatch' + (cfg.accent.toLowerCase() === hex.toLowerCase() ? ' on' : '') + '" style="background:' + hex + ';color:' + hex + '" title="' + nm + '" onclick="setGaugeOpt(\'accent\',\'' + hex + '\')"></button>'
  ).join('');

  const nRow = document.getElementById('gcNeedleRow');
  if (nRow) nRow.innerHTML = GC_NEEDLES.map(([hex, nm]) =>
    '<button class="gc-swatch' + (cfg.needle.toLowerCase() === hex.toLowerCase() ? ' on' : '') + '" style="background:' + hex + ';color:' + hex + '" title="' + nm + '" onclick="setGaugeOpt(\'needle\',\'' + hex + '\')"></button>'
  ).join('');

  const fRow = document.getElementById('gcFaceRow');
  if (fRow) fRow.innerHTML = GC_FACES.map(([k, nm]) =>
    '<button class="gc-chip' + (cfg.face === k ? ' on' : '') + '" onclick="setGaugeOpt(\'face\',\'' + k + '\')">' + nm + '</button>'
  ).join('');

  const mRow = document.getElementById('gcMaxRow');
  if (mRow) mRow.innerHTML = GC_MAX_SCALES.map(mx =>
    '<button class="gc-chip' + (Number(cfg.maxScale) === mx ? ' on' : '') + '" onclick="setGaugeOpt(\'maxScale\',' + mx + ')">' + mx + ' km/s</button>'
  ).join('');

  const fnRow = document.getElementById('gcFontRow');
  if (fnRow) fnRow.innerHTML =
    '<button class="gc-chip' + (cfg.italic ? ' on' : '') + '" onclick="setGaugeOpt(\'italic\',true)">Eğik Yarış</button>' +
    '<button class="gc-chip' + (!cfg.italic ? ' on' : '') + '" onclick="setGaugeOpt(\'italic\',false)">Düz Modern</button>';

  document.getElementById('gcTogGear')?.classList.toggle('on', !!cfg.showGear);
  document.getElementById('gcTogShift')?.classList.toggle('on', !!cfg.showShift);
  document.getElementById('gcTogBars')?.classList.toggle('on', !!cfg.showBars);
}

// Park halindeyken NFS ibresini 0 -> max -> 0 süpürme testi
function toggleGaugeDemo() {
  if (gaugeDemoActive) stopGaugeDemo();
  else startGaugeDemo();
}
function startGaugeDemo() {
  gaugeDemoActive = true;
  gaugeDemoStart = performance.now();
  const btn = document.getElementById('spTestGasBtn');
  if (btn) { btn.classList.add('on'); btn.textContent = '■ Dur'; }
  const tick = (now) => {
    if (!gaugeDemoActive) return;
    const t = ((now - gaugeDemoStart) / 1000) % 7.5;
    const mx = Math.min(220, getGaugeCfg(spMode).maxScale || 220);
    if (t < 4.5) {
      // Gerçekçi hızlanma eğrisi
      const p = t / 4.5;
      gaugeDemoSpeed = Math.round(mx * Math.pow(p, 0.85));
    } else if (t < 5.2) {
      gaugeDemoSpeed = mx;
    } else {
      const p = (t - 5.2) / 2.3;
      gaugeDemoSpeed = Math.round(mx * (1 - p));
    }
    updateSpeedoUi();
    gaugeDemoRaf = requestAnimationFrame(tick);
  };
  gaugeDemoRaf = requestAnimationFrame(tick);
}
function stopGaugeDemo() {
  gaugeDemoActive = false;
  gaugeDemoSpeed = 0;
  if (gaugeDemoRaf) { cancelAnimationFrame(gaugeDemoRaf); gaugeDemoRaf = null; }
  const btn = document.getElementById('spTestGasBtn');
  if (btn) { btn.classList.remove('on'); btn.textContent = '▶ Test'; }
  updateSpeedoUi();
}

function resetTripStats() {
  tripDist = 0.0; tripSec = 0; maxSpeedHit = 0; speedSum = 0; speedSamples = 0;
  lastTripTime = Date.now(); toast('Yol bilgisayarı sıfırlandı');
}

function lon2tile(lon, zoom) { return Math.floor((lon + 180) / 360 * Math.pow(2, zoom)); }
function lat2tile(lat, zoom) { return Math.floor((1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * Math.pow(2, zoom)); }

function calcGear(spd) {
  if (spd <= 1) return 'N';
  if (spd < 30) return '1';
  if (spd < 60) return '2';
  if (spd < 95) return '3';
  if (spd < 135) return '4';
  return '5';
}

// NFS Underground 1 / Pro Street Carbon / JDM Drift dinamik SVG çizici
function buildNfsSvg(mode, force) {
  const wrap = document.getElementById('spNfsWrap');
  if (!wrap) return;
  if (!force && wrap.dataset.mode === String(mode)) return;
  wrap.dataset.mode = String(mode);

  const cfg = getGaugeCfg(mode);
  const acc = cfg.accent || '#00E5FF';
  const ndl = cfg.needle || '#FF2424';
  const maxS = Number(cfg.maxScale) || 260;
  const fStyle = cfg.italic ? 'italic' : 'normal';
  const redStart = Math.round(maxS * 0.77);
  const stepMinor = maxS <= 200 ? 10 : 10;
  const stepMajor = 20;
  const lblEvery = maxS <= 220 ? 20 : 40;
  const badgeTxt = GAUGE_META[mode]?.title || 'UNDERGROUND';

  let faceFill = 'url(#nfsFaceGrad)';
  if (cfg.face === 'carbon') faceFill = 'url(#nfsCarbon)';
  else if (cfg.face === 'glass') faceFill = 'url(#nfsGlass)';
  else if (cfg.face === 'brushed') faceFill = 'url(#nfsBrushed)';

  let svg = '<svg viewBox="0 0 300 300" width="100%" height="100%">' +
    '<defs>' +
    '<radialGradient id="nfsFaceGrad" cx="50%" cy="42%" r="60%"><stop offset="0%" stop-color="#111827"/><stop offset="72%" stop-color="#06090F"/><stop offset="100%" stop-color="#020307"/></radialGradient>' +
    '<radialGradient id="nfsGlass" cx="50%" cy="30%" r="65%"><stop offset="0%" stop-color="' + acc + '" stop-opacity="0.22"/><stop offset="55%" stop-color="#0A1220" stop-opacity="0.92"/><stop offset="100%" stop-color="#03060C" stop-opacity="0.98"/></radialGradient>' +
    '<radialGradient id="nfsBrushed" cx="50%" cy="45%" r="58%"><stop offset="0%" stop-color="#273244"/><stop offset="58%" stop-color="#0F172A"/><stop offset="100%" stop-color="#05080F"/></radialGradient>' +
    '<pattern id="nfsCarbon" width="8" height="8" patternUnits="userSpaceOnUse">' +
      '<rect width="8" height="8" fill="#07090E"/>' +
      '<rect width="4" height="4" fill="#151923"/><rect x="4" y="4" width="4" height="4" fill="#151923"/>' +
      '<rect x="4" width="4" height="4" fill="#0C0F16"/><rect y="4" width="4" height="4" fill="#0C0F16"/>' +
    '</pattern>' +
    '<linearGradient id="nfsArcGrad" x1="0%" y1="100%" x2="100%" y2="0%">' +
      '<stop offset="0%" stop-color="' + acc + '"/><stop offset="72%" stop-color="' + acc + '"/><stop offset="100%" stop-color="#FF2424"/>' +
    '</linearGradient>' +
    '<filter id="nfsGlow"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    '</defs>' +

    // Dış metalik & neon halka
    '<circle cx="150" cy="150" r="144" fill="#05070C" stroke="#243045" stroke-width="3"/>' +
    '<circle cx="150" cy="150" r="139" fill="none" stroke="' + acc + '" stroke-opacity="0.52" stroke-width="2" filter="url(#nfsGlow)"/>' +
    '<circle cx="150" cy="150" r="134" fill="' + faceFill + '" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/>' +

    // İç neon dekoratif yay
    '<path d="M 63.73 236.27 A 122 122 0 1 1 236.27 236.27" fill="none" stroke="rgba(255,255,255,0.09)" stroke-width="12" stroke-linecap="round"/>' +
    '<path id="nfsSpeedArc" d="M 63.73 236.27 A 122 122 0 1 1 236.27 236.27" fill="none" stroke="url(#nfsArcGrad)" stroke-width="11" stroke-linecap="round" stroke-dasharray="575" stroke-dashoffset="575" filter="url(#nfsGlow)"/>';

  // Yan barlar (TURBO sol & SU/TEMP sağ)
  if (cfg.showBars) {
    svg +=
      '<path d="M 75.5 193 A 86 86 0 0 1 75.5 107" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="6" stroke-linecap="round"/>' +
      '<path id="nfsTurboArc" d="M 75.5 193 A 86 86 0 0 1 75.5 107" fill="none" stroke="' + acc + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="90" stroke-dashoffset="90" filter="url(#nfsGlow)"/>' +
      '<text x="86" y="206" fill="' + acc + '" font-size="8" font-weight="900" font-style="italic" text-anchor="middle">TURBO</text>' +
      '<path d="M 224.5 193 A 86 86 0 0 0 224.5 107" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="6" stroke-linecap="round"/>' +
      '<path id="nfsTempArc" d="M 224.5 193 A 86 86 0 0 0 224.5 107" fill="none" stroke="#F59E0B" stroke-width="6" stroke-linecap="round" stroke-dasharray="90" stroke-dashoffset="52"/>' +
      '<text x="214" y="206" fill="#F59E0B" font-size="8" font-weight="900" font-style="italic" text-anchor="middle">SU °C</text>';
  }

  // Skala çizgileri ve rakamlar
  for (let s = 0; s <= maxS; s += stepMinor) {
    const ratio = s / maxS;
    const rad = (-225 + ratio * 270) * Math.PI / 180;
    const isMaj = (s % stepMajor === 0);
    const isRed = s >= redStart;
    const rOut = 128;
    const rIn = isMaj ? 112 : 119;
    const x1 = 150 + rOut * Math.cos(rad), y1 = 150 + rOut * Math.sin(rad);
    const x2 = 150 + rIn * Math.cos(rad), y2 = 150 + rIn * Math.sin(rad);
    const col = isRed ? '#FF2424' : (isMaj ? '#F8FAFC' : 'rgba(203,213,225,0.45)');
    svg += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + col + '" stroke-width="' + (isMaj ? '2.8' : '1.4') + '" stroke-linecap="round"/>';
    if (s % lblEvery === 0) {
      const tx = 150 + 96 * Math.cos(rad), ty = 150 + 96 * Math.sin(rad) + 5;
      svg += '<text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" fill="' + (isRed ? '#FF4D4D' : '#E2E8F0') + '" font-size="13" font-weight="900" font-style="' + fStyle + '" text-anchor="middle">' + s + '</text>';
    }
  }

  // Shift-light LED ışığı (Redline uyarıcı)
  if (cfg.showShift) {
    svg += '<g id="nfsShiftLight" opacity="0.28">' +
      '<circle cx="136" cy="70" r="4" fill="#FACC15"/>' +
      '<circle cx="150" cy="67" r="5" fill="#FF2424"/>' +
      '<circle cx="164" cy="70" r="4" fill="#FACC15"/>' +
      '</g>';
  }

  // Alt marka başlığı + Dijital hız
  svg += '<text x="150" y="96" fill="' + acc + '" font-size="9.5" font-weight="900" font-style="' + fStyle + '" text-anchor="middle" letter-spacing="2" opacity="0.9">' + esc(badgeTxt) + '</text>' +
    '<rect x="108" y="196" width="84" height="44" rx="10" fill="rgba(2,6,14,0.86)" stroke="' + acc + '" stroke-opacity="0.55" stroke-width="1.3"/>' +
    '<text id="nfsSpeedTxt" x="150" y="222" fill="#FFFFFF" font-size="25" font-weight="900" font-style="' + fStyle + '" text-anchor="middle">0</text>' +
    '<text x="150" y="235" fill="' + acc + '" font-size="8" font-weight="800" text-anchor="middle" letter-spacing="1.6">KM / S</text>';

  // Vites göstergesi rozeti
  if (cfg.showGear) {
    svg += '<g id="nfsGearBox">' +
      '<rect x="131" y="248" width="38" height="24" rx="7" fill="rgba(255,255,255,0.06)" stroke="' + acc + '" stroke-width="1.4"/>' +
      '<text id="nfsGearTxt" x="150" y="265" fill="#FFFFFF" font-size="15" font-weight="900" font-style="italic" text-anchor="middle">N</text>' +
      '</g>';
  }

  // Agresif NFS Yarış İbresi (Merkez: 150,150; 0 km/s = -135°, Max = +135°)
  svg += '<g id="nfsNeedle" transform="rotate(-135 150 150)">' +
    '<polygon points="150,30 144,154 150,174 156,154" fill="' + ndl + '" filter="url(#nfsGlow)"/>' +
    '<line x1="150" y1="32" x2="150" y2="152" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="1.1"/>' +
    '<circle cx="150" cy="150" r="14" fill="#0B111C" stroke="' + ndl + '" stroke-width="2.5"/>' +
    '<circle cx="150" cy="150" r="5" fill="' + ndl + '"/>' +
    '</g></svg>';

  wrap.innerHTML = svg;
}

// Klasik Analog VGT 1.5 Kadran (İbre açısı -135..+135 olarak düzeltildi)
function buildSpeedoSvg(force) {
  const wrap = document.getElementById('spAnalogWrap');
  if (!wrap || (!force && wrap.innerHTML.trim())) return;
  const cfg = getGaugeCfg(4);
  const maxS = Number(cfg.maxScale) || 260;
  const acc = cfg.accent || '#D9B45B';
  const ndl = cfg.needle || '#EF4444';

  let svg = '<svg viewBox="0 0 300 300" width="100%" height="100%">' +
    '<circle cx="150" cy="150" r="136" fill="#090D14" stroke="#1E293B" stroke-width="6"/>' +
    '<circle cx="150" cy="150" r="118" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="20"/>';
  for (let s = 0; s <= maxS; s += 20) {
    const rad = (-225 + (s / maxS) * 270) * Math.PI / 180;
    const x1 = 150 + 108 * Math.cos(rad), y1 = 150 + 108 * Math.sin(rad);
    const x2 = 150 + 96 * Math.cos(rad), y2 = 150 + 96 * Math.sin(rad);
    const col = s >= maxS * 0.77 ? '#EF4444' : (s >= maxS * 0.54 ? '#FACC15' : acc);
    svg += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + col + '" stroke-width="3" stroke-linecap="round"/>';
    if (s % 40 === 0) {
      const tx = 150 + 78 * Math.cos(rad), ty = 150 + 78 * Math.sin(rad) + 5;
      svg += '<text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" fill="#94A3B8" font-size="12" font-weight="800" text-anchor="middle">' + s + '</text>';
    }
  }
  svg += '<circle cx="150" cy="150" r="42" fill="#111827" stroke="#334155" stroke-width="3"/>' +
    '<text x="150" y="143" fill="' + acc + '" font-size="13" font-weight="900" text-anchor="middle" letter-spacing="1">KRAL</text>' +
    '<text x="150" y="162" fill="#94A3B8" font-size="10" font-weight="700" text-anchor="middle">VGT 1.5</text>' +
    '<g id="spNeedle" transform="rotate(-135 150 150)"><polygon points="150,42 144,150 156,150" fill="' + ndl + '"/><circle cx="150" cy="150" r="10" fill="#F8FAFC"/></g></svg>';
  wrap.innerHTML = svg;
}

function updateSpeedoUi() {
  const ov = document.getElementById('speedoOverlay');
  if (!ov || !ov.classList.contains('show')) return;

  const spd = gaugeDemoActive ? gaugeDemoSpeed : (st.speed || 0);
  const cfg = getGaugeCfg(spMode);
  const maxS = Number(cfg.maxScale) || 260;
  const ratio = Math.max(0, Math.min(1, spd / maxS));

  // MolaDrive
  const dn = document.getElementById('spDriveNum');
  if (dn) dn.textContent = spd;
  const arcProg = document.getElementById('spArcProgress');
  if (arcProg) arcProg.style.strokeDashoffset = String(290 - Math.min(1, spd / 200) * 230);

  // NFS Underground (1-3)
  const nfsAng = -135 + ratio * 270;
  const nfsNeedle = document.getElementById('nfsNeedle');
  if (nfsNeedle) nfsNeedle.setAttribute('transform', 'rotate(' + nfsAng.toFixed(1) + ' 150 150)');
  const nfsArc = document.getElementById('nfsSpeedArc');
  if (nfsArc) nfsArc.style.strokeDashoffset = String((575 * (1 - ratio)).toFixed(1));
  const nfsTxt = document.getElementById('nfsSpeedTxt');
  if (nfsTxt) nfsTxt.textContent = spd;
  const nfsGear = document.getElementById('nfsGearTxt');
  if (nfsGear) nfsGear.textContent = calcGear(spd);
  const shiftEl = document.getElementById('nfsShiftLight');
  if (shiftEl) shiftEl.classList.toggle('flash', ratio >= 0.78);
  const turboArc = document.getElementById('nfsTurboArc');
  if (turboArc) {
    const turboRatio = gaugeDemoActive
      ? Math.min(1, ratio * 1.15)
      : (st.map ? Math.max(0, Math.min(1, (Number(st.map) - 0.9) / 1.5)) : ratio * 0.85);
    turboArc.style.strokeDashoffset = String((90 * (1 - turboRatio)).toFixed(1));
  }
  const tempArc = document.getElementById('nfsTempArc');
  if (tempArc) {
    const tempVal = gaugeDemoActive ? 88 : (Number(st.coolantTemp) || 0);
    const tRatio = Math.max(0, Math.min(1, tempVal / 120));
    tempArc.style.strokeDashoffset = String((90 * (1 - tRatio)).toFixed(1));
    tempArc.setAttribute('stroke', tempVal >= 100 ? '#EF4444' : '#F59E0B');
  }

  // Klasik Analog (4)
  const anaRatio = Math.max(0, Math.min(1, spd / (Number(getGaugeCfg(4).maxScale) || 260)));
  const needle = document.getElementById('spNeedle');
  if (needle) needle.setAttribute('transform', 'rotate(' + (-135 + anaRatio * 270).toFixed(1) + ' 150 150)');

  // Üst segment bar
  const segWrap = document.getElementById('spBarSegs');
  if (segWrap && !segWrap.children.length) {
    let sHtml = '';
    for (let i = 0; i < 36; i++) sHtml += '<div class="sp-seg" id="seg_' + i + '"></div>';
    segWrap.innerHTML = sHtml;
  }
  const activeSegs = Math.round(ratio * 36);
  for (let i = 0; i < 36; i++) {
    const el = document.getElementById('seg_' + i);
    if (el) el.className = i < activeSegs ? ('sp-seg ' + (i < 22 ? 'on-low' : (i < 29 ? 'on-mid' : 'on-hi'))) : 'sp-seg';
  }

  // Yolculuk hesapları (demo sırasında sahte km yazmaz)
  const now = Date.now();
  const dt = (now - lastTripTime) / 1000.0;
  lastTripTime = now;
  const realSpd = st.speed || 0;
  if (dt > 0 && dt < 10) {
    tripDist += (realSpd / 3600.0) * dt;
    tripSec += dt;
  }
  if (realSpd > maxSpeedHit) maxSpeedHit = realSpd;
  speedSum += realSpd; speedSamples++;
  const avgSpd = speedSamples ? Math.round(speedSum / speedSamples) : 0;

  const distStr = tripDist >= 10 ? tripDist.toFixed(1) : tripDist.toFixed(2);
  const durStr = Math.round(tripSec / 60) + ' dk';
  const showMax = gaugeDemoActive ? Math.max(maxSpeedHit, spd) : maxSpeedHit;

  document.getElementById('spDist').innerHTML = distStr + ' <small>km</small>';
  document.getElementById('spDur').innerHTML = durStr;
  document.getElementById('spAvg').innerHTML = avgSpd + ' <small>km/s</small>';
  document.getElementById('spMax').innerHTML = showMax + ' <small>km/s</small>';

  document.getElementById('spNfsDist').innerHTML = distStr + ' <small>km</small>';
  document.getElementById('spNfsDur').innerHTML = durStr;
  document.getElementById('spNfsAvg').innerHTML = avgSpd + ' <small>km/s</small>';
  document.getElementById('spNfsMax').innerHTML = showMax + ' <small>km/s</small>';

  document.getElementById('spDriveDur').textContent = durStr;
  document.getElementById('spDriveDist').textContent = distStr + ' km';
  document.getElementById('spDriveAvg').textContent = avgSpd + ' km/s';

  const gpsEl = document.getElementById('spGps');
  if (st.hasRealGps) { gpsEl.textContent = 'GPS BAĞLI • ' + st.city; gpsEl.className = 'sp-gps ok'; }
  else { gpsEl.textContent = 'KONUM BEKLENİYOR'; gpsEl.className = 'sp-gps'; }

  const motorPill = document.getElementById('spMotorPill');
  if (gaugeDemoActive) motorPill.textContent = 'TEST GAZI • ' + spd + ' km/s';
  else if (st.obdStatus && st.obdStatus.includes('Bağlı')) motorPill.textContent = st.coolantTemp + '°C • ' + st.voltage + 'V';
  else if (st.demoMode) motorPill.textContent = 'Demo Modu';
  else motorPill.textContent = 'Motor Kapalı';

  const mediaPlaying = st.radioPlaying && st.activeRadioName && st.activeRadioName !== 'Seçilmedi';
  document.getElementById('spPlayBtn').textContent = st.radioPlaying ? '⏸' : '▶';
  document.getElementById('spMediaTitle').textContent = mediaPlaying ? st.activeRadioName : 'Medya seçilmedi';
  document.getElementById('spMediaSub').textContent = mediaPlaying ? (st.activeMediaSub || 'Canlı akış') : 'Canlı yayın veya müzik';
  document.getElementById('spProgBar').style.width = st.radioPlaying ? '72%' : '0%';
}
setInterval(updateSpeedoUi, 400);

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
  else if (st.activeMediaType === 'yt') openBrandUrl('https://music.youtube.com');
  else {
    curView = 'radio'; document.getElementById('rail').classList.add('show'); document.getElementById('poiBar').style.display = 'none';
    if (radioItems.length && typeof renderRadioView === 'function') { radioScreen = 'list'; renderRadioView(); }
    else if (typeof openRadioCat === 'function') openRadioCat('tr', 'Türk radyoları');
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
  if (st.activeMediaType === 'radio' && radioItems.length > 1 && typeof playRadioItemObj === 'function') {
    const idx = radioItems.findIndex(x => x.id === st.activeRadioId);
    if (idx >= 0) { await playRadioItemObj(radioItems[(idx + dir + radioItems.length) % radioItems.length]); return; }
  }
  await fetch('/api/media/skip?dir=' + dir); poll();
}

/* ============ CANLI TV ============ */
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

/* ============ YOUTUBE ============ */
function renderYtView(isMusic) {
  if (isMusic) return openBrandUrl('https://music.youtube.com');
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
    if (curView === 'getz' && typeof updateGetzLive === 'function') updateGetzLive();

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
