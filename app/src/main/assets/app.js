let st = { maxTemp: 102, maxSpeed: 120, voiceAlerts: true, demoMode: false, autoListen: false, speed: 0 };
let prefs = {};
let curView = 'home';
let curSetTab = 'menu';
let editDash = false;
let la = -1, ly = -1, lc = -1, lt = -1;
let tvChannels = [], tvGroup = 'Tümü', tvQuery = '', tvHls = null, customM3u = [];
let tvCurUrls = [], tvCurIdx = 0, tvCurName = '', tvTryDirect = false, tvPlayingUi = false, tvFull = false;
let radioScreen = 'menu', radioListTitle = 'Türk radyoları', radioItems = [], radioFilter = '', radioListMode = 'grid';
let radioCountries = [], radioTags = [];
let mediaTypeTab = 'audio';
let clearArm = false, clearTmr = null, greetedOnce = false;

// Speedometer / Trip state
let spMode = 0; // 0: Digital, 1: Analog
let tripDist = 0.0, tripSec = 0, maxSpeedHit = 0, speedSum = 0, speedSamples = 0;
let lastGpsLat = 0, lastGpsLon = 0, lastTripTime = Date.now();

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
  const m = { '0,75x': 0.75, '1x (normal)': 1, '1,25x': 1.25, '1,5x': 1.5, '2x': 2 };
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
  document.getElementById('poiBar').style.display = v === 'home' ? 'grid' : 'none';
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
function openSetSection(sec) { curSetTab = sec; renderSettings(); }

/* ============ LIVE SPEEDOMETER COCKPIT (KADRAN) ============ */
function openSpeedo() {
  buildSpeedoSvg();
  document.getElementById('speedoOverlay').classList.add('show');
}
function closeSpeedo() {
  document.getElementById('speedoOverlay').classList.remove('show');
}
function setSpeedoMode(m) {
  spMode = m;
  document.getElementById('spModeDig').style.display = m === 0 ? 'flex' : 'none';
  document.getElementById('spModeAna').style.display = m === 1 ? 'flex' : 'none';
  document.getElementById('spDot0').className = 'sp-dot' + (m === 0 ? ' on' : '');
  document.getElementById('spDot1').className = 'sp-dot' + (m === 1 ? ' on' : '');
}
function resetTripStats() {
  tripDist = 0.0; tripSec = 0; maxSpeedHit = 0; speedSum = 0; speedSamples = 0;
  lastTripTime = Date.now();
  toast('Yol bilgisayarı sıfırlandı');
}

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

  // Analog needle rotation (-225 deg at 0km/h to +45 deg at 260km/h -> span 270 deg)
  const ang = -225 + Math.min(260, spd) / 260 * 270;
  const needle = document.getElementById('spNeedle');
  if (needle) needle.setAttribute('transform', 'rotate(' + ang + ' 150 150)');

  // Segment bar (36 segs)
  const segWrap = document.getElementById('spBarSegs');
  if (segWrap && !segWrap.children.length) {
    let sHtml = '';
    for (let i = 0; i < 36; i++) sHtml += '<div class="sp-seg" id="seg_' + i + '"></div>';
    segWrap.innerHTML = sHtml;
  }
  const activeSegs = Math.round((Math.min(180, spd) / 180) * 36);
  for (let i = 0; i < 36; i++) {
    const el = document.getElementById('seg_' + i);
    if (el) {
      if (i < activeSegs) {
        el.className = 'sp-seg ' + (i < 22 ? 'on-low' : (i < 30 ? 'on-mid' : 'on-hi'));
      } else {
        el.className = 'sp-seg';
      }
    }
  }

  // Trip Stats
  const now = Date.now();
  const dt = (now - lastTripTime) / 1000.0;
  lastTripTime = now;
  if (dt > 0 && dt < 10) {
    tripDist += (spd / 3600.0) * (dt / 3600.0); // km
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
  if (st.obdStatus && st.obdStatus.includes('Bağlı')) {
    motorPill.textContent = st.coolantTemp + '°C • ' + st.voltage + 'V';
  } else if (st.demoMode) {
    motorPill.textContent = 'Demo Modu';
  } else {
    motorPill.textContent = 'Motor Kapalı / OBD Yok';
  }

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
    <div class="sub-hdr"><button class="back-btn" onclick="goView('home')">←</button><div class="sub-ttl">2006 Hyundai Getz 1.5 CRDi VGT</div><span id="gStat" class="chip on">Bağlanıyor</span></div>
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
  clearTimeout(clearTmr); clearArm = false; b.textContent = '🗑️ Kodları Sil'; await fetch('/api/obd/clear'); toast('Kodlar siliniyor...'); poll();
}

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

