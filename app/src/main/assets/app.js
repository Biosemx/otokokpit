/* ============ KRAL (OTOKOKPİT PRO) • ÇEKİRDEK MOTOR ============ */
const EQ_FREQ = ['31', '62', '125', '250', '500', '1K', '2K', '4K', '8K', '16K'];
const DEFAULT_HIDDEN = ['mirror', 'phone_apps', 'netflix', 'prime', 'disney', 'tabii', 'exxen', 'gain', 'spotify'];

const DASH_DEFS = [
  { id: 'getz', ico: '🚗', lbl: 'Getz', sub: 'OBD2, VGT Test ve Arıza', tint: 'rgba(16, 85, 62, 0.52)', icoBg: 'rgba(16, 185, 129, 0.25)' },
  { id: 'tv', ico: '📺', lbl: 'TV', sub: 'Canlı TV ve IPTV', tint: 'rgba(110, 82, 28, 0.48)', icoBg: 'rgba(217, 180, 91, 0.24)' },
  { id: 'yt', ico: '▶️', lbl: 'YouTube', sub: 'Kişisel m.youtube.com', tint: 'rgba(120, 28, 32, 0.50)', icoBg: 'rgba(239, 68, 68, 0.26)' },
  { id: 'ytm', ico: '🎵', lbl: 'YT Müzik', sub: 'Kişisel music.youtube.com', tint: 'rgba(122, 62, 18, 0.50)', icoBg: 'rgba(249, 115, 22, 0.24)' },
  { id: 'radio', ico: '📻', lbl: 'Radyo', sub: 'İnternet Radyoları', tint: 'rgba(18, 86, 78, 0.52)', icoBg: 'rgba(20, 184, 166, 0.24)' },
  { id: 'media', ico: '🎬', lbl: 'Medya', sub: 'Telefondaki video ve müzikler', tint: 'rgba(72, 42, 120, 0.50)', icoBg: 'rgba(139, 92, 246, 0.24)' },
  { id: 'web', ico: '🌐', lbl: 'Web', sub: 'Tarayıcı ve Medya', tint: 'rgba(20, 68, 120, 0.50)', icoBg: 'rgba(59, 130, 246, 0.24)' },
  { id: 'tod', ico: '⚽', lbl: 'TOD', sub: 'todtv.com.tr', tint: 'rgba(16, 72, 54, 0.55)', icoBg: 'transparent' },
  { id: 'nav', ico: '🧭', lbl: 'Yol Tarifi', sub: 'Ev, iş ve kayıtlı yerler', tint: 'rgba(24, 82, 52, 0.50)', icoBg: 'rgba(34, 197, 94, 0.22)' },
  { id: 'park', ico: '🅿️', lbl: 'Arabam nerede?', sub: 'Park yeri kaydı & rota', tint: 'rgba(24, 72, 68, 0.50)', icoBg: 'rgba(16, 185, 129, 0.22)' },
  { id: 'fav', ico: '❤️', lbl: 'Favoriler', sub: 'Kayıtlı kanal & şarkılar', tint: 'rgba(105, 28, 56, 0.48)', icoBg: 'rgba(244, 63, 94, 0.22)' },
  { id: 'short', ico: '⚡', lbl: 'Kısayollar', sub: 'Özel web bağlantıları', tint: 'rgba(92, 74, 24, 0.48)', icoBg: 'rgba(245, 158, 11, 0.22)' },
  { id: 'settings', ico: '⚙️', lbl: 'Ayarlar', sub: 'Kokpit & sistem', tint: 'rgba(42, 52, 72, 0.52)', icoBg: 'rgba(148, 163, 184, 0.20)' },
  { id: 'eq', ico: '🎛️', lbl: 'Ekolayzır', sub: '10 bant ses & bas', tint: 'rgba(64, 46, 112, 0.50)', icoBg: 'rgba(168, 85, 247, 0.22)' },
  { id: 'mirror', ico: '🪞', lbl: 'Ekran Yansıtma', sub: 'Mirror Modu', tint: 'rgba(30, 60, 96, 0.48)', icoBg: 'rgba(56, 189, 248, 0.22)' },
  { id: 'phone_apps', ico: '📱', lbl: 'Telefon Uygulamaları', sub: 'Uygulamalar', tint: 'rgba(45, 65, 85, 0.48)', icoBg: 'rgba(148, 163, 184, 0.22)' },
  { id: 'netflix', ico: '🎞️', lbl: 'Netflix', sub: 'netflix.com', tint: 'rgba(130, 18, 24, 0.55)', icoBg: 'rgba(229, 9, 20, 0.28)' },
  { id: 'prime', ico: '📦', lbl: 'Prime Video', sub: 'primevideo.com', tint: 'rgba(12, 74, 116, 0.55)', icoBg: 'rgba(0, 168, 225, 0.26)' },
  { id: 'disney', ico: '✨', lbl: 'Disney+', sub: 'disneyplus.com', tint: 'rgba(18, 46, 110, 0.55)', icoBg: 'rgba(59, 130, 246, 0.26)' },
  { id: 'tabii', ico: '📡', lbl: 'tabii', sub: 'tabii.com', tint: 'rgba(16, 92, 68, 0.52)', icoBg: 'rgba(16, 185, 129, 0.26)' },
  { id: 'exxen', ico: '🟡', lbl: 'Exxen', sub: 'exxen.com', tint: 'rgba(116, 86, 16, 0.52)', icoBg: 'rgba(250, 204, 21, 0.24)' },
  { id: 'gain', ico: '🔺', lbl: 'GAİN', sub: 'gain.tv', tint: 'rgba(98, 24, 48, 0.52)', icoBg: 'rgba(244, 63, 94, 0.25)' },
  { id: 'spotify', ico: '🎧', lbl: 'Spotify', sub: 'open.spotify.com', tint: 'rgba(18, 96, 48, 0.55)', icoBg: 'rgba(30, 215, 96, 0.25)' }
];

const PLATFORM_URLS = {
  tod: 'https://www.todtv.com.tr',
  netflix: 'https://www.netflix.com',
  prime: 'https://www.primevideo.com',
  disney: 'https://www.disneyplus.com',
  tabii: 'https://www.tabii.com',
  exxen: 'https://www.exxen.com',
  gain: 'https://www.gain.tv',
  spotify: 'https://open.spotify.com'
};

var prefs = {};
var curView = 'home';
var curSetTab = 'menu';
var dashEditMode = false;
var st = {};
var hlsInst = null;
var pollTimer = null;

var lastPendingActionId = 0;
var lastYtActionId = 0;
var lastYtCloseId = 0;
var lastTvActionId = 0;

var tvChannelsCache = [];
var tvCustomM3uCache = [];
var tvGroupsCache = [];
var activeTvGroup = null;

var radioItemsCache = [];
var activeRadioCat = 'tr';

var ytItemsCache = [];
var localMediaCache = [];
var favItemsCache = [];
var phoneAppsCache = [];
var activeVideoSource = null;

var spMode = 1;
var spOpen = false;
var spDemoRunning = false;
var spDemoTimer = null;
var spDemoTick = 0;
var tripStats = { distKm: 0, sec: 0, maxSpd: 0, lastMs: Date.now() };

const MODE_NAMES = ['MolaDrive', 'NFS Underground', 'Pro Street Carbon', 'JDM Drift', 'Analog KRAL VGT 1.5'];
const GAUGE_DEFAULTS = {
  0: { accent: '#38BDF8', needle: '#38BDF8', face: 'glass', maxSpd: 220, font: 'clean', showGear: true, showShift: true, showBars: true },
  1: { accent: '#00E5FF', needle: '#FF2A2A', face: 'carbon', maxSpd: 240, font: 'italic', showGear: true, showShift: true, showBars: true },
  2: { accent: '#F97316', needle: '#FACC15', face: 'carbon', maxSpd: 260, font: 'tech', showGear: true, showShift: true, showBars: true },
  3: { accent: '#22C55E', needle: '#F43F5E', face: 'stealth', maxSpd: 240, font: 'italic', showGear: true, showShift: true, showBars: true },
  4: { accent: '#D9B45B', needle: '#EF4444', face: 'metal', maxSpd: 260, font: 'clean', showGear: true, showShift: true, showBars: false }
};
var gaugeCfgs = {};

/* ============ TEMEL YARDIMCILAR ============ */
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function jParse(s, def) {
  try {
    const v = JSON.parse(s);
    return v === null || v === undefined ? def : v;
  } catch (e) { return def; }
}

function setTxt(id, val) {
  const el = document.getElementById(id);
  if (el && el.textContent !== String(val)) el.textContent = String(val);
}

let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
}

function showModal(html) {
  const bg = document.getElementById('modalBg');
  const box = document.getElementById('modalBox');
  if (!bg || !box) return;
  box.innerHTML = html;
  bg.classList.add('show');
}
function closeModal() { document.getElementById('modalBg')?.classList.remove('show'); }

function copyText(txt) {
  if (window.AndroidHost && window.AndroidHost.copyText) { window.AndroidHost.copyText(txt); return; }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => toast('Kopyalandı ✓')).catch(() => toast('Kopyalanamadı'));
  } else toast('Kopyalanamadı');
}
function copyUrl() { copyText('http://127.0.0.1:8765'); }
function hostCall(fn, arg) {
  if (window.AndroidHost && typeof window.AndroidHost[fn] === 'function') {
    if (arg !== undefined) window.AndroidHost[fn](arg);
    else window.AndroidHost[fn]();
  } else toast('Bu işlem telefon uygulamasında çalışır');
}
function reqHostPerm(group) { hostCall('requestPerms', group); }
function cfgGet(key, def) { return typeof eGet === 'function' ? eGet(key, def) : def; }

async function loadPrefs() {
  try {
    prefs = await (await fetch('/api/prefs/get')).json();
    const curHidden = jParse(prefs.dashHidden || '[]', []);
    if (!Array.isArray(curHidden) || curHidden.length === 0) {
      prefs.dashHidden = JSON.stringify(['__init__', '__v3_plat__', ...DEFAULT_HIDDEN]);
    } else if (!curHidden.includes('__v3_plat__')) {
      const merged = Array.from(new Set([...curHidden, '__init__', '__v3_plat__', ...DEFAULT_HIDDEN]));
      prefs.dashHidden = JSON.stringify(merged);
      savePrefs({ dashHidden: prefs.dashHidden });
    }
  } catch (e) {
    prefs = { dashHidden: JSON.stringify(['__init__', '__v3_plat__', ...DEFAULT_HIDDEN]) };
  }
}

async function savePrefs(patch) {
  Object.assign(prefs, patch);
  try {
    await fetch('/api/prefs/set', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch)
    });
  } catch (e) {}
}

function applyExtraUiToggles() {
  const rail = document.getElementById('rail');
  if (rail) rail.style.display = cfgGet('showLeftMenu', false) ? 'flex' : 'none';
  const shell = document.getElementById('shell');
  if (shell) shell.style.paddingLeft = cfgGet('aaBetaBar', false) ? '14px' : '0';
  const poi = document.getElementById('poiBar');
  if (poi) poi.style.display = (curView === 'home' && cfgGet('showPoiBar', true)) ? 'flex' : 'none';
}

/* ============ PREMİUM ALTIN SVG İKON SETİ ============ */
function goldSvg(type) {
  const svgs = {
    flag: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 3v18h2v-7h5l1 2h6V5h-5l-1-2H5z"/></svg>',
    cinema: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z"/></svg>',
    news: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 5v14a2 2 0 002 2h12a2 2 0 002-2V5l-2 1.5L16 5l-2 1.5L12 5l-2 1.5L8 5 6 6.5 4 5zm3 5h10v2H7v-2zm0 4h5v4H7v-4zm7 0h3v4h-3v-4z"/></svg>',
    kids: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3.16.69 4.24 1.79-.98.76-2.5 1.21-4.24 1.21s-3.26-.45-4.24-1.21C8.84 5.69 10.34 5 12 5zm-3.5 7.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm7 0a1.5 1.5 0 110-3 1.5 1.5 0 010 3zM12 18c-2.28 0-4.22-1.21-5-3h10c-.78 1.79-2.72 3-5 3z"/></svg>',
    sport: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0011 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 003.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/></svg>',
    tv: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 6h-7.59l3.29-3.29L16 2l-4 4-4-4-.71.71L10.59 6H3a2 2 0 00-2 2v12a2 2 0 002 2h18a2 2 0 002-2V8a2 2 0 00-2-2zm0 14H3V8h18v12zM9 10v8l7-4-7-4z"/></svg>',
    music: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.55A4 4 0 1014 17V7h4V3h-6z"/></svg>',
    system: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 3H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h7v2H8v2h8v-2h-2v-2h7c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 14H3V5h18v12z"/></svg>',
    radio: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.24 6.15C2.51 6.43 2 7.17 2 8v12a2 2 0 002 2h16a2 2 0 002-2V8c0-1.1-.9-2-2-2H8.3l8.26-3.34L15.88 1 3.24 6.15zM7 20a3 3 0 110-6 3 3 0 010 6zm13-8h-2v-2h-2v2H4V8h16v4z"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>',
    fire: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 2s.5 3.5-2 6c-1.5 1.5-2.5 3-2.5 5a3 3 0 006 0c0-1-.5-2-1-2.5 1.5.5 3 2.5 3 5a5 5 0 01-10 0c0-3.5 2.5-6.5 4.5-8.5C13 5.5 13.5 2 13.5 2z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.41 11.58l-9-9A2 2 0 0011 2H4a2 2 0 00-2 2v7a2 2 0 00.59 1.42l9 9a2 2 0 002.82 0l7-7a2 2 0 000-2.84zM5.5 7A1.5 1.5 0 117 5.5 1.5 1.5 0 015.5 7z"/></svg>',
    all: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/></svg>'
  };
  return svgs[type] || svgs.system;
}

