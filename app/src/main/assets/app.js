let st = { maxTemp: 102, maxSpeed: 120, voiceAlerts: true, demoMode: false, autoListen: false, speed: 0 };
let prefs = {};
let curView = 'home';
let curSetTab = 'ui';
let editDash = false;
let la = -1, ly = -1, lc = -1, lt = -1;
let tvChannels = [], tvGroup = 'Tümü', tvQuery = '', tvHls = null, customM3u = [];
let radioTab = 'fav15', radioItems = [];
let mediaTypeTab = 'audio';
let clearArm = false, clearTmr = null, greetedOnce = false;

const DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const EQ_FREQ = ['31', '62', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'];

const BASE_CARDS = [
  { id: 'getz', ico: '🚗', ttl: 'Getz', sub: 'OBD2, VGT Test ve Arıza', tint: 'rgba(16,185,129,0.22)', badge: 'rgba(16,185,129,0.25)' },
  { id: 'tv', ico: '📺', ttl: 'TV', sub: 'Canlı TV ve IPTV', tint: 'rgba(217,180,91,0.20)', badge: 'rgba(217,180,91,0.24)' },
  { id: 'youtube', ico: '▶', ttl: 'YouTube', sub: 'Video izle', tint: 'rgba(220,38,38,0.20)', badge: 'rgba(220,38,38,0.26)' },
  { id: 'ytmusic', ico: '🎵', ttl: 'YouTube Music', sub: 'Müzik ve çalma listeleri', tint: 'rgba(234,88,12,0.22)', badge: 'rgba(234,88,12,0.26)' },
  { id: 'radio', ico: '📻', ttl: 'Radyo', sub: 'İnternet Radyoları', tint: 'rgba(20,184,166,0.20)', badge: 'rgba(20,184,166,0.24)' },
  { id: 'media', ico: '🎬', ttl: 'Medya', sub: 'Telefondaki video ve müzikler', tint: 'rgba(139,92,246,0.20)', badge: 'rgba(139,92,246,0.25)' },
  { id: 'web', ico: '🌐', ttl: 'Web', sub: 'Tarayıcı ve Medya', tint: 'rgba(14,165,233,0.18)', badge: 'rgba(14,165,233,0.24)' },
  { id: 'nav', ico: '🧭', ttl: 'Yol Tarifi', sub: 'Ev, iş ve kayıtlı yerler', tint: 'rgba(34,197,94,0.18)', badge: 'rgba(34,197,94,0.24)' },
  { id: 'park', ico: '🅿️', ttl: 'Arabam nerede?', sub: 'Park yeri kaydı & rota', tint: 'rgba(16,185,129,0.16)', badge: 'rgba(16,185,129,0.22)' },
  { id: 'favorites', ico: '♥', ttl: 'Favoriler', sub: 'Kaydettiğin kanallar', tint: 'rgba(217,180,91,0.15)', badge: 'rgba(255,255,255,0.12)' },
  { id: 'shortcut', ico: '＋', ttl: 'Kısayol ekle', sub: 'Kendi web siteniz', tint: 'rgba(56,189,248,0.14)', badge: 'rgba(56,189,248,0.22)' },
  { id: 'settings', ico: '⚙️', ttl: 'Ayarlar', sub: 'Uygulama ayarları', tint: 'rgba(148,163,184,0.14)', badge: 'rgba(148,163,184,0.20)' },
  { id: 'eq', ico: '🎛️', ttl: 'Ekolayzır', sub: 'Ses ve bas ayarları', tint: 'rgba(45,212,191,0.16)', badge: 'rgba(45,212,191,0.22)' }
];

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.style.display = 'block';
  clearTimeout(window._tt);
  window._tt = setTimeout(() => { t.style.display = 'none'; }, 2400);
}

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function jParse(str, fb) { try { return JSON.parse(str || ''); } catch { return fb; } }

function wmoEmoji(c) {
  return c === 0 ? '☀️' : c <= 2 ? '🌤️' : c === 3 ? '☁️' : c <= 48 ? '🌫️' : c <= 67 ? '🌧️' : c <= 77 ? '❄️' : c <= 82 ? '🌦️' : '⛈️';
}

function updateClock() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const t = hh + ':' + mm;
  document.getElementById('clockTxt').textContent = t;
  document.getElementById('fpClock').textContent = t;
  const h = d.getHours();
  document.getElementById('greetTxt').textContent =
    h >= 5 && h < 12 ? 'Günaydın' : h >= 12 && h < 18 ? 'İyi günler' : h >= 18 && h < 23 ? 'İyi akşamlar' : 'İyi geceler';
  const dateStr = d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + DAYS[d.getDay()];
  const playingPart = st.radioPlaying && st.activeRadioName ? ' • Şimdi: ' + st.activeRadioName : '';
  document.getElementById('hdrSub').textContent = dateStr + playingPart;
}

