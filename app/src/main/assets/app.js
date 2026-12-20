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
let spMode = 0; // 0: Dijital, 1: Analog
let tripDist = 0.0, tripSec = 0, maxSpeedHit = 0, speedSum = 0, speedSamples = 0;
let lastTripTime = Date.now();

const DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const EQ_FREQ = ['31', '62', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'];

const DEFAULT_HIDDEN = ['netflix', 'disney', 'prime', 'tabii', 'exxen', 'max'];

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

  // Başlıkta karşılama / saat gizleme tercihi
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

window.kokpitBack = function () {
  if (document.getElementById('speedoOverlay').classList.contains('show')) { closeSpeedo(); return true; }
  if (document.getElementById('modalBg').classList.contains('show')) { closeModal(); return true; }
  if (document.getElementById('fullPlayer').classList.contains('show')) { closeFullPlayer(); return true; }
  if (curView === 'tv' && tvFull) { toggleTvFull(); return true; }
  if (curView === 'settings' && typeof settingsBack === 'function' && settingsBack()) return true;
  if (curView === 'radio' && radioScreen !== 'menu') { radioScreen = 'menu'; renderRadioView(); return true; }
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
  else if (v === 'ytmusic') renderYtView(true);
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
}
function closeSpeedo() { document.getElementById('speedoOverlay').classList.remove('show'); }
function setSpeedoMode(m) {
  spMode = m;
  document.getElementById('spModeDig').style.display = m === 0 ? 'flex' : 'none';
  document.getElementById('spModeAna').style.display = m === 1 ? 'flex' : 'none';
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
  document.getElementById('spDigVal').textContent = spd;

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
    tripDist += (spd / 3600.0) * (dt / 3600.0);
    tripSec += dt;
  }
  if (spd > maxSpeedHit) maxSpeedHit = spd;
  speedSum += spd; speedSamples++;
  const avgSpd = speedSamples ? Math.round(speedSum / speedSamples) : 0;

  document.getElementById('spDist').innerHTML = (tripDist >= 10 ? tripDist.toFixed(1) : tripDist.toFixed(2)) + ' <small>km</small>';
  document.getElementById('spDur').innerHTML = Math.round(tripSec / 60) + ' <small>dk</small>';
  document.getElementById('spAvg').innerHTML = avgSpd + ' <small>km/s</small>';
  document.getElementById('spMax').innerHTML = maxSpeedHit + ' <small>km/s</small>';

  const gpsEl = document.getElementById('spGps');
  if (st.hasRealGps) { gpsEl.textContent = 'GPS BAĞLI • ' + st.city; gpsEl.className = 'sp-gps ok'; }
  else { gpsEl.textContent = 'KONUM BEKLENİYOR'; gpsEl.className = 'sp-gps'; }

  const motorPill = document.getElementById('spMotorPill');
  if (st.obdStatus && st.obdStatus.includes('Bağlı')) motorPill.textContent = st.coolantTemp + '°C • ' + st.voltage + 'V';
  else if (st.demoMode) motorPill.textContent = 'Demo Modu';
  else motorPill.textContent = 'Motor Kapalı / OBD Yok';

  const mediaPlaying = st.radioPlaying && st.activeRadioName && st.activeRadioName !== 'Seçilmedi';
  document.getElementById('spPlayBtn').textContent = st.radioPlaying ? '⏸' : '▶';
  document.getElementById('spMediaTitle').textContent = mediaPlaying ? st.activeRadioName : 'Medya seçilmedi';
  document.getElementById('spMediaSub').textContent = mediaPlaying ? (st.activeMediaSub || 'Canlı akış') : 'Canlı yayın veya müzik';
  document.getElementById('spWave').classList.toggle('on', !!st.radioPlaying);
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
function renderHome() {
  const vb = document.getElementById('viewBox');
  const hid = getHiddenIds();
  const cards = getOrderedCards().filter(c => editDash || (!hid.includes(c.id) && isPluginEnabled(c.id)));
  const parkSub = st.parkSaved ? ('Park: ' + (st.parkDistM >= 0 ? '±' + st.parkDistM + ' m' : 'Kayıtlı')) : 'Park yeri kaydı & rota';
  const getzSub = st.obdStatus && st.obdStatus.includes('Bağlı') ? ('Su: ' + st.coolantTemp + '°C • ' + st.speed + ' km/s') : 'OBD2, VGT Test ve Arıza';

  let html = '<div class="card-grid">';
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

/* ============ RADIO-BROWSER ============ */
function renderRadioView() {
  if (radioScreen === 'menu') {
    document.getElementById('viewBox').innerHTML = `
      <div class="sub-hdr"><button class="back-btn" onclick="goView('home')">←</button><div class="sub-ttl">Radyo</div>
        <input id="rbSearch" class="inp" style="max-width:210px" placeholder="Tüm dünyada ara..." onkeydown="if(event.key==='Enter')openRadioCat('search','Arama: '+this.value,this.value)">
        <button class="p-btn" onclick="openRadioCat('search','Arama',document.getElementById('rbSearch').value)">🔍</button></div>
      <div class="set-menu-list">
        <button class="set-menu-card" style="--c-tint:rgba(217,180,91,0.16);--c-badge:rgba(217,180,91,0.22)" onclick="openRadioCat('tr','Türk radyoları')"><span class="smc-ico">📻</span><div class="smc-info"><div class="smc-ttl">Türk radyoları</div><div class="smc-sub">Türkiye'nin canlı çalışan istasyonları</div></div><span class="smc-arr">›</span></button>
        <button class="set-menu-card" style="--c-tint:rgba(20,184,166,0.14);--c-badge:rgba(20,184,166,0.22)" onclick="openRadioCat('popular','Popüler')"><span class="smc-ico">📈</span><div class="smc-info"><div class="smc-ttl">Popüler</div><div class="smc-sub">En çok dinlenen radyolar</div></div><span class="smc-arr">›</span></button>
        <button class="set-menu-card" style="--c-tint:rgba(245,158,11,0.14);--c-badge:rgba(245,158,11,0.22)" onclick="openRadioCat('topvote','En çok oy alan')"><span class="smc-ico">★</span><div class="smc-info"><div class="smc-ttl">En çok oy alan</div><div class="smc-sub">Topluluk tarafından beğenilenler</div></div><span class="smc-arr">›</span></button>
        <button class="set-menu-card" style="--c-tint:rgba(56,189,248,0.14);--c-badge:rgba(56,189,248,0.22)" onclick="openRadioCountries()"><span class="smc-ico">🌍</span><div class="smc-info"><div class="smc-ttl">Ülkeler</div><div class="smc-sub">Ülkeye göre göz at</div></div><span class="smc-arr">›</span></button>
        <button class="set-menu-card" style="--c-tint:rgba(139,92,246,0.14);--c-badge:rgba(139,92,246,0.22)" onclick="openRadioTags()"><span class="smc-ico">🏷️</span><div class="smc-info"><div class="smc-ttl">Etiketler</div><div class="smc-sub">Pop, rock, arabesk ve diğer türler</div></div><span class="smc-arr">›</span></button>
        <button class="set-menu-card" style="--c-tint:rgba(16,185,129,0.14);--c-badge:rgba(16,185,129,0.22)" onclick="openBuiltin15()"><span class="smc-ico">⭐</span><div class="smc-info"><div class="smc-ttl">Hızlı 15 Yedekli Liste</div><div class="smc-sub">En popüler Türk radyoları</div></div><span class="smc-arr">›</span></button>
      </div>`;
  } else if (radioScreen === 'countries') {
    document.getElementById('viewBox').innerHTML = `<div class="sub-hdr"><button class="back-btn" onclick="radioScreen='menu';renderRadioView()">←</button><div class="sub-ttl">Ülkeler</div><input class="inp" style="max-width:200px" placeholder="Ülke filtrele..." oninput="renderCountriesList(this.value)"></div><div id="rbCatList" class="ch-grid"><small style="color:var(--muted)">Yükleniyor...</small></div>`;
    renderCountriesList('');
  } else if (radioScreen === 'tags') {
    document.getElementById('viewBox').innerHTML = `<div class="sub-hdr"><button class="back-btn" onclick="radioScreen='menu';renderRadioView()">←</button><div class="sub-ttl">Etiketler</div><input class="inp" style="max-width:200px" placeholder="Tür filtrele..." oninput="renderTagsList(this.value)"></div><div id="rbCatList" class="ch-grid"><small style="color:var(--muted)">Yükleniyor...</small></div>`;
    renderTagsList('');
  } else {
    document.getElementById('viewBox').innerHTML = `<div class="sub-hdr"><button class="back-btn" onclick="radioScreen='menu';renderRadioView()">←</button><div class="sub-ttl">${esc(radioListTitle)}</div><input class="inp" style="max-width:190px" value="${esc(radioFilter)}" placeholder="Liste içinde ara..." oninput="radioFilter=this.value;renderRadioStations()"><button class="s-btn" onclick="radioListMode=radioListMode==='grid'?'list':'grid';renderRadioStations()">${radioListMode === 'grid' ? '☰' : '▦'}</button></div><div id="radGrid" class="${radioListMode === 'grid' ? 'ch-grid' : ''}" style="${radioListMode === 'list' ? 'display:flex;flex-direction:column;gap:7px' : ''}"><small style="color:var(--muted)">Yükleniyor...</small></div>`;
    renderRadioStations();
  }
  syncDockUi();
}
async function openRadioCat(cat, title, q) {
  curView = 'radio'; radioScreen = 'list'; radioListTitle = title; radioFilter = ''; radioItems = []; renderRadioView();
  try { radioItems = (await (await fetch('/api/radio/browse?cat=' + encodeURIComponent(cat) + '&q=' + encodeURIComponent(q || ''))).json()).items || []; } catch (e) { radioItems = []; }
  renderRadioStations();
}
function openBuiltin15() {
  curView = 'radio'; radioScreen = 'list'; radioListTitle = 'Hızlı 15 (Yedekli)'; radioFilter = '';
  radioItems = (st.stations || []).map(x => ({ id: x.id, name: x.name, logo: '', info: 'Türkiye • Yedekli Canlı', color: x.color, builtin: true }));
  renderRadioView();
}
async function openRadioCountries() {
  curView = 'radio'; radioScreen = 'countries'; renderRadioView();
  if (!radioCountries.length) { try { radioCountries = (await (await fetch('/api/radio/countries')).json()).items || []; } catch (e) {} }
  renderCountriesList('');
}
function renderCountriesList(f) {
  const box = document.getElementById('rbCatList'); if (!box) return;
  const q = (f || '').toLowerCase();
  const list = radioCountries.filter(c => !q || c.name.toLowerCase().includes(q));
  box.innerHTML = list.length ? list.map(c => '<div class="ch-card" onclick="openRadioCat(\'country\',\'' + esc(c.name) + '\',\'' + esc(c.code) + '\')"><div class="ch-name">🌍 ' + esc(c.name) + '</div><div class="ch-info">' + c.count + ' istasyon</div></div>').join('') : '<small style="color:var(--muted)">Liste alınamadı.</small>';
}
async function openRadioTags() {
  curView = 'radio'; radioScreen = 'tags'; renderRadioView();
  if (!radioTags.length) { try { radioTags = (await (await fetch('/api/radio/tags')).json()).items || []; } catch (e) {} }
  renderTagsList('');
}
function renderTagsList(f) {
  const box = document.getElementById('rbCatList'); if (!box) return;
  const q = (f || '').toLowerCase();
  const list = radioTags.filter(t => !q || t.name.toLowerCase().includes(q));
  box.innerHTML = list.length ? list.map(t => '<div class="ch-card" onclick="openRadioCat(\'tag\',\'#' + esc(t.name) + '\',\'' + esc(t.name) + '\')"><div class="ch-name">🏷️ ' + esc(t.name) + '</div><div class="ch-info">' + t.count + ' istasyon</div></div>').join('') : '<small style="color:var(--muted)">Liste alınamadı.</small>';
}
function renderRadioStations() {
  const g = document.getElementById('radGrid'); if (!g) return;
  g.className = radioListMode === 'grid' ? 'ch-grid' : '';
  g.style.cssText = radioListMode === 'list' ? 'display:flex;flex-direction:column;gap:7px' : '';
  const q = radioFilter.trim().toLowerCase();
  const filtered = radioItems.filter(x => !q || x.name.toLowerCase().includes(q) || (x.info || '').toLowerCase().includes(q));
  window._radViewList = filtered;
  if (!filtered.length) { g.innerHTML = '<small style="color:var(--muted)">İstasyon bulunamadı.</small>'; return; }
  g.innerHTML = filtered.map((x, idx) => {
    const on = st.radioPlaying && st.activeRadioId === x.id;
    const f = isFav(x.id);
    if (radioListMode === 'list') {
      return '<div class="set-card" style="flex-direction:row;align-items:center;padding:9px;' + (on ? 'border-color:var(--accent)' : '') + '" onclick="playRadViewIdx(' + idx + ')"><div class="ch-logo" style="width:46px;height:46px;flex-shrink:0">' + (x.logo ? '<img src="' + esc(x.logo) + '" onerror="this.remove()">' : '📻') + '</div><div style="flex:1;min-width:0"><div class="ch-name">' + (on ? '▶ ' : '') + esc(x.name) + '</div><div class="ch-info">' + esc(x.info) + '</div></div><button class="fav-ico' + (f ? ' on' : '') + '" onclick="event.stopPropagation();toggleFavRadIdx(' + idx + ')">' + (f ? '♥' : '♡') + '</button></div>';
    }
    return '<div class="ch-card' + (on ? ' on' : '') + '" onclick="playRadViewIdx(' + idx + ')">' + (on ? '<span class="ch-tag">ÇALIYOR</span>' : '') + '<button class="ch-fav" onclick="event.stopPropagation();toggleFavRadIdx(' + idx + ')">' + (f ? '♥' : '♡') + '</button><div class="ch-logo">' + (x.logo ? '<img src="' + esc(x.logo) + '" onerror="this.remove()">' : '📻') + '</div><div class="ch-name">' + esc(x.name) + '</div><div class="ch-info">' + esc(x.info || 'Canlı') + '</div></div>';
  }).join('');
}
async function playRadViewIdx(idx) { const x = (window._radViewList || [])[idx]; if (x) await playRadioItemObj(x); }
async function playRadioItemObj(x) {
  closeTvVideo();
  if (x.builtin) await fetch('/api/radio/play?id=' + encodeURIComponent(x.id));
  else await fetch('/api/radio/playUrl?id=' + encodeURIComponent(x.id) + '&name=' + encodeURIComponent(x.name) + '&url=' + encodeURIComponent(x.url) + '&logo=' + encodeURIComponent(x.logo || '') + '&sub=' + encodeURIComponent(x.info || 'İnternet Radyosu'));
  poll(); if (curView === 'radio' && radioScreen === 'list') renderRadioStations();
}
function toggleFavRadIdx(idx) { const x = (window._radViewList || [])[idx]; if (x) toggleFavItem({ id: x.id, name: x.name, type: 'radio', url: x.url || '', logo: x.logo || '', builtin: !!x.builtin }); }

/* ============ GETZ 1.5 CRDi VGT OBD2 ============ */
function renderGetz() {
  document.getElementById('viewBox').innerHTML = `
    <div class="sub-hdr"><button class="back-btn" onclick="goView('home')">←</button><div class="sub-ttl">2006 Hyundai Getz 1.5 CRDi VGT</div>
      <button class="p-btn" style="background:rgba(56,189,248,0.22);border:1px solid #38BDF8;color:#BAE6FD" onclick="openSpeedo()">🏎️ Kadran Modu</button>
      <span id="gStat" class="chip on">Bağlanıyor</span></div>
    <div class="obd-grid">
      <div id="gCardT" class="obd-card"><div class="obd-lbl">MOTOR SUYU</div><div class="obd-val"><span id="gT">--</span><small style="font-size:13px">°C</small></div><div class="bar-bg"><div id="gBT" class="bar-f"></div></div></div>
      <div id="gCardS" class="obd-card"><div class="obd-lbl">ARAÇ HIZI</div><div class="obd-val"><span id="gS">--</span><small style="font-size:13px">km/s</small></div><div class="bar-bg"><div id="gBS" class="bar-f"></div></div></div>
      <div class="obd-card"><div class="obd-lbl">MOTOR DEVRİ</div><div class="obd-val"><span id="gR">--</span><small style="font-size:12px">RPM</small></div><div class="bar-bg"><div id="gBR" class="bar-f"></div></div></div>
      <div class="obd-card"><div class="obd-lbl">AKÜ / GAZ</div><div class="obd-val"><span id="gV">--</span><small style="font-size:13px">V</small></div><div class="obd-lbl">Gaz: <b id="gTh" style="color:#fff">--</b>%</div></div>
      <div class="obd-card"><div class="obd-lbl">TURBO MAP</div><div class="obd-val" style="font-size:22px"><span id="gMap">--</span> <small>bar</small></div><div class="obd-lbl" id="gMapK">-- kPa</div></div>
      <div class="obd-card"><div class="obd-lbl">YAKIT RAYI</div><div class="obd-val" style="font-size:22px"><span id="gRail">--</span> <small>bar</small></div><div class="obd-lbl">Common-Rail</div></div>
      <div class="obd-card"><div class="obd-lbl">MAF HAVA</div><div class="obd-val" style="font-size:22px"><span id="gMaf">--</span> <small>g/s</small></div><div class="obd-lbl">Hava akışı</div></div>
      <div class="obd-card"><div class="obd-lbl">EMME HAVASI</div><div class="obd-val" style="font-size:22px"><span id="gIat">--</span> <small>°C</small></div><div class="obd-lbl" id="gMil">🟢 MIL Sönük</div></div>
    </div>
    <div class="set-card" style="flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:space-between">
      <div style="display:flex;align-items:center;gap:6px;font-size:12px">Max Su: <button class="s-btn" onclick="lim('t',-2)">-</button><b id="gLT">102°C</b><button class="s-btn" onclick="lim('t',2)">+</button></div>
      <div style="display:flex;align-items:center;gap:6px;font-size:12px">Max Hız: <button class="s-btn" onclick="lim('s',-10)">-</button><b id="gLS">120</b><button class="s-btn" onclick="lim('s',10)">+</button></div>
      <div style="display:flex;gap:6px"><button id="gAl" class="s-btn on" onclick="tAl()">🔊 Uyarı</button><button id="gDm" class="s-btn" onclick="tDm()">🧪 Demo</button></div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">
      <button class="p-btn" style="background:#2563EB;color:#fff" onclick="dGo('scan')">🔍 Arıza Tara</button>
      <button class="p-btn" style="background:#0F766E;color:#fff" onclick="dGo('health')">🩺 VGT Testi</button>
      <button class="p-btn" style="background:#7C3AED;color:#fff" onclick="dExp('dtc')">🤖 Gemini Açıkla</button>
      <button id="gClr" class="p-btn" style="background:#991B1B;color:#fff" onclick="dClr()">🗑️ Kodları Sil</button>
    </div>
    <div class="set-card"><div class="set-row"><h4 id="gDMsg">Motor ECU Teşhis</h4><small id="gProto" style="color:var(--muted)">Otomatik</small></div>
    <div id="gDtcs" style="display:flex;flex-direction:column;gap:6px"><small style="color:var(--muted)">Tarama için "Arıza Tara"ya dokunun.</small></div></div>`;
  updateGetzLive();
}
function updateGetzLive() {
  if (curView !== 'getz' || !document.getElementById('gT')) return;
  document.getElementById('gStat').textContent = st.obdStatus || 'Bekleniyor';
  document.getElementById('gT').textContent = st.coolantTemp; document.getElementById('gS').textContent = st.speed;
  document.getElementById('gR').textContent = st.rpm; document.getElementById('gV').textContent = st.voltage;
  document.getElementById('gTh').textContent = st.throttle; document.getElementById('gMap').textContent = ((st.mapKpa || 0) / 100).toFixed(2);
  document.getElementById('gMapK').textContent = (st.mapKpa || 0) + ' kPa'; document.getElementById('gRail').textContent = st.railBar || 0;
  document.getElementById('gMaf').textContent = st.mafGs || '0.0'; document.getElementById('gIat').textContent = st.iatTemp || 0;
  document.getElementById('gMil').textContent = st.milOn ? '🟠 MIL YANIK' : '🟢 MIL Sönük';
  document.getElementById('gLT').textContent = st.maxTemp + '°C'; document.getElementById('gLS').textContent = st.maxSpeed + ' km';
  document.getElementById('gAl').classList.toggle('on', st.voiceAlerts);
  document.getElementById('gDm').classList.toggle('on', st.demoMode);
  document.getElementById('gDm').textContent = st.demoMode ? '🧪 Demo: Açık' : '🧪 Demo';
  document.getElementById('gBT').style.width = Math.min(100, Math.max(0, (st.coolantTemp / 120) * 100)) + '%';
  document.getElementById('gBS').style.width = Math.min(100, Math.max(0, (st.speed / 200) * 100)) + '%';
  document.getElementById('gBR').style.width = Math.min(100, Math.max(0, (st.rpm / 6500) * 100)) + '%';
  document.getElementById('gCardT').classList.toggle('dng', st.coolantTemp >= st.maxTemp && st.coolantTemp > 0);
  document.getElementById('gCardS').classList.toggle('dng', st.speed >= st.maxSpeed && st.speed > 0);
  document.getElementById('gDMsg').textContent = st.diagMessage || 'Hazır';
  document.getElementById('gProto').textContent = st.protocolName || 'Otomatik';
  const dBox = document.getElementById('gDtcs');
  if (st.dtcs && st.dtcs.length) dBox.innerHTML = st.dtcs.map(d => '<div class="dtc-row"><b style="color:#FCA5A5">' + esc(d.code) + '</b> ' + (d.pending ? '[Bekleyen] ' : '') + esc(d.desc) + '</div>').join('');
  else if (st.diagMessage && (st.diagMessage.includes('yok') || st.diagMessage.includes('silindi'))) dBox.innerHTML = '<b style="color:#22C55E">✅ Kayıtlı arıza kodu yok.</b>';
}
async function lim(t, d) { await fetch('/api/limits?' + (t === 't' ? 'maxTemp=' + Math.min(130, Math.max(70, (st.maxTemp || 102) + d)) : 'maxSpeed=' + Math.min(240, Math.max(40, (st.maxSpeed || 120) + d)))); poll(); }
async function tAl() { await fetch('/api/limits?alerts=' + (st.voiceAlerts ? 0 : 1)); poll(); }
async function tDm() { await fetch('/api/demo?on=' + (st.demoMode ? 0 : 1)); poll(); }
async function dGo(c) { await fetch('/api/obd/' + c); toast('İşlem başlatıldı...'); poll(); }
async function dExp(m) { await fetch('/api/obd/explain?mode=' + m); toast('Gemini yorumluyor...'); poll(); }
async function dClr() {
  if (st.speed > 0) return toast('Önce aracı durdurun!');
  const b = document.getElementById('gClr');
  if (!clearArm) { clearArm = true; b.textContent = '⚠️ Emin misin?'; clearTmr = setTimeout(() => { clearArm = false; if (document.getElementById('gClr')) document.getElementById('gClr').textContent = '🗑️ Kodları Sil'; }, 4000); return; }
  clearTimeout(clearTmr); clearArm = false; b.textContent = '🗑️ Kodları Sil'; await fetch('/api/obd/clear'); toast('Kodlar siliniyor...'); poll(); }

/* ============ CANLI TV (VİDEO SOLDA, KANALLAR SAĞDA) ============ */
async function renderTvView() {
  document.getElementById('viewBox').innerHTML = `
    <div class="sub-hdr"><button class="back-btn" onclick="goView('home')">←</button><div class="sub-ttl">Türkiye Kanalları</div>
      <input class="inp" style="max-width:190px" placeholder="Kanal ara..." oninput="tvQuery=this.value;renderTvGrid()">
      <button class="s-btn" onclick="openM3uModal()">＋ M3U</button><button class="s-btn" onclick="refreshTvList()">🔄</button></div>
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
        <div id="tvCats" class="chip-row"></div>
        <div class="tv-ch-scroll"><div id="tvGrid" class="ch-grid"><small style="color:var(--muted)">Yükleniyor...</small></div></div>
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
async function loadTvList(force) { try { const res = await (await fetch(force ? '/api/tv/refresh' : '/api/tv/list')).json(); tvChannels = res.channels || []; if (res.customM3u) customM3u = res.customM3u; } catch (e) {} }
async function refreshTvList() { toast('TV listesi güncelleniyor...'); await loadTvList(true); renderTvCats(); renderTvGrid(); }
function renderTvCats() {
  const cats = ['Tümü', 'ULUSAL', 'HABER', 'SİNEMA', 'SPOR', 'ÇOCUK', 'DİZİ', 'MÜZİK', 'Diğer'];
  const el = document.getElementById('tvCats'); if (!el) return;
  el.innerHTML = cats.map(g => '<button class="chip' + (tvGroup === g ? ' on' : '') + '" onclick="tvGroup=\'' + g + '\';renderTvCats();renderTvGrid()">' + g + ' (' + (g === 'Tümü' ? tvChannels.length : tvChannels.filter(c => c.group === g).length) + ')</button>').join('');
}
function renderTvGrid() {
  const grid = document.getElementById('tvGrid'); if (!grid) return;
  const q = tvQuery.trim().toLowerCase();
  const list = tvChannels.filter(c => (tvGroup === 'Tümü' || c.group === tvGroup) && (!q || c.name.toLowerCase().includes(q))).slice(0, 120);
  if (!list.length) { grid.innerHTML = '<small style="color:var(--muted)">Kanal bulunamadı.</small>'; return; }
  grid.innerHTML = list.map(c => {
    const on = st.activeMediaType === 'tv' && st.activeRadioId === c.id;
    const f = isFav(c.id);
    return '<div class="ch-card' + (on ? ' on' : '') + '" onclick="playTvChannel(\'' + esc(c.id) + '\')">' + (on ? '<span class="ch-tag">ÇALIYOR</span>' : '') + '<button class="ch-fav" onclick="event.stopPropagation();toggleFavById(\'tv\',\'' + esc(c.id) + '\')">' + (f ? '♥' : '♡') + '</button><div class="ch-logo">' + (c.logo ? '<img src="' + esc(c.logo) + '" onerror="this.remove()">' : esc(c.name.slice(0, 3))) + '</div><div class="ch-name">' + esc(c.name) + '</div><div class="ch-info">' + esc(c.group) + (c.urls && c.urls.length > 1 ? ' • ' + c.urls.length + ' kaynak' : '') + '</div></div>';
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

/* ============ YOUTUBE / MEDYA / WEB / FAVORİLER ============ */
function renderYtView(isMusic) {
  document.getElementById('viewBox').innerHTML = `<div class="sub-hdr"><button class="back-btn" onclick="goView('home')">←</button><input id="ytQ" class="inp" placeholder="${isMusic ? 'Şarkı veya sanatçı ara...' : 'Ne izlemek istersin?'}" onkeydown="if(event.key==='Enter')ytSearch(${isMusic})"><button class="p-btn" onclick="ytSearch(${isMusic})">🔍 Ara</button><button class="s-btn" onclick="triggerVoice()">🎤</button></div><div class="chip-row"><button class="chip on" onclick="ytSearch(${isMusic},'${isMusic ? 'Türkçe Pop Hit' : 'Belgesel Türkçe'}')">${isMusic ? 'Önerilenler' : 'Belgesel'}</button><button class="chip" onclick="ytSearch(${isMusic},'90lar Türkçe Pop')">90lar</button><button class="chip" onclick="ytSearch(${isMusic},'Arabesk Damar')">Arabesk</button><button class="chip" onclick="ytSearch(${isMusic},'Lofi Drive')">Sürüş Lo-Fi</button></div><div id="ytWrap" style="display:none;flex-direction:column;gap:6px"><div class="set-row"><b id="ytTitle">Video</b><button class="s-btn red" onclick="ytClose()">✖ Kapat</button></div><div id="ytBox" class="vid-box"></div></div><div id="ytList" style="display:flex;flex-direction:column;gap:8px"><small style="color:var(--muted)">Arama yapın veya üstten bir kategori seçin.</small></div>`;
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

    // Başlıkta Ses Animasyonu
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

  // Giriş Animasyonu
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