function tvGroupIcon(groupName) {
  const g = (groupName || '').toLowerCase();
  if (g.includes('ulusal') || g.includes('türk')) return goldSvg('flag');
  if (g.includes('sinema') || g.includes('film')) return goldSvg('cinema');
  if (g.includes('haber')) return goldSvg('news');
  if (g.includes('çocuk') || g.includes('cocuk') || g.includes('kids')) return goldSvg('kids');
  if (g.includes('spor')) return goldSvg('sport');
  if (g.includes('dizi')) return goldSvg('tv');
  if (g.includes('müzik') || g.includes('muzik') || g.includes('music')) return goldSvg('music');
  if (g.includes('belgesel') || g.includes('dünya')) return goldSvg('globe');
  if (g.includes('tüm')) return goldSvg('all');
  return goldSvg('system');
}

/* ============ BAŞLATMA & DURUM DÖNGÜSÜ ============ */
document.addEventListener('DOMContentLoaded', initApp);

async function initApp() {
  const isPhone = location.search.includes('client=phone') ||
    (window.AndroidHost && typeof window.AndroidHost.isPhoneApp === 'function' && window.AndroidHost.isPhoneApp());
  if (isPhone) document.body.classList.add('is-phone');

  await loadPrefs();
  // YouTube & YT Müzik varsayılan olarak kişisel Web oturumu ile doğrudan açılsın
  if (typeof getExtra === 'function') {
    const ext = getExtra();
    if (ext.ytTurbo === undefined) {
      ext.ytTurbo = false;
      localStorage.setItem('kral_ext_cfg', JSON.stringify(ext));
    }
  }
  loadGaugeConfigs();
  if (typeof applyRuntimeCfg === 'function') applyRuntimeCfg();
  applyExtraUiToggles();

  const intro = document.getElementById('introAnim');
  if (intro) {
    if (!cfgGet('introAnim', true)) intro.classList.add('hide');
    else setTimeout(() => intro.classList.add('hide'), 1050);
  }

  initSpeedoSwipe();
  initViewSwipeNav();
  updateClockAndGreet();
  setInterval(updateClockAndGreet, 10000);

  goView('home');
  await pollState();
  pollTimer = setInterval(pollState, 750);
  fetch('/api/greet/auto').catch(() => {});
}

window.onAndroidReady = function () { pollState(); };

window.kokpitBack = function () {
  if (document.getElementById('modalBg')?.classList.contains('show')) { closeModal(); return true; }
  if (document.getElementById('spCustomDrawer')?.classList.contains('show')) { closeGaugeCustom(); return true; }
  if (spOpen) { closeSpeedo(); return true; }
  if (document.getElementById('fullPlayer')?.classList.contains('show')) { closeFullPlayer(); return true; }
  if (dashEditMode) { toggleEditDash(); return true; }
  if (curView === 'settings' && typeof settingsBack === 'function' && settingsBack()) return true;
  if (curView !== 'home') { goView('home'); return true; }
  return false;
};

function initViewSwipeNav() {
  const vb = document.getElementById('viewBox');
  if (!vb) return;
  let sx = 0, sy = 0;
  vb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  vb.addEventListener('touchend', e => {
    if (!cfgGet('swipeNav', true)) return;
    if (e.target.closest('.tab-strip')) return;
    const dx = e.changedTouches[0].clientX - sx;
    const dy = e.changedTouches[0].clientY - sy;
    if (dx > 95 && Math.abs(dy) < 55 && curView !== 'home') window.kokpitBack();
  }, { passive: true });
}

function updateClockAndGreet() {
  const now = new Date();
  const hm = now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  setTxt('clockTxt', hm);
  setTxt('spClock', hm);
  setTxt('fpClock', hm);

  const h = now.getHours();
  const selam = h >= 5 && h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : h < 22 ? 'İyi akşamlar' : 'İyi geceler';
  const name = (prefs.greetName || '').trim();
  setTxt('greetTxt', name ? `${selam}, ${name}` : selam);

  const dateStr = now.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
  const nowPlay = st.radioPlaying && st.activeRadioName && st.activeRadioName !== 'Seçilmedi' ? ` • Şimdi: ${st.activeRadioName}` : '';
  setTxt('hdrSub', `${dateStr}${nowPlay}`);
}

async function pollState() {
  try {
    const s = await (await fetch('/api/state')).json();
    st = s;
    applyLiveState(s);
  } catch (e) {}
}

function applyLiveState(s) {
  applyExtraUiToggles();
  updateClockAndGreet();

  const mic1 = document.getElementById('btnMic');
  const mic2 = document.getElementById('railMic');
  const listening = s.voiceState === 'listening' || s.voiceState === 'processing';
  if (mic1) mic1.classList.toggle('listening', listening);
  if (mic2) mic2.classList.toggle('listening', listening);

  const aiBar = document.getElementById('aiBar');
  if (aiBar) {
    const reply = s.lastAiReply || '';
    const showAi = listening || (reply && reply !== 'KRAL dinlemede');
    if (showAi) {
      const txt = listening ? (s.lastTranscript || 'KRAL dinliyor...') : `${s.lastTranscript ? '🗣️ ' + s.lastTranscript + ' • ' : ''}${reply}`;
      aiBar.innerHTML = `<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(txt)}</span><button class="s-btn" style="padding:3px 8px;font-size:11px" onclick="document.getElementById('aiBar').classList.remove('show')">✕</button>`;
      aiBar.classList.add('show');
    } else aiBar.classList.remove('show');
  }

  const ab = document.getElementById('alertBar');
  if (ab) {
    if (s.alerts && s.alerts.length) { ab.innerHTML = '⚠️ ' + esc(s.alerts.join(' • ')); ab.classList.add('show'); }
    else ab.classList.remove('show');
  }

  setTxt('wCity', s.city || 'Konum alınıyor...');
  setTxt('wTemp', (s.weatherTemp || '--') + '°');
  setTxt('wDesc', s.weatherDesc || 'Güncelleniyor');
  const wIco = document.getElementById('wIco');
  if (wIco) {
    const wc = Number(s.weatherCode || 0);
    wIco.textContent = wc === 0 ? '☀️' : wc <= 3 ? '⛅' : wc <= 48 ? '🌫️' : wc <= 67 ? '🌧️' : wc <= 77 ? '❄️' : '⛈️';
  }

  const hasMedia = (s.activeMediaType && s.activeMediaType !== 'none') || s.radioPlaying;
  const title = s.activeRadioName && s.activeRadioName !== 'Seçilmedi' ? s.activeRadioName : 'Seçilmedi';
  const sub = s.activeMediaSub || (s.radioPlaying ? 'Canlı Yayın' : 'Duraklatıldı');

  const hmb = document.getElementById('hdrMediaBar');
  if (hmb) {
    hmb.classList.toggle('show', !!hasMedia);
    setTxt('hdrMediaTitle', title);
    setTxt('hdrPlayBtn', s.radioPlaying ? '⏸' : '▶');
    const hw = document.getElementById('hdrAudioWave');
    if (hw) { hw.style.display = cfgGet('hdrWave', true) ? 'flex' : 'none'; hw.classList.toggle('paused', !s.radioPlaying); }
  }

  const showHdrInfo = cfgGet('hdrInfo', true);
  const gb = document.getElementById('greetTxt'); if (gb) gb.style.display = showHdrInfo ? '' : 'none';
  const ct = document.getElementById('clockTxt'); if (ct) ct.style.display = showHdrInfo ? '' : 'none';

  const catLbl = s.activeMediaType === 'tv' ? 'Canlı TV' : s.activeMediaType === 'yt' ? 'YouTube' : s.activeMediaType === 'local' ? 'Telefon' : 'Radyo';
  setTxt('ldCat', catLbl); setTxt('ldTitle', title); setTxt('ldSub', sub); setTxt('ldPlay', s.radioPlaying ? '⏸' : '▶');
  setTxt('mbTitle', title); setTxt('mbSub', sub); setTxt('mbPlay', s.radioPlaying ? '⏸' : '▶');
  setTxt('fpTitle', title); setTxt('fpSub', sub); setTxt('fpPlay', s.radioPlaying ? '⏸' : '▶');
  setTxt('fpStatus', s.radioPlaying ? '● CANLI' : 'DURAKLATILDI');
  setTxt('spMediaTitle', hasMedia ? title : 'Medya seçilmedi');
  setTxt('spMediaSub', hasMedia ? sub : 'Canlı yayın veya müzik');
  setTxt('spPlayBtn', s.radioPlaying ? '⏸' : '▶');

  const curType = s.activeMediaType === 'tv' ? 'tv' : (s.activeRadioId && s.activeRadioId.startsWith('rb_') ? 'radio_url' : (s.activeMediaType || 'radio'));
  const curIsFav = !!(s.activeRadioId && (isFav(curType, s.activeRadioId) || isFav('radio', s.activeRadioId) || isFav('radio_url', s.activeRadioId)));
  const ldFav = document.getElementById('ldFav');
  if (ldFav) { ldFav.textContent = curIsFav ? '♥' : '♡'; ldFav.classList.toggle('on', curIsFav); }
  const fpFav = document.getElementById('fpFav');
  if (fpFav) fpFav.textContent = curIsFav ? '♥ Favorilerden çıkar' : '♡ Favorilere ekle';

  const artEl = document.getElementById('ldArt');
  const fpArt = document.getElementById('fpArt');
  const artFallback = s.activeMediaType === 'tv' ? '📺' : s.activeMediaType === 'yt' ? '🎵' : '📻';
  const artHtml = s.activeMediaLogo ? `<img src="${esc(s.activeMediaLogo)}" onerror="this.parentElement.textContent='${artFallback}'">` : artFallback;
  if (artEl && artEl.dataset.logo !== (s.activeMediaLogo || artFallback)) { artEl.dataset.logo = s.activeMediaLogo || artFallback; artEl.innerHTML = artHtml; }
  if (fpArt && fpArt.dataset.logo !== (s.activeMediaLogo || artFallback)) { fpArt.dataset.logo = s.activeMediaLogo || artFallback; fpArt.innerHTML = artHtml; }

  document.getElementById('miniBar')?.classList.toggle('has-media', !!hasMedia);

  const nowMs = Date.now();
  const dtSec = Math.min(2.5, Math.max(0.1, (nowMs - tripStats.lastMs) / 1000));
  tripStats.lastMs = nowMs;
  const spd = Number(s.speed || 0);
  if (spd > 1) {
    tripStats.sec += dtSec;
    tripStats.distKm += (spd * dtSec) / 3600;
    if (spd > tripStats.maxSpd) tripStats.maxSpd = spd;
  }

  if (prefs.hideVideoSpeed && spd >= 20 && activeVideoSource) {
    if (activeVideoSource.type === 'tv') {
      const src = activeVideoSource; closeActiveVideo();
      fetch(`/api/tv/play?id=${encodeURIComponent(src.id)}&name=${encodeURIComponent(src.title)}&url=${encodeURIComponent(src.url)}&logo=${encodeURIComponent(src.logo || '')}&audioOnly=1`);
      toast('20 km/s üstü: TV ses moduna alındı 🔊');
    } else if (activeVideoSource.type === 'yt') {
      closeActiveVideo(); toast('20 km/s üstü: Video güvenlik için kapatıldı');
    }
  }

  if (s.pendingActionId && s.pendingActionId !== lastPendingActionId) {
    lastPendingActionId = s.pendingActionId;
    if (s.pendingUrl) openExternalSite(s.pendingUrl);
    else if (s.pendingTab !== undefined && s.pendingTab !== null) {
      const map = { 0: 'home', 1: 'getz', 2: 'tv', 3: 'yt', 4: 'radio', 5: 'media', 6: 'ytm', 7: 'web', 8: 'nav', 9: 'park', 10: 'settings' };
      if (map[s.pendingTab] && !(s.pendingTab === 0 && curView === 'home')) goView(map[s.pendingTab]);
    }
  }
  if (s.ytPlayActionId && s.ytPlayActionId !== lastYtActionId) {
    lastYtActionId = s.ytPlayActionId; goView('yt');
    setTimeout(() => playVideoInView('yt', s.ytPlayVideoId, s.ytPlayTitle, s.ytPlayVideoUrl, ''), 120);
  }
  if (s.ytCloseActionId && s.ytCloseActionId !== lastYtCloseId) { lastYtCloseId = s.ytCloseActionId; closeActiveVideo(); }
  if (s.tvPlayActionId && s.tvPlayActionId !== lastTvActionId) {
    lastTvActionId = s.tvPlayActionId; goView('tv');
    setTimeout(() => playVideoInView('tv', s.tvPlayId, s.tvPlayName, s.tvPlayUrl, s.tvPlayLogo), 120);
  }

  if (curView === 'getz') updateGetzLive(s);
  if (spOpen && !spDemoRunning) updateSpeedoLive(s);
}