async function loadPrefs() {
  try {
    prefs = await (await fetch('/api/prefs/get')).json();
    document.body.setAttribute('data-pattern', prefs.pattern || 'gold');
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
  if (favs.some(f => f.id === item.id)) {
    favs = favs.filter(f => f.id !== item.id);
    toast('Favorilerden çıkarıldı');
  } else {
    favs.unshift(item);
    toast('Favorilere eklendi ♥');
  }
  await savePrefs({ favorites: JSON.stringify(favs) });
  syncDockUi();
  if (curView === 'favorites') renderFavorites();
  else if (curView === 'radio') renderRadioGrid();
  else if (curView === 'tv') renderTvGrid();
}

function toggleCurrentFav() {
  if (!st.activeRadioId) return toast('Önce bir kanal açın');
  toggleFavItem({
    id: st.activeRadioId, name: st.activeRadioName,
    type: st.activeMediaType || 'radio', url: st.activeMediaUrl || '', logo: st.activeMediaLogo || ''
  });
}

function getShortcuts() { return jParse(prefs.shortcuts, []); }

/* ============ NAVIGATION & VIEW ROUTER ============ */
window.kokpitBack = function () {
  if (document.getElementById('modalBg').classList.contains('show')) { closeModal(); return true; }
  if (document.getElementById('fullPlayer').classList.contains('show')) { closeFullPlayer(); return true; }
  if (curView !== 'home') { goView('home'); return true; }
  return false;
};

function goView(v) {
  if (v === 'nav') return openNavModal();
  if (v === 'park') return openParkModal();
  if (v === 'shortcut') return openShortcutModal();
  if (v === 'eq') return openSettings('eq');
  if (v === 'settings') return openSettings('ui');

  curView = v;
  editDash = false;
  document.getElementById('btnEditDash').classList.remove('on');
  document.getElementById('rail').classList.toggle('show', v !== 'home');
  document.getElementById('poiBar').style.display = v === 'home' ? 'grid' : 'none';

  const titles = { home: 'Ana ekran', getz: 'Getz 1.5 VGT • OBD2', tv: 'Canlı TV & IPTV', radio: 'İnternet Radyoları', youtube: 'YouTube', ytmusic: 'YouTube Music', media: 'Telefon Medyası', web: 'Web Tarayıcı', favorites: 'Favoriler', settings: 'Ayarlar' };
  document.getElementById('botTitle').textContent = titles[v] || 'OtoKokpit';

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
  curView = 'settings';
  curSetTab = sec || 'ui';
  document.getElementById('rail').classList.add('show');
  document.getElementById('poiBar').style.display = 'none';
  document.getElementById('botTitle').textContent = sec === 'eq' ? 'Ses ve ekolayzır' : 'Ayarlar';
  renderSettings();
  syncDockUi();
}

/* ============ HOME GRID & EDIT MODE ============ */
function getOrderedCards() {
  const scs = getShortcuts().map((s, i) => ({
    id: 'sc_' + i, ico: '🌐', ttl: s.name || s.url.replace(/^https?:\/\//, '').slice(0, 18),
    sub: s.url, tint: 'rgba(14,165,233,0.14)', badge: 'rgba(14,165,233,0.22)', scUrl: s.url
  }));
  const all = [...BASE_CARDS.slice(0, 10), ...scs, ...BASE_CARDS.slice(10)];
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
  const idx = list.indexOf(id);
  const ni = idx + dir;
  if (idx < 0 || ni < 0 || ni >= list.length) return;
  [list[idx], list[ni]] = [list[ni], list[idx]];
  await savePrefs({ dashOrder: JSON.stringify(list) });
  renderHome();
}

async function toggleHideCard(id) {
  let hid = jParse(prefs.dashHidden, []);
  hid = hid.includes(id) ? hid.filter(x => x !== id) : [...hid, id];
  await savePrefs({ dashHidden: JSON.stringify(hid) });
  renderHome();
}

function renderHome() {
  const vb = document.getElementById('viewBox');
  const hid = jParse(prefs.dashHidden, []);
  const cards = getOrderedCards().filter(c => editDash || !hid.includes(c.id));
  const parkSub = st.parkSaved ? ('Park: ' + (st.parkDistM >= 0 ? '±' + st.parkDistM + ' m' : 'Kayıtlı')) : 'Park yeri kaydı & rota';
  const getzSub = st.obdStatus && st.obdStatus.includes('Bağlı') ? ('Su: ' + st.coolantTemp + '°C • ' + st.speed + ' km/s') : 'OBD2, VGT Test ve Arıza';

  let html = '<div class="card-grid">';
  cards.forEach(c => {
    const isHid = hid.includes(c.id);
    const isPlaying = st.radioPlaying && (
      (c.id === 'radio' && st.activeMediaType === 'radio') ||
      (c.id === 'tv' && st.activeMediaType === 'tv') ||
      (c.id === 'ytmusic' && st.activeMediaType === 'yt')
    );
    const sub = c.id === 'park' ? parkSub : (c.id === 'getz' ? getzSub : c.sub);
    html += '<div class="k-card' + (isPlaying ? ' playing' : '') + (isHid ? ' hidden-card' : '') + '" style="--c-tint:' + c.tint + ';--c-badge:' + c.badge + '" ' +
      (editDash ? '' : (c.scUrl ? 'onclick="openShortcutUrl(\'' + esc(c.scUrl) + '\')"' : 'onclick="goView(\'' + c.id + '\')"')) + '>' +
      '<div class="kc-top"><span class="kc-ico">' + c.ico + '</span>' +
      (editDash
        ? '<div class="kc-edit-row"><button class="kc-eb" onclick="event.stopPropagation();moveCard(\'' + c.id + '\',-1)">◀</button><button class="kc-eb" onclick="event.stopPropagation();moveCard(\'' + c.id + '\',1)">▶</button><button class="kc-eb" onclick="event.stopPropagation();toggleHideCard(\'' + c.id + '\')">' + (isHid ? '🙈' : '👁') + '</button></div>'
        : (isPlaying ? '<span class="kc-play">• OYNUYOR</span>' : '<span class="kc-arr">›</span>')) +
      '</div><div class="kc-bot"><div class="kc-ttl">' + esc(c.ttl) + '</div><div class="kc-sub">' + esc(sub) + '</div></div><span class="kc-wm">' + c.ico + '</span></div>';
  });
  html += '</div>';
  vb.innerHTML = html;
}

/* ============ LEFT DOCK & FULL PLAYER ============ */
function syncDockUi() {
  const hasMedia = st.activeMediaType && st.activeMediaType !== 'none' && st.activeRadioName && st.activeRadioName !== 'Seçilmedi';
  const dock = document.getElementById('leftDock');
  const mini = document.getElementById('miniBar');
  dock.classList.toggle('show', hasMedia);
  mini.classList.toggle('show', hasMedia && curView === 'home');

  if (!hasMedia) return;
  const catMap = { radio: 'Radyo • Türk radyoları', tv: 'TV • Canlı Yayın', yt: 'YouTube Music', local: 'Telefon Medyası' };
  document.getElementById('ldCat').textContent = catMap[st.activeMediaType] || 'Medya';
  document.getElementById('ldTitle').textContent = st.activeRadioName;
  document.getElementById('ldSub').textContent = st.activeMediaSub || (st.radioPlaying ? 'Şimdi çalıyor' : 'Duraklatıldı');
  document.getElementById('ldPlay').textContent = st.radioPlaying ? '⏸' : '▶';
  document.getElementById('mbPlay').textContent = st.radioPlaying ? '⏸' : '▶';
  document.getElementById('mbTitle').textContent = st.activeRadioName;
  document.getElementById('mbSub').textContent = st.radioPlaying ? 'Şimdi çalıyor' : 'Duraklatıldı • devam etmek için ▶';

  const artHtml = st.activeMediaLogo ? '<img src="' + esc(st.activeMediaLogo) + '" onerror="this.remove()">' : (st.activeMediaType === 'tv' ? '📺' : '📻');
  if (document.getElementById('ldArt').dataset.src !== (st.activeMediaLogo || st.activeMediaType)) {
    document.getElementById('ldArt').dataset.src = st.activeMediaLogo || st.activeMediaType;
    document.getElementById('ldArt').innerHTML = artHtml;
    document.getElementById('fpArt').innerHTML = artHtml;
  }

  const favOn = isFav(st.activeRadioId);
  const fBtn = document.getElementById('ldFav');
  fBtn.classList.toggle('on', favOn); fBtn.textContent = favOn ? '♥' : '♡';
  document.getElementById('fpFav').textContent = favOn ? '♥ Favorilerde' : '♡ Favorilere ekle';

  const onChannelList = (curView === 'radio' && st.activeMediaType === 'radio') || (curView === 'tv' && st.activeMediaType === 'tv');
  document.getElementById('ldOpenBtn').textContent = onChannelList ? '⛶ Oynatıcı' : '⛶ Aç';

  document.getElementById('fpStatus').textContent = (st.radioPlaying ? 'ÇALIYOR' : 'DURAKLATILDI') + ' • CANLI';
  document.getElementById('fpTitle').textContent = st.activeRadioName;
  document.getElementById('fpSub').textContent = st.activeMediaSub || '';
  document.getElementById('fpPlay').textContent = st.radioPlaying ? '⏸' : '▶';
}

function openChannelsFromDock() {
  goView(st.activeMediaType === 'tv' ? 'tv' : (st.activeMediaType === 'yt' ? 'ytmusic' : 'radio'));
}

function dockOpenClick() {
  const onList = (curView === 'radio' && st.activeMediaType === 'radio') || (curView === 'tv' && st.activeMediaType === 'tv');
  if (onList) openFullPlayer();
  else openChannelsFromDock();
}

function openFullPlayer() { syncDockUi(); document.getElementById('fullPlayer').classList.add('show'); }
function closeFullPlayer() { document.getElementById('fullPlayer').classList.remove('show'); }
async function mediaToggle() { await fetch('/api/media/toggle'); poll(); }
async function mediaSkip(dir) { await fetch('/api/media/skip?dir=' + dir); poll(); }
async function mediaSeek(sec) { await fetch('/api/media/seek?sec=' + sec); }
async function stopMedia() { destroyTvHls(); await fetch('/api/radio/stop'); closeFullPlayer(); poll(); }

/* ============ GETZ 1.5 CRDi VGT OBD2 ============ */
function renderGetz() {
  document.getElementById('viewBox').innerHTML = `
    <div class="sub-hdr">
      <button class="back-btn" onclick="goView('home')">←</button>
      <div class="sub-ttl">2006 Hyundai Getz 1.5 CRDi VGT</div>
      <span id="gStat" class="chip on">Bağlanıyor</span>
    </div>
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
    <div class="set-card">
      <div class="set-row"><h4 id="gDMsg">Motor ECU Teşhis (Mode 03 / 07)</h4><small id="gProto" style="color:var(--muted)">Otomatik</small></div>
      <div id="gDtcs" style="display:flex;flex-direction:column;gap:6px"><small style="color:var(--muted)">Tarama için "Arıza Tara"ya dokunun veya "Kral arıza kodlarını tara" deyin.</small></div>
    </div>`;
  updateGetzLive();
}

function updateGetzLive() {
  if (curView !== 'getz' || !document.getElementById('gT')) return;
  document.getElementById('gStat').textContent = st.obdStatus || 'Bekleniyor';
  document.getElementById('gT').textContent = st.coolantTemp;
  document.getElementById('gS').textContent = st.speed;
  document.getElementById('gR').textContent = st.rpm;
  document.getElementById('gV').textContent = st.voltage;
  document.getElementById('gTh').textContent = st.throttle;
  document.getElementById('gMap').textContent = ((st.mapKpa || 0) / 100).toFixed(2);
  document.getElementById('gMapK').textContent = (st.mapKpa || 0) + ' kPa';
  document.getElementById('gRail').textContent = st.railBar || 0;
  document.getElementById('gMaf').textContent = st.mafGs || '0.0';
  document.getElementById('gIat').textContent = st.iatTemp || 0;
  document.getElementById('gMil').textContent = st.milOn ? '🟠 MIL YANIK' : '🟢 MIL Sönük';
  document.getElementById('gLT').textContent = st.maxTemp + '°C';
  document.getElementById('gLS').textContent = st.maxSpeed + ' km';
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
  if (st.dtcs && st.dtcs.length) {
    dBox.innerHTML = st.dtcs.map(d => '<div class="dtc-row"><b style="color:#FCA5A5">' + esc(d.code) + '</b> ' + (d.pending ? '[Bekleyen] ' : '') + esc(d.desc) + '</div>').join('');
  } else if (st.diagMessage && (st.diagMessage.includes('yok') || st.diagMessage.includes('silindi'))) {
    dBox.innerHTML = '<b style="color:#22C55E">✅ Motor beyninde kayıtlı arıza kodu yok.</b>';
  }
}

async function lim(t, d) {
  const q = t === 't' ? 'maxTemp=' + Math.min(130, Math.max(70, (st.maxTemp || 102) + d)) : 'maxSpeed=' + Math.min(240, Math.max(40, (st.maxSpeed || 120) + d));
  await fetch('/api/limits?' + q); poll();
}
async function tAl() { await fetch('/api/limits?alerts=' + (st.voiceAlerts ? 0 : 1)); poll(); }
async function tDm() { await fetch('/api/demo?on=' + (st.demoMode ? 0 : 1)); poll(); }
async function dGo(c) { await fetch('/api/obd/' + c); toast('İşlem başlatıldı...'); poll(); }
async function dExp(m) { await fetch('/api/obd/explain?mode=' + m); toast('Gemini yorumluyor...'); poll(); }
async function dClr() {
  if (st.speed > 0) return toast('Önce aracı durdurun!');
  const b = document.getElementById('gClr');
  if (!clearArm) {
    clearArm = true; b.textContent = '⚠️ Emin misin?';
    clearTmr = setTimeout(() => { clearArm = false; if (document.getElementById('gClr')) document.getElementById('gClr').textContent = '🗑️ Kodları Sil'; }, 4000);
    return;
  }
  clearTimeout(clearTmr); clearArm = false; b.textContent = '🗑️ Kodları Sil';
  await fetch('/api/obd/clear'); toast('Kodlar siliniyor...'); poll();
}

/* ============ CANLI TV & IPTV ============ */
async function renderTvView() {
  document.getElementById('viewBox').innerHTML = `
    <div class="sub-hdr">
      <button class="back-btn" onclick="goView('home')">←</button>
      <div class="sub-ttl">Türkiye Kanalları (Canlı TV)</div>
      <input class="inp" style="max-width:200px" placeholder="Kanal ara..." oninput="tvQuery=this.value;renderTvGrid()">
      <button class="s-btn" onclick="openM3uModal()">＋ M3U</button>
      <button class="s-btn" onclick="refreshTvList()">🔄</button>
    </div>
    <div id="tvVidWrap" style="display:none;flex-direction:column;gap:6px">
      <div class="set-row"><b id="tvNowTitle">Canlı TV</b><div style="display:flex;gap:6px"><button class="s-btn" onclick="tvSwitchAudioOnly()">🔊 Sadece Ses</button><button class="s-btn red" onclick="closeTvVideo()">✖ Kapat</button></div></div>
      <div class="vid-box"><video id="tvVid" controls autoplay playsinline></video></div>
    </div>
    <div id="tvCats" class="chip-row"></div>
    <div id="tvGrid" class="ch-grid"><small style="color:var(--muted)">Kanallar yükleniyor...</small></div>`;
  if (!tvChannels.length) await loadTvList(false);
  renderTvCats(); renderTvGrid();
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
  const cats = ['Tümü', 'ULUSAL', 'HABER', 'SİNEMA', 'SPOR', 'ÇOCUK', 'DİZİ', 'MÜZİK', 'Diğer'];
  document.getElementById('tvCats').innerHTML = cats.map(g => {
    const cnt = g === 'Tümü' ? tvChannels.length : tvChannels.filter(c => c.group === g).length;
    return '<button class="chip' + (tvGroup === g ? ' on' : '') + '" onclick="tvGroup=\'' + g + '\';renderTvCats();renderTvGrid()">' + g + ' (' + cnt + ')</button>';
  }).join('');
}

function renderTvGrid() {
  const grid = document.getElementById('tvGrid');
  if (!grid) return;
  const q = tvQuery.trim().toLowerCase();
  const list = tvChannels.filter(c => (tvGroup === 'Tümü' || c.group === tvGroup) && (!q || c.name.toLowerCase().includes(q))).slice(0, 80);
  if (!list.length) { grid.innerHTML = '<small style="color:var(--muted)">Kanal bulunamadı.</small>'; return; }
  grid.innerHTML = list.map(c => {
    const on = st.activeMediaType === 'tv' && st.activeRadioId === c.id;
    const f = isFav(c.id);
    return '<div class="ch-card' + (on ? ' on' : '') + '" onclick="playTvChannel(\'' + esc(c.id) + '\')">' +
      (on ? '<span class="ch-tag">ÇALIYOR</span>' : '') +
      '<button class="ch-fav" onclick="event.stopPropagation();toggleFavById(\'tv\',\'' + esc(c.id) + '\')">' + (f ? '♥' : '♡') + '</button>' +
      '<div class="ch-logo">' + (c.logo ? '<img src="' + esc(c.logo) + '" onerror="this.remove()">' : esc(c.name.slice(0, 3))) + '</div>' +
      '<div class="ch-name">' + esc(c.name) + '</div><div class="ch-info">' + esc(c.group) + '</div></div>';
  }).join('');
}

function destroyTvHls() { if (tvHls) { tvHls.destroy(); tvHls = null; } }
function closeTvVideo() {
  destroyTvHls();
  const w = document.getElementById('tvVidWrap'); if (w) w.style.display = 'none';
  const v = document.getElementById('tvVid'); if (v) { v.pause(); v.src = ''; }
}

async function playTvChannel(id, directObj) {
  const c = directObj || tvChannels.find(x => x.id === id);
  if (!c) return;
  const speedBlocked = prefs.hideVideoSpeed && st.speed >= 20;
  if (speedBlocked) {
    toast('20 km/s üzeri: TV ses modunda açılıyor');
    await fetch('/api/tv/play?audioOnly=1&id=' + encodeURIComponent(c.id) + '&name=' + encodeURIComponent(c.name) + '&url=' + encodeURIComponent(c.url) + '&logo=' + encodeURIComponent(c.logo || ''));
    poll(); return;
  }
  await fetch('/api/tv/play?audioOnly=0&id=' + encodeURIComponent(c.id) + '&name=' + encodeURIComponent(c.name) + '&url=' + encodeURIComponent(c.url) + '&logo=' + encodeURIComponent(c.logo || ''));
  const w = document.getElementById('tvVidWrap');
  const v = document.getElementById('tvVid');
  if (w && v) {
    w.style.display = 'flex';
    document.getElementById('tvNowTitle').textContent = '📺 ' + c.name;
    destroyTvHls();
    if (window.Hls && Hls.isSupported() && c.url.includes('.m3u8')) {
      tvHls = new Hls(); tvHls.loadSource(c.url); tvHls.attachMedia(v);
      tvHls.on(Hls.Events.MANIFEST_PARSED, () => v.play().catch(() => {}));
    } else {
      v.src = c.url; v.play().catch(() => {});
    }
  }
  poll(); renderTvGrid();
}

async function tvSwitchAudioOnly() {
  if (!st.activeMediaUrl) return;
  closeTvVideo();
  await fetch('/api/tv/play?audioOnly=1&id=' + encodeURIComponent(st.activeRadioId) + '&name=' + encodeURIComponent(st.activeRadioName) + '&url=' + encodeURIComponent(st.activeMediaUrl) + '&logo=' + encodeURIComponent(st.activeMediaLogo || ''));
  toast('TV arka planda ses olarak çalıyor');
  poll();
}

/* ============ RADIO & RADIO-BROWSER ============ */
function renderRadioView() {
  document.getElementById('viewBox').innerHTML = `
    <div class="sub-hdr">
      <button class="back-btn" onclick="goView('home')">←</button>
      <div class="sub-ttl">İnternet Radyoları</div>
      <input id="radQ" class="inp" style="max-width:190px" placeholder="Radyo ara..." onkeydown="if(event.key==='Enter')browseRadio('search',this.value)">
      <button class="s-btn" onclick="browseRadio('search',document.getElementById('radQ').value)">🔍</button>
      <button class="s-btn" onclick="fetch('/api/radio/refresh').then(()=>toast('Linkler tazeleniyor'))">🔄</button>
    </div>
    <div id="radCats" class="chip-row">
      <button class="chip${radioTab==='fav15'?' on':''}" onclick="browseRadio('fav15')">⭐ Popüler 15</button>
      <button class="chip${radioTab==='tr'?' on':''}" onclick="browseRadio('tr')">🇹🇷 Türk Radyoları</button>
      <button class="chip${radioTab==='popular'?' on':''}" onclick="browseRadio('popular')">🔥 Popüler</button>
      <button class="chip${radioTab==='topvote'?' on':''}" onclick="browseRadio('topvote')">★ En Çok Oy Alan</button>
      <button class="chip${radioTab==='arabesk'?' on':''}" onclick="browseRadio('tag','arabesk')">🎻 Arabesk</button>
      <button class="chip${radioTab==='pop'?' on':''}" onclick="browseRadio('tag','pop')">🎵 Pop</button>
    </div>
    <div id="radGrid" class="ch-grid"></div>`;
  renderRadioGrid();
}

async function browseRadio(cat, q) {
  radioTab = q && cat === 'tag' ? q : cat;
  if (curView === 'radio') renderRadioView();
  if (cat === 'fav15') { radioItems = []; renderRadioGrid(); return; }
  const g = document.getElementById('radGrid');
  if (g) g.innerHTML = '<small style="color:var(--muted)">Radio-Browser\'dan yükleniyor...</small>';
  try {
    const res = await (await fetch('/api/radio/browse?cat=' + encodeURIComponent(cat) + '&q=' + encodeURIComponent(q || ''))).json();
    radioItems = res.items || [];
  } catch (e) { radioItems = []; }
  renderRadioGrid();
}

function renderRadioGrid() {
  const g = document.getElementById('radGrid');
  if (!g) return;
  const list = radioTab === 'fav15'
    ? (st.stations || []).map(x => ({ id: x.id, name: x.name, logo: '', info: 'Türkiye • Canlı', color: x.color, builtin: true }))
    : radioItems;
  if (!list.length) { g.innerHTML = '<small style="color:var(--muted)">İstasyon bulunamadı.</small>'; return; }
  g.innerHTML = list.map((x, idx) => {
    const on = st.radioPlaying && st.activeRadioId === x.id;
    const f = isFav(x.id);
    return '<div class="ch-card' + (on ? ' on' : '') + '" onclick="playRadIdx(' + idx + ')">' +
      (on ? '<span class="ch-tag">ÇALIYOR</span>' : '') +
      '<button class="ch-fav" onclick="event.stopPropagation();toggleFavRad(' + idx + ')">' + (f ? '♥' : '♡') + '</button>' +
      '<div class="ch-logo" style="' + (x.color ? 'background:' + x.color + '22;color:' + x.color : '') + '">' +
      (x.logo ? '<img src="' + esc(x.logo) + '" onerror="this.remove()">' : '📻') + '</div>' +
      '<div class="ch-name">' + esc(x.name) + '</div><div class="ch-info">' + esc(x.info || 'Canlı') + '</div></div>';
  }).join('');
}

async function playRadIdx(idx) {
  closeTvVideo();
  if (radioTab === 'fav15') {
    const x = (st.stations || [])[idx]; if (!x) return;
    await fetch('/api/radio/play?id=' + encodeURIComponent(x.id));
  } else {
    const x = radioItems[idx]; if (!x) return;
    await fetch('/api/radio/playUrl?id=' + encodeURIComponent(x.id) + '&name=' + encodeURIComponent(x.name) + '&url=' + encodeURIComponent(x.url) + '&logo=' + encodeURIComponent(x.logo || '') + '&sub=' + encodeURIComponent(x.info || 'Radyo'));
  }
  poll();
}

function toggleFavRad(idx) {
  const x = radioTab === 'fav15' ? (st.stations || [])[idx] : radioItems[idx];
  if (!x) return;
  toggleFavItem({ id: x.id, name: x.name, type: 'radio', url: x.url || '', logo: x.logo || '', builtin: !!x.color });
}

function toggleFavById(type, id) {
  const c = tvChannels.find(x => x.id === id);
  if (c) toggleFavItem({ id: c.id, name: c.name, type: 'tv', url: c.url, logo: c.logo || '' });
}

/* ============ YOUTUBE & YOUTUBE MUSIC ============ */
function renderYtView(isMusic) {
  document.getElementById('viewBox').innerHTML = `
    <div class="sub-hdr">
      <button class="back-btn" onclick="goView('home')">←</button>
      <input id="ytQ" class="inp" placeholder="${isMusic ? 'Şarkı veya sanatçı ara...' : 'Ne izlemek istersin? Söyle veya yaz...'}" onkeydown="if(event.key==='Enter')ytSearch(${isMusic})">
      <button class="p-btn" onclick="ytSearch(${isMusic})">🔍 Ara</button>
      <button class="s-btn" onclick="triggerVoice()">🎤</button>
    </div>
    <div class="chip-row">
      <button class="chip on" onclick="ytSearch(${isMusic},'Türkçe Pop 2026')">Önerilenler</button>
      <button class="chip" onclick="ytSearch(${isMusic},'90lar Türkçe Pop')">90lar</button>
      <button class="chip" onclick="ytSearch(${isMusic},'Arabesk Damar')">Arabesk</button>
      <button class="chip" onclick="ytSearch(${isMusic},'Lofi Chill Drive')">Sürüş Lo-Fi</button>
      <button class="chip" onclick="ytSearch(${isMusic},'Hyundai Getz 1.5 CRDi')">Getz</button>
    </div>
    <div id="ytWrap" style="display:none;flex-direction:column;gap:6px">
      <div class="set-row"><b id="ytTitle">Video</b><button class="s-btn red" onclick="ytClose()">✖ Kapat</button></div>
      <div id="ytBox" class="vid-box"></div>
    </div>
    <div id="ytList" style="display:flex;flex-direction:column;gap:8px"><small style="color:var(--muted)">Arama yapın veya üstten bir kategori seçin.</small></div>`;
}

async function ytSearch(isMusic, preset) {
  const inp = document.getElementById('ytQ');
  if (preset && inp) inp.value = preset;
  const q = inp ? inp.value.trim() : '';
  if (!q) return;
  const box = document.getElementById('ytList');
  box.innerHTML = '<small style="color:var(--muted)">Aranıyor...</small>';
  try {
    const res = await (await fetch('/api/yt/search?q=' + encodeURIComponent(q))).json();
    if (!res.ok || !res.items || !res.items.length) { box.innerHTML = '<small>Sonuç bulunamadı.</small>'; return; }
    window._ytRes = res.items;
    box.innerHTML = res.items.map((it, i) =>
      '<div class="set-card" style="flex-direction:row;align-items:center;padding:8px">' +
      '<img src="' + esc(it.thumb) + '" style="width:92px;height:54px;object-fit:cover;border-radius:9px;background:#000;flex-shrink:0">' +
      '<div style="flex:1;min-width:0"><div class="ch-name">' + esc(it.title) + '</div><div class="ch-info">' + esc(it.channel) + '</div></div>' +
      '<div style="display:flex;gap:6px;flex-shrink:0"><button class="p-btn" style="background:#059669;color:#fff" onclick="ytPlayIdx(' + i + ',\'audio\')">🎵 Dinle</button>' +
      (isMusic ? '' : '<button class="p-btn" style="background:#DC2626;color:#fff" onclick="ytPlayIdx(' + i + ',\'video\')">🎬 İzle</button>') + '</div></div>'
    ).join('');
  } catch (e) { box.innerHTML = '<small>Bağlantı hatası.</small>'; }
}

async function ytPlayIdx(i, type) {
  const it = (window._ytRes || [])[i]; if (!it) return;
  if (type === 'video' && prefs.hideVideoSpeed && st.speed >= 20) {
    toast('20 km/s üzeri: Ses olarak açılıyor'); type = 'audio';
  }
  toast(type === 'audio' ? 'Müzik açılıyor...' : 'Video hazırlanıyor...');
  const res = await (await fetch('/api/yt/play?type=' + type + '&url=' + encodeURIComponent(it.url) + '&logo=' + encodeURIComponent(it.thumb || ''))).json();
  if (!res.ok) return toast(res.error || 'Açılamadı');
  if (type === 'audio') { ytClose(); poll(); }
  else openInTabVideo(res.id, res.videoUrl, res.title);
}

function openInTabVideo(vidId, videoUrl, title) {
  const w = document.getElementById('ytWrap'), b = document.getElementById('ytBox');
  if (!w || !b) return;
  document.getElementById('ytTitle').textContent = title || 'Video';
  w.style.display = 'flex'; b.innerHTML = '';
  if (videoUrl) {
    const v = document.createElement('video');
    v.src = videoUrl; v.controls = true; v.autoplay = true; v.playsInline = true;
    v.onerror = () => { if (vidId) b.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(vidId) + '?autoplay=1&rel=0" allow="autoplay;fullscreen" allowfullscreen></iframe>'; };
    b.appendChild(v);
  } else if (vidId) {
    b.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(vidId) + '?autoplay=1&rel=0" allow="autoplay;fullscreen" allowfullscreen></iframe>';
  }
}
function ytClose() { const w = document.getElementById('ytWrap'), b = document.getElementById('ytBox'); if (b) b.innerHTML = ''; if (w) w.style.display = 'none'; }

/* ============ TELEFON MEDYASI ============ */
async function renderMediaView() {
  document.getElementById('viewBox').innerHTML = `
    <div class="sub-hdr">
      <button class="back-btn" onclick="goView('home')">←</button>
      <div class="sub-ttl">Telefondaki Medyalar</div>
      <button class="chip${mediaTypeTab==='audio'?' on':''}" onclick="mediaTypeTab='audio';renderMediaView()">🎵 Müzikler</button>
      <button class="chip${mediaTypeTab==='video'?' on':''}" onclick="mediaTypeTab='video';renderMediaView()">🎬 Videolar</button>
      <button class="s-btn" onclick="reqHostPerm('media')">🔑 İzin</button>
    </div>
    <div id="locVidWrap" style="display:none"><div class="vid-box"><video id="locVid" controls autoplay playsinline></video></div></div>
    <div id="locList" style="display:flex;flex-direction:column;gap:7px"><small style="color:var(--muted)">Taranıyor...</small></div>`;
  try {
    const res = await (await fetch('/api/media/list?type=' + mediaTypeTab)).json();
    const list = res.items || [];
    const box = document.getElementById('locList');
    if (!list.length) { box.innerHTML = '<small style="color:var(--muted)">Dosya bulunamadı. Sağ üstten "🔑 İzin" ile medya izni verin.</small>'; return; }
    window._locItems = list;
    box.innerHTML = list.map((m, i) =>
      '<div class="set-card" style="flex-direction:row;align-items:center;justify-content:space-between;padding:10px" onclick="playLocalIdx(' + i + ')">' +
      '<div style="min-width:0"><div class="ch-name">' + (m.type === 'video' ? '🎬 ' : '🎵 ') + esc(m.title) + '</div><div class="ch-info">' + esc(m.artist) + '</div></div><span class="p-btn">▶</span></div>'
    ).join('');
  } catch (e) {}
}

async function playLocalIdx(i) {
  const m = (window._locItems || [])[i]; if (!m) return;
  if (m.type === 'audio') {
    await fetch('/api/media/playAudio?id=' + m.id + '&title=' + encodeURIComponent(m.title));
    toast('Çalınıyor: ' + m.title); poll();
  } else {
    const w = document.getElementById('locVidWrap'), v = document.getElementById('locVid');
    w.style.display = 'block'; v.src = '/api/media/stream?type=video&id=' + m.id; v.play().catch(() => {});
  }
}

/* ============ WEB & FAVORİLER ============ */
function renderWebView(initialUrl) {
  const u = initialUrl || 'https://www.google.com';
  document.getElementById('viewBox').innerHTML = `
    <div class="sub-hdr">
      <button class="back-btn" onclick="goView('home')">←</button>
      <input id="webUrl" class="inp" value="${esc(u)}" onkeydown="if(event.key==='Enter')loadWebFrame()">
      <button class="p-btn" onclick="loadWebFrame()">Git</button>
      <button class="s-btn" onclick="saveCurrentShortcut()">⭐ Kısayol</button>
    </div>
    <div class="vid-box" style="flex:1;height:auto;min-height:260px"><iframe id="webFrm" src="${esc(u)}"></iframe></div>`;
}
function loadWebFrame() {
  let u = document.getElementById('webUrl').value.trim();
  if (!u.startsWith('http')) u = 'https://' + u;
  document.getElementById('webUrl').value = u;
  document.getElementById('webFrm').src = u;
}
function openShortcutUrl(url) { curView = 'web'; document.getElementById('rail').classList.add('show'); document.getElementById('poiBar').style.display = 'none'; renderWebView(url); }
async function saveCurrentShortcut() {
  const u = document.getElementById('webUrl').value.trim();
  if (!u) return;
  const scs = getShortcuts(); scs.push({ name: u.replace(/^https?:\/\//, '').split('/')[0], url: u });
  await savePrefs({ shortcuts: JSON.stringify(scs) }); toast('Ana ekrana kısayol eklendi!');
}

function renderFavorites() {
  const favs = getFavs();
  let html = '<div class="sub-hdr"><button class="back-btn" onclick="goView(\'home\')">←</button><div class="sub-ttl">Favorilerim (' + favs.length + ')</div></div>';
  if (!favs.length) {
    html += '<div class="set-card"><p style="color:var(--muted)">Henüz favori yok. Radyo veya TV izlerken kalp (♡) ikonuna dokunarak ekleyebilirsiniz.</p></div>';
  } else {
    html += '<div class="ch-grid">' + favs.map((f, i) =>
      '<div class="ch-card" onclick="playFavIdx(' + i + ')">' +
      '<button class="ch-fav" onclick="event.stopPropagation();removeFavIdx(' + i + ')">✕</button>' +
      '<div class="ch-logo">' + (f.logo ? '<img src="' + esc(f.logo) + '" onerror="this.remove()">' : (f.type === 'tv' ? '📺' : '📻')) + '</div>' +
      '<div class="ch-name">' + esc(f.name) + '</div><div class="ch-info">' + (f.type === 'tv' ? 'Canlı TV' : 'Radyo') + '</div></div>'
    ).join('') + '</div>';
  }
  document.getElementById('viewBox').innerHTML = html;
}
async function playFavIdx(i) {
  const f = getFavs()[i]; if (!f) return;
  if (f.type === 'tv') { goView('tv'); setTimeout(() => playTvChannel(f.id, f), 250); }
  else if (f.builtin) { await fetch('/api/radio/play?id=' + encodeURIComponent(f.id)); poll(); }
  else { await fetch('/api/radio/playUrl?id=' + encodeURIComponent(f.id) + '&name=' + encodeURIComponent(f.name) + '&url=' + encodeURIComponent(f.url) + '&logo=' + encodeURIComponent(f.logo || '')); poll(); }
}
async function removeFavIdx(i) {
  const favs = getFavs(); favs.splice(i, 1);
  await savePrefs({ favorites: JSON.stringify(favs) }); renderFavorites();
}

/* ============ 2-COLUMN SETTINGS & 10-BAND EQ ============ */
function renderSettings() {
  const nav = [
    ['ui', '🎨 Arayüz & Desen'], ['ai', '🤖 Ses ve Asistan'], ['eq', '🎛️ Ses ve Ekolayzır'],
    ['drive', '🚗 Sürüş & Navigasyon'], ['sys', '🔌 Vgate & İzinler'], ['backup', '💾 Yedekleme']
  ];
  document.getElementById('viewBox').innerHTML =
    '<div class="set-layout"><div class="set-nav">' +
    nav.map(([k, l]) => '<button class="set-tab' + (curSetTab === k ? ' on' : '') + '" onclick="curSetTab=\'' + k + '\';renderSettings()">' + l + '</button>').join('') +
    '</div><div id="setBody" class="set-body"></div></div>';
  renderSetBody();
}

async function renderSetBody() {
  const b = document.getElementById('setBody');
  if (!b) return;
  if (curSetTab === 'ui') {
    const pats = [['gold', 'Altın (Varsayılan)'], ['ice', 'Buz Mavisi • Hız çizgisi'], ['silver', 'Gümüş • Kapitone'], ['coral', 'Mercan • Puantiye'], ['red', 'Kırmızı • Lastik izi'], ['orange', 'Turuncu • Karbon örgü']];
    b.innerHTML = '<div class="set-card"><h4>Kokpit Deseni</h4>' +
      pats.map(([k, l]) => '<button class="m-opt' + ((prefs.pattern || 'gold') === k ? ' sel' : '') + '" onclick="savePrefs({pattern:\'' + k + '\'}).then(renderSetBody)">' + l + '</button>').join('') +
      '</div><div class="set-card"><div class="set-row"><div><h4>Ana Ekran Kartları</h4><p>Kartların sırasını değiştir veya gizle</p></div><button class="p-btn" onclick="toggleEditDash()">✏️ Düzenle</button></div>' +
      '<div class="set-row"><div><h4>Sırayı Sıfırla</h4><p>Varsayılan kart düzenine dön</p></div><button class="s-btn" onclick="savePrefs({dashOrder:\'[]\',dashHidden:\'[]\'}).then(()=>toast(\'Sıfırlandı\'))">🔄 Sıfırla</button></div></div>';
  } else if (curSetTab === 'ai') {
    const provs = [['auto', 'Otomatik'], ['gemini', 'Google Gemini (Ücretsiz)'], ['groq', 'Groq (Ücretsiz)'], ['openrouter', 'OpenRouter (Ücretsiz)'], ['openai', 'OpenAI'], ['custom', 'Özel Adres (Ollama/LM Studio)']];
    const voices = [['Kore', 'Kore — kadın, net'], ['Aoede', 'Aoede — kadın, yumuşak'], ['Zephyr', 'Zephyr — kadın, enerjik'], ['Puck', 'Puck — erkek, neşeli'], ['Charon', 'Charon — erkek, sakin'], ['Fenrir', 'Fenrir — erkek, canlı']];
    b.innerHTML = `
      <div class="set-card">
        <div class="set-row"><div><h4>"Kral" deyince sesli komutu aç</h4><p>Çevrimdışı sessiz uyandırma (müziği bölmez)</p></div><button class="tog${st.autoListen ? ' on' : ''}" onclick="fetch('/api/voice/auto?on=${st.autoListen ? 0 : 1}').then(poll).then(renderSetBody)"></button></div>
      </div>
      <div class="set-card">
        <h4>Yapay Zeka Asistanı</h4>
        <select id="sProv" class="inp">${provs.map(([v, l]) => '<option value="' + v + '"' + ((prefs.aiProvider || 'auto') === v ? ' selected' : '') + '>' + l + '</option>').join('')}</select>
        <input id="sKey" class="inp" value="${esc(prefs.aiKey)}" placeholder="API Anahtarı (AIza... / gsk_... / sk-...)">
        <input id="sMod" class="inp" value="${esc(prefs.aiModel)}" placeholder="Model (Boşsa önerilen model kullanılır)">
        <input id="sUrl" class="inp" value="${esc(prefs.aiCustomUrl)}" placeholder="Özel adres (ör. http://192.168.1.5:11434/v1)">
        <div class="set-row"><div><h4>Doğal Ses (Gemini)</h4><p>İnsan gibi doğal konuşma (olmazsa telefon TTS)</p></div><button id="tNat" class="tog${prefs.aiNaturalVoice !== false ? ' on' : ''}" onclick="this.classList.toggle('on')"></button></div>
        <select id="sVoice" class="inp">${voices.map(([v, l]) => '<option value="' + v + '"' + ((prefs.aiVoiceName || 'Kore') === v ? ' selected' : '') + '>' + l + '</option>').join('')}</select>
        <div class="set-row"><div><h4>Sorudan sonra dinlemeye devam et</h4><p>Asistan soru sorarsa mikrofon otomatik açılır</p></div><button id="tFup" class="tog${prefs.aiFollowUp !== false ? ' on' : ''}" onclick="this.classList.toggle('on')"></button></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="p-btn" onclick="saveAiSet()">✓ Kaydet</button>
          <button class="s-btn" onclick="fetch('/api/ai/test').then(()=>toast('Asistan test ediliyor...'))">▶ Şimdi Dene</button>
          <button class="s-btn red" onclick="fetch('/api/ai/clear').then(()=>toast('Hafıza temizlendi'))">🗑️ Hafızayı Sil</button>
        </div>
      </div>
      <div class="set-card">
        <h4>Sesli Karşılama</h4>
        <input id="gName" class="inp" value="${esc(prefs.greetName)}" placeholder="Adınız (İsteğe bağlı)">
        <input id="gCust" class="inp" value="${esc(prefs.greetCustom)}" placeholder="Özel metin (Örn: {selam} {isim}, Getz hazır!)">
        <input id="gBday" class="inp" value="${esc(prefs.greetBday)}" placeholder="Doğum günü (GG.AA örn. 23.04)">
        <div class="set-row"><div><h4>Günde yalnızca bir kez</h4></div><button id="tGOnce" class="tog${prefs.greetOnce ? ' on' : ''}" onclick="this.classList.toggle('on')"></button></div>
        <div class="set-row"><div><h4>Akıllı karşılama (AI)</h4></div><button id="tGSm" class="tog${prefs.greetSmartAi !== false ? ' on' : ''}" onclick="this.classList.toggle('on')"></button></div>
        <div style="display:flex;gap:8px">
          <button class="p-btn" onclick="saveGreetSet()">✓ Kaydet</button>
          <button class="s-btn" onclick="fetch('/api/greet/test').then(()=>toast('Karşılama okunuyor...'))">▶ Şimdi Dene</button>
        </div>
      </div>`;
  } else if (curSetTab === 'eq') {
    const eq = await (await fetch('/api/eq/get')).json();
    window._eq = eq;
    const preList = ['Düz', 'Pop', 'Rock', 'Klasik', 'Dans', 'Özel'];
    b.innerHTML = `
      <div class="set-card">
        <div class="set-row"><div><h4>Ses Efekti & 10 Bant Ekolayzır</h4></div><button id="eqOn" class="tog${eq.enabled ? ' on' : ''}" onclick="window._eq.enabled=!window._eq.enabled;this.classList.toggle('on');pushEq()"></button></div>
        <div class="chip-row">${preList.map(p => '<button class="chip' + (eq.preset === p ? ' on' : '') + '" onclick="setEqPreset(\'' + p + '\')">' + p + '</button>').join('')}</div>
        <div class="eq-box">${EQ_FREQ.map((f, i) => '<div class="eq-col"><span id="eqv_' + i + '">' + (eq.bands[i] || 0) + '</span><input type="range" min="-15" max="15" value="' + (eq.bands[i] || 0) + '" oninput="setEqBand(' + i + ',this.value)"><span>' + f + '</span></div>').join('')}</div>
        <div class="set-row"><span>Ön Yükseltici: <b id="eqPreV">${eq.preamp} dB</b></span><input type="range" min="-10" max="15" value="${eq.preamp}" oninput="window._eq.preamp=+this.value;document.getElementById('eqPreV').textContent=this.value+' dB'"></div>
        <div class="set-row"><span>Bass Güçlendirme: <b id="eqBasV">${eq.bassPct}%</b></span><button class="tog${eq.bassEnabled ? ' on' : ''}" onclick="window._eq.bassEnabled=!window._eq.bassEnabled;this.classList.toggle('on');pushEq()"></button></div>
        <input type="range" min="0" max="100" value="${eq.bassPct}" oninput="window._eq.bassPct=+this.value;document.getElementById('eqBasV').textContent=this.value+'%'">
        <div class="set-row"><span>Ses Artırma: <b id="eqBstV">${eq.boostPct}%</b></span><button class="tog${eq.boostEnabled ? ' on' : ''}" onclick="window._eq.boostEnabled=!window._eq.boostEnabled;this.classList.toggle('on');pushEq()"></button></div>
        <input type="range" min="0" max="100" value="${eq.boostPct}" oninput="window._eq.boostPct=+this.value;document.getElementById('eqBstV').textContent=this.value+'%'">
        <div style="display:flex;gap:8px"><button class="p-btn" onclick="pushEq(true)">✓ Uygula</button><button class="s-btn" onclick="setEqPreset('Düz')">Sıfırla</button></div>
      </div>`;
  } else if (curSetTab === 'drive') {
    const apps = [['auto', 'Otomatik'], ['maps', 'Google Maps'], ['yandex', 'Yandex Navigator']];
    b.innerHTML = `
      <div class="set-card">
        <div class="set-row"><div><h4>Sürüş Uyarısı</h4><p>20 km/s üzerinde video uyarısı göster</p></div><button class="tog${prefs.drivingWarn !== false ? ' on' : ''}" onclick="savePrefs({drivingWarn:${prefs.drivingWarn === false}}).then(renderSetBody)"></button></div>
        <div class="set-row"><div><h4>Hızda Görüntüyü Kapat (20 km/s)</h4><p>20 km/s üzerinde TV/YouTube ses olarak çalar</p></div><button class="tog${prefs.hideVideoSpeed ? ' on' : ''}" onclick="savePrefs({hideVideoSpeed:${!prefs.hideVideoSpeed}}).then(renderSetBody)"></button></div>
        <div class="set-row"><div><h4>Arabam Nerede? (Otomatik Park)</h4><p>Servis kapanınca konumu otomatik sakla</p></div><button class="tog${prefs.autoPark !== false ? ' on' : ''}" onclick="savePrefs({autoPark:${prefs.autoPark === false}}).then(renderSetBody)"></button></div>
      </div>
      <div class="set-card">
        <h4>Varsayılan Navigasyon Uygulaması</h4>
        ${apps.map(([k, l]) => '<button class="m-opt' + ((prefs.navApp || 'auto') === k ? ' sel' : '') + '" onclick="savePrefs({navApp:\'' + k + '\'}).then(renderSetBody)">' + l + '</button>').join('')}
      </div>`;
  } else if (curSetTab === 'sys') {
    const [bt, sys] = await Promise.all([fetch('/api/bt/paired').then(r => r.json()), fetch('/api/sys/check').then(r => r.json())]);
    b.innerHTML = `
      <div class="set-card">
        <h4>Vgate iCar Pro 2S (Eşleşmiş Bluetooth)</h4>
        <select id="btSel" class="inp">${(bt.devices || []).length ? bt.devices.map(d => '<option value="' + esc(d.mac) + '"' + (bt.selected === d.mac ? ' selected' : '') + '>' + esc(d.name) + ' (' + esc(d.mac) + ')</option>').join('') : '<option value="">Eşleşmiş cihaz yok (Önce Android-Vlink eşleştirin)</option>'}</select>
        <button class="p-btn" onclick="fetch('/api/bt/select?mac='+encodeURIComponent(document.getElementById('btSel').value)).then(()=>toast('Vgate kaydedildi!'))">✓ Cihazı Kaydet</button>
      </div>
      <div class="set-card">
        <h4>Bağlantı ve İzin Denetimi</h4>
        <div class="set-row"><span>📍 Konum: ${sys.location ? '✅ Açık' : '❌ Kapalı'}</span><button class="s-btn" onclick="reqHostPerm('location')">İzin Ver</button></div>
        <div class="set-row"><span>🎤 Mikrofon: ${sys.mic ? '✅ Açık' : '❌ Kapalı'}</span><button class="s-btn" onclick="reqHostPerm('mic')">İzin Ver</button></div>
        <div class="set-row"><span>🔵 Bluetooth: ${sys.bluetooth ? '✅ Açık' : '❌ Kapalı'}</span><button class="s-btn" onclick="reqHostPerm('bluetooth')">İzin Ver</button></div>
        <div class="set-row"><span>🎵 Medya: ${sys.media ? '✅ Açık' : '❌ Kapalı'}</span><button class="s-btn" onclick="reqHostPerm('media')">İzin Ver</button></div>
        <div class="set-row"><span>🔋 Pil Kısıtlaması: ${sys.batteryIgnored ? '✅ Kısıtlama Yok' : '⚠️ Kısıtlı'}</span><button class="s-btn" onclick="hostCall('openBatterySettings')">Pil Ayarı</button></div>
        <div class="set-row"><span>🌐 Fermata Adresi: <b>http://127.0.0.1:8765</b></span><button class="s-btn" onclick="copyUrl()">Kopyala</button></div>
        <button class="s-btn" onclick="hostCall('openDevSettings')">⚙️ Xiaomi Geliştirici Seçenekleri</button>
      </div>`;
  } else if (curSetTab === 'backup') {
    b.innerHTML = `
      <div class="set-card">
        <h4>Yedekleme ve Geri Yükleme</h4>
        <p style="font-size:12px;color:var(--muted)">Tüm ayarlarınızı, favorilerinizi, kısayollarınızı ve adreslerinizi JSON olarak dışa aktarın veya yapıştırıp geri yükleyin.</p>
        <textarea id="bkTxt" class="inp" rows="6" placeholder="Yedek verisi burada görünür..."></textarea>
        <div style="display:flex;gap:8px">
          <button class="p-btn" onclick="exportBackup()">📤 Yedek Oluştur</button>
          <button class="s-btn" onclick="importBackup()">📥 Yedeği Geri Yükle</button>
        </div>
      </div>`;
  }
}

async function saveAiSet() {
  await savePrefs({
    aiProvider: document.getElementById('sProv').value,
    aiKey: document.getElementById('sKey').value.trim(),
    aiModel: document.getElementById('sMod').value.trim(),
    aiCustomUrl: document.getElementById('sUrl').value.trim(),
    aiNaturalVoice: document.getElementById('tNat').classList.contains('on'),
    aiVoiceName: document.getElementById('sVoice').value,
    aiFollowUp: document.getElementById('tFup').classList.contains('on')
  });
  toast('Yapay zeka ayarları kaydedildi ✓');
}
async function saveGreetSet() {
  await savePrefs({
    greetName: document.getElementById('gName').value.trim(),
    greetCustom: document.getElementById('gCust').value.trim(),
    greetBday: document.getElementById('gBday').value.trim(),
    greetOnce: document.getElementById('tGOnce').classList.contains('on'),
    greetSmartAi: document.getElementById('tGSm').classList.contains('on')
  });
  toast('Karşılama ayarları kaydedildi ✓');
}
function setEqBand(i, v) { window._eq.bands[i] = +v; window._eq.preset = 'Özel'; document.getElementById('eqv_' + i).textContent = v; }
async function setEqPreset(p) { window._eq.preset = p; await pushEq(false); renderSetBody(); }
async function pushEq(showMsg) {
  window._eq = await (await fetch('/api/eq/set', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(window._eq) })).json();
  if (showMsg) toast('Ekolayzır uygulandı ✓');
}
async function exportBackup() {
  const j = await (await fetch('/api/backup/export')).json();
  document.getElementById('bkTxt').value = JSON.stringify(j, null, 2);
  toast('Yedek oluşturuldu!');
}
async function importBackup() {
  const txt = document.getElementById('bkTxt').value.trim();
  if (!txt) return toast('Önce yedek metnini yapıştırın');
  await fetch('/api/backup/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: txt });
  await loadPrefs(); toast('Yedek geri yüklendi ✓');
}

/* ============ MODALS (EV/İŞ, YOL TARİFİ, PARK, KISAYOL, M3U) ============ */
function showModal(html) { document.getElementById('modalBox').innerHTML = html; document.getElementById('modalBg').classList.add('show'); }
function closeModal() { document.getElementById('modalBg').classList.remove('show'); }

function poiClick(which) {
  const val = which === 'home' ? prefs.navHome : prefs.navWork;
  if (val) navGo(which);
  else openAddrModal(which);
}

function openAddrModal(which) {
  const label = which === 'home' ? 'Ev adresini ayarla' : 'İş adresini ayarla';
  showModal(`<h3>${label}</h3>
    <input id="addrIn" class="inp" value="${esc(which === 'home' ? prefs.navHome : prefs.navWork)}" placeholder="Adres veya yer adı yazın">
    <button class="p-btn" onclick="saveAddr('${which}',document.getElementById('addrIn').value)">🔍 Adresi Kaydet</button>
    <button class="m-opt" onclick="saveAddr('${which}',st.lat+','+st.lon)">🎯 Şu anki konumumu kullan</button>
    <button class="s-btn" onclick="closeModal()">İptal</button>`);
}

async function saveAddr(which, val) {
  if (!val || !val.trim()) return;
  await savePrefs(which === 'home' ? { navHome: val.trim() } : { navWork: val.trim() });
  closeModal(); toast('Adres kaydedildi ✓');
}

function openNavModal() {
  showModal(`<h3>🧭 Yol Tarifi</h3>
    <button class="m-opt" onclick="closeModal();poiClick('home')">🏠 Ev ${prefs.navHome ? '• ' + esc(prefs.navHome.slice(0, 22)) : '(Ayarla)'}</button>
    <button class="m-opt" onclick="closeModal();poiClick('work')">💼 İş ${prefs.navWork ? '• ' + esc(prefs.navWork.slice(0, 22)) : '(Ayarla)'}</button>
    <button class="m-opt" onclick="openNearbyModal()">🎯 Yakınımda (Benzinlik / Otopark / Şarj) ›</button>
    <button class="m-opt" onclick="openEditAddrList()">✏️ Ev / İş Adreslerini Düzenle ›</button>
    <button class="s-btn" onclick="closeModal()">Kapat</button>`);
}

function openNearbyModal() {
  showModal(`<h3>🎯 Yakınımda</h3>
    <button class="m-opt" onclick="closeModal();navGo('benzinlik')">⛽ Benzinlik</button>
    <button class="m-opt" onclick="closeModal();navGo('otopark')">🅿️ Otopark</button>
    <button class="m-opt" onclick="closeModal();navGo('dinlenme')">☕ Dinlenme tesisi</button>
    <button class="m-opt" onclick="closeModal();navGo('sarj')">⚡ Şarj istasyonu</button>
    <button class="s-btn" onclick="openNavModal()">← Geri</button>`);
}

function openEditAddrList() {
  showModal(`<h3>✏️ Yerleri Düzenle</h3>
    <button class="m-opt" onclick="openAddrModal('home')">🏠 Ev adresini ayarla</button>
    <button class="m-opt" onclick="openAddrModal('work')">💼 İş adresini ayarla</button>
    <button class="s-btn" onclick="closeModal()">Kapat</button>`);
}

function openParkModal() {
  if (st.parkSaved) {
    const dist = st.parkDistM >= 0 ? ' • ±' + st.parkDistM + ' m' : '';
    showModal(`<h3>🚗 Arabam nerede?</h3>
      <button class="m-opt sel" onclick="closeModal();fetch('/api/park/open?mode=walk')">🚶 Arabaya yürü${dist}</button>
      <button class="m-opt" onclick="closeModal();fetch('/api/park/open?mode=map')">📍 Haritada göster</button>
      <button class="m-opt" onclick="fetch('/api/park/save').then(()=>{closeModal();toast('Park yeri güncellendi');poll()})">🎯 Buraya park ettim</button>
      <button class="m-opt" style="color:#FCA5A5" onclick="fetch('/api/park/forget').then(()=>{closeModal();toast('Park yeri silindi');poll()})">🗑️ Park yerini unut</button>`);
  } else {
    showModal(`<h3>🚗 Arabam nerede?</h3>
      <p style="font-size:12px;color:var(--muted)">Konum yalnızca bu telefonda saklanır, hiçbir yere gönderilmez.</p>
      <button class="m-opt sel" onclick="fetch('/api/park/save').then(()=>{closeModal();toast('Park yeri kaydedildi ✓');poll()})">🎯 Buraya park ettim</button>
      <button class="s-btn" onclick="closeModal()">Kapat</button>`);
  }
}

function openShortcutModal() {
  const scs = getShortcuts();
  showModal(`<h3>🌐 Web Kısayolları</h3>
    <input id="scName" class="inp" placeholder="Kısayol adı (Örn: Haberler)">
    <input id="scUrl" class="inp" placeholder="Web adresi (Örn: https://...)">
    <button class="p-btn" onclick="addNewShortcut()">＋ Yeni web kısayolu ekle</button>
    ${scs.map((s, i) => '<button class="m-opt" style="color:#FCA5A5" onclick="delShortcut(' + i + ')">🗑️ Kaldır: ' + esc(s.name || s.url) + '</button>').join('')}
    <button class="s-btn" onclick="closeModal()">Kapat</button>`);
}
async function addNewShortcut() {
  let u = document.getElementById('scUrl').value.trim();
  const n = document.getElementById('scName').value.trim();
  if (!u) return; if (!u.startsWith('http')) u = 'https://' + u;
  const scs = getShortcuts(); scs.push({ name: n || u.replace(/^https?:\/\//, '').split('/')[0], url: u });
  await savePrefs({ shortcuts: JSON.stringify(scs) }); closeModal(); toast('Kısayol eklendi ✓'); if (curView === 'home') renderHome();
}
async function delShortcut(i) {
  const scs = getShortcuts(); scs.splice(i, 1);
  await savePrefs({ shortcuts: JSON.stringify(scs) }); openShortcutModal(); if (curView === 'home') renderHome();
}

function openM3uModal() {
  showModal(`<h3>📺 IPTV / M3U Listesi Ekle</h3>
    <input id="m3uIn" class="inp" placeholder="https://.../liste.m3u">
    <button class="p-btn" onclick="addM3u()">＋ Listeyi Ekle</button>
    ${customM3u.map(u => '<button class="m-opt" style="color:#FCA5A5" onclick="delM3u(\'' + esc(u) + '\')">🗑️ ' + esc(u.slice(0, 32)) + '</button>').join('')}
    <button class="s-btn" onclick="closeModal()">Kapat</button>`);
}
async function addM3u() {
  const u = document.getElementById('m3uIn').value.trim(); if (!u) return;
  await fetch('/api/tv/m3u/add?url=' + encodeURIComponent(u)); closeModal(); await refreshTvList();
}
async function delM3u(u) { await fetch('/api/tv/m3u/del?url=' + encodeURIComponent(u)); closeModal(); await refreshTvList(); }

async function navGo(dest, q) { await fetch('/api/nav/go?dest=' + encodeURIComponent(dest) + '&q=' + encodeURIComponent(q || '')); toast('Navigasyon açılıyor...'); }
async function refreshWeather() { await fetch('/api/weather/refresh'); toast('Hava durumu güncelleniyor...'); poll(); }
async function triggerVoice() { await fetch('/api/voice/start'); poll(); }
function reqHostPerm(g) { if (window.AndroidHost) window.AndroidHost.requestPerms(g); else toast('Telefon uygulamasından izin verin'); }
function hostCall(fn) { if (window.AndroidHost && window.AndroidHost[fn]) window.AndroidHost[fn](); else toast('Telefon uygulamasından açın'); }
function copyUrl() {
  if (window.AndroidHost) window.AndroidHost.copyText('http://127.0.0.1:8765');
  else if (navigator.clipboard) { navigator.clipboard.writeText('http://127.0.0.1:8765'); toast('Kopyalandı!'); }
}

/* ============ LIVE POLLING LOOP ============ */
async function poll() {
  try {
    st = await (await fetch('/api/state')).json();
    updateClock();

    document.getElementById('wIco').textContent = wmoEmoji(st.weatherCode);
    document.getElementById('wTemp').textContent = (st.weatherTemp || '--') + '°';
    document.getElementById('wCity').textContent = st.city || 'Konum...';
    document.getElementById('wDesc').textContent = st.weatherDesc || '';

    const al = document.getElementById('alertBar');
    if (st.alerts && st.alerts.length) { al.style.display = 'block'; al.textContent = '⚠️ ' + st.alerts.join(' • '); }
    else al.style.display = 'none';

    const ai = document.getElementById('aiBar');
    if (st.lastTranscript || st.lastAiReply) {
      ai.style.display = 'block';
      ai.textContent = (st.lastTranscript ? '🗣️ "' + st.lastTranscript + '" ' : '') + (st.lastAiReply ? '→ 🤖 ' + st.lastAiReply : '');
    }

    const ls = st.voiceState === 'listening';
    document.getElementById('btnMic').classList.toggle('ls', ls);
    document.getElementById('railMic').classList.toggle('ls', ls);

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
  goView('home');
  await poll();
  if (!greetedOnce) { greetedOnce = true; setTimeout(() => fetch('/api/greet/auto').catch(() => {}), 1500); }
  setInterval(poll, 1000);
  setInterval(updateClock, 5000);
})();