/* ============ DİKEY AYAR KARTLARI ============ */
function renderSettings() {
  const titles = { menu: 'Ayarlar', ui: 'Arayüz', ai: 'Ses ve asistan', eq: 'Ses ve ekolayzır', home_cfg: 'Ana ekran', drive: 'Sürüş ve navigasyon', sys: 'Bağlantı ve izin denetimi', backup: 'Yedekleme ve geri yükleme' };
  document.getElementById('botTitle').textContent = titles[curSetTab] || 'Ayarlar';
  if (curSetTab === 'menu') {
    const cards = [
      ['ui', '⚙️', 'Arayüz', 'Kokpit teması ve desen seçimi', 'rgba(59,130,246,0.16)', 'rgba(59,130,246,0.28)'],
      ['ai', '🎤', 'Ses ve asistan', 'Sesli komutlar, yapay zeka asistanı, karşılama mesajı', 'rgba(217,119,6,0.18)', 'rgba(217,119,6,0.28)'],
      ['eq', '🎛️', 'Oynatma ayarları', '10 bant ekolayzır, bass güçlendirme ve ses efekti', 'rgba(139,92,246,0.16)', 'rgba(139,92,246,0.28)'],
      ['home_cfg', '🏠', 'Ana ekran', 'Kart sıralama, gizleme ve varsayılan düzene dön', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.26)'],
      ['drive', '🚗', 'Sürüş ve navigasyon', 'Hız güvenliği, otomatik park ve harita tercihi', 'rgba(14,165,233,0.16)', 'rgba(14,165,233,0.26)'],
      ['sys', '🔌', 'Bağlantı ve izin denetimi', 'Vgate cihazı, konum, mikrofon, pil ve sistem ayarları', 'rgba(16,185,129,0.18)', 'rgba(16,185,129,0.26)'],
      ['backup', '💾', 'Yedekleme ve geri yükleme', 'Tüm ayar, favori ve adresleri dışa/içe aktar', 'rgba(148,163,184,0.14)', 'rgba(148,163,184,0.24)']
    ];
    document.getElementById('viewBox').innerHTML = '<div class="set-menu-list">' + cards.map(([k, ic, t, s, ti, bd]) => '<button class="set-menu-card" style="--c-tint:' + ti + ';--c-badge:' + bd + '" onclick="openSetSection(\'' + k + '\')"><span class="smc-ico">' + ic + '</span><div class="smc-info"><div class="smc-ttl">' + t + '</div><div class="smc-sub">' + s + '</div></div><span class="smc-arr">›</span></button>').join('') + '</div>';
    return;
  }
  document.getElementById('viewBox').innerHTML = '<div class="sub-hdr"><button class="back-btn" onclick="openSetSection(\'menu\')">←</button><div class="sub-ttl">' + (titles[curSetTab] || 'Ayarlar') + '</div></div><div id="setBody" class="set-body"></div>';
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
      setCardHtml('🚗', 'Android Auto', '', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "openSetSection('aa')") +
      togHtml('Sol kısayol menüsünü göster', 'Eski kısayol düğmelerini yan tarafta göster', eGet('showLeftMenu', false), "eSet('showLeftMenu',!eGet('showLeftMenu',false)).then(renderSetBody)") +
      selHtml('Uygulama teması', 'Mevcut tema: ' + curTheme, curTheme, "pickExt('Uygulama teması',THEME_LIST,'theme','Kokpit')") +
      selHtml('Desen', 'Kokpit temasının rengi ve deseni: ' + curPatLbl, curPatLbl, "pickList('Desen',PATTERN_LIST,eGet('pattern','gold'),v=>eSet('pattern',v).then(()=>savePrefs({pattern:v}).then(renderSetBody)))") +
      selHtml('Gezinme çubuğu konumu', 'Mevcut konum: ' + curNavPos, curNavPos, "pickExt('Gezinme çubuğu konumu',['Solda','Sağda'],'navPos','Solda')") +
      sldHtml('Gezinme çubuğu boyutu', eGet('navSize', 1.0), 0.7, 1.8, 0.05, 'navSize') +
      sldHtml('Araç çubuğu boyutu', eGet('toolSize', 1.0), 0.7, 1.8, 0.05, 'toolSize') +
      sldHtml('Kontrol paneli boyutu', eGet('ctrlSize', 1.0), 0.7, 1.8, 0.05, 'ctrlSize') +
      sldHtml('Metin ve simge boyutu', eGet('textScale', 1.0), 0.8, 1.35, 0.05, 'textScale') +
      togHtml('Parça simgeleri göster', '', eGet('showTrackIcons', true), "eSet('showTrackIcons',!eGet('showTrackIcons',true)).then(renderSetBody)") +
      selHtml('Diller', eGet('appLang', 'Türkçe'), eGet('appLang', 'Türkçe'), "pickExt('Uygulama dili',LANG_LIST,'appLang','Türkçe')") +
      setCardHtml('👋', 'Sesli karşılama', '', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "openSetSection('greet')");
  } else if (curSetTab === 'aa') {
    b.innerHTML =
      togHtml('Sürüş uyarısı', '20 km/s üzerinde kısa bir uyarı göster', prefs.drivingWarn !== false, "savePrefs({drivingWarn:" + (prefs.drivingWarn === false) + "}).then(renderSetBody)") +
      togHtml('Hızda görüntüyü kapat', '20 km/s üzerinde TV yalnızca ses olarak çalar, YouTube kapanır.', !!prefs.hideVideoSpeed, "savePrefs({hideVideoSpeed:" + (!prefs.hideVideoSpeed) + "}).then(renderSetBody)") +
      togHtml('Radar ve EDS Uyarıları', 'Sabit hız kamerası ve EDS noktalarında uyarı ver', eGet('radarAlert', true), "eSet('radarAlert',!eGet('radarAlert',true)).then(renderSetBody)") +
      togHtml('Trafik ve Yol Çalışması Uyarıları', 'Yol çalışması ve sıkışıklıkta uyarı ver', eGet('trafficAlert', true), "eSet('trafficAlert',!eGet('trafficAlert',true)).then(renderSetBody)") +
      togHtml('Arabam nerede? (park yerini kaydet)', 'Kapanınca arabanın yeri bu telefonda kaydedilir.', prefs.autoPark !== false, "savePrefs({autoPark:" + (prefs.autoPark === false) + "}).then(renderSetBody)") +
      selHtml('Ekran düzeni', 'Araç ekranı: ' + eGet('aaLayout', 'Otomatik'), eGet('aaLayout', 'Otomatik'), "pickExt('Ekran düzeni',['Otomatik','Tam ekran','Bölünmüş'],'aaLayout','Otomatik')") +
      selHtml('Uygulama teması', 'Mevcut tema: ' + curTheme, curTheme, "pickExt('Uygulama teması',THEME_LIST,'theme','Kokpit')") +
      selHtml('Desen', 'Kokpit temasının rengi ve deseni: ' + curPatLbl, curPatLbl, "pickList('Desen',PATTERN_LIST,eGet('pattern','gold'),v=>eSet('pattern',v).then(()=>savePrefs({pattern:v}).then(renderSetBody)))") +
      togHtml('D-pad navigasyonu için imleci kullanın', '', eGet('dpadCursor', true), "eSet('dpadCursor',!eGet('dpadCursor',true)).then(renderSetBody)") +
      selHtml('Gezinme çubuğu konumu', 'Mevcut konum: ' + curNavPos, curNavPos, "pickExt('Gezinme çubuğu konumu',['Solda','Sağda'],'navPos','Solda')") +
      sldHtml('Gezinme çubuğu boyutu', eGet('aaNavSize', 1.75), 0.7, 2.0, 0.05, 'aaNavSize') +
      sldHtml('Araç çubuğu boyutu', eGet('aaToolSize', 1.0), 0.7, 1.8, 0.05, 'aaToolSize') +
      sldHtml('Kontrol paneli boyutu', eGet('aaCtrlSize', 1.0), 0.7, 1.8, 0.05, 'aaCtrlSize') +
      sldHtml('Metin ve simge boyutu', eGet('aaTextSize', 0.9), 0.7, 1.4, 0.05, 'aaTextSize');
  } else if (curSetTab === 'ai_menu') {
    b.innerHTML =
      togHtml('"Hey Kral" deyince sesli komutu aç', 'KRAL açıkken mikrofon yalnızca "Kral" sözünü bekler.', !!st.autoListen, "fetch('/api/voice/auto?on=" + (st.autoListen ? 0 : 1) + "').then(poll).then(renderSetBody)") +
      setCardHtml('🎙️', 'Sesli kontrol', '', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "openSetSection('voice_ctrl')") +
      setCardHtml('🤖', 'Yapay zeka asistanı', 'Serbest konuşma seçtiğiniz yapay zekaya gider', 'rgba(217,119,6,0.16)', 'rgba(217,119,6,0.26)', "openSetSection('ai_cfg')") +
      setCardHtml('👋', 'Sesli karşılama', '', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "openSetSection('greet')");
  } else if (curSetTab === 'voice_ctrl') {
    b.innerHTML =
      togHtml('Etkinleştir', '', eGet('vcEnabled', true), "eSet('vcEnabled',!eGet('vcEnabled',true)).then(renderSetBody)") +
      setCardHtml('🎛️', 'Araç ses düğmesini ata', 'Geçerli: ' + eGet('vcBtn', 'Atanmamış'), 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "eSet('vcBtn','Direksiyon Tuşu').then(()=>{toast('Atama kaydedildi');renderSetBody()})") +
      setCardHtml('🗑️', 'Ses düğmesi atamasını temizle', '', 'rgba(148,163,184,0.12)', 'rgba(148,163,184,0.2)', "eSet('vcBtn','Atanmamış').then(()=>{toast('Temizlendi');renderSetBody()})") +
      togHtml('Kayan düğme', 'Uzun dokununca ses kontrolünü etkinleştir', eGet('vcFloat', false), "eSet('vcFloat',!eGet('vcFloat',false)).then(renderSetBody)") +
      '<div class="set-card"><h4>Kelime değiştirme</h4><textarea id="vcRepl" class="inp" rows="3">' + esc(eGet('vcReplace', 'açık: oynat\nkapalı: duraklat')) + '</textarea><button class="p-btn" onclick="eSet(\'vcReplace\',document.getElementById(\'vcRepl\').value).then(()=>toast(\'Kaydedildi\'))">✓ Kaydet</button></div>' +
      togHtml('Ses dilini otomatik algıla', '', eGet('vcAutoLang', false), "eSet('vcAutoLang',!eGet('vcAutoLang',false)).then(renderSetBody)") +
      selHtml('Diller', eGet('vcLang', 'Türkçe (Türkiye)'), eGet('vcLang', 'Türkçe (Türkiye)'), "pickExt('Sesli kontrol dili',['Türkçe (Türkiye)','English (US)','Deutsch'],'vcLang','Türkçe (Türkiye)')");
  } else if (curSetTab === 'ai_cfg') {
    const provs = [['gemini', 'Google Gemini (ücretsiz)'], ['groq', 'Groq (ücretsiz)'], ['openrouter', 'OpenRouter (ücretsiz modeller)'], ['openai', 'OpenAI (ücretli)'], ['custom', 'Özel adres (Ollama, LM Studio...)']];
    const voices = [['Kore', 'Kore — kadın, net'], ['Aoede', 'Aoede — kadın, yumuşak'], ['Zephyr', 'Zephyr — kadın, enerjik'], ['Puck', 'Puck — erkek, neşeli'], ['Charon', 'Charon — erkek, sakin'], ['Fenrir', 'Fenrir — erkek, canlı']];
    const pVal = prefs.aiProvider === 'auto' ? 'gemini' : (prefs.aiProvider || 'gemini');
    const pLbl = (provs.find(x => x[0] === pVal) || provs[0])[1];
    const vLbl = (voices.find(x => x[0] === (prefs.aiVoiceName || 'Kore')) || voices[0])[1];
    b.innerHTML =
      selHtml('Yapay zeka servisi', 'Kullanılan: ' + pLbl, pLbl, "pickList('Yapay zeka servisi'," + JSON.stringify(provs).replace(/"/g, '&quot;') + ",prefs.aiProvider||'gemini',v=>savePrefs({aiProvider:v}).then(renderSetBody))") +
      '<div class="set-card"><h4>API anahtarı</h4><div style="display:flex;gap:8px"><input id="sKey" class="inp" value="' + esc(prefs.aiKey) + '" placeholder="Boşsa asistan kapalıdır (AQ. / AIza / gsk_...)"><button class="p-btn" onclick="saveAiSet()">✓</button></div></div>' +
      '<div class="set-card"><h4>Model</h4><p style="font-size:11px;color:var(--muted)">Boşsa önerilen model kullanılır</p><div style="display:flex;gap:8px"><input id="sMod" class="inp" value="' + esc(prefs.aiModel) + '" placeholder="Boş bırakın"><button class="p-btn" onclick="saveAiSet()">✓</button></div></div>' +
      '<div class="set-card"><h4>Özel adres</h4><div style="display:flex;gap:8px"><input id="sUrl" class="inp" value="' + esc(prefs.aiCustomUrl) + '" placeholder="Ör. http://192.168.1.5:11434"><button class="p-btn" onclick="saveAiSet()">✓</button></div></div>' +
      togHtml('Doğal ses (Gemini)', 'Cevaplar insan gibi bir sesle okunur', prefs.aiNaturalVoice !== false, "savePrefs({aiNaturalVoice:" + (prefs.aiNaturalVoice === false) + "}).then(renderSetBody)") +
      selHtml('Ses', 'Kullanılan: ' + vLbl, vLbl, "pickList('Ses'," + JSON.stringify(voices).replace(/"/g, '&quot;') + ",prefs.aiVoiceName||'Kore',v=>savePrefs({aiVoiceName:v}).then(renderSetBody))") +
      togHtml('Akıllı karşılama', 'Bağlanınca asistan sizi adınızla karşılar', prefs.greetSmartAi !== false, "savePrefs({greetSmartAi:" + (prefs.greetSmartAi === false) + "}).then(renderSetBody)") +
      togHtml('Sorudan sonra dinlemeye devam et', '', prefs.aiFollowUp !== false, "savePrefs({aiFollowUp:" + (prefs.aiFollowUp === false) + "}).then(renderSetBody)") +
      setCardHtml('🗑️', 'Asistanın hafızasını sil', 'Dinleme geçmişi ve öğrendikleri silinir', 'rgba(239,68,68,0.14)', 'rgba(239,68,68,0.24)', "fetch('/api/ai/clear').then(()=>toast('Hafıza silindi'))") +
      setCardHtml('▶', 'Şimdi dene', 'Asistan kendini tanıtır, olmazsa nedenini gösterir', 'rgba(16,185,129,0.14)', 'rgba(16,185,129,0.24)', "fetch('/api/ai/test').then(()=>toast('Asistan test ediliyor...'))");
  } else if (curSetTab === 'greet') {
    b.innerHTML =
      '<div class="set-card"><h4>Adınız</h4><div style="display:flex;gap:8px"><input id="gName" class="inp" value="' + esc(prefs.greetName) + '" placeholder="İsteğe bağlı"><button class="p-btn" onclick="saveGreetSet()">✓</button></div></div>' +
      '<div class="set-card"><h4>Özel karşılama metni</h4><p style="font-size:11px;color:var(--muted)">{selam} ve {isim} kullanılabilir</p><div style="display:flex;gap:8px"><input id="gCust" class="inp" value="' + esc(prefs.greetCustom) + '" placeholder="Örn: Hoş geldin kaptan!"><button class="p-btn" onclick="saveGreetSet()">✓</button></div></div>' +
      '<div class="set-card"><h4>Doğum günü</h4><div style="display:flex;gap:8px"><input id="gBday" class="inp" value="' + esc(prefs.greetBday) + '" placeholder="GG.AA"><button class="p-btn" onclick="saveGreetSet()">✓</button></div></div>' +
      togHtml('Günde yalnızca bir kez', '', !!prefs.greetOnce, "savePrefs({greetOnce:" + (!prefs.greetOnce) + "}).then(renderSetBody)") +
      togHtml('Yolculuk sonu uğurlama', '', prefs.greetFarewell !== false, "savePrefs({greetFarewell:" + (prefs.greetFarewell === false) + "}).then(renderSetBody)") +
      setCardHtml('▶', 'Şimdi dene', 'Karşılamayı hemen seslendirir', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "fetch('/api/greet/test').then(()=>toast('Karşılama okunuyor...'))");
  } else if (curSetTab === 'playback') {
    b.innerHTML =
      setCardHtml('🎛️', 'Ses ve ekolayzır', '', 'rgba(139,92,246,0.16)', 'rgba(139,92,246,0.26)', "openSetSection('eq')") +
      togHtml('Sonraki parçayı oynat', '', eGet('playNext', true), "eSet('playNext',!eGet('playNext',true)).then(renderSetBody)") +
      setCardHtml('⏯️', 'Oynatma kontrolü', '', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "openSetSection('pb_ctrl')") +
      setCardHtml('⚙️', 'Medya motoru', '', 'rgba(14,165,233,0.14)', 'rgba(14,165,233,0.24)', "openSetSection('media_eng')") +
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
      togHtml("Android Auto'da durum çubuğunu göster", '', eGet('vcStatusAa', false), "eSet('vcStatusAa',!eGet('vcStatusAa',false)).then(renderSetBody)");
  } else if (curSetTab === 'media_eng') {
    b.innerHTML =
      togHtml('ExoPlayer etkinleştir', '', eGet('engExo', true), "eSet('engExo',!eGet('engExo',true)).then(renderSetBody)") +
      togHtml('VLC etkinleştir', '', eGet('engVlc', true), "eSet('engVlc',!eGet('engVlc',true)).then(renderSetBody)") +
      togHtml('Radyo ve TV hızlı açılsın', 'Canlı yayınlar ExoPlayer ve HlsProxy ile açılır', eGet('fastLive', true), "eSet('fastLive',!eGet('fastLive',true)).then(renderSetBody)") +
      selHtml('Tercih edilen ses motoru', eGet('prefAudio', 'ExoPlayer'), eGet('prefAudio', 'ExoPlayer'), "pickExt('Tercih edilen ses motoru',['MediaPlayer','ExoPlayer','VLC'],'prefAudio','ExoPlayer')") +
      selHtml('Tercih edilen video motoru', eGet('prefVideo', 'ExoPlayer'), eGet('prefVideo', 'ExoPlayer'), "pickExt('Tercih edilen video motoru',['MediaPlayer','ExoPlayer','VLC'],'prefVideo','ExoPlayer')") +
      selHtml('Tercih edilen medya tarayıcı', eGet('prefBrowser', 'Varsayılan'), eGet('prefBrowser', 'Varsayılan'), "pickExt('Tercih edilen medya tarayıcı',['Varsayılan','Sistem','VLC'],'prefBrowser','Varsayılan')");
  } else if (curSetTab === 'vid_cfg') {
    b.innerHTML =
      selHtml('Video ölçekleme', eGet('vidScale', 'En uygun'), eGet('vidScale', 'En uygun'), "pickExt('Video ölçekleme',['En uygun','Ekranı doldur','Orjinal boyut','4x3','16x9'],'vidScale','En uygun')") +
      selHtml('Donanım ivmesi', eGet('hwAccel', 'Oto'), eGet('hwAccel', 'Oto'), "pickExt('Donanım ivmesi',['Oto','Tam dolu','Kod çözme','Engelli'],'hwAccel','Oto')") +
      selHtml('Saat konumu', eGet('vidClock', 'Yok'), eGet('vidClock', 'Yok'), "pickExt('Saat konumu',['Yok','Sol','Sağ','Orta'],'vidClock','Yok')") +
      togHtml('Video dokunuşunda sistem çubuklarını göster', '', eGet('vidSysBars', false), "eSet('vidSysBars',!eGet('vidSysBars',false)).then(renderSetBody)") +
      togHtml('Videoyu yatay modda oynat', '', eGet('vidLand', false), "eSet('vidLand',!eGet('vidLand',false)).then(renderSetBody)") +
      togHtml('Video oynatılırken parlaklığı değiştirin', '', eGet('vidBright', false), "eSet('vidBright',!eGet('vidBright',false)).then(renderSetBody)") +
      setCardHtml('🔊', 'Ses', 'Ses gecikmesi ve tercih edilen diller', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "openSetSection('vid_audio')") +
      sldHtml('İzlenme (izlendi olarak işaretleme %)', eGet('watchedPct', 95), 50, 100, 1, 'watchedPct');
  } else if (curSetTab === 'vid_audio') {
    b.innerHTML =
      sldHtml('Ses gecikmesi (ms)', eGet('audDelay', 0), -500, 500, 10, 'audDelay') +
      sldHtml('Ses gecikmesi - Android Auto (ms)', eGet('audDelayAa', 0), -500, 500, 10, 'audDelayAa') +
      '<div class="set-card"><h4>Tercih edilen ses akışı dilleri</h4><div style="display:flex;gap:8px"><input id="audLangIn" class="inp" value="' + esc(eGet('audLangs', 'tr tur')) + '"><button class="p-btn" onclick="eSet(\'audLangs\',document.getElementById(\'audLangIn\').value).then(()=>toast(\'Kaydedildi\'))">✓</button></div></div>' +
      '<div class="set-card"><h4>Anahtar kelimelerle ses akışını tercih edin</h4><div style="display:flex;gap:8px"><input id="audKwIn" class="inp" value="' + esc(eGet('audKw', 'studio1 studio2 default')) + '"><button class="p-btn" onclick="eSet(\'audKw\',document.getElementById(\'audKwIn\').value).then(()=>toast(\'Kaydedildi\'))">✓</button></div></div>';
  } else if (curSetTab === 'home_cfg') {
    b.innerHTML =
      togHtml('Kaydırma sesi', 'Kartlar kaydırılırken hafif bir tık sesi çal', eGet('scrollSound', true), "eSet('scrollSound',!eGet('scrollSound',true)).then(renderSetBody)") +
      togHtml('Kokpit ana ekran (telefon)', 'Telefonda da araçtaki Kokpit görünümü', eGet('phoneCockpit', true), "eSet('phoneCockpit',!eGet('phoneCockpit',true)).then(renderSetBody)") +
      setCardHtml('✏️', 'Gösterge tablosunu düzenle', 'Kartları sırala veya gizli Netflix / Disney+ / Prime kartlarını aç', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.26)', "toggleEditDash()") +
      setCardHtml('🔄', 'Ana ekran sırasını sıfırla', 'Varsayılan kart düzenine geri dön', 'rgba(148,163,184,0.14)', 'rgba(148,163,184,0.24)', "savePrefs({dashOrder:'[]',dashHidden:JSON.stringify(['__init__',...DEFAULT_HIDDEN])}).then(()=>toast('Sıfırlandı'))");
  } else if (curSetTab === 'car_apps') {
    const hid = getHiddenIds();
    const brands = BASE_CARDS.filter(c => c.brand);
    b.innerHTML =
      '<div class="set-card" style="border-color:rgba(16,185,129,0.45)"><p style="color:#6EE7B7;font-size:13px;font-weight:700">✓ KRAL Dahili Web & DRM Köprüsü Aktif</p><p style="font-size:11px;color:var(--muted)">Ana ekranda görünecek platformları kalp ikonuna basarak ekleyip çıkarabilirsiniz.</p></div>' +
      brands.map(c => {
        const on = !hid.includes(c.id);
        return '<div class="set-card" style="flex-direction:row;align-items:center;justify-content:space-between;padding:12px 14px"><div><h4 class="' + c.bCls + '" style="font-size:18px;letter-spacing:1px">' + esc(c.brand) + '</h4><p style="font-size:11px;color:var(--muted)">' + esc(c.sub) + '</p></div><button class="fav-ico' + (on ? ' on' : '') + '" onclick="toggleHideCard(\'' + c.id + '\');renderSetBody()">' + (on ? '♥' : '♡') + '</button></div>';
      }).join('');
  } else if (curSetTab === 'yt_cfg') {
    b.innerHTML =
      togHtml('KRAL oynatıcısı (reklamsız)', 'Videolar dahili oynatıcıda reklamsız oynar', eGet('ytNative', true), "eSet('ytNative',!eGet('ytNative',true)).then(renderSetBody)") +
      selHtml('Video kalitesi', eGet('ytQual', 'Otomatik (önerilen, en hızlı)'), eGet('ytQual', 'Otomatik (önerilen, en hızlı)'), "pickExt('Video kalitesi',['Otomatik (önerilen, en hızlı)','360p','480p','720p','1080p','1440p (2K)','2160p (4K)'],'ytQual','Otomatik (önerilen, en hızlı)')") +
      selHtml('Oynatma hızı', eGet('ytSpeed', '1x (normal)'), eGet('ytSpeed', '1x (normal)'), "pickExt('Oynatma hızı',['0,75x','1x (normal)','1,25x','1,5x','2x'],'ytSpeed','1x (normal)')") +
      togHtml('Altyazı açık', 'Video başlayınca altyazıyı aç', eGet('ytSub', false), "eSet('ytSub',!eGet('ytSub',false)).then(renderSetBody)") +
      togHtml('Reklam engelleyici', 'YouTube reklamlarını kaldır', eGet('ytAdBlock', true), "eSet('ytAdBlock',!eGet('ytAdBlock',true)).then(renderSetBody)") +
      togHtml('Öneriler düğmesi', 'Tam ekran videonun üstünde göster', eGet('ytSugBtn', true), "eSet('ytSugBtn',!eGet('ytSugBtn',true)).then(renderSetBody)") +
      togHtml('Bitince sonraki video', 'Video bitince sıradaki video kendiliğinden başlar', eGet('ytAutoNext', true), "eSet('ytAutoNext',!eGet('ytAutoNext',true)).then(renderSetBody)");
  } else if (curSetTab === 'plugins') {
    b.innerHTML =
      setCardHtml('📺', 'TV', '', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.24)', "openSetSection('pl_tv')") +
      setCardHtml('▶', 'Youtube', '', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.24)', "openSetSection('pl_yt')") +
      setCardHtml('🌐', 'Web tarayıcı', '', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.24)', "openSetSection('pl_web')") +
      setCardHtml('📻', 'Radyo', '', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.24)', "openSetSection('pl_rad')") +
      setCardHtml('📡', 'Podcastlar', '', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.24)', "openSetSection('pl_pod')");
  } else if (curSetTab === 'pl_tv' || curSetTab === 'pl_yt' || curSetTab === 'pl_rad' || curSetTab === 'pl_pod') {
    const map = { pl_tv: 'plTv', pl_yt: 'plYt', pl_rad: 'plRad', pl_pod: 'plPod' };
    const k = map[curSetTab];
    const def = curSetTab !== 'pl_pod';
    b.innerHTML = togHtml('Etkinleştir', '', eGet(k, def), "eSet('" + k + "',!eGet('" + k + "'," + def + ")).then(renderSetBody)");
  } else if (curSetTab === 'pl_web') {
    b.innerHTML =
      togHtml('Etkinleştir', '', eGet('plWeb', true), "eSet('plWeb',!eGet('plWeb',true)).then(renderSetBody)") +
      selHtml('Destekleniyorsa karanlık modu zorla', eGet('webDark', 'Otomatik'), eGet('webDark', 'Otomatik'), "pickExt('Destekleniyorsa karanlık modu zorla',['Engelli','Etkinleştirilmiş','Otomatik'],'webDark','Otomatik')") +
      '<div class="set-card"><h4>Kullanıcı Aracısı</h4><textarea id="uaMob" class="inp" rows="3">' + esc(eGet('webUa', 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36')) + '</textarea><button class="p-btn" onclick="eSet(\'webUa\',document.getElementById(\'uaMob\').value).then(()=>toast(\'Kaydedildi\'))">✓ Kaydet</button></div>' +
      '<div class="set-card"><h4>Kullanıcı Aracısı - Masaüstü sürümü</h4><textarea id="uaDesk" class="inp" rows="3">' + esc(eGet('webUaDesk', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36')) + '</textarea><button class="p-btn" onclick="eSet(\'webUaDesk\',document.getElementById(\'uaDesk\').value).then(()=>toast(\'Kaydedildi\'))">✓ Kaydet</button></div>';
  } else if (curSetTab === 'other') {
    b.innerHTML =
      setCardHtml('⌨️', 'Tuş atamaları', '', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "openSetSection('key_map')") +
      setCardHtml('🚀', 'İlk kurulumu aç', 'Cihazı, uygulama dilini veya ses tercihlerini değiştirin.', 'rgba(14,165,233,0.14)', 'rgba(14,165,233,0.22)', "openSetSection('first_run')") +
      setCardHtml('🛡️', 'İzinler', 'Konum, bildirim, mikrofon, pil ve Telefonu Kullan durumu.', 'rgba(16,185,129,0.14)', 'rgba(16,185,129,0.22)', "openSetSection('perms')") +
      setCardHtml('🔄', 'Uygulama güncellemeleri', 'Yeni sürümleri bildir', 'rgba(139,92,246,0.14)', 'rgba(139,92,246,0.22)', "openSetSection('updates')") +
      setCardHtml('🩺', 'Tanılama', '48 saatlik olay günlüğü, tuş testi ve rapor dışa aktarma', 'rgba(245,158,11,0.14)', 'rgba(245,158,11,0.22)', "openSetSection('diag')") +
      setCardHtml('💾', 'Yedekleme ve geri yükleme', 'Taşınabilir ayarları cihazlar arasında aktarın', 'rgba(148,163,184,0.14)', 'rgba(148,163,184,0.22)', "openSetSection('backup')");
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
  } else if (curSetTab === 'first_run') {
    b.innerHTML =
      '<div class="set-card"><h4>İlk kurulum</h4><p style="font-size:12px;color:var(--muted)">Bu cihazın kontrollerini ve dilini seçin.</p>' +
      '<div style="display:flex;gap:10px"><button class="m-opt' + (curNavPos === 'Solda' ? ' sel' : '') + '" style="flex:1;justify-content:center" onclick="eSet(\'navPos\',\'Solda\').then(renderSetBody)">◯ Sol</button><button class="m-opt' + (curNavPos === 'Sağda' ? ' sel' : '') + '" style="flex:1;justify-content:center" onclick="eSet(\'navPos\',\'Sağda\').then(renderSetBody)">◯ Sağ</button></div>' +
      selHtml('Uygulama dili', eGet('appLang', 'Türkçe'), eGet('appLang', 'Türkçe'), "pickExt('Uygulama dili',LANG_LIST,'appLang','Türkçe')") +
      '<button class="p-btn" style="padding:13px" onclick="goView(\'home\')">KONTROL PANELİNE DEVAM ET</button></div>';
  } else if (curSetTab === 'perms') {
    const sys = await fetch('/api/sys/check').then(r => r.json());
    b.innerHTML =
      '<div class="set-card"><h4>Sürüş güvenliği için konum</h4><p style="font-size:12px;color:var(--muted)">Hızı ve gerçek hava/park konumunu almak için kullanılır. Durum: <b>' + (sys.location ? 'Açık ✓' : 'Kapalı') + '</b></p><button class="p-btn" onclick="reqHostPerm(\'location\')">Konuma izin ver</button></div>' +
      '<div class="set-card"><h4>Bildirimler</h4><p style="font-size:12px;color:var(--muted)">Arka plan servisi ve uyarı bildirimleri. Durum: <b>' + (sys.notifications ? 'Açık ✓' : 'Kapalı') + '</b></p><button class="s-btn" onclick="reqHostPerm(\'notifications\')">İzin ver</button></div>' +
      '<div class="set-card"><h4>Mikrofon</h4><p style="font-size:12px;color:var(--muted)">Sesli komutlar ve "Kral" çevrimdışı uyandırma için. Durum: <b>' + (sys.mic ? 'Açık ✓' : 'Kapalı') + '</b></p><button class="s-btn" onclick="reqHostPerm(\'mic\')">İzin ver</button></div>' +
      '<div class="set-card"><h4>Pil kısıtlaması</h4><p style="font-size:12px;color:var(--muted)">Arka planda Vgate ve radyo kapanmasın diye "Kısıtlama yok" seçin. Durum: <b>' + (sys.batteryIgnored ? 'Kısıtlama yok ✓' : 'Kısıtlı') + '</b></p><button class="s-btn" onclick="hostCall(\'openBatterySettings\')">Pil ayarını aç</button></div>' +
      '<div class="set-card"><h4>Bluetooth (Vgate)</h4><p style="font-size:12px;color:var(--muted)">Durum: <b>' + (sys.bluetooth ? 'Açık ✓' : 'Kapalı') + '</b></p><button class="s-btn" onclick="reqHostPerm(\'bluetooth\')">İzin ver</button></div>' +
      '<div class="set-card"><h4>Telefonu Kullan / Yöntem</h4><p style="font-size:12px;color:var(--muted)">Seçili yöntem: ' + esc(eGet('mirrorMethod', 'Her zaman sor')) + '</p><div style="display:flex;gap:6px"><button class="chip' + (eGet('mirrorMethod', '') === 'Shizuku' ? ' on' : '') + '" onclick="eSet(\'mirrorMethod\',\'Shizuku\').then(renderSetBody)">Shizuku</button><button class="chip' + (eGet('mirrorMethod', '') === 'Erişilebilirlik' ? ' on' : '') + '" onclick="eSet(\'mirrorMethod\',\'Erişilebilirlik\').then(renderSetBody)">Erişilebilirlik</button><button class="chip' + (eGet('mirrorMethod', 'Her zaman sor') === 'Her zaman sor' ? ' on' : '') + '" onclick="eSet(\'mirrorMethod\',\'Her zaman sor\').then(renderSetBody)">Her zaman sor</button></div></div>' +
      '<div class="set-card"><h4>Xiaomi, Redmi ve POCO için ek ayar</h4><p style="font-size:12px;color:var(--muted)">1. HyperOS sürümüne 7 kez dokunup Geliştirici Seçeneklerini açın.<br>2. "USB hata ayıklama (Güvenlik ayarları)" ve "USB üzerinden yükle" seçeneklerini açın.<br>3. Diğer izinlerden "Arka planda açılır pencereleri göster"i açın.</p><button class="s-btn" onclick="hostCall(\'openDevSettings\')">Geliştirici seçeneklerini aç</button></div>';
  } else if (curSetTab === 'updates') {
    b.innerHTML = '<div class="set-card"><h4>KRAL v6.3 (Kişisel Derleme)</h4><p style="font-size:12px;color:var(--muted)">Güncellemeler GitHub Actions deponuz üzerinden derlenerek yayınlanır.</p><button class="p-btn" onclick="toast(\'Sürümünüz güncel: KRAL v6.3\')">🔄 Güncellemeyi kontrol et</button></div>';
  } else if (curSetTab === 'diag') {
    const [sys, dg] = await Promise.all([fetch('/api/sys/check').then(r => r.json()), fetch('/api/diag/get').then(r => r.json())]);
    const kb = ((dg.sizeBytes || 0) / 1024).toFixed(1);
    b.innerHTML =
      togHtml('Ayrıntılı tanılama', 'Ayrıntılı olayları 48 saate kadar kaydeder. İstediğiniz zaman kapatabilirsiniz.', !!dg.enabled, "fetch('/api/diag/toggle?on=" + (dg.enabled ? 0 : 1) + "').then(()=>{toast('" + (dg.enabled ? "Kayıt kapatıldı" : "48 saatlik kayıt açıldı") + "');renderSetBody()})") +
      setCardHtml('⌨️', 'Araç kontrollerini test et', 'Direksiyon ve ana ünite tuşlarını 30 saniye boyunca yakala', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "openKeyCaptureModal()") +
      setCardHtml('📤', 'Tanılama raporunu dışa aktar', 'Kopyalamak veya paylaşmak için tam .txt raporu oluştur (' + (dg.count || 0) + ' kayıt • ' + kb + ' KB)', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "openDiagExportModal()") +
      setCardHtml('🗑️', 'Tanılama verilerini temizle', 'Yerel olarak saklanan günlükleri ve raporları sil', 'rgba(239,68,68,0.14)', 'rgba(239,68,68,0.24)', "fetch('/api/diag/clear').then(()=>{toast('Tanılama verileri temizlendi ✓');renderSetBody()})") +
      '<div class="set-card"><div class="set-row"><h4>Canlı Özet & Son Günlükler</h4><button class="s-btn" onclick="renderSetBody()">🔄 Yenile</button></div>' +
      '<pre style="font-size:11px;color:#A7F3D0;background:#0B0D12;padding:10px;border-radius:10px;overflow-x:auto;max-height:200px">' +
      esc('Servis: ' + (sys.serviceRunning ? 'AKTİF' : 'KAPALI') + ' | OBD2: ' + sys.obdStatus + '\nKonum: ' + st.city + ' (GPS: ' + st.hasRealGps + ')\nTTS: ' + (dg.ttsStatus || '-') + ' | AI Hata: ' + (dg.aiError || 'Yok') + '\nKayıt: ' + (dg.count || 0) + ' satır (' + kb + ' KB)\n' + (dg.log ? '\n' + dg.log : '')) +
      '</pre></div>';
  } else if (curSetTab === 'backup') {
    b.innerHTML =
      setCardHtml('📤', 'Tüm verileri yedekle', 'Yedek metni oluşturun', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.24)', "openSetSection('backup_pw')") +
      '<div class="set-card"><h4>Yedeği geri yükle</h4><p style="font-size:12px;color:var(--muted)">Önceden aldığınız JSON yedek metnini aşağıya yapıştırın:</p><textarea id="bkTxt" class="inp" rows="5" placeholder="JSON yedek..."></textarea><button class="p-btn" onclick="importBackup()">📥 Geri Yükle</button></div>';
  } else if (curSetTab === 'backup_pw') {
    b.innerHTML = '<div class="set-card"><h4>Yedek parolası (isteğe bağlı)</h4><input id="bkPw1" type="password" class="inp" placeholder="Parola"><input id="bkPw2" type="password" class="inp" placeholder="Parolayı doğrula"><button class="p-btn" onclick="exportBackup()">📤 Yedek Oluştur</button><textarea id="bkTxt" class="inp" rows="6" placeholder="Oluşturulan yedek burada görünür..."></textarea></div>';
  } else if (curSetTab === 'sys') {
    const [bt, sys] = await Promise.all([fetch('/api/bt/paired').then(r => r.json()), fetch('/api/sys/check').then(r => r.json())]);
    b.innerHTML =
      setCardHtml('🔄', 'Yeniden denetle', 'Ayarları değiştirmeden durumu yenileyin.', 'rgba(14,165,233,0.14)', 'rgba(14,165,233,0.24)', "renderSetBody();toast('Yenilendi')") +
      setCardHtml('🚗', 'Android Auto bağlantısı', sys.serviceRunning ? 'KRAL arka plan servisi ve araç bağlantısı aktif.' : 'Servis beklemede.', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "hostCall('openDevSettings')") +
      setCardHtml('🔗', 'Kontrol oturumu', sys.serviceRunning ? 'Kontrol bağlantısı hazır (127.0.0.1:8765).' : 'Kapalı', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "copyUrl()") +
      setCardHtml('🔔', 'Bildirimler', sys.notifications ? 'Bildirimler açık ✓' : 'Bildirimler kapalı. Buradan yönetebilirsiniz.', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "reqHostPerm('notifications')") +
      setCardHtml('🪟', 'Diğer uygulamaların üzerinde göster', 'Xiaomi izin ve pencere ayarlarını yönetin.', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "hostCall('openAppSettings')") +
      setCardHtml('📲', 'Ekran paylaşımı', 'Ekran paylaşımı başlarken Android onayınızı isteyecek. (Fermata Fork aşamasında aktif olur.)', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "toast('Ekran paylaşımı Fermata Fork / Mirror aşamasında açılır')") +
      setCardHtml('🔋', 'Pil optimizasyonu', sys.batteryIgnored ? 'Kısıtlama yok ✓ (Arka planda kesintisiz çalışır)' : 'Android pil kullanımını yönetiyor; Kısıtlama yok önerilir.', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "hostCall('openBatterySettings')") +
      '<div class="set-card"><h4>Vgate iCar Pro 2S (Bluetooth)</h4><select id="btSel" class="inp">' + ((bt.devices || []).length ? bt.devices.map(d => '<option value="' + esc(d.mac) + '"' + (bt.selected === d.mac ? ' selected' : '') + '>' + esc(d.name) + ' (' + esc(d.mac) + ')</option>').join('') : '<option value="">Eşleşmiş cihaz yok</option>') + '</select><button class="p-btn" onclick="fetch(\'/api/bt/select?mac=\'+encodeURIComponent(document.getElementById(\'btSel\').value)).then(()=>toast(\'Vgate kaydedildi!\'))">✓ Cihazı Kaydet</button></div>' +
      '<div class="set-card"><div class="set-row"><div><h4>Konum / GPS</h4><p>' + (sys.location ? 'Açık ✓ • ' + esc(st.city) : 'Kapalı') + '</p></div><button class="s-btn" onclick="reqHostPerm(\'location\')">İzin Ver</button></div></div>' +
      '<div class="set-card"><div class="set-row"><div><h4>Bildirimler</h4><p>' + (sys.notifications ? 'Açık ✓' : 'Kapalı') + '</p></div><button class="s-btn" onclick="reqHostPerm(\'notifications\')">Aç</button></div></div>' +
      '<div class="set-card"><div class="set-row"><div><h4>Mikrofon</h4><p>' + (sys.mic ? 'Açık ✓' : 'Kapalı') + '</p></div><button class="s-btn" onclick="reqHostPerm(\'mic\')">İzin Ver</button></div></div>' +
      '<div class="set-card"><div class="set-row"><div><h4>Bluetooth</h4><p>' + (sys.bluetooth ? 'Açık ✓' : 'Kapalı') + '</p></div><button class="s-btn" onclick="reqHostPerm(\'bluetooth\')">İzin Ver</button></div></div>' +
      '<div class="set-card"><div class="set-row"><div><h4>Pil optimizasyonu</h4><p>' + (sys.batteryIgnored ? 'Kısıtlama yok ✓' : 'Kısıtlı') + '</p></div><button class="s-btn" onclick="hostCall(\'openBatterySettings\')">Ayar</button></div></div>' +
      '<div class="set-card"><div class="set-row"><div><h4>Uygulama Ayarları</h4><p>Tüm izinleri manuel yönet</p></div><button class="s-btn" onclick="hostCall(\'openAppSettings\')">Aç</button></div></div>';
  }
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