/* ============ GÖRÜNÜM YÖNETİCİSİ ============ */
function goView(v) {
  if (typeof stopKeyTest === 'function') stopKeyTest();
  curView = v;
  applyExtraUiToggles();

  const titles = {
    home: 'Ana ekran', getz: 'Hyundai Getz 1.5 VGT', tv: 'Canlı TV', yt: 'YouTube',
    ytm: 'YouTube Music', radio: 'Radyo', media: 'Telefon Medyası', web: 'Web Tarayıcı',
    nav: 'Yol Tarifi', park: 'Arabam Nerede?', fav: 'Favoriler', short: 'Kısayollar',
    phone_apps: 'Telefon Uygulamaları', mirror: 'Ekran Yansıtma', settings: 'Ayarlar'
  };
  setTxt('botTitle', titles[v] || 'KRAL');

  if (v === 'home') renderHome();
  else if (v === 'getz') renderGetz();
  else if (v === 'tv') renderTvView();
  else if (v === 'radio') renderRadioView();
  else if (v === 'yt') renderYtView(false);
  else if (v === 'ytm') renderYtView(true);
  else if (v === 'media') renderMediaView();
  else if (v === 'web') renderWebView();
  else if (v === 'nav') renderNavView();
  else if (v === 'park') renderParkView();
  else if (v === 'fav') renderFavView();
  else if (v === 'short') renderShortcutsView();
  else if (v === 'phone_apps') renderPhoneAppsView();
  else if (v === 'mirror') renderMirrorView();
  else if (v === 'settings' && typeof renderSettings === 'function') renderSettings();
}

function openSettings(sec) { curSetTab = sec || 'menu'; goView('settings'); }

/* ============ ANA EKRAN & DÜZENLEME MODU ============ */
function getDashLayout() {
  const order = jParse(prefs.dashOrder || '[]', []);
  const hiddenRaw = jParse(prefs.dashHidden || '[]', DEFAULT_HIDDEN);
  const hidden = Array.isArray(hiddenRaw) ? hiddenRaw : DEFAULT_HIDDEN;
  const allIds = DASH_DEFS.map(d => d.id);
  const sorted = [...order.filter(id => allIds.includes(id)), ...allIds.filter(id => !order.includes(id))];
  return { sorted, hidden };
}

function renderHome() {
  const box = document.getElementById('viewBox');
  if (!box) return;
  const { sorted, hidden } = getDashLayout();
  const cards = sorted.filter(id => dashEditMode || !hidden.includes(id)).map(id => {
    const d = DASH_DEFS.find(x => x.id === id);
    if (!d) return '';
    const isHidden = hidden.includes(id);
    const editControls = dashEditMode ? `
      <div class="dc-edit-bar">
        <button class="dc-ebtn" onclick="event.stopPropagation();moveDashCard('${id}',-1)">◀</button>
        <button class="dc-ebtn" onclick="event.stopPropagation();toggleDashHidden('${id}')" title="Göster/Gizle">${isHidden ? '🙈' : '👁️'}</button>
        <button class="dc-ebtn" onclick="event.stopPropagation();moveDashCard('${id}',1)">▶</button>
      </div>` : '';

    let sub = d.sub;
    if (id === 'getz' && st.obdStatus && !st.obdStatus.includes('Seçilmedi')) sub = st.coolantTemp ? `${st.coolantTemp}°C • ${st.voltage || 0}V` : st.obdStatus;
    if (id === 'radio' && st.radioPlaying && st.activeMediaType === 'radio') sub = st.activeRadioName;
    if (id === 'park' && st.parkSaved) sub = st.parkDistM >= 0 ? `${st.parkDistM} m uzakta` : 'Konum kayıtlı';

    return `<div class="dash-card${isHidden ? ' passive' : ''}${id === 'tod' ? ' tod-card' : ''}"
      style="--dc-tint:${d.tint};--dc-ico-bg:${d.icoBg}"
      role="button" tabindex="0"
      onclick="${dashEditMode ? `toggleDashHidden('${id}')` : `openDashItem('${id}')`}">
      ${editControls}
      <div class="dc-top">
        <div class="dc-ico">${id === 'tod' ? '<span class="tod-txt">TOD</span>' : d.ico}</div>
        ${!dashEditMode ? '<span class="dc-go">›</span>' : ''}
      </div>
      <div class="dc-bot">
        <div class="dc-lbl">${esc(d.lbl)}</div>
        <div class="dc-sub">${esc(sub)}</div>
      </div>
      <div class="dc-wm">${id === 'tod' ? '' : d.ico}</div>
    </div>`;
  }).join('');
  box.innerHTML = `<div class="dash-grid">${cards}</div>`;
}

function toggleEditDash() {
  dashEditMode = !dashEditMode;
  document.getElementById('btnEditDash')?.classList.toggle('active', dashEditMode);
  if (curView !== 'home') goView('home');
  else renderHome();
  toast(dashEditMode ? 'Düzenleme modu: 🙈 ile pasif kartları açabilirsiniz' : 'Düzen kaydedildi ✓');
}

async function moveDashCard(id, dir) {
  const { sorted } = getDashLayout();
  const i = sorted.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= sorted.length) return;
  [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
  await savePrefs({ dashOrder: JSON.stringify(sorted) });
  renderHome();
}

async function toggleDashHidden(id) {
  const { hidden } = getDashLayout();
  const clean = hidden.filter(x => x !== '__init__' && x !== '__v3_plat__');
  const next = clean.includes(id) ? clean.filter(x => x !== id) : [...clean, id];
  await savePrefs({ dashHidden: JSON.stringify(['__init__', '__v3_plat__', ...next]) });
  renderHome();
}

function openDashItem(id) {
  if (PLATFORM_URLS[id]) { openExternalSite(PLATFORM_URLS[id]); return; }
  if (id === 'ytm') {
    if (!cfgGet('ytTurbo', false)) openExternalSite('https://music.youtube.com');
    else goView('ytm');
    return;
  }
  if (id === 'yt') {
    if (!cfgGet('ytTurbo', false)) openExternalSite('https://m.youtube.com');
    else goView('yt');
    return;
  }
  if (id === 'eq') { openSettings('eq'); return; }
  if (id === 'settings') { openSettings('menu'); return; }
  goView(id);
}

/* ============ HYUNDAI GETZ 1.5 CRDi VGT (OBD2) ============ */
function renderGetz() {
  const box = document.getElementById('viewBox');
  if (!box) return;
  box.innerHTML = `
    <div class="sub-hdr">
      <button class="back-btn" onclick="goView('home')">←</button>
      <div class="sub-ttl">2006 Hyundai Getz 1.5 CRDi VGT</div>
      <button id="getzDemoBtn" class="s-btn" onclick="toggleObdDemo()">🧪 Demo</button>
    </div>
    <div class="obd-top-bar">
      <div><b id="getzStat">Bağlanıyor...</b><div id="getzDiagMsg" style="font-size:11.5px;color:var(--muted)">Hazır</div></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button class="s-btn" onclick="fetch('/api/obd/reconnect').then(()=>toast('Vgate bağlanıyor...'))">🔌 Bağlan</button>
        <button class="s-btn" onclick="openSpeedo()">🏎️ Kadran</button>
      </div>
    </div>
    <div class="obd-grid">
      <div class="obd-tile"><small>Hız</small><b id="gzSpd">0 km/s</b></div>
      <div class="obd-tile"><small>Devir</small><b id="gzRpm">0 RPM</b></div>
      <div class="obd-tile" id="gzTempBox"><small>Motor Suyu</small><b id="gzTemp">0 °C</b></div>
      <div class="obd-tile" id="gzVoltBox"><small>Akü Voltajı</small><b id="gzVolt">0.0 V</b></div>
      <div class="obd-tile"><small>Turbo MAP</small><b id="gzMap">0 kPa</b></div>
      <div class="obd-tile"><small>Yakıt Rayı</small><b id="gzRail">0 bar</b></div>
      <div class="obd-tile"><small>MAF Hava</small><b id="gzMaf">0.0 g/s</b></div>
      <div class="obd-tile" id="gzMilBox"><small>Motor Işığı</small><b id="gzMil">Sönük</b></div>
    </div>
    <div class="row-actions">
      <button class="p-btn" onclick="fetch('/api/obd/scan').then(()=>toast('Arıza taranıyor...'))">🔍 Arıza Tara</button>
      <button class="s-btn" onclick="fetch('/api/obd/health').then(()=>toast('VGT sağlık testi başladı'))">🩺 VGT Sağlık</button>
      <button class="s-btn" onclick="fetch('/api/obd/explain?mode=dtc').then(()=>toast('Yapay zeka yorumluyor...'))">🤖 AI Yorumla</button>
      <button class="s-btn red" onclick="confirmClearDtc()">🧹 Arıza Sil</button>
    </div>
    <div id="gzDtcList" class="dtc-list"></div>`;
  updateGetzLive(st);
}

function updateGetzLive(s) {
  if (!s || curView !== 'getz') return;
  setTxt('getzStat', `${s.obdStatus || 'Bekleniyor'}${s.protocolName ? ' (' + s.protocolName + ')' : ''}`);
  setTxt('getzDiagMsg', s.diagMessage || 'Hazır');
  setTxt('gzSpd', `${s.speed || 0} km/s`);
  setTxt('gzRpm', `${s.rpm || 0} RPM`);
  setTxt('gzTemp', `${s.coolantTemp || 0} °C`);
  setTxt('gzVolt', `${s.voltage || '0.0'} V`);
  const boostBar = s.mapKpa > 101 ? ` (+${((s.mapKpa - 101) / 100).toFixed(2)} bar)` : '';
  setTxt('gzMap', `${s.mapKpa || 0} kPa${boostBar}`);
  setTxt('gzRail', `${s.railBar || 0} bar`);
  setTxt('gzMaf', `${s.mafGs || '0.0'} g/s`);
  setTxt('gzMil', s.milOn ? 'YANIK ⚠️' : 'Sönük ✓');

  const demoBtn = document.getElementById('getzDemoBtn');
  if (demoBtn) demoBtn.textContent = s.demoMode ? '🧪 Demo Açık' : '🧪 Demo';
  document.getElementById('gzTempBox')?.classList.toggle('warn', (s.coolantTemp || 0) >= (s.maxTemp || 102));
  const vNum = parseFloat(s.voltage || '0');
  document.getElementById('gzVoltBox')?.classList.toggle('warn', vNum > 0.5 && vNum < 11.7);
  const mBox = document.getElementById('gzMilBox');
  if (mBox) { mBox.classList.toggle('warn', !!s.milOn); mBox.classList.toggle('ok', !s.milOn); }

  const dl = document.getElementById('gzDtcList');
  if (dl) {
    const arr = s.dtcs || [];
    dl.innerHTML = arr.length
      ? arr.map(d => `<div class="dtc-item"><div><b>${esc(d.code)}</b>${d.pending ? ' <small>(Bekleyen)</small>' : ''}<div style="font-size:12px;color:var(--muted)">${esc(d.desc)}</div></div><button class="s-btn" onclick="fetch('/api/obd/explain?mode=dtc').then(()=>toast('AI inceliyor...'))">🤖</button></div>`).join('')
      : '<div class="set-card" style="font-size:12.5px;color:#34D399">✓ Kayıtlı arıza kodu yok (D4FA temiz).</div>';
  }
}

function toggleObdDemo() {
  const next = !st.demoMode;
  fetch(`/api/demo?on=${next ? 1 : 0}`).then(() => { toast(next ? 'OBD Demo açıldı' : 'OBD Demo kapatıldı'); pollState(); });
}

function confirmClearDtc() {
  showModal(`<h3>Arıza Kodlarını Sil?</h3><p style="font-size:12px;color:var(--muted)">Getz ECU hafızasındaki arıza kodları ve motor arıza ışığı sıfırlanacaktır.</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="s-btn" onclick="closeModal()">İptal</button><button class="p-btn" onclick="closeModal();fetch('/api/obd/clear').then(()=>toast('Arıza kodları siliniyor...'))">Evet, Sil</button></div>`);
}

/* ============ CANLI RADYO: ÜSTTE YAN YANA SEKMELER + ALTTA LİSTE ============ */
function renderRadioView() {
  const box = document.getElementById('viewBox');
  if (!box) return;
  const trCnt = (st.stations || []).length || 15;
  const favCnt = getFavs().filter(x => x.type === 'radio' || x.type === 'radio_url').length;

  const tabs = [
    { id: 'tr', lbl: 'Türk Radyoları', cnt: trCnt, ico: goldSvg('flag') },
    { id: 'top', lbl: 'Popüler', cnt: '', ico: goldSvg('fire') },
    { id: 'turkce', lbl: 'Türkçe Pop', cnt: '', ico: goldSvg('music') },
    { id: 'arabesk', lbl: 'Arabesk', cnt: '', ico: goldSvg('radio') },
    { id: 'haber', lbl: 'Haber / Spor', cnt: '', ico: goldSvg('news') },
    { id: 'countries', lbl: 'Ülkeler', cnt: '', ico: goldSvg('globe') },
    { id: 'tags', lbl: 'Türler', cnt: '', ico: goldSvg('tag') },
    { id: 'fav', lbl: 'Favoriler', cnt: favCnt, ico: goldSvg('heart') }
  ];

  box.innerHTML = `
    <div class="sub-hdr">
      <button class="back-btn" onclick="goView('home')">←</button>
      <div class="sub-ttl">Canlı Radyo</div>
      <button class="s-btn" onclick="fetch('/api/radio/refresh').then(()=>toast('Linkler taranıyor...'))">🔄 Yenile</button>
    </div>
    <div class="row-actions">
      <input id="radSearchIn" class="inp" style="flex:1" placeholder="Radyo veya tür ara (örn. Power, Slow, Jazz)..." onkeydown="if(event.key==='Enter')openRadioCat('search',this.value)">
      <button class="p-btn" onclick="openRadioCat('search',document.getElementById('radSearchIn').value)">Ara</button>
    </div>
    <div id="radTabs" class="tab-strip">
      ${tabs.map(t => `
        <button class="tab-pill${activeRadioCat === t.id ? ' on' : ''}" data-cat="${t.id}" onclick="selectRadioTab('${t.id}',this)">
          <span class="tp-ico">${t.ico}</span>
          <span class="tp-txt">${esc(t.lbl)}</span>
          ${t.cnt !== '' ? `<span class="tp-cnt">${t.cnt}</span>` : ''}
        </button>`).join('')}
    </div>
    <div id="radList" class="ch-grid"><small style="color:var(--muted)">Yükleniyor...</small></div>`;

  if (activeRadioCat === 'countries') openRadioCountries();
  else if (activeRadioCat === 'tags') openRadioTags();
  else if (activeRadioCat === 'fav') openRadioFavs();
  else openRadioCat(activeRadioCat);
}

function selectRadioTab(cat, el) {
  activeRadioCat = cat;
  document.querySelectorAll('#radTabs .tab-pill').forEach(p => p.classList.toggle('on', p.dataset.cat === cat));
  if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });

  if (cat === 'countries') openRadioCountries();
  else if (cat === 'tags') openRadioTags();
  else if (cat === 'fav') openRadioFavs();
  else openRadioCat(cat);
}

async function openRadioCat(cat, q = '') {
  activeRadioCat = cat;
  document.querySelectorAll('#radTabs .tab-pill').forEach(p => p.classList.toggle('on', p.dataset.cat === cat));
  const listEl = document.getElementById('radList');
  if (!listEl) return;
  listEl.className = 'ch-grid';

  if (cat === 'tr' && (st.stations || []).length) {
    radioItemsCache = st.stations.map(r => ({ type: 'radio', id: r.id, name: r.name, color: r.color, url: '', logo: '' }));
    listEl.innerHTML = radioItemsCache.map((r, i) => {
      const playing = st.radioPlaying && st.activeRadioId === r.id;
      const fav = isFav('radio', r.id);
      return `<div class="ch-card${playing ? ' playing' : ''}" onclick="playRadioByIdx(${i})">
        <div class="ch-logo" style="background:${esc(r.color || '#D9B45B')}22;color:${esc(r.color || '#D9B45B')}">📻</div>
        <div class="ch-meta"><div class="ch-name">${esc(r.name)}</div><div class="ch-info">${playing ? '● Çalıyor' : 'Türk Radyosu'}</div></div>
        <button class="fav-ico${fav ? ' on' : ''}" onclick="event.stopPropagation();toggleRadioFavIdx(${i})">${fav ? '♥' : '♡'}</button>
      </div>`;
    }).join('');
    return;
  }

  listEl.innerHTML = '<small style="color:var(--muted)">İstasyonlar getiriliyor...</small>';
  try {
    const res = await (await fetch(`/api/radio/browse?cat=${encodeURIComponent(cat)}&q=${encodeURIComponent(q)}`)).json();
    const items = res.items || [];
    radioItemsCache = items.map((r, i) => ({
      type: 'radio_url', id: r.id || ('rb_' + i), name: r.name || 'Radyo',
      url: r.url || '', logo: r.logo || '', sub: r.country || r.tags || 'İnternet Radyosu', tags: r.tags || ''
    }));
    if (!radioItemsCache.length) { listEl.innerHTML = '<small style="color:var(--muted)">İstasyon bulunamadı.</small>'; return; }
    listEl.innerHTML = radioItemsCache.map((r, i) => {
      const playing = st.radioPlaying && st.activeRadioId === r.id;
      const fav = isFav('radio_url', r.id);
      return `<div class="ch-card${playing ? ' playing' : ''}" onclick="playRadioByIdx(${i})">
        <div class="ch-logo">${r.logo ? `<img src="${esc(r.logo)}" onerror="this.remove()">` : '📻'}</div>
        <div class="ch-meta"><div class="ch-name">${esc(r.name)}</div><div class="ch-info">${esc(r.tags || r.sub)}</div></div>
        <button class="fav-ico${fav ? ' on' : ''}" onclick="event.stopPropagation();toggleRadioFavIdx(${i})">${fav ? '♥' : '♡'}</button>
      </div>`;
    }).join('');
  } catch (e) { listEl.innerHTML = '<small style="color:var(--muted)">Radyo listesi alınamadı.</small>'; }
}

async function openRadioCountries() {
  const listEl = document.getElementById('radList');
  if (!listEl) return;
  listEl.innerHTML = '<small style="color:var(--muted)">Ülkeler yükleniyor...</small>';
  try {
    const res = await (await fetch('/api/radio/countries')).json();
    const items = res.items || [];
    window._radCountries = items;
    listEl.className = 'ch-grid';
    listEl.innerHTML = items.slice(0, 60).map((c, i) => {
      const nm = c.name || c.country || c;
      const cnt = c.stationcount ? `${c.stationcount} istasyon` : 'Ülke';
      return `<div class="ch-card" onclick="openRadioCat('country',window._radCountries[${i}].code||window._radCountries[${i}].name||window._radCountries[${i}])">
        <div class="ch-logo" style="color:var(--accent)">${goldSvg('globe')}</div>
        <div class="ch-meta"><div class="ch-name">${esc(nm)}</div><div class="ch-info">${esc(cnt)}</div></div>
      </div>`;
    }).join('');
  } catch (e) { listEl.innerHTML = '<small style="color:var(--muted)">Ülkeler alınamadı.</small>'; }
}

async function openRadioTags() {
  const listEl = document.getElementById('radList');
  if (!listEl) return;
  listEl.innerHTML = '<small style="color:var(--muted)">Türler yükleniyor...</small>';
  try {
    const res = await (await fetch('/api/radio/tags')).json();
    const items = res.items || [];
    window._radTags = items;
    listEl.className = 'ch-grid';
    listEl.innerHTML = items.slice(0, 60).map((t, i) => {
      const nm = t.name || t;
      const cnt = t.stationcount ? `${t.stationcount} istasyon` : 'Tür';
      return `<div class="ch-card" onclick="openRadioCat('tag',window._radTags[${i}].name||window._radTags[${i}])">
        <div class="ch-logo" style="color:var(--accent)">${goldSvg('tag')}</div>
        <div class="ch-meta"><div class="ch-name">${esc(nm)}</div><div class="ch-info">${esc(cnt)}</div></div>
      </div>`;
    }).join('');
  } catch (e) { listEl.innerHTML = '<small style="color:var(--muted)">Türler alınamadı.</small>'; }
}

function openRadioFavs() {
  const listEl = document.getElementById('radList');
  if (!listEl) return;
  listEl.className = 'ch-grid';
  radioItemsCache = getFavs().filter(x => x.type === 'radio' || x.type === 'radio_url');
  if (!radioItemsCache.length) { listEl.innerHTML = '<small style="color:var(--muted)">Henüz favori radyo eklemediniz.</small>'; return; }
  listEl.innerHTML = radioItemsCache.map((r, i) => {
    const playing = st.radioPlaying && st.activeRadioId === r.id;
    return `<div class="ch-card${playing ? ' playing' : ''}" onclick="playRadioByIdx(${i})">
      <div class="ch-logo">${r.logo ? `<img src="${esc(r.logo)}" onerror="this.remove()">` : '📻'}</div>
      <div class="ch-meta"><div class="ch-name">${esc(r.name)}</div><div class="ch-info">${playing ? '● Çalıyor' : 'Favori Radyo'}</div></div>
      <button class="fav-ico on" onclick="event.stopPropagation();toggleRadioFavIdx(${i})">♥</button>
    </div>`;
  }).join('');
}

function playRadioByIdx(i) {
  const r = radioItemsCache[i];
  if (!r) return;
  if (r.type === 'radio') fetch(`/api/radio/play?id=${encodeURIComponent(r.id)}`).then(() => { pollState(); openRadioCat('tr'); });
  else fetch(`/api/radio/playUrl?id=${encodeURIComponent(r.id)}&name=${encodeURIComponent(r.name)}&url=${encodeURIComponent(r.url)}&logo=${encodeURIComponent(r.logo || '')}&sub=${encodeURIComponent(r.sub || 'İnternet Radyosu')}`).then(pollState);
}

function toggleRadioFavIdx(i) {
  const r = radioItemsCache[i];
  if (!r) return;
  toggleFavItem(r).then(() => { if (activeRadioCat === 'fav') openRadioFavs(); });
}

/* ============ CANLI TV: ÜSTTE YAN YANA SEKMELER + ALTTA LİSTE ============ */
async function renderTvView() {
  const box = document.getElementById('viewBox');
  if (!box) return;

  box.innerHTML = `
    <div class="sub-hdr">
      <button class="back-btn" onclick="goView('home')">←</button>
      <div class="sub-ttl">Canlı TV</div>
      <button class="s-btn" onclick="openM3uModal()">+ M3U</button>
      <button class="s-btn" onclick="refreshTvList()">🔄</button>
    </div>
    <div id="tvVideoSlot"></div>
    <input id="tvFilter" class="inp" style="margin-bottom:8px" placeholder="Kanal ara..." oninput="drawTvGrid(this.value)">
    <div id="tvTabs" class="tab-strip"></div>
    <div id="tvGrid" class="ch-grid"><small style="color:var(--muted)">Kanallar yükleniyor...</small></div>`;

  if (activeVideoSource && activeVideoSource.type === 'tv') mountVideoStage(activeVideoSource);

  if (!tvChannelsCache.length) {
    try {
      const res = await (await fetch('/api/tv/list')).json();
      tvChannelsCache = res.channels || [];
      tvCustomM3uCache = res.customM3u || [];
    } catch (e) {
      const g = document.getElementById('tvGrid');
      if (g) g.innerHTML = '<small style="color:var(--muted)">TV listesi yüklenemedi.</small>';
      return;
    }
  }

  buildTvTabs();
  drawTvGrid('');
}

function buildTvGroups() {
  const map = new Map();
  tvChannelsCache.forEach(c => {
    const grp = (c.group || 'Genel').trim() || 'Genel';
    map.set(grp, (map.get(grp) || 0) + 1);
  });
  const arr = Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  const priority = ['ULUSAL', 'HABER', 'SPOR', 'SİNEMA', 'SINEMA', 'DİZİ', 'DIZI', 'ÇOCUK', 'COCUK', 'MÜZİK', 'MUZIK', 'BELGESEL'];
  arr.sort((a, b) => {
    const ia = priority.findIndex(p => a.name.toUpperCase().includes(p));
    const ib = priority.findIndex(p => b.name.toUpperCase().includes(p));
    if (ia >= 0 && ib >= 0) return ia - ib;
    if (ia >= 0) return -1;
    if (ib >= 0) return 1;
    return b.count - a.count;
  });
  tvGroupsCache = arr;
  return arr;
}

function buildTvTabs() {
  const tabsEl = document.getElementById('tvTabs');
  if (!tabsEl) return;
  const groups = buildTvGroups();
  if (!activeTvGroup || (activeTvGroup !== 'TÜMÜ' && !groups.some(g => g.name === activeTvGroup))) {
    activeTvGroup = groups[0]?.name || 'TÜMÜ';
  }

  tabsEl.innerHTML = [
    ...groups.map((g, i) => `
      <button class="tab-pill${activeTvGroup === g.name ? ' on' : ''}" onclick="selectTvTabIdx(${i},this)">
        <span class="tp-ico">${tvGroupIcon(g.name)}</span>
        <span class="tp-txt">${esc(g.name)}</span>
        <span class="tp-cnt">${g.count}</span>
      </button>`),
    `<button class="tab-pill${activeTvGroup === 'TÜMÜ' ? ' on' : ''}" onclick="selectTvTabAll(this)">
      <span class="tp-ico">${goldSvg('all')}</span>
      <span class="tp-txt">TÜMÜ</span>
      <span class="tp-cnt">${tvChannelsCache.length}</span>
    </button>`
  ].join('');
}

function selectTvTabIdx(i, el) {
  const g = tvGroupsCache[i];
  if (!g) return;
  activeTvGroup = g.name;
  document.querySelectorAll('#tvTabs .tab-pill').forEach(p => p.classList.remove('on'));
  if (el) { el.classList.add('on'); el.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' }); }
  drawTvGrid((document.getElementById('tvFilter') || {}).value || '');
}

function selectTvTabAll(el) {
  activeTvGroup = 'TÜMÜ';
  document.querySelectorAll('#tvTabs .tab-pill').forEach(p => p.classList.remove('on'));
  if (el) { el.classList.add('on'); el.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' }); }
  drawTvGrid((document.getElementById('tvFilter') || {}).value || '');
}

function drawTvGrid(q) {
  const g = document.getElementById('tvGrid');
  if (!g) return;
  const query = (q || '').trim().toLowerCase();
  const showAll = activeTvGroup === 'TÜMÜ' || query.length > 0;
  const list = tvChannelsCache
    .map((c, idx) => ({ ...c, _idx: idx }))
    .filter(c => {
      const grp = (c.group || 'Genel').trim() || 'Genel';
      return (showAll || grp === activeTvGroup) && (!query || c.name.toLowerCase().includes(query));
    });

  if (!list.length) { g.innerHTML = '<small style="color:var(--muted)">Kanal bulunamadı.</small>'; return; }
  g.innerHTML = list.map(c => {
    const fav = isFav('tv', c.id);
    const playing = st.activeMediaType === 'tv' && st.activeRadioId === c.id;
    return `<div class="ch-card${playing ? ' playing' : ''}" onclick="selectTvChannelIdx(${c._idx})">
      <div class="ch-logo">${c.logo ? `<img src="${esc(c.logo)}" onerror="this.remove()">` : '📺'}</div>
      <div class="ch-meta"><div class="ch-name">${esc(c.name)}</div><div class="ch-info">${esc(c.group || 'Canlı TV')}</div></div>
      <button class="fav-ico${fav ? ' on' : ''}" onclick="event.stopPropagation();toggleTvFavIdx(${c._idx})">${fav ? '♥' : '♡'}</button>
    </div>`;
  }).join('');
}

async function refreshTvList() {
  toast('TV listesi yenileniyor...');
  try {
    const res = await (await fetch('/api/tv/refresh')).json();
    tvChannelsCache = res.channels || [];
    buildTvTabs();
    drawTvGrid((document.getElementById('tvFilter') || {}).value || '');
  } catch (e) { toast('TV listesi yenilenemedi'); }
}

function selectTvChannelIdx(idx) {
  const c = tvChannelsCache[idx];
  if (!c) return;
  if (prefs.hideVideoSpeed && (st.speed || 0) >= 20) {
    fetch(`/api/tv/play?id=${encodeURIComponent(c.id)}&name=${encodeURIComponent(c.name)}&url=${encodeURIComponent(c.url)}&logo=${encodeURIComponent(c.logo || '')}&audioOnly=1`).then(pollState);
    toast(`${c.name} ses modunda açıldı (20 km/s+)`);
    return;
  }
  playVideoInView('tv', c.id, c.name, c.url, c.logo || '');
}

function toggleTvFavIdx(idx) {
  const c = tvChannelsCache[idx];
  if (c) toggleFavItem({ type: 'tv', id: c.id, name: c.name, url: c.url, logo: c.logo || '' });
}

function openM3uModal() {
  const listHtml = tvCustomM3uCache.length
    ? tvCustomM3uCache.map((u, i) => `<div class="set-row" style="font-size:11.5px;gap:6px"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1">${esc(u)}</span><button class="s-btn red" style="padding:4px 8px" onclick="delM3uIdx(${i})">✕</button></div>`).join('')
    : '<small style="color:var(--muted)">Ekli özel M3U listesi yok.</small>';
  showModal(`<h3>Özel M3U Listeleri</h3>
    <input id="m3uIn" class="inp" placeholder="https://.../liste.m3u">
    <div style="display:flex;flex-direction:column;gap:6px;max-height:140px;overflow-y:auto">${listHtml}</div>
    <div style="display:flex;gap:8px;justify-content:flex-end">
      <button class="s-btn" onclick="closeModal()">Kapat</button>
      <button class="p-btn" onclick="addM3uUrl()">+ Ekle</button>
    </div>`);
}

async function addM3uUrl() {
  const u = (document.getElementById('m3uIn') || {}).value?.trim();
  if (!u) return;
  closeModal();
  await fetch(`/api/tv/m3u/add?url=${encodeURIComponent(u)}`);
  tvChannelsCache = [];
  await renderTvView();
}

async function delM3uIdx(i) {
  const u = tvCustomM3uCache[i];
  if (!u) return;
  closeModal();
  await fetch(`/api/tv/m3u/del?url=${encodeURIComponent(u)}`);
  tvChannelsCache = [];
  await renderTvView();
}

/* ============ YOUTUBE & YOUTUBE MUSIC ============ */
function renderYtView(audioOnly) {
  const box = document.getElementById('viewBox');
  if (!box) return;
  if (!cfgGet('ytTurbo', false)) {
    openExternalSite(audioOnly ? 'https://music.youtube.com' : 'https://m.youtube.com');
    return;
  }
  box.innerHTML = `
    <div class="sub-hdr">
      <button class="back-btn" onclick="goView('home')">←</button>
      <div class="sub-ttl">${audioOnly ? 'YouTube Music' : 'YouTube Turbo'}</div>
      <button class="s-btn" onclick="openExternalSite('${audioOnly ? 'https://music.youtube.com' : 'https://m.youtube.com'}')">🌐 Kişisel Hesap</button>
    </div>
    <div id="ytVideoSlot"></div>
    <div class="row-actions">
      <input id="ytSearchIn" class="inp" style="flex:1" placeholder="${audioOnly ? 'Şarkı veya sanatçı ara...' : 'Video ara...'}" onkeydown="if(event.key==='Enter')searchYt(${audioOnly})">
      <button class="p-btn" onclick="searchYt(${audioOnly})">🔍 Ara</button>
    </div>
    <div id="ytResults" class="ch-grid"><small style="color:var(--muted)">Arama yapmak için yukarı yazın veya sesli "Kral ... çal" deyin.</small></div>`;
  if (!audioOnly && activeVideoSource && activeVideoSource.type === 'yt') mountVideoStage(activeVideoSource);
}

async function searchYt(audioOnly) {
  const q = (document.getElementById('ytSearchIn') || {}).value?.trim();
  if (!q) return;
  const resEl = document.getElementById('ytResults');
  if (resEl) resEl.innerHTML = '<small style="color:var(--muted)">Aranıyor...</small>';
  try {
    const res = await (await fetch(`/api/yt/search?q=${encodeURIComponent(q)}`)).json();
    ytItemsCache = res.items || [];
    if (!ytItemsCache.length) {
      if (resEl) resEl.innerHTML = `<small style="color:var(--muted)">${esc(res.error || 'Sonuç bulunamadı.')}</small>`;
      return;
    }
    resEl.innerHTML = ytItemsCache.map((it, i) => `
      <div class="ch-card" onclick="playYtIdx(${i},${audioOnly})">
        <div class="ch-logo">${it.thumb ? `<img src="${esc(it.thumb)}">` : '▶️'}</div>
        <div class="ch-meta"><div class="ch-name">${esc(it.title)}</div><div class="ch-info">${esc(it.channel || 'YouTube')}</div></div>
      </div>`).join('');
  } catch (e) { if (resEl) resEl.innerHTML = '<small style="color:var(--muted)">Arama hatası.</small>'; }
}

async function playYtIdx(idx, audioOnly) {
  const it = ytItemsCache[idx];
  if (!it) return;
  toast('Yükleniyor...');
  try {
    const type = audioOnly ? 'audio' : 'video';
    const res = await (await fetch(`/api/yt/play?url=${encodeURIComponent(it.url)}&type=${type}&logo=${encodeURIComponent(it.thumb || '')}`)).json();
    if (!res.ok) { toast(res.error || 'Oynatılamadı'); return; }
    if (audioOnly || !res.videoUrl) {
      toast('🎵 Çalınıyor: ' + (res.title || it.title));
      pollState();
    } else {
      playVideoInView('yt', res.id, res.title || it.title, res.videoUrl, it.thumb || '');
    }
  } catch (e) { toast('YouTube açılamadı'); }
}

/* ============ ORTAK VİDEO OYNATICI (TV / YT / YEREL) ============ */
function playVideoInView(type, id, title, url, logo) {
  if (prefs.drivingWarn !== false && (st.speed || 0) >= 20) toast('⚠️ Sürüş güvenliği: Hareket halindeyken dikkatli olun');
  activeVideoSource = { type, id, title, url, logo };
  if (type === 'tv') {
    fetch(`/api/tv/play?id=${encodeURIComponent(id)}&name=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}&logo=${encodeURIComponent(logo || '')}&audioOnly=0`).then(pollState);
  }
  mountVideoStage(activeVideoSource);
}

function mountVideoStage(src) {
  const slot = document.getElementById(src.type === 'tv' ? 'tvVideoSlot' : src.type === 'yt' ? 'ytVideoSlot' : 'mediaVideoSlot');
  if (!slot) return;
  destroyHls();
  slot.innerHTML = `
    <div class="video-stage">
      <video id="kralVid" controls autoplay playsinline></video>
      <div class="video-bar">
        <b style="font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(src.title)}</b>
        <div style="display:flex;gap:6px">
          ${src.type === 'tv' ? `<button class="s-btn" onclick="switchTvAudioOnly()">🔊 Sadece Ses</button>` : ''}
          <button class="s-btn" onclick="document.getElementById('kralVid')?.requestFullscreen?.()">⛶ Tam Ekran</button>
          <button class="s-btn red" onclick="closeActiveVideo()">✕</button>
        </div>
      </div>
    </div>`;
  const vid = document.getElementById('kralVid');
  if (!vid) return;

  const isHls = src.type === 'tv' && (src.url.includes('.m3u8') || !src.url.includes('.mp4'));
  const playUrl = isHls ? `/api/tv/proxy?u=${encodeURIComponent(src.url)}` : src.url;

  if (isHls && window.Hls && Hls.isSupported()) {
    hlsInst = new Hls({ enableWorker: true, lowLatencyMode: true });
    hlsInst.loadSource(playUrl);
    hlsInst.attachMedia(vid);
    hlsInst.on(Hls.Events.MANIFEST_PARSED, () => vid.play().catch(() => {}));
    hlsInst.on(Hls.Events.ERROR, (_, data) => {
      if (data.fatal) {
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR) hlsInst.recoverMediaError();
        else { destroyHls(); vid.src = src.url; vid.play().catch(() => {}); }
      }
    });
  } else {
    vid.src = playUrl;
    vid.play().catch(() => {});
  }
}

function switchTvAudioOnly() {
  if (!activeVideoSource || activeVideoSource.type !== 'tv') return;
  const s = activeVideoSource; closeActiveVideo();
  fetch(`/api/tv/play?id=${encodeURIComponent(s.id)}&name=${encodeURIComponent(s.title)}&url=${encodeURIComponent(s.url)}&logo=${encodeURIComponent(s.logo || '')}&audioOnly=1`).then(pollState);
  toast('Ses moduna geçildi 🔊');
}

function destroyHls() { if (hlsInst) { try { hlsInst.destroy(); } catch (e) {} hlsInst = null; } }

function closeActiveVideo() {
  destroyHls(); activeVideoSource = null;
  ['tvVideoSlot', 'ytVideoSlot', 'mediaVideoSlot'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = ''; });
}

/* ============ TELEFON MEDYASI, WEB, NAVİGASYON, PARK, FAVORİ, KISAYOL ============ */
function renderMediaView() {
  const box = document.getElementById('viewBox');
  if (!box) return;
  box.innerHTML = `
    <div class="sub-hdr"><button class="back-btn" onclick="goView('home')">←</button><div class="sub-ttl">Telefon Medyası</div></div>
    <div id="mediaVideoSlot"></div>
    <div class="chip-row">
      <button class="chip on" id="mTabAud" onclick="loadLocalMediaTab('audio')">🎵 Müzikler</button>
      <button class="chip" id="mTabVid" onclick="loadLocalMediaTab('video')">🎬 Videolar</button>
    </div>
    <div id="localMediaList" class="ch-grid"><small style="color:var(--muted)">Taranıyor...</small></div>`;
  loadLocalMediaTab('audio');
}

async function loadLocalMediaTab(type) {
  document.getElementById('mTabAud')?.classList.toggle('on', type === 'audio');
  document.getElementById('mTabVid')?.classList.toggle('on', type === 'video');
  const el = document.getElementById('localMediaList');
  if (!el) return;
  try {
    const res = await (await fetch(`/api/media/list?type=${type}`)).json();
    localMediaCache = res.items || [];
    if (!localMediaCache.length) { el.innerHTML = '<small style="color:var(--muted)">Dosya bulunamadı (Medya izni verin).</small>'; return; }
    el.innerHTML = localMediaCache.map((it, i) => `
      <div class="ch-card" onclick="playLocalIdx(${i},'${type}')">
        <div class="ch-logo">${type === 'audio' ? '🎵' : '🎬'}</div>
        <div class="ch-meta"><div class="ch-name">${esc(it.title)}</div><div class="ch-info">${esc(it.artist || (type === 'audio' ? 'Müzik' : 'Video'))}</div></div>
      </div>`).join('');
  } catch (e) { el.innerHTML = '<small style="color:var(--muted)">Medya okunamadı.</small>'; }
}

function playLocalIdx(i, type) {
  const it = localMediaCache[i];
  if (!it) return;
  if (type === 'audio') fetch(`/api/media/playAudio?id=${it.id}&title=${encodeURIComponent(it.title)}`).then(pollState);
  else playVideoInView('local', String(it.id), it.title, `/api/media/stream?type=video&id=${it.id}`, '');
}

function renderWebView() {
  const box = document.getElementById('viewBox');
  if (!box) return;
  const links = [
    { name: 'Google', url: 'https://www.google.com', ico: '🔍' },
    { name: 'YT Müzik', url: 'https://music.youtube.com', ico: '🎵' },
    { name: 'YouTube', url: 'https://m.youtube.com', ico: '▶️' },
    { name: 'Netflix', url: 'https://www.netflix.com', ico: '🎞️' },
    { name: 'Prime Video', url: 'https://www.primevideo.com', ico: '📦' },
    { name: 'Disney+', url: 'https://www.disneyplus.com', ico: '✨' },
    { name: 'TOD TV', url: 'https://www.todtv.com.tr', ico: '⚽' },
    { name: 'tabii', url: 'https://www.tabii.com', ico: '📡' },
    { name: 'Spotify', url: 'https://open.spotify.com', ico: '🎧' }
  ];
  box.innerHTML = `
    <div class="sub-hdr"><button class="back-btn" onclick="goView('home')">←</button><div class="sub-ttl">Web Tarayıcı</div></div>
    <div class="row-actions">
      <input id="webUrlIn" class="inp" style="flex:1" placeholder="https://..." onkeydown="if(event.key==='Enter')openExternalSite(this.value)">
      <button class="p-btn" onclick="openExternalSite(document.getElementById('webUrlIn').value)">Git</button>
    </div>
    <div class="ch-grid">${links.map(l => `<div class="ch-card" onclick="openExternalSite('${l.url}')"><div class="ch-logo">${l.ico}</div><div class="ch-meta"><div class="ch-name">${l.name}</div><div class="ch-info">${l.url}</div></div></div>`).join('')}</div>`;
}

function openExternalSite(url) {
  if (!url) return;
  const full = url.startsWith('http://') || url.startsWith('https://') ? url : 'https://' + url;
  if (window.AndroidHost && window.AndroidHost.openExternalWeb) window.AndroidHost.openExternalWeb(full);
  else window.open(full, '_blank');
}

function renderNavView() {
  const box = document.getElementById('viewBox');
  if (!box) return;
  box.innerHTML = `
    <div class="sub-hdr"><button class="back-btn" onclick="goView('home')">←</button><div class="sub-ttl">Yol Tarifi & Navigasyon</div></div>
    <div class="row-actions">
      <input id="navQ" class="inp" style="flex:1" placeholder="Hedef, ilçe veya mekan yaz..." onkeydown="if(event.key==='Enter')navGo('custom',this.value)">
      <button class="p-btn" onclick="navGo('custom',document.getElementById('navQ').value)">🧭 Başlat</button>
    </div>
    <div class="set-card">
      <div class="set-row"><div><h4>🏠 Ev Adresi</h4><p>${esc(prefs.navHome || 'Kaydedilmedi')}</p></div><div style="display:flex;gap:6px"><button class="s-btn" onclick="editNavAddr('home')">Düzenle</button><button class="p-btn" onclick="poiClick('home')">Git</button></div></div>
      <div class="set-row"><div><h4>💼 İş Adresi</h4><p>${esc(prefs.navWork || 'Kaydedilmedi')}</p></div><div style="display:flex;gap:6px"><button class="s-btn" onclick="editNavAddr('work')">Düzenle</button><button class="p-btn" onclick="poiClick('work')">Git</button></div></div>
    </div>
    <div class="ch-grid" style="margin-top:8px">
      <div class="ch-card" onclick="navGo('benzinlik')"><div class="ch-logo">⛽</div><div class="ch-meta"><div class="ch-name">En Yakın Benzinlik</div><div class="ch-info">Akaryakıt istasyonu</div></div></div>
      <div class="ch-card" onclick="navGo('otopark')"><div class="ch-logo">🅿️</div><div class="ch-meta"><div class="ch-name">Otopark</div><div class="ch-info">En yakın park alanı</div></div></div>
      <div class="ch-card" onclick="navGo('dinlenme')"><div class="ch-logo">☕</div><div class="ch-meta"><div class="ch-name">Dinlenme Tesisi</div><div class="ch-info">Mola noktaları</div></div></div>
      <div class="ch-card" onclick="navGo('sarj')"><div class="ch-logo">⚡</div><div class="ch-meta"><div class="ch-name">Şarj / Mola</div><div class="ch-info">İstasyon bul</div></div></div>
    </div>`;
}

function poiClick(kind) {
  const val = kind === 'home' ? prefs.navHome : prefs.navWork;
  if (!val) editNavAddr(kind); else navGo(kind);
}
function editNavAddr(kind) {
  const cur = kind === 'home' ? (prefs.navHome || '') : (prefs.navWork || '');
  showModal(`<h3>${kind === 'home' ? 'Ev' : 'İş'} Adresi</h3><input id="addrIn" class="inp" value="${esc(cur)}" placeholder="Örn. Kadıköy Rıhtım veya koordinat"><div style="display:flex;gap:8px;justify-content:flex-end"><button class="s-btn" onclick="closeModal()">İptal</button><button class="p-btn" onclick="saveNavAddr('${kind}')">Kaydet</button></div>`);
}
async function saveNavAddr(kind) {
  const v = (document.getElementById('addrIn') || {}).value?.trim() || '';
  closeModal();
  await savePrefs(kind === 'home' ? { navHome: v } : { navWork: v });
  toast('Adres kaydedildi ✓');
  if (curView === 'nav') renderNavView();
}
function navGo(dest, q = '') { fetch(`/api/nav/go?dest=${encodeURIComponent(dest)}&q=${encodeURIComponent(q)}`).then(() => toast('Navigasyon başlatılıyor...')); }

function renderParkView() {
  const box = document.getElementById('viewBox');
  if (!box) return;
  const saved = !!st.parkSaved;
  const tStr = st.parkTime ? new Date(st.parkTime).toLocaleString('tr-TR') : '-';
  box.innerHTML = `
    <div class="sub-hdr"><button class="back-btn" onclick="goView('home')">←</button><div class="sub-ttl">Arabam Nerede?</div></div>
    <div class="set-card">
      <h4>${saved ? '🅿️ Araç Konumu Kayıtlı' : 'Konum Kaydedilmedi'}</h4>
      <p style="font-size:12px;color:var(--muted)">${saved ? `Kayıt zamanı: ${esc(tStr)}${st.parkDistM >= 0 ? ' • Mesafe: ' + st.parkDistM + ' m' : ''}` : 'Aracı park ettiğinizde tek dokunuşla GPS konumunu kaydedin.'}</p>
      <div class="row-actions" style="margin-top:6px">
        <button class="p-btn" onclick="saveParkNow()">📍 Şu Anki Konumu Kaydet</button>
        ${saved ? `<button class="s-btn" onclick="fetch('/api/park/open?mode=walk')">🚶 Yürüyerek Git</button><button class="s-btn" onclick="fetch('/api/park/open?mode=map')">🗺️ Haritada Gör</button><button class="s-btn red" onclick="fetch('/api/park/forget').then(()=>{toast('Park kaydı silindi');pollState().then(renderParkView)})">🗑️ Sil</button>` : ''}
      </div>
    </div>`;
}
async function saveParkNow() {
  const res = await (await fetch('/api/park/save')).json();
  toast(res.ok ? 'Park konumu kaydedildi ✓' : (res.error || 'GPS bekleniyor...'));
  await pollState();
  if (curView === 'park') renderParkView();
}

function getFavs() { return jParse(prefs.favorites || '[]', []); }
function isFav(type, id) { return getFavs().some(x => x.type === type && x.id === id); }

async function toggleFavItem(item) {
  let arr = getFavs();
  const exists = arr.some(x => x.type === item.type && x.id === item.id);
  arr = exists ? arr.filter(x => !(x.type === item.type && x.id === item.id)) : [...arr, item];
  await savePrefs({ favorites: JSON.stringify(arr) });
  toast(exists ? 'Favorilerden çıkarıldı' : 'Favorilere eklendi ♥');
  applyLiveState(st);
  if (curView === 'tv') drawTvGrid((document.getElementById('tvFilter') || {}).value || '');
  if (curView === 'radio' && activeRadioCat !== 'countries' && activeRadioCat !== 'tags' && activeRadioCat !== 'fav') openRadioCat(activeRadioCat);
  if (curView === 'fav') renderFavView();
}

function toggleCurrentFav() {
  if (!st.activeRadioId) return;
  const type = st.activeMediaType === 'tv' ? 'tv' : (st.activeRadioId.startsWith('rb_') ? 'radio_url' : 'radio');
  toggleFavItem({ type, id: st.activeRadioId, name: st.activeRadioName, url: st.activeMediaUrl || '', logo: st.activeMediaLogo || '' });
}

function renderFavView() {
  const box = document.getElementById('viewBox');
  if (!box) return;
  favItemsCache = getFavs();
  box.innerHTML = `<div class="sub-hdr"><button class="back-btn" onclick="goView('home')">←</button><div class="sub-ttl">Favoriler</div></div>` +
    (favItemsCache.length
      ? `<div class="ch-grid">${favItemsCache.map((f, i) => `
          <div class="ch-card" onclick="playFavIdx(${i})">
            <div class="ch-logo">${f.logo ? `<img src="${esc(f.logo)}">` : (f.type === 'tv' ? '📺' : '📻')}</div>
            <div class="ch-meta"><div class="ch-name">${esc(f.name)}</div><div class="ch-info">${esc((f.type || '').toUpperCase())}</div></div>
            <button class="fav-ico on" onclick="event.stopPropagation();toggleFavItem(favItemsCache[${i}])">♥</button>
          </div>`).join('')}</div>`
      : '<div class="set-card"><p style="color:var(--muted)">Henüz favori eklemediniz. Radyo veya TV kanallarındaki ♡ ikonuna dokunun.</p></div>');
}

function playFavIdx(i) {
  const f = favItemsCache[i];
  if (!f) return;
  if (f.type === 'radio') fetch(`/api/radio/play?id=${encodeURIComponent(f.id)}`).then(pollState);
  else if (f.type === 'radio_url') fetch(`/api/radio/playUrl?id=${encodeURIComponent(f.id)}&name=${encodeURIComponent(f.name)}&url=${encodeURIComponent(f.url)}&logo=${encodeURIComponent(f.logo || '')}&sub=Favori%20Radyo`).then(pollState);
  else if (f.type === 'tv') { goView('tv'); setTimeout(() => playVideoInView('tv', f.id, f.name, f.url, f.logo || ''), 120); }
}

function renderShortcutsView() {
  const box = document.getElementById('viewBox');
  if (!box) return;
  const list = jParse(prefs.shortcuts || '[]', []);
  window._scCache = list;
  box.innerHTML = `
    <div class="sub-hdr"><button class="back-btn" onclick="goView('home')">←</button><div class="sub-ttl">Kısayollar</div><button class="p-btn" onclick="addShortcutModal()">+ Ekle</button></div>
    ${list.length ? `<div class="ch-grid">${list.map((s, i) => `<div class="ch-card" onclick="openExternalSite(window._scCache[${i}].url)"><div class="ch-logo">⚡</div><div class="ch-meta"><div class="ch-name">${esc(s.name)}</div><div class="ch-info">${esc(s.url)}</div></div><button class="s-btn red" style="padding:5px 8px" onclick="event.stopPropagation();delShortcut(${i})">✕</button></div>`).join('')}</div>`
      : '<div class="set-card"><p style="color:var(--muted)">Sık kullandığınız web siteleri için kısayol ekleyin.</p></div>'}`;
}
function addShortcutModal() { showModal(`<h3>Yeni Kısayol</h3><input id="scName" class="inp" placeholder="Ad (örn. Haber)"><input id="scUrl" class="inp" placeholder="https://..."><div style="display:flex;gap:8px;justify-content:flex-end"><button class="s-btn" onclick="closeModal()">İptal</button><button class="p-btn" onclick="saveNewShortcut()">Kaydet</button></div>`); }
async function saveNewShortcut() {
  const name = (document.getElementById('scName') || {}).value?.trim();
  const url = (document.getElementById('scUrl') || {}).value?.trim();
  if (!name || !url) return;
  const list = jParse(prefs.shortcuts || '[]', []); list.push({ name, url }); closeModal();
  await savePrefs({ shortcuts: JSON.stringify(list) }); renderShortcutsView();
}
async function delShortcut(idx) {
  const list = jParse(prefs.shortcuts || '[]', []); list.splice(idx, 1);
  await savePrefs({ shortcuts: JSON.stringify(list) }); renderShortcutsView();
}

async function renderPhoneAppsView() {
  const box = document.getElementById('viewBox');
  if (!box) return;
  box.innerHTML = `<div class="sub-hdr"><button class="back-btn" onclick="goView('home')">←</button><div class="sub-ttl">Telefon Uygulamaları</div></div><div id="paGrid" class="ch-grid"><small style="color:var(--muted)">Yükleniyor...</small></div>`;
  try {
    const res = await (await fetch('/api/apps/list')).json();
    phoneAppsCache = res.items || [];
    document.getElementById('paGrid').innerHTML = phoneAppsCache.slice(0, 80).map((a, i) => `
      <div class="ch-card" onclick="hostCall('launchAppPkg',phoneAppsCache[${i}].pkg)">
        <div class="ch-logo">📱</div>
        <div class="ch-meta"><div class="ch-name">${esc(a.name)}</div><div class="ch-info">${esc(a.pkg)}</div></div>
      </div>`).join('');
  } catch (e) { document.getElementById('paGrid').innerHTML = '<small style="color:var(--muted)">Uygulamalar alınamadı.</small>'; }
}

function renderMirrorView() {
  const box = document.getElementById('viewBox');
  if (!box) return;
  box.innerHTML = `
    <div class="sub-hdr"><button class="back-btn" onclick="goView('home')">←</button><div class="sub-ttl">Ekran Yansıtma</div></div>
    <div class="set-card">
      <h4>Android Auto Ekran Yansıtma</h4>
      <p style="font-size:12px;color:var(--muted)">Torima Android Auto ekranında KRAL Tam Ekran (Fermata Fork) üzerinden tam yetkili kokpit projeksiyonu aktiftir.</p>
      <div class="row-actions" style="margin-top:6px">
        <button class="p-btn" onclick="openSettings('repair_root')">🔧 Onarım & Kurulum</button>
        <button class="s-btn" onclick="hostCall('openOverlaySettings')">🪟 Üstte Göster İzni</button>
      </div>
    </div>`;
}

/* ============ MEDYA & SES KONTROLLERİ ============ */
function triggerVoice() { fetch('/api/voice/start').then(() => pollState()); }
function refreshWeather() { toast('Hava durumu güncelleniyor...'); fetch('/api/weather/refresh').then(() => setTimeout(pollState, 1200)); }
function mediaToggle() {
  const v = document.getElementById('kralVid');
  if (v && activeVideoSource) { if (v.paused) v.play(); else v.pause(); return; }
  fetch('/api/media/toggle').then(() => setTimeout(pollState, 180));
}
function mediaSkip(dir) { fetch(`/api/media/skip?dir=${dir}`).then(() => setTimeout(pollState, 250)); }
function mediaSeek(sec) {
  const v = document.getElementById('kralVid');
  if (v) { v.currentTime = Math.max(0, v.currentTime + sec); return; }
  fetch(`/api/media/seek?sec=${sec}`);
}
function stopMedia() { closeActiveVideo(); fetch('/api/radio/stop').then(() => { toast('Medya durduruldu'); pollState(); }); }
function openChannelsFromDock() {
  if (st.activeMediaType === 'tv') goView('tv');
  else if (st.activeMediaType === 'yt') goView('ytm');
  else if (st.activeMediaType === 'local') goView('media');
  else goView('radio');
}
function dockOpenClick() { if (st.activeMediaType === 'tv') goView('tv'); else openFullPlayer(); }
function openFullPlayer() { document.getElementById('fullPlayer')?.classList.add('show'); }
function closeFullPlayer() { document.getElementById('fullPlayer')?.classList.remove('show'); }

/* ============ 5 MODLU NFS SPOR KADRAN & ÖZELLEŞTİRME MOTORU ============ */
function loadGaugeConfigs() {
  const savedMode = localStorage.getItem('kral_sp_mode');
  if (savedMode !== null) spMode = Number(savedMode) || 1;
  const raw = localStorage.getItem('kral_gauge_cfg') || cfgGet('gaugeCfg', '');
  const parsed = jParse(raw || '{}', {});
  gaugeCfgs = {};
  for (let i = 0; i < 5; i++) gaugeCfgs[i] = Object.assign({}, GAUGE_DEFAULTS[i], parsed[i] || {});
}

function saveGaugeConfigs(persistRemote = true) {
  const str = JSON.stringify(gaugeCfgs);
  localStorage.setItem('kral_gauge_cfg', str);
  localStorage.setItem('kral_sp_mode', String(spMode));
  if (persistRemote && typeof eSet === 'function') eSet('gaugeCfg', str);
}

function openSpeedo() {
  spOpen = true;
  document.getElementById('speedoOverlay')?.classList.add('show');
  document.getElementById('spMapBg')?.classList.toggle('on', cfgGet('spMapAnim', false));
  buildSegmentBar(); setSpeedoMode(spMode);
}
function closeSpeedo() {
  if (spDemoRunning) toggleGaugeDemo();
  spOpen = false;
  document.getElementById('speedoOverlay')?.classList.remove('show');
  closeGaugeCustom();
}
function resetTripStats() { tripStats = { distKm: 0, sec: 0, maxSpd: 0, lastMs: Date.now() }; updateSpeedoLive(st); toast('Yolculuk verileri sıfırlandı'); }

function initSpeedoSwipe() {
  const zone = document.getElementById('spSwipeZone');
  if (!zone) return;
  let sx = 0;
  zone.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  zone.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 48) stepSpeedoMode(dx < 0 ? 1 : -1); }, { passive: true });
}
function stepSpeedoMode(dir) { setSpeedoMode((spMode + dir + 5) % 5); }
function setSpeedoMode(m) {
  spMode = ((m % 5) + 5) % 5;
  localStorage.setItem('kral_sp_mode', String(spMode));
  setTxt('spTopCenterTitle', MODE_NAMES[spMode].toUpperCase());
  setTxt('spModeHint', `${spMode + 1} / 5 • ${MODE_NAMES[spMode]}`);
  for (let i = 0; i < 5; i++) document.getElementById('spDot' + i)?.classList.toggle('on', i === spMode);

  document.getElementById('spDriveLayout').style.display = spMode === 0 ? 'flex' : 'none';
  document.getElementById('spNfsLayout').style.display = (spMode >= 1 && spMode <= 3) ? 'flex' : 'none';
  document.getElementById('spAnalogLayout').style.display = spMode === 4 ? 'flex' : 'none';

  const cfg = gaugeCfgs[spMode];
  const sc = document.getElementById('spBarScale');
  if (sc) sc.innerHTML = `<span>0</span><span>${Math.round(cfg.maxSpd / 3)}</span><span>${Math.round((cfg.maxSpd * 2) / 3)}</span><span>${cfg.maxSpd}</span>`;
  renderGaugeFrame(spDemoRunning ? getDemoSample() : st);
}

function buildSegmentBar() {
  const segs = document.getElementById('spBarSegs');
  if (!segs || segs.children.length === 24) return;
  segs.innerHTML = Array.from({ length: 24 }, () => '<div class="sp-seg"></div>').join('');
}
function updateSpeedoLive(s) { if (spOpen) renderGaugeFrame(s); }

function getDemoSample() {
  const p = (spDemoTick % 120) / 120;
  const wave = Math.sin(p * Math.PI);
  const speed = Math.round(wave * 195);
  const rpm = Math.round(850 + ((speed % 38) / 38) * 3250 + wave * 1150);
  return { speed, rpm, coolantTemp: 89, mapKpa: Math.round(102 + wave * 135), obdStatus: 'TEST GAZI AKTİF', hasRealGps: true, city: st.city || 'Test Sürüşü' };
}

function toggleGaugeDemo() {
  spDemoRunning = !spDemoRunning;
  const btn = document.getElementById('spTestGasBtn');
  if (btn) { btn.classList.toggle('active', spDemoRunning); btn.textContent = spDemoRunning ? '⏹ Durdur' : '▶ Test'; }
  if (spDemoRunning) {
    spDemoTick = 0; spDemoTimer = setInterval(() => { spDemoTick++; renderGaugeFrame(getDemoSample()); }, 55);
  } else { clearInterval(spDemoTimer); spDemoTimer = null; renderGaugeFrame(st); }
}

function svgFaceDefs(cfg) {
  if (cfg.face === 'carbon') return `<pattern id="gFacePat" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#0A0E16"/><path d="M0 0h5v5H0zM5 5h5v5H5z" fill="#131926"/></pattern>`;
  if (cfg.face === 'metal') return `<linearGradient id="gFacePat" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1E2738"/><stop offset="50%" stop-color="#101520"/><stop offset="100%" stop-color="#1A2232"/></linearGradient>`;
  if (cfg.face === 'glass') return `<radialGradient id="gFacePat" cx="50%" cy="35%" r="65%"><stop offset="0%" stop-color="#182840"/><stop offset="100%" stop-color="#070B12"/></radialGradient>`;
  return `<radialGradient id="gFacePat" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#0B0F17"/><stop offset="100%" stop-color="#030508"/></radialGradient>`;
}

function renderGaugeFrame(s) {
  const cfg = gaugeCfgs[spMode] || GAUGE_DEFAULTS[spMode];
  const spd = Math.max(0, Number(s.speed || 0));
  const rpm = Math.max(0, Number(s.rpm || 0));
  const temp = Number(s.coolantTemp || 0);
  const mapKpa = Number(s.mapKpa || 100);
  const boostRatio = Math.min(1, Math.max(0, (mapKpa - 100) / 140));
  const tempRatio = Math.min(1, Math.max(0, temp / 115));

  const motorOn = rpm > 300 || spd > 0;
  const mp = document.getElementById('spMotorPill');
  if (mp) { mp.textContent = motorOn ? `${rpm} RPM` : 'Motor Kapalı'; mp.classList.toggle('on', motorOn); }
  setTxt('spGps', s.hasRealGps ? (s.city || 'GPS AKTİF').toUpperCase() : 'KONUM BEKLENİYOR');

  const segWrap = document.getElementById('spBarSegs');
  if (segWrap) {
    const activeCount = Math.round((Math.min(spd, cfg.maxSpd) / cfg.maxSpd) * 24);
    Array.from(segWrap.children).forEach((el, idx) => {
      if (idx < activeCount) {
        const col = idx > 19 ? '#EF4444' : idx > 13 ? '#F59E0B' : cfg.accent;
        el.style.background = col; el.style.boxShadow = `0 0 8px ${col}`;
      } else { el.style.background = 'rgba(255,255,255,0.08)'; el.style.boxShadow = 'none'; }
    });
  }

  const durMin = Math.floor(tripStats.sec / 60);
  const avgSpd = tripStats.sec > 5 ? Math.round(tripStats.distKm / (tripStats.sec / 3600)) : 0;
  const distStr = tripStats.distKm.toFixed(2).replace('.', ',');
  setTxt('spDriveNum', spd); setTxt('spDriveDur', `${durMin} dk`);
  setTxt('spDriveDist', `${tripStats.distKm.toFixed(2)} km`); setTxt('spDriveAvg', `${avgSpd} km/s`);
  ['spNfsDist', 'spDist'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = `${distStr} <small>km</small>`; });
  ['spNfsDur', 'spDur'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = `${durMin} <small>dk</small>`; });
  ['spNfsAvg', 'spAvg'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = `${avgSpd} <small>km/s</small>`; });
  ['spNfsMax', 'spMax'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = `${tripStats.maxSpd} <small>km/s</small>`; });

  const gear = spd === 0 ? 'N' : spd < 32 ? '1' : spd < 64 ? '2' : spd < 102 ? '3' : spd < 145 ? '4' : '5';

  if (spMode === 0) {
    const arc = document.getElementById('spArcProgress');
    if (arc) { arc.setAttribute('stroke', cfg.accent); arc.setAttribute('stroke-dashoffset', String(290 - Math.min(1, spd / cfg.maxSpd) * 230)); }
    return;
  }

  const fontStyle = cfg.font === 'italic' ? 'font-style:italic;font-weight:900;' : cfg.font === 'tech' ? 'letter-spacing:2px;font-weight:900;' : 'font-weight:900;';
  const faceDefs = svgFaceDefs(cfg);

  if (spMode >= 1 && spMode <= 3) {
    const wrap = document.getElementById('spNfsWrap');
    if (!wrap) return;
    const rpmRatio = Math.min(1, rpm / 5500);
    const totalBars = spMode === 2 ? 22 : spMode === 3 ? 32 : 28;
    const litBars = Math.round(rpmRatio * totalBars);
    const shiftOn = cfg.showShift && rpm >= 3900;
    const startDeg = spMode === 3 ? -150 : -135, spanDeg = spMode === 3 ? 250 : 270;

    let barsSvg = '';
    for (let i = 0; i < totalBars; i++) {
      const ang = (startDeg + (i / (totalBars - 1)) * spanDeg) * Math.PI / 180;
      const r1 = spMode === 2 ? 100 : 105, r2 = spMode === 2 ? 124 : 122;
      const x1 = 140 + Math.sin(ang) * r1, y1 = 140 - Math.cos(ang) * r1;
      const x2 = 140 + Math.sin(ang) * r2, y2 = 140 - Math.cos(ang) * r2;
      const redCut = Math.floor(totalBars * 0.8), warnCut = Math.floor(totalBars * 0.62);
      const col = i < litBars ? (i >= redCut ? '#EF4444' : i >= warnCut ? '#F59E0B' : cfg.accent) : 'rgba(255,255,255,0.1)';
      const sw = spMode === 2 ? 7 : spMode === 3 ? 4 : 5.2;
      barsSvg += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
    }
    const needleAng = startDeg + Math.min(1, spd / cfg.maxSpd) * spanDeg;
    const ringStyle = spMode === 2 ? 'stroke-dasharray="14 6"' : spMode === 3 ? 'stroke-width="3.5"' : 'stroke-width="2.5"';

    wrap.innerHTML = `
      <svg viewBox="0 0 280 280">
        <defs>${faceDefs}<filter id="nfsGlow"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
        <circle cx="140" cy="140" r="132" fill="url(#gFacePat)" stroke="${cfg.accent}" ${ringStyle} filter="url(#nfsGlow)"/>
        <circle cx="140" cy="140" r="94" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/>
        ${barsSvg}
        ${cfg.showBars ? `
          <text x="58" y="212" fill="${cfg.accent}" font-size="9" font-weight="800">TURBO</text>
          <rect x="54" y="217" width="46" height="5" rx="2.5" fill="rgba(255,255,255,0.12)"/>
          <rect x="54" y="217" width="${(46 * boostRatio).toFixed(1)}" height="5" rx="2.5" fill="${cfg.accent}"/>
          <text x="182" y="212" fill="#38BDF8" font-size="9" font-weight="800">SU ${temp}°</text>
          <rect x="180" y="217" width="46" height="5" rx="2.5" fill="rgba(255,255,255,0.12)"/>
          <rect x="180" y="217" width="${(46 * tempRatio).toFixed(1)}" height="5" rx="2.5" fill="${temp > 98 ? '#EF4444' : '#38BDF8'}"/>` : ''}
        ${cfg.showShift ? `<circle cx="140" cy="48" r="6.5" fill="${shiftOn ? '#EF4444' : 'rgba(255,255,255,0.12)'}" ${shiftOn ? 'filter="url(#nfsGlow)"' : ''}/>` : ''}
        <g transform="rotate(${needleAng.toFixed(1)} 140 140)">
          <line x1="140" y1="148" x2="140" y2="42" stroke="${cfg.needle}" stroke-width="${spMode === 3 ? 4.4 : 3.4}" stroke-linecap="round"/>
        </g>
        <circle cx="140" cy="140" r="38" fill="rgba(7,11,18,0.94)" stroke="${cfg.accent}" stroke-width="1.8"/>
        <text x="140" y="146" fill="#F8FAFC" font-size="36" text-anchor="middle" style="${fontStyle}">${spd}</text>
        <text x="140" y="164" fill="#94A3B8" font-size="10" font-weight="700" text-anchor="middle">KM/S</text>
        ${cfg.showGear ? `<rect x="124" y="182" width="32" height="24" rx="6" fill="rgba(255,255,255,0.08)" stroke="${cfg.accent}" stroke-width="1.3"/><text x="140" y="199" fill="${cfg.accent}" font-size="15" font-weight="900" text-anchor="middle">${gear}</text>` : ''}
      </svg>`;
    return;
  }

  const aWrap = document.getElementById('spAnalogWrap');
  if (!aWrap) return;
  const maxS = cfg.maxSpd;
  let ticks = '';
  for (let v = 0; v <= maxS; v += 20) {
    const ang = (-135 + (v / maxS) * 270) * Math.PI / 180;
    const x1 = 140 + Math.sin(ang) * 108, y1 = 140 - Math.cos(ang) * 108;
    const x2 = 140 + Math.sin(ang) * 122, y2 = 140 - Math.cos(ang) * 122;
    const tx = 140 + Math.sin(ang) * 90, ty = 144 - Math.cos(ang) * 90;
    ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${v >= maxS - 40 ? '#EF4444' : cfg.accent}" stroke-width="2.5"/>`;
    ticks += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" fill="#E2E8F0" font-size="11" font-weight="800" text-anchor="middle">${v}</text>`;
  }
  const nAng = -135 + Math.min(1, spd / maxS) * 270;
  aWrap.innerHTML = `
    <svg viewBox="0 0 280 280">
      <defs>${faceDefs}</defs>
      <circle cx="140" cy="140" r="132" fill="url(#gFacePat)" stroke="${cfg.accent}" stroke-width="3"/>
      ${ticks}
      <g transform="rotate(${nAng.toFixed(1)} 140 140)"><polygon points="136,146 144,146 141,36 139,36" fill="${cfg.needle}"/></g>
      <circle cx="140" cy="140" r="12" fill="#0F172A" stroke="${cfg.accent}" stroke-width="2.5"/>
      <text x="140" y="186" fill="#F8FAFC" font-size="24" text-anchor="middle" style="${fontStyle}">${spd} <tspan font-size="10" fill="#94A3B8">KM/S</tspan></text>
      ${cfg.showGear ? `<text x="140" y="212" fill="${cfg.accent}" font-size="13" font-weight="900" text-anchor="middle">VİTES ${gear} • ${rpm} RPM</text>` : ''}
    </svg>`;
}

/* ============ KADRAN ÖZELLEŞTİRME ÇEKMECESİ ============ */
const ACCENT_PALETTE = ['#00E5FF', '#D9B45B', '#F97316', '#22C55E', '#EF4444', '#A855F7', '#38BDF8', '#F43F5E'];
const NEEDLE_PALETTE = ['#FF2A2A', '#38BDF8', '#FACC15', '#22C55E', '#FFFFFF', '#F43F5E'];

function openGaugeCustom() { document.getElementById('spCustomDrawer')?.classList.add('show'); setTxt('spCdSub', MODE_NAMES[spMode]); renderGaugeCustomControls(); }
function closeGaugeCustom() { document.getElementById('spCustomDrawer')?.classList.remove('show'); }

function renderGaugeCustomControls() {
  const cfg = gaugeCfgs[spMode];
  document.getElementById('gcAccentRow').innerHTML = ACCENT_PALETTE.map(c => `<div class="gc-swatch${cfg.accent === c ? ' on' : ''}" style="background:${c}" onclick="setGaugeField('accent','${c}')"></div>`).join('');
  document.getElementById('gcNeedleRow').innerHTML = NEEDLE_PALETTE.map(c => `<div class="gc-swatch${cfg.needle === c ? ' on' : ''}" style="background:${c}" onclick="setGaugeField('needle','${c}')"></div>`).join('');
  document.getElementById('gcFaceRow').innerHTML = [['carbon', 'Karbon'], ['metal', 'Metal'], ['glass', 'Cam'], ['stealth', 'Stealth']].map(([k, l]) => `<button class="chip${cfg.face === k ? ' on' : ''}" onclick="setGaugeField('face','${k}')">${l}</button>`).join('');
  document.getElementById('gcMaxRow').innerHTML = [180, 220, 240, 260].map(v => `<button class="chip${cfg.maxSpd === v ? ' on' : ''}" onclick="setGaugeField('maxSpd',${v})">${v}</button>`).join('');
  document.getElementById('gcFontRow').innerHTML = [['italic', 'İtalik'], ['tech', 'Tekno'], ['clean', 'Sade']].map(([k, l]) => `<button class="chip${cfg.font === k ? ' on' : ''}" onclick="setGaugeField('font','${k}')">${l}</button>`).join('');

  document.getElementById('gcTogGear')?.classList.toggle('on', !!cfg.showGear);
  document.getElementById('gcTogShift')?.classList.toggle('on', !!cfg.showShift);
  document.getElementById('gcTogBars')?.classList.toggle('on', !!cfg.showBars);
}

function setGaugeField(k, v) { gaugeCfgs[spMode][k] = v; saveGaugeConfigs(true); renderGaugeCustomControls(); setSpeedoMode(spMode); }
function toggleGaugeOpt(k) { gaugeCfgs[spMode][k] = !gaugeCfgs[spMode][k]; saveGaugeConfigs(true); renderGaugeCustomControls(); renderGaugeFrame(spDemoRunning ? getDemoSample() : st); }
function saveGaugeAsDefault() { saveGaugeConfigs(true); toast(`${MODE_NAMES[spMode]} varsayılan kaydedildi ⭐`); }
function resetCurrentGaugeCfg() { gaugeCfgs[spMode] = Object.assign({}, GAUGE_DEFAULTS[spMode]); saveGaugeConfigs(true); renderGaugeCustomControls(); setSpeedoMode(spMode); toast('Kadran sıfırlandı'); }
