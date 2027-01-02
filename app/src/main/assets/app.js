/* ============ KRAL (OTOKOKPİT PRO) • ÇEKİRDEK MOTOR ============ */
const EQ_FREQ = ['31', '62', '125', '250', '500', '1K', '2K', '4K', '8K', '16K'];
const DEFAULT_HIDDEN = ['media', 'mirror', 'phone_apps', 'netflix', 'prime', 'disney', 'tabii', 'exxen', 'gain', 'spotify'];

const DASH_DEFS = [
  { id: 'getz', ico: '🚗', lbl: 'Getz', sub: 'OBD2, test ve arıza sil', tint: 'rgba(16, 185, 129, 0.16)', edge: '#10B981', icoBg: 'rgba(16, 185, 129, 0.24)' },
  { id: 'tv', ico: '📺', lbl: 'TV', sub: 'Canlı TV ve IPTV', tint: 'rgba(226, 196, 122, 0.15)', edge: '#E2C47A', icoBg: 'rgba(226, 196, 122, 0.22)' },
  { id: 'yt', ico: '▶️', lbl: 'YouTube', sub: 'Kişisel m.youtube.com', tint: 'rgba(239, 68, 68, 0.18)', edge: '#EF4444', icoBg: 'rgba(239, 68, 68, 0.24)' },
  { id: 'ytm', ico: '🎵', lbl: 'YT Müzik', sub: 'Kişisel music.youtube.com', tint: 'rgba(249, 115, 22, 0.17)', edge: '#F97316', icoBg: 'rgba(249, 115, 22, 0.24)' },
  { id: 'radio', ico: '📻', lbl: 'Radyo', sub: 'İnternet Radyoları', tint: 'rgba(20, 184, 166, 0.16)', edge: '#14B8A6', icoBg: 'rgba(20, 184, 166, 0.22)' },
  { id: 'media', ico: '🎬', lbl: 'Medya', sub: 'Telefondaki video ve müzikler', tint: 'rgba(139, 92, 246, 0.16)', edge: '#8B5CF6', icoBg: 'rgba(139, 92, 246, 0.22)' },
  { id: 'web', ico: '🌐', lbl: 'Web', sub: 'Tarayıcı ve Medya', tint: 'rgba(59, 130, 246, 0.17)', edge: '#3B82F6', icoBg: 'rgba(59, 130, 246, 0.24)' },
  { id: 'tod', ico: '⚽', lbl: 'TOD', sub: 'todtv.com.tr', tint: 'rgba(254, 188, 17, 0.18)', edge: '#FEBC11', icoBg: 'rgba(0,0,0,0.42)' },
  { id: 'nav', ico: '🧭', lbl: 'Yol Tarifi', sub: 'Ev, iş ve kayıtlı yerler', tint: 'rgba(34, 197, 94, 0.16)', edge: '#22C55E', icoBg: 'rgba(34, 197, 94, 0.22)' },
  { id: 'park', ico: '🅿️', lbl: 'Arabam nerede?', sub: 'Park yeri kaydı & rota', tint: 'rgba(14, 165, 233, 0.16)', edge: '#0EA5E9', icoBg: 'rgba(14, 165, 233, 0.22)' },
  { id: 'dashcam', ico: '📹', lbl: 'Kamera', sub: 'Torima canlı & SD kayıtlar', tint: 'rgba(239, 68, 68, 0.16)', edge: '#F87171', icoBg: 'rgba(239, 68, 68, 0.24)' },
  { id: 'fav', ico: '❤️', lbl: 'Favoriler', sub: 'Kayıtlı kanal & şarkılar', tint: 'rgba(244, 63, 94, 0.17)', edge: '#F43F5E', icoBg: 'rgba(244, 63, 94, 0.22)' },
  { id: 'short', ico: '⚡', lbl: 'Kısayollar', sub: 'Özel web bağlantıları', tint: 'rgba(245, 158, 11, 0.16)', edge: '#F59E0B', icoBg: 'rgba(245, 158, 11, 0.22)' },
  { id: 'sync', ico: '🔗', lbl: 'Canlı Senkronizasyon', sub: 'AA & Telefon bağlantısı', tint: 'rgba(56, 189, 248, 0.17)', edge: '#38BDF8', icoBg: 'rgba(56, 189, 248, 0.24)' },
  { id: 'settings', ico: '⚙️', lbl: 'Ayarlar', sub: 'Kokpit & sistem', tint: 'rgba(148, 163, 184, 0.16)', edge: '#CBD5E1', icoBg: 'rgba(148, 163, 184, 0.20)' },
  { id: 'eq', ico: '🎛️', lbl: 'Ekolayzır', sub: '10 bant ses & bas', tint: 'rgba(168, 85, 247, 0.17)', edge: '#A855F7', icoBg: 'rgba(168, 85, 247, 0.22)' },
  { id: 'mirror', ico: '🪞', lbl: 'Ekran Yansıtma', sub: 'Mirror Modu', tint: 'rgba(56, 189, 248, 0.15)', edge: '#38BDF8', icoBg: 'rgba(56, 189, 248, 0.22)' },
  { id: 'phone_apps', ico: '📱', lbl: 'Telefon Uygulamaları', sub: 'Uygulamalar', tint: 'rgba(148, 163, 184, 0.15)', edge: '#94A3B8', icoBg: 'rgba(148, 163, 184, 0.22)' },
  { id: 'netflix', ico: '🎞️', lbl: 'Netflix', sub: 'netflix.com', tint: 'rgba(229, 9, 20, 0.20)', edge: '#E50914', icoBg: 'rgba(229, 9, 20, 0.26)' },
  { id: 'prime', ico: '📦', lbl: 'Prime Video', sub: 'primevideo.com', tint: 'rgba(0, 168, 225, 0.20)', edge: '#00A8E1', icoBg: 'rgba(0, 168, 225, 0.26)' },
  { id: 'disney', ico: '✨', lbl: 'Disney+', sub: 'disneyplus.com', tint: 'rgba(59, 130, 246, 0.20)', edge: '#3B82F6', icoBg: 'rgba(59, 130, 246, 0.26)' },
  { id: 'tabii', ico: '📡', lbl: 'tabii', sub: 'tabii.com', tint: 'rgba(16, 185, 129, 0.18)', edge: '#10B981', icoBg: 'rgba(16, 185, 129, 0.24)' },
  { id: 'exxen', ico: '🟡', lbl: 'Exxen', sub: 'exxen.com', tint: 'rgba(250, 204, 21, 0.18)', edge: '#FACC15', icoBg: 'rgba(250, 204, 21, 0.24)' },
  { id: 'gain', ico: '🔺', lbl: 'GAİN', sub: 'gain.tv', tint: 'rgba(244, 63, 94, 0.18)', edge: '#F43F5E', icoBg: 'rgba(244, 63, 94, 0.24)' },
  { id: 'spotify', ico: '🎧', lbl: 'Spotify', sub: 'open.spotify.com', tint: 'rgba(30, 215, 96, 0.19)', edge: '#1ED760', icoBg: 'rgba(30, 215, 96, 0.24)' }
];

const PLATFORM_URLS = {
  tod: 'https://www.todtv.com.tr', netflix: 'https://www.netflix.com', prime: 'https://www.primevideo.com',
  disney: 'https://www.disneyplus.com', tabii: 'https://www.tabii.com', exxen: 'https://www.exxen.com',
  gain: 'https://www.gain.tv', spotify: 'https://open.spotify.com'
};

var prefs = {}, curView = 'home', curSetTab = 'menu', dashEditMode = false, st = {}, hlsInst = null, pollTimer = null;
var aiDismissedKey = '', lastAiKey = '';

var lastPendingActionId = Number(localStorage.getItem('kral_ack_pending') || '0');
var lastUiCmdId = Number(localStorage.getItem('kral_ack_uicmd') || '0');
var lastYtActionId = Number(localStorage.getItem('kral_ack_yt') || '0');
var lastYtCloseId = Number(localStorage.getItem('kral_ack_yt_close') || '0');
var lastTvActionId = Number(localStorage.getItem('kral_ack_tv') || '0');

var tvChannelsCache = [], tvCustomM3uCache = [], tvGroupsCache = [], activeTvGroup = null;
var radioItemsCache = [], activeRadioCat = 'tr';
var ytItemsCache = [], localMediaCache = [], favItemsCache = [], phoneAppsCache = [];
var activeVideoSource = null, videoUserPaused = false, activeVideoStartedAt = 0;

var spMode = 0, spOpen = false, spZen = true, spHudOpen = false, spHudTimer = null, spDemoRunning = false, spDemoTimer = null, spDemoTick = 0;
var idleSpeedoTimer = null, _isPhoneClient = false, CLIENT_ID = 'aa';
var lastSyncSeq = -1, lastPrefsVersion = 0, _prefsSyncing = false, _inSyncApply = false;
var phoneVideoMutedForAa = false, _prevAaConnected = false, _prevVoiceState = 'idle';
var selectedDtcCodes = new Set(), _lastDtcSig = '', _lastHealthSig = '';
var tripStats = { distKm: 0, sec: 0, maxSpd: 0, fuelL: 0, lastMs: Date.now() };

const MODE_NAMES = [
  'Neon Mavi V12',
  'Kırmızı Spor',
  'Mor Perspektif',
  'Karbon Kırmızı',
  'Modern Köşeli',
  'Buz Mavi Konsol'
];
const GAUGE_DEFAULTS = {
  0: { accent: '#22D3EE', needle: '#FF3B30', dialColor: '#F8FAFC', face: 'glass', maxSpd: 240, font: 'clean', showGear: true, showShift: true, showBars: true },
  1: { accent: '#EF4444', needle: '#FACC15', dialColor: '#F8FAFC', face: 'stealth', maxSpd: 240, font: 'clean', showGear: true, showShift: true, showBars: true },
  2: { accent: '#A855F7', needle: '#38BDF8', dialColor: '#F8FAFC', face: 'glass', maxSpd: 240, font: 'clean', showGear: true, showShift: true, showBars: true },
  3: { accent: '#EF4444', needle: '#FF3B30', dialColor: '#F8FAFC', face: 'carbon', maxSpd: 240, font: 'tech', showGear: true, showShift: true, showBars: true },
  4: { accent: '#22D3EE', needle: '#FACC15', dialColor: '#F8FAFC', face: 'glass', maxSpd: 240, font: 'tech', showGear: true, showShift: true, showBars: true },
  5: { accent: '#22D3EE', needle: '#FFFFFF', dialColor: '#F8FAFC', face: 'glass', maxSpd: 240, font: 'clean', showGear: true, showShift: true, showBars: true }
};
var gaugeCfgs = {};

function esc(s) { return String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
function jParse(s, def) { try { const v = JSON.parse(s); return v === null || v === undefined ? def : v; } catch (e) { return def; } }
function setTxt(id, val) { const el = document.getElementById(id); if (el && el.textContent !== String(val)) el.textContent = String(val); }

let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast'); if (!el) return;
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
}
function showModal(html) { const bg = document.getElementById('modalBg'), box = document.getElementById('modalBox'); if (bg && box) { box.innerHTML = html; bg.classList.add('show'); } }
function closeModal() { document.getElementById('modalBg')?.classList.remove('show'); }
function copyText(txt) {
  if (window.AndroidHost?.copyText) { window.AndroidHost.copyText(txt); return; }
  navigator.clipboard?.writeText(txt).then(() => toast('Kopyalandı ✓')).catch(() => toast('Kopyalanamadı'));
}
function copyUrl() { copyText('http://127.0.0.1:8765'); }
function hostCall(fn, arg) {
  if (window.AndroidHost && typeof window.AndroidHost[fn] === 'function') {
    if (arg !== undefined) window.AndroidHost[fn](arg); else window.AndroidHost[fn]();
  } else toast('Bu işlem telefon uygulamasında çalışır');
}
function reqHostPerm(group) { hostCall('requestPerms', group); }
function cfgGet(key, def) { return typeof eGet === 'function' ? eGet(key, def) : def; }

async function loadPrefs() {
  try {
    prefs = await (await fetch('/api/prefs/get')).json();
    const curHidden = jParse(prefs.dashHidden || '[]', []);
    if (!Array.isArray(curHidden) || curHidden.length === 0) {
      prefs.dashHidden = JSON.stringify(['__init__', '__v3_plat__', '__v4_media__', ...DEFAULT_HIDDEN]);
    } else if (!curHidden.includes('__v4_media__')) {
      const merged = Array.from(new Set([...curHidden, '__init__', '__v3_plat__', '__v4_media__', 'media', ...(!curHidden.includes('__v3_plat__') ? DEFAULT_HIDDEN : [])]));
      prefs.dashHidden = JSON.stringify(merged);
      savePrefs({ dashHidden: prefs.dashHidden });
    }
  } catch (e) {
    prefs = { dashHidden: JSON.stringify(['__init__', '__v3_plat__', '__v4_media__', ...DEFAULT_HIDDEN]) };
  }
}

async function savePrefs(patch) {
  Object.assign(prefs, patch);
  try {
    const res = await (await fetch('/api/prefs/set', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) })).json();
    if (res && res.prefsVersion) lastPrefsVersion = Number(res.prefsVersion);
  } catch (e) {}
}

function applyExtraUiToggles() {
  const rail = document.getElementById('rail'); if (rail) rail.style.display = cfgGet('showLeftMenu', false) ? 'flex' : 'none';
  const shell = document.getElementById('shell'); if (shell) shell.style.paddingLeft = cfgGet('aaBetaBar', false) ? '14px' : '0';
}

function uiBackBtn(onclickExpr = "goView('home')", title = 'Geri') {
  return `<div class="nav-back-pair">` +
    `<button class="back-btn" onclick="${onclickExpr}" title="${esc(title)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/><path d="M9 12h10"/></svg></button>` +
    `<button class="home-nav-btn" onclick="goView('home')" title="Ana Sayfa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5"/></svg></button>` +
  `</div>`;
}

function uiRefreshBtn(onclickExpr, label = '', id = '') {
  return `<button${id ? ` id="${id}"` : ''} class="refresh-btn" onclick="${onclickExpr}" title="Yenile"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>${label ? `<span>${esc(label)}</span>` : ''}</button>`;
}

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

document.addEventListener('DOMContentLoaded', initApp);

let extBgMedia = { active: false };
let _extBgActiveStopGuard = 0;

function hasActiveNativeMedia(s) {
  const curS = s || st || {};
  return !!activeVideoSource || (curS.activeMediaType && curS.activeMediaType !== 'none') || !!curS.radioPlaying;
}

function getEffectiveMediaInfo(s) {
  const curS = s || st || {};
  const nativeActive = hasActiveNativeMedia(curS);
  const extActive = !!(extBgMedia && extBgMedia.active);
  const useExt = extActive && (!nativeActive || (extBgMedia.playing && !activeVideoSource && !curS.radioPlaying));
  if (useExt) {
    const t = extBgMedia.type || 'ytm';
    return {
      source: 'ext',
      hasMedia: true,
      type: t,
      title: extBgMedia.title || (t === 'ytm' ? 'YouTube Music' : t === 'yt' ? 'YouTube' : 'Medya'),
      sub: extBgMedia.sub || (extBgMedia.playing ? 'Arka Planda Çalıyor' : 'Duraklatıldı'),
      catLbl: t === 'ytm' ? 'YT Music' : t === 'yt' ? 'YouTube' : t === 'spotify' ? 'Spotify' : 'Web',
      playing: !!extBgMedia.playing,
      logo: extBgMedia.art || '',
      url: extBgMedia.url || ''
    };
  }
  const t = activeVideoSource?.type || curS.activeMediaType || 'none';
  const playing = activeVideoSource ? !videoUserPaused : !!curS.radioPlaying;
  return {
    source: 'native',
    hasMedia: nativeActive,
    type: t,
    title: activeVideoSource?.title || (curS.activeRadioName && curS.activeRadioName !== 'Seçilmedi' ? curS.activeRadioName : 'Seçilmedi'),
    sub: activeVideoSource ? (t === 'tv' ? 'Canlı TV' : t === 'yt' ? 'YouTube' : 'Telefon Medyası') : (curS.activeMediaSub || (playing ? 'Canlı Yayın' : 'Duraklatıldı')),
    catLbl: t === 'tv' ? 'Canlı TV' : t === 'yt' ? 'YouTube' : t === 'local' ? 'Telefon' : 'Radyo',
    playing,
    logo: activeVideoSource?.logo || curS.activeMediaLogo || '',
    url: activeVideoSource?.url || curS.activeMediaUrl || ''
  };
}

let _extBgHoldUntil = 0;
let _localExtMediaTs = 0;
let _volInitApplied = false;
let _remoteVolPct = null;

function guessExtType(url) {
  const u = String(url || '').toLowerCase();
  if (u.includes('music.youtube.com')) return 'ytm';
  if (u.includes('youtube.com') || u.includes('youtu.be')) return 'yt';
  if (u.includes('spotify.com')) return 'spotify';
  return 'web';
}

function defaultExtLabel(t) {
  if (t === 'ytm') return 'YouTube Music';
  if (t === 'yt') return 'YouTube';
  if (t === 'spotify') return 'Spotify';
  return 'Web';
}

function applyRemoteVolume(pct) {
  const n = Number(pct);
  if (!isFinite(n)) return;
  const clamped = Math.max(0, Math.min(100, Math.round(n)));
  _remoteVolPct = clamped;
  const vol = clamped / 100;
  const muted = clamped === 0;
  try {
    const vid = document.getElementById('kralVid');
    if (vid && !phoneVideoMutedForAa) {
      vid.volume = vol;
      vid.muted = muted;
    }
  } catch (e) {}
  try {
    if (typeof engNodes !== 'undefined' && engNodes && engCtx && !activeVideoSource && st.activeMediaType !== 'tv') {
      const base = (typeof engCfg !== 'undefined' && engCfg ? (engCfg.vol / 100) : 1);
      engNodes.master.gain.setTargetAtTime(base * vol, engCtx.currentTime, 0.04);
    }
  } catch (e) {}
  try {
    if (window.AndroidHost && typeof window.AndroidHost.setExtVolume === 'function') {
      window.AndroidHost.setExtVolume(clamped);
    }
  } catch (e) {}
}

window.onExtBgMedia = function (info, fromSync) {
  const now = Date.now();
  const prevPlaying = !!(extBgMedia && extBgMedia.playing);
  if (info && info.active) {
    extBgMedia = {
      active: true,
      type: info.type || guessExtType(info.url),
      title: info.title || defaultExtLabel(info.type || guessExtType(info.url)),
      sub: info.sub || '',
      playing: !!info.playing,
      url: info.url || '',
      art: info.art || ''
    };
    if (!fromSync) _localExtMediaTs = now;
    if (extBgMedia.playing) {
      _extBgHoldUntil = Math.max(_extBgHoldUntil, now + 2200);
    }
    if (!fromSync && extBgMedia.playing && !prevPlaying && (now - _extBgActiveStopGuard > 1500)) {
      if (activeVideoSource) closeActiveVideo(false);
      if (st.radioPlaying || (st.activeMediaType && st.activeMediaType !== 'none')) {
        st.radioPlaying = false;
        st.activeMediaType = 'none';
        fetch('/api/radio/stop?fromExt=1').catch(() => {});
      }
    }
  } else {
    if (!fromSync && extBgMedia && extBgMedia.active && now < _extBgHoldUntil) {
      return;
    }
    if (!fromSync) _localExtMediaTs = now;
    extBgMedia = { active: false };
  }
  syncVideoPlayUi();
  restoreStaticArtIfNeeded(st);
};

async function initApp() {
  const params = new URLSearchParams(location.search);
  const isPhone = params.get('client') === 'phone' ||
    (window.AndroidHost && typeof window.AndroidHost.isPhoneApp === 'function' && window.AndroidHost.isPhoneApp());
  _isPhoneClient = isPhone;
  CLIENT_ID = isPhone ? 'phone' : 'aa';
  if (isPhone) {
    document.body.classList.add('is-phone');
    document.getElementById('introAnim')?.classList.add('hide');
  }

  const replaySeq = Number(params.get('replay') || '0');
  if (replaySeq > 0) {
    lastSyncSeq = Math.max(0, replaySeq - 1);
    try { history.replaceState(null, '', location.pathname + (isPhone ? '?client=phone' : '?client=aa')); } catch (e) {}
  }

  await loadPrefs();
  if (prefs.prefsVersion) lastPrefsVersion = Number(prefs.prefsVersion);
  if (typeof getExtra === 'function') {
    const ext = getExtra();
    if (ext.ytTurbo === undefined) { ext.ytTurbo = false; localStorage.setItem('kral_ext_cfg', JSON.stringify(ext)); }
  }
  loadGaugeConfigs();
  loadEngineSoundCfg();
  if (typeof applyRuntimeCfg === 'function') applyRuntimeCfg();
  applyExtraUiToggles();

  const sessDone = sessionStorage.getItem('kral_sess_started') === '1';
  sessionStorage.setItem('kral_sess_started', '1');
  const intro = document.getElementById('introAnim');
  if (intro) {
    if (isPhone || sessDone || replaySeq > 0 || !cfgGet('introAnim', true)) intro.classList.add('hide');
    else setTimeout(() => intro.classList.add('hide'), 1050);
  }

  try {
    if (window.AndroidHost?.getExtBgMediaJson) {
      const raw = window.AndroidHost.getExtBgMediaJson();
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.active) extBgMedia = parsed;
      }
    }
  } catch (e) {}

  initSpeedoSwipe();
  initViewSwipeNav();
  window.addEventListener('resize', () => { if (activeVideoSource) attachActiveVideoToCurrentSlot(); });
  updateClockAndGreet();
  setInterval(updateClockAndGreet, 10000);

  const validViews = new Set(['home','getz','tv','yt','ytm','radio','media','web','nav','park','dashcam','fav','short','phone_apps','mirror','settings']);
  let savedView = 'home';
  try {
    const sv = sessionStorage.getItem('kral_cur_view');
    if (sv && validViews.has(sv)) savedView = sv;
    const stTab = sessionStorage.getItem('kral_cur_set_tab');
    if (stTab) curSetTab = stTab;
  } catch (e) {}
  goView(savedView);

  await pollState();
  syncVideoPlayUi();
  pollTimer = setInterval(pollState, 500);
  ensureFastObdLoop();
  initIdleToSpeedo();
  if (!sessDone) fetch('/api/greet/auto').catch(() => {});
}

window.onAndroidReady = function () { pollState(); };

window.kralGoHomeFromHost = function (fromHost) {
  if (!fromHost) {
    try { window.AndroidHost?.hideExtToBg?.(); } catch (e) {}
  }
  if (document.querySelector('.video-stage.fs')) setVideoFullscreen(false);
  closeSpeedo();
  closeFullPlayer();
  closeModal();
  goView('home');
  if (window._resetIdleToSpeedo) window._resetIdleToSpeedo();
};

function scrollViewBox(dir) {
  const tvGrid = curView === 'tv' ? document.getElementById('tvGrid') : null;
  const target = (tvGrid && tvGrid.scrollHeight > tvGrid.clientHeight + 4) ? tvGrid : document.getElementById('viewBox');
  if (!target) return;
  const step = Math.max(160, Math.round(target.clientHeight * 0.68));
  target.scrollBy({ top: dir * step, behavior: 'smooth' });
}

window.kokpitBack = function () {
  if (document.querySelector('.video-stage.fs')) { setVideoFullscreen(false); return true; }
  if (document.getElementById('mapPickOverlay')?.classList.contains('show')) { closeMapPickerModal(); return true; }
  if (document.getElementById('modalBg')?.classList.contains('show')) { closeModal(); return true; }
  if (document.getElementById('spSoundDrawer')?.classList.contains('show')) { closeEngineSound(); return true; }
  if (document.getElementById('spCustomDrawer')?.classList.contains('show')) { closeGaugeCustom(); return true; }
  if (spOpen) { if (spHudOpen) { setSpeedoHud(false); return true; } closeSpeedo(); return true; }
  if (document.getElementById('fullPlayer')?.classList.contains('show')) { closeFullPlayer(); return true; }
  if (dashEditMode) { toggleEditDash(); return true; }
  if (curView === 'settings' && typeof settingsBack === 'function' && settingsBack()) return true;
  if (curView === 'radio' && typeof radioBack === 'function' && radioBack()) return true;
  if (curView !== 'home') { goView('home'); return true; }
  return false;
};

function initViewSwipeNav() {
  const vb = document.getElementById('viewBox'); if (!vb) return;
  let sx = 0, sy = 0;
  vb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  vb.addEventListener('touchend', e => {
    if (!cfgGet('swipeNav', true) || e.target.closest('.tab-strip')) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (dx > 95 && Math.abs(dy) < 55 && curView !== 'home') window.kokpitBack();
  }, { passive: true });
}

function updateClockAndGreet() {
  const now = new Date(), hm = now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  setTxt('clockTxt', hm); setTxt('spClock', hm); setTxt('fpClock', hm);
  const h = now.getHours(), selam = h >= 5 && h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : h < 22 ? 'İyi akşamlar' : 'İyi geceler';
  const name = (prefs.greetName || '').trim();
  setTxt('greetTxt', name ? `${selam}, ${name}` : selam);
  const dateStr = now.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
  const nowPlay = st.radioPlaying && st.activeRadioName && st.activeRadioName !== 'Seçilmedi' ? ` • Şimdi: ${st.activeRadioName}` : '';
  setTxt('hdrSub', `${dateStr}${nowPlay}`);
}

function emitSync(kind, payload, target = 'aa', force = false) {
  if (_inSyncApply) return;
  if (!force && !cfgGet('aaAutoSync', true)) return;
  fetch('/api/sync/emit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ src: CLIENT_ID, target, kind, payload: payload || {} })
  }).catch(() => {});
}

function getSyncCardMeta(s) {
  const autoOn = cfgGet('aaAutoSync', true);
  if (_isPhoneClient) {
    const online = !!s?.aaConnected;
    if (online) return { text: autoOn ? 'AA Bağlı • Otomatik' : 'AA Bağlı • Duraklatıldı', cls: autoOn ? 'online' : 'paused' };
    return { text: autoOn ? 'Android Auto bekleniyor' : 'Duraklatıldı', cls: autoOn ? '' : 'paused' };
  }
  const phoneOn = !!s?.phoneConnected;
  if (phoneOn) return { text: autoOn ? 'Telefon Bağlı • Otomatik' : 'Telefon Bağlı • Duraklatıldı', cls: autoOn ? 'online' : 'paused' };
  return { text: autoOn ? 'Telefon bekleniyor' : 'Duraklatıldı', cls: autoOn ? '' : 'paused' };
}

function updateSyncPillUi(s) {
  const cur = s || st || {};
  const meta = getSyncCardMeta(cur);
  const subEl = document.getElementById('dcSub_sync');
  if (subEl && subEl.textContent !== meta.text) subEl.textContent = meta.text;
  const dotEl = document.getElementById('dcDot_sync');
  if (dotEl) {
    dotEl.classList.toggle('online', meta.cls === 'online');
    dotEl.classList.toggle('paused', meta.cls === 'paused');
  }
  const connDot = document.getElementById('connDot');
  if (connDot) {
    const obdTxt = String(cur.obdStatus || '').toLowerCase();
    const isDemo = obdTxt.includes('demo');
    const isObdOn = !isDemo && (obdTxt.includes('bağlı') || obdTxt.includes('bagli') || Number(cur.rpm || 0) >= 250);
    const isObdWait = !isDemo && !isObdOn && (obdTxt.includes('bağlanılıyor') || obdTxt.includes('baglaniliyor'));
    const isAaOn = meta.cls === 'online';
    const isAaWarn = meta.cls === 'paused';
    const warn = isObdWait || isAaWarn;
    const on = !warn && (isObdOn || isAaOn);
    const demo = !warn && !on && isDemo;
    connDot.classList.toggle('warn', warn);
    connDot.classList.toggle('on', on);
    connDot.classList.toggle('demo', demo);
    connDot.title = warn ? 'Bağlanılıyor...' : on ? 'Bağlı' : demo ? 'Demo Modu' : 'Bekleniyor';
  }
}

function formatAaScreenName(url) {
  if (!url) return 'KRAL Kokpit';
  if (url.startsWith('http://127.0.0.1')) return 'KRAL Kokpit';
  try {
    const h = new URL(url).hostname.replace(/^www\./, '');
    if (h.includes('music.youtube')) return 'YouTube Music';
    if (h.includes('youtube')) return 'YouTube';
    return h;
  } catch (e) { return 'Harici Sayfa'; }
}

function openSyncControlModal() {
  const autoOn = cfgGet('aaAutoSync', true);
  const peerOnline = _isPhoneClient ? !!st.aaConnected : !!st.phoneConnected;
  const peerLabel = _isPhoneClient ? 'Android Auto (KRAL Tam Ekran)' : 'KRAL Telefon Uygulaması';
  const aaScreen = formatAaScreenName(st.aaCurrentUrl);
  const remoteBtns = _isPhoneClient
    ? `<div class="sync-act-grid">` +
        `<button class="s-btn" onclick="closeModal();emitSync('return_cockpit',{goHome:true},'aa',true);toast('Araç ana ekrana dönüyor')">🏠 AA Ana Ekran</button>` +
        `<button class="s-btn" onclick="closeModal();emitSync('obd_cmd',{action:'open_speedo',mode:spMode,zen:true},'aa',true);toast('Araçta kadran açılıyor')">🏎️ AA Kadran</button>` +
        `<button class="s-btn" onclick="closeModal();emitSync('obd_cmd',{action:'open_getz'},'aa',true);toast('Araçta Getz OBD açılıyor')">🚗 AA Getz OBD</button>` +
        `<button class="s-btn" onclick="closeModal();emitSync('video_cmd',{action:'fs_toggle'},'aa',true);toast('Araç ekranı tam ekran değiştirildi')">⛶ AA Tam Ekran</button>` +
      `</div>`
    : '';
  showModal(
    `<h3>🔗 Canlı Senkronizasyon</h3>` +
    `<div class="sync-status-card">` +
      `<div style="font-size:13px;font-weight:800;color:${peerOnline ? '#6EE7B7' : 'var(--muted)'}">${peerOnline ? '● Bağlı' : '○ Bekleniyor'} • ${peerLabel}</div>` +
      `<div style="font-size:11.5px;color:var(--muted)">Araç Ekranı: <b style="color:var(--text)">${esc(aaScreen)}</b></div>` +
      `<div style="font-size:11px;color:var(--muted)">Radyo, TV, YouTube, YT Müzik ve OBD komutları araç ekranında otomatik çalışır; Ayarlar arka planda uygulanır.</div>` +
    `</div>` +
    `<div class="set-card" style="padding:10px 12px"><div class="set-row"><div><h4>Otomatik Senkronizasyon</h4><p>${autoOn ? 'Aktif — iki uygulama eşzamanlı çalışıyor' : 'Duraklatıldı — yalnızca bu cihazda çalışır'}</p></div><button class="tog${autoOn ? ' on' : ''}" onclick="toggleAaAutoSync()"></button></div></div>` +
    remoteBtns +
    `<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:4px"><button class="p-btn" onclick="closeModal()">Tamam</button></div>`
  );
}

async function toggleAaAutoSync() {
  const next = !cfgGet('aaAutoSync', true);
  if (typeof eSet === 'function') await eSet('aaAutoSync', next);
  updateSyncPillUi(st);
  toast(next ? 'Canlı AA senkronizasyonu açıldı ✓' : 'Canlı AA senkronizasyonu duraklatıldı');
  openSyncControlModal();
}

async function syncPrefsInBackground(newVer) {
  if (_prefsSyncing) return;
  _prefsSyncing = true;
  lastPrefsVersion = Number(newVer || lastPrefsVersion);
  try {
    const fresh = await (await fetch('/api/prefs/get')).json();
    if (!fresh) return;
    prefs = fresh;
    if (fresh.prefsVersion) lastPrefsVersion = Math.max(lastPrefsVersion, Number(fresh.prefsVersion));
    if (typeof refreshExtraFromPrefs === 'function') refreshExtraFromPrefs();
    const prevEngOn = !!(engCfg && engCfg.enabled);
    const prevEngProf = engCfg?.profile;
    loadGaugeConfigs(true);
    loadEngineSoundCfg(true);
    if (typeof applyRuntimeCfg === 'function') applyRuntimeCfg();
    applyExtraUiToggles();
    if (spOpen) {
      document.getElementById('spMapBg')?.classList.toggle('on', cfgGet('spMapAnim', false));
      renderGaugeFrame(spDemoRunning ? getDemoSample() : st);
    }
    if (!_isPhoneClient && engCfg) {
      if (engCfg.enabled && (!prevEngOn || engCfg.profile !== prevEngProf)) startEngineAudio(true);
      else if (!engCfg.enabled && prevEngOn) stopEngineAudio();
      else if (engNodes && engCtx && !activeVideoSource && st.activeMediaType !== 'tv') {
        try { engNodes.master.gain.setTargetAtTime(engCfg.vol / 100, engCtx.currentTime, 0.05); } catch (e) {}
      }
    }
    // Silent non-intrusive refresh of currently active screen ONLY (never navigates to Settings!)
    if (curView === 'home' && !dashEditMode) renderHome();
    else if (curView === 'nav') renderNavView();
    else if (curView === 'park') renderParkView();
    else if (curView === 'fav') renderFavView();
    else if (curView === 'short') renderShortcutsView();
    else if (curView === 'settings' && typeof renderSetBody === 'function') renderSetBody();
    updateClockAndGreet();
    updateSyncPillUi(st);
  } catch (e) {}
  finally { _prefsSyncing = false; }
}

function isEngineRunningForAuto(s) {
  const cur = s || st || {};
  return Number(cur.rpm || 0) >= 250;
}

function handleSyncEvent(ev) {
  if (!ev || !ev.kind) return;
  const p = ev.payload || {};
  const inKadran = !_isPhoneClient && !!spOpen && (isEngineRunningForAuto(st) || !!spDemoRunning);
  _inSyncApply = true;
  try {
    if (ev.kind === 'tv_play') {
      if (_isPhoneClient) {
        updateTvGridHighlight(p.id || '');
        return;
      }
      const cached = tvChannelsCache.find(c => c.id === p.id);
      const urls = (Array.isArray(p.urls) && p.urls.length) ? p.urls : (cached?.urls || (p.url ? [p.url] : null));
      const url = p.url || urls?.[0] || '';
      if (!url) return;
      if (p.audioOnly) {
        switchToAudioMedia('tv', p.id || 'tv', p.name || 'TV', 'Canlı TV (Ses)', p.logo || cached?.logo || '');
        return;
      }
      if (inKadran && !p.fullscreen) {
        // Kadran açıkken küçük ekran TV arka planda oynar, kadran kapanmaz
        playVideoInView('tv', p.id || 'tv', p.name || 'TV', url, p.logo || cached?.logo || '', urls, false);
        return;
      }
      if (isFullPlayerOpen()) {
        playVideoInView('tv', p.id || 'tv', p.name || 'TV', url, p.logo || cached?.logo || '', urls, !!p.fullscreen || !!document.querySelector('.video-stage.fs'));
      } else {
        closeSpeedo();
        closeModal();
        if (curView !== 'tv') goView('tv');
        setTimeout(() => {
          _inSyncApply = true;
          try { playVideoInView('tv', p.id || 'tv', p.name || 'TV', url, p.logo || cached?.logo || '', urls, !!p.fullscreen); }
          finally { _inSyncApply = false; }
        }, 80);
      }
    } else if (ev.kind === 'yt_play') {
      if (_isPhoneClient || (!p.url && !p.id)) return;
      const keepKadran = inKadran && !p.fullscreen;
      if (!keepKadran) {
        closeSpeedo();
        closeModal();
        closeFullPlayer();
      }
      if (!cfgGet('ytTurbo', false) && p.id && (window.AndroidHost?.openExternalWeb || window.AndroidHost?.openExternalWebBg)) {
        const watchUrl = `https://m.youtube.com/watch?v=${encodeURIComponent(p.id)}`;
        closeActiveVideo(false);
        window.onExtBgMedia({ active: true, type: 'yt', title: p.title || 'YouTube', sub: 'YouTube', playing: true, url: watchUrl, art: p.logo || '' }, true);
        if (st.radioPlaying) { st.radioPlaying = false; st.activeMediaType = 'none'; }
        if (keepKadran) {
          if (window.AndroidHost.openExternalWebBg) window.AndroidHost.openExternalWebBg(watchUrl);
        } else if (p.fullscreen && window.AndroidHost.openExternalWebFs) {
          window.AndroidHost.openExternalWebFs(watchUrl);
        } else if (window.AndroidHost.openExternalWeb) {
          window.AndroidHost.openExternalWeb(watchUrl);
        }
        return;
      }
      if (!p.url) return;
      if (keepKadran) {
        playVideoInView('yt', p.id || 'yt', p.title || 'YouTube', p.url, p.logo || '', null, false);
        return;
      }
      if (curView !== 'yt') goView('yt');
      setTimeout(() => {
        _inSyncApply = true;
        try { playVideoInView('yt', p.id || 'yt', p.title || 'YouTube', p.url, p.logo || '', null, !!p.fullscreen); }
        finally { _inSyncApply = false; }
      }, 80);
    } else if (ev.kind === 'local_video') {
      if (_isPhoneClient || !p.url) return;
      if (inKadran && !p.fullscreen) {
        playVideoInView('local', p.id || 'local', p.title || 'Video', p.url, '', null, false);
        return;
      }
      closeSpeedo();
      closeModal();
      closeFullPlayer();
      if (curView !== 'media') goView('media');
      setTimeout(() => {
        _inSyncApply = true;
        try { playVideoInView('local', p.id || 'local', p.title || 'Video', p.url, '', null, !!p.fullscreen); }
        finally { _inSyncApply = false; }
      }, 80);
    } else if (ev.kind === 'ext_url') {
      if (_isPhoneClient || !p.url) return;
      const eType = p.type || guessExtType(p.url);
      const eTitle = p.label || defaultExtLabel(eType);
      const keepKadran = inKadran && !p.fullscreen;
      closeActiveVideo(false);
      if (!keepKadran) {
        closeSpeedo();
        closeFullPlayer();
        closeModal();
      }
      if (st.radioPlaying || (st.activeMediaType && st.activeMediaType !== 'none')) {
        st.radioPlaying = false;
        st.activeMediaType = 'none';
      }
      window.onExtBgMedia({
        active: true,
        type: eType,
        title: eTitle,
        sub: defaultExtLabel(eType),
        playing: p.autoPlay !== false,
        url: p.url,
        art: p.art || ''
      }, true);
      setTxt('ldCat', eType === 'ytm' ? 'YT Music' : eType === 'yt' ? 'YouTube' : eType === 'spotify' ? 'Spotify' : 'Web');
      setTxt('ldTitle', eTitle);
      setTxt('ldSub', defaultExtLabel(eType));
      setTxt('ldPlay', p.autoPlay !== false ? '⏸' : '▶');
      if (keepKadran) {
        if (window.AndroidHost?.openExternalWebBg) window.AndroidHost.openExternalWebBg(p.url);
      } else if (p.fullscreen && window.AndroidHost?.openExternalWebFs) {
        window.AndroidHost.openExternalWebFs(p.url);
      } else if (window.AndroidHost?.openExternalWeb) {
        window.AndroidHost.openExternalWeb(p.url);
      } else {
        window.location.href = p.url;
      }
    } else if (ev.kind === 'ext_fs') {
      if (_isPhoneClient) return;
      if (p.on) {
        if (!p.url) return;
        const eType = p.type || guessExtType(p.url);
        const eTitle = p.label || defaultExtLabel(eType);
        closeActiveVideo(false);
        closeSpeedo();
        closeFullPlayer();
        closeModal();
        window.onExtBgMedia({
          active: true,
          type: eType,
          title: eTitle,
          sub: defaultExtLabel(eType),
          playing: true,
          url: p.url
        }, true);
        if (window.AndroidHost?.openExternalWebFs) window.AndroidHost.openExternalWebFs(p.url);
        else if (window.AndroidHost?.openExternalWeb) window.AndroidHost.openExternalWeb(p.url);
      } else {
        try { window.AndroidHost?.extMediaControl?.('exit_fs'); } catch (e) {}
      }
    } else if (ev.kind === 'volume') {
      if (!_isPhoneClient && p.pct !== undefined && p.pct !== null) {
        applyRemoteVolume(p.pct);
      }
    } else if (ev.kind === 'return_cockpit') {
      if (_isPhoneClient) return;
      if (inKadran && !p.force) return;
      if (p.goHome) window.kralGoHomeFromHost();
    } else if (ev.kind === 'media_stop') {
      if (p.stopExt) {
        try { window.AndroidHost?.stopExtBgMedia?.(); } catch (e) {}
        extBgMedia = { active: false };
      }
      closeActiveVideo(false);
      closeFullPlayer();
    } else if (ev.kind === 'ext_media_cmd') {
      if (!_isPhoneClient && p.cmd) {
        if (p.byVoice) {
          if (p.cmd === 'pause') {
            if (extBgMedia && extBgMedia.active && extBgMedia.playing) {
              window._voicePausedExt = true;
              try { window.AndroidHost?.extMediaControl?.('pause'); } catch (e) {}
            }
          } else if (p.cmd === 'play') {
            if (window._voicePausedExt) {
              window._voicePausedExt = false;
              try { window.AndroidHost?.extMediaControl?.('play'); } catch (e) {}
            }
          }
        } else {
          window._voicePausedExt = false;
          try { window.AndroidHost?.extMediaControl?.(p.cmd); } catch (e) {}
        }
      }
    } else if (ev.kind === 'video_cmd') {
      const act = p.action || '';
      if (act === 'close_local' || act === 'close') {
        window._voicePausedVideo = false;
        closeActiveVideo(false);
        if (act === 'close' && isFullPlayerOpen()) closeFullPlayer();
      } else if (act === 'pause') {
        const v = document.getElementById('kralVid');
        window._suppressVidEmit = true;
        setTimeout(() => { window._suppressVidEmit = false; }, 180);
        if (p.byVoice) {
          if (v && !v.paused && !videoUserPaused) {
            window._voicePausedVideo = true;
            v.pause();
          }
        } else {
          window._voicePausedVideo = false;
          videoUserPaused = true;
          v?.pause();
        }
        syncVideoPlayUi();
      } else if (act === 'play') {
        const v = document.getElementById('kralVid');
        window._suppressVidEmit = true;
        setTimeout(() => { window._suppressVidEmit = false; }, 180);
        if (p.byVoice) {
          if (window._voicePausedVideo) {
            window._voicePausedVideo = false;
            if (v && !videoUserPaused) v.play?.()?.catch?.(() => {});
          }
        } else {
          window._voicePausedVideo = false;
          videoUserPaused = false;
          v?.play?.()?.catch?.(() => {});
        }
        syncVideoPlayUi();
      } else if (act === 'fs_on') {
        if (inKadran && activeVideoSource) {
          closeSpeedo();
          closeModal();
          const wantView = activeVideoSource.type === 'local' ? 'media' : activeVideoSource.type;
          if (curView !== wantView) goView(wantView);
          attachActiveVideoToCurrentSlot();
          setTimeout(() => setVideoFullscreen(true), 60);
        } else {
          setVideoFullscreen(true);
        }
      } else if (act === 'fs_off') {
        setVideoFullscreen(false);
      } else if (act === 'fs_toggle') {
        if (!inKadran) toggleVideoFullscreen();
      } else if (act === 'audio_only') {
        closeActiveVideo(false);
      } else if (act === 'seek') {
        const v = document.getElementById('kralVid');
        if (v) v.currentTime = Math.max(0, v.currentTime + Number(p.sec || 0));
      }
    } else if (ev.kind === 'obd_cmd') {
      const act = p.action || '';
      if (act === 'open_getz') {
        if (inKadran) return;
        closeSpeedo();
        closeFullPlayer();
        closeModal();
        if (curView !== 'getz') goView('getz');
        if (p.toast) toast(p.toast);
      } else if (act === 'open_speedo') {
        closeModal();
        closeFullPlayer();
        if (typeof p.mode === 'number') spMode = ((p.mode % 6) + 6) % 6;
        openSpeedo();
        if (p.zen === false) setSpeedoHud(true);
      } else if (act === 'close_speedo') {
        closeSpeedo();
      } else if (act === 'speedo_mode') {
        if (!spOpen) openSpeedo();
        if (typeof p.mode === 'number') setSpeedoMode(p.mode);
      } else if (act === 'speedo_zen') {
        if (!spOpen) openSpeedo();
        setSpeedoHud(!p.zen);
      } else if (act === 'speedo_demo') {
        if (!spOpen) openSpeedo();
        if (!!p.on !== spDemoRunning) toggleGaugeDemo();
      } else if (act === 'reset_trip') {
        resetTripStats();
      } else if (act === 'eng_rev') {
        if (p.active) startRevTest();
        else stopRevTest();
      } else if (act === 'toast' && p.msg) {
        toast(p.msg);
      }
    }
  } finally {
    _inSyncApply = false;
  }
}

async function pollState() {
  try {
    const url = `/api/state?client=${encodeURIComponent(CLIENT_ID)}&since=${encodeURIComponent(lastSyncSeq)}&url=${encodeURIComponent(location.href)}`;
    const s = await (await fetch(url)).json();
    st = s;
    await applyLiveState(s);
  } catch (e) {}
}

function calcInstantConsumption(s) {
  const spd = Number(s.speed || 0), rpm = Number(s.rpm || 0), maf = Number(s.mafGs || 0), rail = Number(s.railBar || 0);
  if (rpm < 250) return 0;
  const loadFactor = Math.min(1.0, Math.max(0.12, (rail - 220) / 1100));
  const lph = maf > 1 ? Math.max(0.5, maf * 0.042 * (0.55 + loadFactor)) : (0.6 + (rpm / 4500) * 4.5);
  return spd < 5 ? Number(lph.toFixed(1)) : Number(Math.min(18.0, Math.max(2.6, (lph * 100) / spd)).toFixed(1));
}

function isAiErrorMsg(s) {
  if (s.voiceState === 'error') return true;
  const txt = ((s.lastAiReply || '') + ' ' + (s.lastTranscript || '')).toLowerCase();
  return /hata|izin yok|izni bekleniyor|indirilemedi|yüklenemedi|açılamadı|girilmemiş|kontrol edin|bağlanamadı|bulunamadı|başarısız|sorun/.test(txt);
}
function dismissAiBar() { aiDismissedKey = lastAiKey || '__manual__'; document.getElementById('aiBar')?.classList.remove('show'); }
async function ackServerAction() { try { await fetch('/api/action/ack'); } catch (e) {} }

function setVideoFullscreen(on) {
  const stage = document.querySelector('.video-stage'), vid = document.getElementById('kralVid');
  if (!stage) return false;
  stage.classList.toggle('fs', !!on);
  const btn = stage.querySelector('.fs-btn'); if (btn) btn.textContent = on ? '🗗 Küçült' : '⛶ Tam Ekran';
  if (on) { try { vid?.requestFullscreen?.()?.catch?.(() => {}); } catch (e) {} }
  else { try { if (document.fullscreenElement) document.exitFullscreen?.(); } catch (e) {} }
  if (_isPhoneClient && !_inSyncApply) emitSync('video_cmd', { action: on ? 'fs_on' : 'fs_off' });
  return true;
}
function toggleVideoFullscreen() { const stage = document.querySelector('.video-stage'); if (stage) setVideoFullscreen(!stage.classList.contains('fs')); }

function togglePhoneVideoMute() {
  const vid = document.getElementById('kralVid');
  if (!vid) return;
  phoneVideoMutedForAa = !vid.muted;
  vid.muted = phoneVideoMutedForAa;
  const btn = document.getElementById('vidAaMuteBtn');
  if (btn) {
    btn.textContent = vid.muted ? '🔇 Araçta Çalıyor' : '🔊 Tel Sesi Açık';
    btn.classList.toggle('aa-live', vid.muted);
  }
  toast(vid.muted ? 'Telefon sessize alındı (ses araçta)' : 'Telefon sesi açıldı');
}

function runUiCmd(cmd) {
  if (!cmd) return;
  if (cmd === 'video_fullscreen') { window._wantVideoFullscreenUntil = Date.now() + 6000; setVideoFullscreen(true); return; }
  if (cmd === 'video_exit_fullscreen') { window._wantVideoFullscreenUntil = 0; setVideoFullscreen(false); return; }
  if (cmd === 'video_pause') { videoUserPaused = true; document.getElementById('kralVid')?.pause(); syncVideoPlayUi(); return; }
  if (cmd === 'video_play') { videoUserPaused = false; document.getElementById('kralVid')?.play?.()?.catch?.(() => {}); syncVideoPlayUi(); return; }
  if (cmd === 'tv_audio_only') { switchTvAudioOnly(); return; }
  if (cmd === 'close_video') {
    if (extBgMedia && extBgMedia.active) {
      try { window.AndroidHost?.stopExtBgMedia?.(); } catch (e) {}
      extBgMedia = { active: false };
    }
    closeActiveVideo(true);
    return;
  }
  if (cmd === 'close_app') {
    try { window.AndroidHost?.stopExtBgMedia?.(); } catch (e) {}
    extBgMedia = { active: false };
    closeActiveVideo(true);
    closeSpeedo();
    closeFullPlayer();
    closeModal();
    setVideoFullscreen(false);
    goView('home');
    if (_isPhoneClient && !_inSyncApply) {
      emitSync('media_stop', { stopExt: true }, 'aa');
      emitSync('return_cockpit', { goHome: true }, 'aa');
    }
    if (window._resetIdleToSpeedo) window._resetIdleToSpeedo();
    return;
  }
  if (cmd.startsWith('ext_')) {
    const ec = cmd.slice(4);
    try { window.AndroidHost?.extMediaControl?.(ec); } catch (e) {}
    return;
  }
  if (cmd === 'open_speedo') { try { window.AndroidHost?.hideExtToBg?.(); } catch (e) {} closeModal(); closeFullPlayer(); openSpeedo(); return; }
  if (cmd === 'close_speedo') { closeSpeedo(); return; }
  if (cmd === 'speedo_next') { if (!spOpen) openSpeedo(); stepSpeedoMode(1); return; }
  if (cmd === 'speedo_prev') { if (!spOpen) openSpeedo(); stepSpeedoMode(-1); return; }
  if (cmd === 'speedo_demo') { if (!spOpen) openSpeedo(); if (!spDemoRunning) toggleGaugeDemo(); return; }
  if (cmd.startsWith('speedo_mode:')) { const m = parseInt(cmd.split(':')[1], 10); if (!spOpen) openSpeedo(); if (!isNaN(m)) setSpeedoMode(m); return; }
  if (cmd === 'fav_add_current') { toggleCurrentFav(); return; }
  if (cmd === 'go_home') {
    try { window.AndroidHost?.hideExtToBg?.(); } catch (e) {}
    closeSpeedo(); closeFullPlayer(); closeModal(); setVideoFullscreen(false); goView('home');
    if (window._resetIdleToSpeedo) window._resetIdleToSpeedo();
    return;
  }
  if (cmd === 'go_back') {
    try { window.AndroidHost?.hideExtToBg?.(); } catch (e) {}
    window.kokpitBack();
    if (window._resetIdleToSpeedo) window._resetIdleToSpeedo();
    return;
  }
  if (cmd.startsWith('go:')) { try { window.AndroidHost?.hideExtToBg?.(); } catch (e) {} closeSpeedo(); closeFullPlayer(); closeModal(); openDashItem(cmd.slice(3)); if (window._resetIdleToSpeedo) window._resetIdleToSpeedo(); return; }
  if (cmd.startsWith('open_platform:')) { closeSpeedo(); closeFullPlayer(); closeModal(); openDashItem(cmd.slice(14)); if (window._resetIdleToSpeedo) window._resetIdleToSpeedo(); }
}

async function applyLiveState(s) {
  applyExtraUiToggles(); updateClockAndGreet();
  const vState = s.voiceState || 'idle';
  const preparing = vState === 'preparing';
  const listening = vState === 'listening' || vState === 'processing' || preparing;
  document.getElementById('btnMic')?.classList.toggle('listening', listening);
  document.getElementById('railMic')?.classList.toggle('listening', listening);

  // Sesli komut başladığında veya bittiğinde 1 dakikalık kadran sayacını sıfırla
  if (listening) {
    if (window._resetIdleToSpeedo) window._resetIdleToSpeedo();
  } else if (_prevVoiceState !== 'idle' && vState === 'idle') {
    if (window._resetIdleToSpeedo) window._resetIdleToSpeedo();
  }
  _prevVoiceState = vState;

  const aiBar = document.getElementById('aiBar');
  if (aiBar) {
    aiBar.onclick = dismissAiBar; aiBar.style.cursor = 'pointer';
    const err = isAiErrorMsg(s);
    const curKey = `${vState}|${err ? 'E' : 'I'}|${s.lastTranscript || ''}|${s.lastAiReply || ''}`;
    if (curKey !== lastAiKey) { lastAiKey = curKey; if (listening || err) aiDismissedKey = ''; }
    if ((listening || err) && aiDismissedKey !== curKey) {
      const txt = preparing
        ? '⏳ Mikrofon hazırlanıyor, sinyal gelince konuşun...'
        : vState === 'listening'
          ? `🎤 ${s.lastTranscript && s.lastTranscript !== 'KRAL dinliyor...' ? s.lastTranscript : 'Şimdi konuşun...'}`
          : vState === 'processing'
            ? `⚡ ${s.lastTranscript ? '"' + s.lastTranscript + '" işleniyor...' : 'Komut işleniyor...'}`
            : `⚠️ ${s.lastAiReply || s.lastTranscript || 'Sesli asistan hatası'}`;
      aiBar.style.borderColor = err && !listening ? '#EF4444' : vState === 'listening' ? '#10B981' : '';
      aiBar.style.background = err && !listening ? 'rgba(220, 38, 38, 0.25)' : vState === 'listening' ? 'rgba(16, 185, 129, 0.22)' : '';
      aiBar.style.color = err && !listening ? '#FECACA' : vState === 'listening' ? '#D1FAE5' : '';
      aiBar.innerHTML = `<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(txt)}</span><span style="font-size:12px;opacity:0.75;flex-shrink:0">✕</span>`;
      aiBar.classList.add('show');
    } else aiBar.classList.remove('show');
  }

  const ab = document.getElementById('alertBar');
  if (ab) { if (s.alerts && s.alerts.length) { ab.innerHTML = '⚠️ ' + esc(s.alerts.join(' • ')); ab.classList.add('show'); } else ab.classList.remove('show'); }

  const cityTxt = s.city || 'Konum alınıyor...';
  setTxt('wCity', `📍 ${cityTxt}`);
  setTxt('wTemp', (s.weatherTemp || '--') + '°');
  setTxt('wDesc', s.weatherDesc || 'Güncelleniyor');
  setTxt('wFeels', (s.weatherFeels && s.weatherFeels !== '--' ? s.weatherFeels : '--') + '°');
  setTxt('wHum', s.weatherHumidity && s.weatherHumidity !== '--' ? `%${s.weatherHumidity}` : '--%');
  setTxt('wWind', s.weatherWind && s.weatherWind !== '--' ? `${s.weatherWind} km/s` : '-- km/s');
  const wIco = document.getElementById('wIco');
  if (wIco) { const wc = Number(s.weatherCode || 0); wIco.textContent = wc === 0 ? '☀️' : wc <= 3 ? '⛅' : wc <= 48 ? '🌫️' : wc <= 67 ? '🌧️' : wc <= 77 ? '❄️' : '⛈️'; }

  if (activeVideoSource && (Date.now() - activeVideoStartedAt > 1800)) {
    const bType = s.activeMediaType || 'none';
    if ((activeVideoSource.type === 'tv' && bType !== 'tv') || (activeVideoSource.type !== 'tv' && bType === 'radio')) {
      closeActiveVideo(false);
    }
  }

  // Shared Phone <-> AA external media telemetry (no radio stop loop)
  if (s.extMedia && typeof s.extMedia === 'object') {
    const srvTs = Number(s.extMediaTs || 0);
    const localActive = !!(extBgMedia && extBgMedia.active);
    const srvActive = !!s.extMedia.active;
    if (srvActive && (!localActive || srvTs > _localExtMediaTs)) {
      _localExtMediaTs = srvTs;
      extBgMedia = {
        active: true,
        type: s.extMedia.type || guessExtType(s.extMedia.url),
        title: s.extMedia.title || defaultExtLabel(s.extMedia.type || guessExtType(s.extMedia.url)),
        sub: s.extMedia.sub || '',
        playing: !!s.extMedia.playing,
        url: s.extMedia.url || '',
        art: s.extMedia.art || ''
      };
    } else if (!srvActive && localActive && srvTs > _localExtMediaTs && Date.now() >= _extBgHoldUntil) {
      _localExtMediaTs = srvTs;
      extBgMedia = { active: false };
    }
  }
  if (!_isPhoneClient && !_volInitApplied && s.volumePct !== undefined && s.volumePct !== null) {
    _volInitApplied = true;
    applyRemoteVolume(s.volumePct);
  }

  const mi = getEffectiveMediaInfo(s);
  const hasMedia = mi.hasMedia;
  const title = mi.title;
  const isPlayingNow = mi.playing;
  const sub = mi.sub;

  const hmb = document.getElementById('hdrMediaBar');
  if (hmb) {
    hmb.classList.toggle('show', !!hasMedia); setTxt('hdrMediaTitle', title); setTxt('hdrPlayBtn', isPlayingNow ? '⏸' : '▶');
    const hw = document.getElementById('hdrAudioWave'); if (hw) { hw.style.display = cfgGet('hdrWave', true) ? 'flex' : 'none'; hw.classList.toggle('paused', !isPlayingNow); }
  }
  const showHdrInfo = cfgGet('hdrInfo', true);
  const gb = document.getElementById('greetTxt'); if (gb) gb.style.display = showHdrInfo ? '' : 'none';
  const ct = document.getElementById('clockTxt'); if (ct) ct.style.display = showHdrInfo ? '' : 'none';

  const effMediaType = mi.type;
  const catLbl = mi.catLbl;
  setTxt('ldCat', catLbl); setTxt('ldTitle', title); setTxt('ldSub', sub); setTxt('ldPlay', isPlayingNow ? '⏸' : '▶');
  setTxt('mbTitle', title); setTxt('mbSub', sub); setTxt('mbPlay', isPlayingNow ? '⏸' : '▶');
  setTxt('fpTitle', title); setTxt('fpSub', sub); setTxt('fpPlay', isPlayingNow ? '⏸' : '▶');
  setTxt('fpStatus', isPlayingNow ? (mi.source === 'ext' ? '● ARKA PLAN' : '● CANLI') : 'DURAKLATILDI');

  const fpEl = document.getElementById('fullPlayer');
  if (fpEl) fpEl.classList.toggle('is-tv-audio', !activeVideoSource && s.activeMediaType === 'tv' && mi.source !== 'ext');

  const curType = effMediaType === 'tv' ? 'tv' : (s.activeRadioId && s.activeRadioId.startsWith('rb_') ? 'radio_url' : (effMediaType || 'radio'));
  const curId = activeVideoSource?.id || s.activeRadioId;
  const curIsFav = mi.source !== 'ext' && !!(curId && (isFav(curType, curId) || isFav('radio', curId) || isFav('radio_url', curId)));
  const ldFav = document.getElementById('ldFav'); if (ldFav) { ldFav.textContent = curIsFav ? '♥' : '♡'; ldFav.classList.toggle('on', curIsFav); }
  const fpFav = document.getElementById('fpFav'); if (fpFav) fpFav.textContent = curIsFav ? '♥ Favorilerden çıkar' : '♡ Favorilere ekle';

  restoreStaticArtIfNeeded(s);
  document.getElementById('miniBar')?.classList.toggle('has-media', !!hasMedia);

  const nowMs = Date.now(), dtSec = Math.min(2.5, Math.max(0.1, (nowMs - tripStats.lastMs) / 1000)); tripStats.lastMs = nowMs;
  const spd = Number(s.speed || 0);
  if (spd > 1) {
    tripStats.sec += dtSec; const dKm = (spd * dtSec) / 3600; tripStats.distKm += dKm;
    tripStats.fuelL += (calcInstantConsumption(s) * dKm) / 100;
    if (spd > tripStats.maxSpd) tripStats.maxSpd = spd;
  }

  if (prefs.hideVideoSpeed && spd >= 20 && activeVideoSource) {
    if (activeVideoSource.type === 'tv') {
      const src = activeVideoSource; closeActiveVideo(false);
      fetch(`/api/tv/play?id=${encodeURIComponent(src.id)}&name=${encodeURIComponent(src.title)}&url=${encodeURIComponent(src.url)}&logo=${encodeURIComponent(src.logo || '')}&audioOnly=1`);
      toast('20 km/s üstü: TV ses moduna alındı 🔊');
    } else if (activeVideoSource.type === 'yt') { closeActiveVideo(false); toast('20 km/s üstü: Video güvenlik için kapatıldı'); }
  }

  // Sesli asistan komutları kadranda veya dış uygulamada (YouTube/TOD) olsa dahi ANINDA hedef menüye gider!
  if (s.pendingActionId && s.pendingActionId !== lastPendingActionId) {
    lastPendingActionId = s.pendingActionId; localStorage.setItem('kral_ack_pending', String(s.pendingActionId));
    await ackServerAction();
    closeSpeedo();
    closeFullPlayer();
    closeModal();
    if (s.pendingUrl) {
      openExternalSite(s.pendingUrl);
    } else if (s.pendingTab !== undefined && s.pendingTab !== null) {
      const map = { 0: 'home', 1: 'getz', 2: 'tv', 3: 'yt', 4: 'radio', 5: 'media', 6: 'ytm', 7: 'web', 8: 'nav', 9: 'park', 10: 'settings' };
      const target = map[s.pendingTab];
      if (target && target !== 'yt' && target !== 'ytm') {
        try { window.AndroidHost?.hideExtToBg?.(); } catch (e) {}
      }
      if (target) openDashItem(target);
    }
    if (window._resetIdleToSpeedo) window._resetIdleToSpeedo();
  }
  if (s.pendingUiCmdId && s.pendingUiCmdId !== lastUiCmdId) {
    lastUiCmdId = s.pendingUiCmdId; localStorage.setItem('kral_ack_uicmd', String(s.pendingUiCmdId));
    ackServerAction();
    runUiCmd(s.pendingUiCmd);
    if (window._resetIdleToSpeedo) window._resetIdleToSpeedo();
  }
  if (s.ytPlayActionId && s.ytPlayActionId !== lastYtActionId) {
    lastYtActionId = s.ytPlayActionId; localStorage.setItem('kral_ack_yt', String(s.ytPlayActionId)); ackServerAction();
    try { window.AndroidHost?.stopExtBgMedia?.(); } catch (e) {}
    closeSpeedo();
    closeFullPlayer();
    closeModal();
    if (!cfgGet('ytTurbo', false) && s.ytPlayVideoId && window.AndroidHost?.openExternalWeb) {
      const watchUrl = `https://m.youtube.com/watch?v=${encodeURIComponent(s.ytPlayVideoId)}`;
      closeActiveVideo(false);
      window.onExtBgMedia({ active: true, type: 'yt', title: s.ytPlayTitle || 'YouTube', sub: 'YouTube', playing: true, url: watchUrl }, true);
      window.AndroidHost.openExternalWeb(watchUrl);
    } else {
      goView('yt');
      setTimeout(() => playVideoInView('yt', s.ytPlayVideoId, s.ytPlayTitle, s.ytPlayVideoUrl, '', null, false), 120);
    }
  }
  if (s.ytCloseActionId && s.ytCloseActionId !== lastYtCloseId) {
    lastYtCloseId = s.ytCloseActionId; localStorage.setItem('kral_ack_yt_close', String(s.ytCloseActionId)); ackServerAction();
    try { window.AndroidHost?.stopExtBgMedia?.(); } catch (e) {}
    extBgMedia = { active: false };
    closeActiveVideo(false);
  }
  if (s.tvPlayActionId && s.tvPlayActionId !== lastTvActionId) {
    lastTvActionId = s.tvPlayActionId; localStorage.setItem('kral_ack_tv', String(s.tvPlayActionId)); ackServerAction();
    try { window.AndroidHost?.stopExtBgMedia?.(); } catch (e) {}
    extBgMedia = { active: false };
    const cached = tvChannelsCache.find(c => c.id === s.tvPlayId);
    const urls = s.tvPlayUrls || cached?.urls || null;
    if (isFullPlayerOpen()) {
      playVideoInView('tv', s.tvPlayId, s.tvPlayName, s.tvPlayUrl, s.tvPlayLogo || cached?.logo || '', urls, !!document.querySelector('.video-stage.fs'));
    } else {
      closeSpeedo();
      closeModal();
      const wasFs = !!document.querySelector('.video-stage.fs');
      const startFs = curView !== 'tv' ? true : wasFs;
      if (startFs) window._wantVideoFullscreenUntil = Date.now() + 8000;
      if (curView !== 'tv') goView('tv');
      setTimeout(() => playVideoInView('tv', s.tvPlayId, s.tvPlayName, s.tvPlayUrl, s.tvPlayLogo || cached?.logo || '', urls, startFs), 120);
    }
  }

  // Live Phone <-> Android Auto Sync: Presence, Silent Background Settings, and Event Stream
  updateSyncPillUi(s);
  const aaNow = !!s.aaConnected;
  if (_isPhoneClient && aaNow && !_prevAaConnected && activeVideoSource && cfgGet('aaAutoSync', true)) {
    const vid = document.getElementById('kralVid');
    if (vid && !vid.muted) {
      vid.muted = true;
      phoneVideoMutedForAa = true;
      const mb = document.getElementById('vidAaMuteBtn');
      if (mb) { mb.textContent = '🔇 Araçta Çalıyor'; mb.classList.add('aa-live'); }
      toast('🚗 Android Auto bağlandı — telefon sesi kısıldı');
    }
  } else if (_isPhoneClient && !aaNow && _prevAaConnected && phoneVideoMutedForAa) {
    const vid = document.getElementById('kralVid');
    phoneVideoMutedForAa = false;
    if (vid) vid.muted = false;
    const mb = document.getElementById('vidAaMuteBtn');
    if (mb) { mb.textContent = '🔊 Tel Sesi Açık'; mb.classList.remove('aa-live'); }
    toast('Android Auto ayrıldı — telefon sesi açıldı');
  }
  if (_isPhoneClient && !aaNow && _prevAaConnected && engCfg && engCfg.enabled && typeof reviveEngineAudio === 'function') {
    reviveEngineAudio('aa_disconnect');
  }
  _prevAaConnected = aaNow;

  if (s.prefsVersion) {
    const srvVer = Number(s.prefsVersion);
    if (lastPrefsVersion === 0) lastPrefsVersion = srvVer;
    else if (srvVer !== lastPrefsVersion && !_prefsSyncing) syncPrefsInBackground(srvVer);
  }

  if (lastSyncSeq < 0) {
    lastSyncSeq = Number(s.syncSeq || 0);
  } else {
    const evs = Array.isArray(s.syncEvents) ? s.syncEvents : [];
    for (const ev of evs) {
      if (ev.seq && ev.seq > lastSyncSeq) lastSyncSeq = ev.seq;
      handleSyncEvent(ev);
    }
    if (s.syncSeq && Number(s.syncSeq) > lastSyncSeq) lastSyncSeq = Number(s.syncSeq);
  }

  syncLiveObdTarget(s);
  if (engCfg && engCfg.enabled && !spDemoRunning && !engRevActive && Number(s.rpm || 0) >= 250) feedEngineSample(s);
  if (curView === 'getz') updateGetzLive(s);
  if (curView === 'park') updateParkLive(s);
  if (!_isPhoneClient && spOpen && window._spAutoOpened && !spDemoRunning && !engRevActive) {
    if (!isEngineRunningForAuto(s)) {
      if (!window._spEngineOffSinceMs) window._spEngineOffSinceMs = Date.now();
      else if (Date.now() - window._spEngineOffSinceMs >= 5000) {
        window._spEngineOffSinceMs = 0;
        closeSpeedo();
      }
    } else {
      window._spEngineOffSinceMs = 0;
    }
  } else {
    window._spEngineOffSinceMs = 0;
  }
  if (spOpen && !spDemoRunning && !engRevActive && !(engCfg?.enabled && engCurRpm > 890 && Number(s.rpm || 0) < 250)) {
    _liveGaugeDirty = true;
    ensureLiveGaugeRaf();
    ensureFastObdLoop();
  }
}

function goView(v) {
  if (typeof stopKeyTest === 'function') stopKeyTest();
  parkVideoStageIfInViewBox();
  curView = v;
  try { sessionStorage.setItem('kral_cur_view', v); } catch (e) {}
  applyExtraUiToggles();
  const vb = document.getElementById('viewBox');
  if (vb) vb.classList.toggle('tv-mode', v === 'tv');
  document.body.classList.toggle('in-tv-view', v === 'tv');
  const titles = {
    home: 'Ana ekran', getz: 'Hyundai Getz', tv: 'Canlı TV', yt: 'YouTube', ytm: 'YouTube Music',
    radio: 'Radyo', media: 'Telefon Medyası', web: 'Web Tarayıcı', nav: 'Yol Tarifi', park: 'Arabam Nerede?',
    dashcam: 'Araç Kamerası', fav: 'Favoriler', short: 'Kısayollar', phone_apps: 'Telefon Uygulamaları', mirror: 'Ekran Yansıtma', settings: 'Ayarlar'
  };
  setTxt('botTitle', titles[v] || 'KRAL');
  const map = {
    home: renderHome, getz: renderGetz, tv: renderTvView, radio: renderRadioView,
    yt: () => renderYtView(false), ytm: () => renderYtView(true), media: renderMediaView,
    web: renderWebView, nav: renderNavView, park: renderParkView, dashcam: renderDashcamView, fav: renderFavView,
    short: renderShortcutsView, phone_apps: renderPhoneAppsView, mirror: renderMirrorView,
    settings: () => typeof renderSettings === 'function' && renderSettings()
  };
  map[v]?.();
  if (activeVideoSource) attachActiveVideoToCurrentSlot();
  if (v === 'getz') ensureFastObdLoop();
  if (_isPhoneClient && !_inSyncApply && v === 'getz') {
    emitSync('obd_cmd', { action: 'open_getz' });
  }
}
function openSettings(sec) { curSetTab = sec || 'menu'; try { sessionStorage.setItem('kral_cur_set_tab', curSetTab); } catch (e) {} goView('settings'); }

function getDashLayout() {
  const order = jParse(prefs.dashOrder || '[]', []), hiddenRaw = jParse(prefs.dashHidden || '[]', DEFAULT_HIDDEN);
  const hidden = Array.isArray(hiddenRaw) ? hiddenRaw : DEFAULT_HIDDEN, allIds = DASH_DEFS.map(d => d.id);
  return { sorted: [...order.filter(id => allIds.includes(id)), ...allIds.filter(id => !order.includes(id))], hidden };
}

function brandLogoHtml(id) {
  switch (id) {
    case 'yt':
      return `<svg class="brand-svg" viewBox="0 0 48 48" aria-label="YouTube"><rect x="3" y="10" width="42" height="28" rx="8.5" fill="#FF0000"/><polygon points="20,17.5 32.5,24 20,30.5" fill="#FFFFFF"/></svg>`;
    case 'ytm':
      return `<svg class="brand-svg" viewBox="0 0 48 48" aria-label="YouTube Music"><circle cx="24" cy="24" r="21" fill="#FF0000"/><circle cx="24" cy="24" r="13.2" fill="none" stroke="#FFFFFF" stroke-width="2.1"/><polygon points="20.4,17.8 31.4,24 20.4,30.2" fill="#FFFFFF"/></svg>`;
    case 'tod':
      return `<img src="/tod-logo.png" alt="TOD" class="tod-logo-img">`;
    case 'google':
      return `<svg class="brand-svg" viewBox="0 0 48 48" aria-label="Google"><path fill="#EA4335" d="M24 9.5c3.54 0 6.72 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24.0 24.0 0 0 0 0 21.56l7.98-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
    case 'netflix':
      return `<svg class="brand-svg" viewBox="0 0 48 48" aria-label="Netflix"><rect width="48" height="48" rx="10" fill="#141414"/><path d="M13 8h6.4l9.2 21.8V8H35v32h-6.2L19.4 18V40H13V8z" fill="#E50914"/><path d="M13 8h6.4L35 40h-6.2L13 8z" fill="#FF1E2D" opacity="0.28"/></svg>`;
    case 'prime':
      return `<svg class="brand-svg wide" viewBox="0 0 88 44" aria-label="Prime Video"><text x="44" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Arial,sans-serif" font-weight="800" font-size="19" letter-spacing="-0.4">prime</text><path d="M14 29c18 11 42 11 60 0" fill="none" stroke="#00A8E1" stroke-width="3.6" stroke-linecap="round"/><path d="M68 25l7.5 3.6-2.4 7.8" fill="none" stroke="#00A8E1" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    case 'disney':
      return `<svg class="brand-svg wide" viewBox="0 0 88 44" aria-label="Disney+"><path d="M10 21C24 6 58 6 70 22" fill="none" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round"/><text x="38" y="34" text-anchor="middle" fill="#FFFFFF" font-family="Georgia,serif" font-weight="700" font-size="20">D</text><text x="64" y="33" text-anchor="middle" fill="#38BDF8" font-family="Arial,sans-serif" font-weight="900" font-size="24">+</text></svg>`;
    case 'tabii':
      return `<svg class="brand-svg wide" viewBox="0 0 88 40" aria-label="tabii"><text x="44" y="28" text-anchor="middle" fill="#00DC82" font-family="Arial,sans-serif" font-weight="900" font-size="26" letter-spacing="-0.8">tabii</text></svg>`;
    case 'spotify':
      return `<svg class="brand-svg" viewBox="0 0 48 48" aria-label="Spotify"><circle cx="24" cy="24" r="21" fill="#1DB954"/><path d="M13 18.5c8.4-2.4 17.6-1.9 24.4 2" fill="none" stroke="#09100C" stroke-width="3.2" stroke-linecap="round"/><path d="M14.8 25c6.8-1.9 14.3-1.5 19.9 1.7" fill="none" stroke="#09100C" stroke-width="2.7" stroke-linecap="round"/><path d="M16.6 31c5.2-1.4 11-1.1 15.5 1.3" fill="none" stroke="#09100C" stroke-width="2.3" stroke-linecap="round"/></svg>`;
    case 'exxen':
      return `<svg class="brand-svg wide" viewBox="0 0 88 40" aria-label="Exxen"><rect x="4" y="6" width="80" height="28" rx="7" fill="#FACC15"/><text x="44" y="27" text-anchor="middle" fill="#0A0A0A" font-family="Arial,sans-serif" font-weight="900" font-size="18" letter-spacing="1.2">EXXEN</text></svg>`;
    case 'gain':
      return `<svg class="brand-svg wide" viewBox="0 0 88 40" aria-label="GAİN"><text x="44" y="28" text-anchor="middle" fill="#F43F5E" font-family="Arial,sans-serif" font-weight="900" font-size="24" letter-spacing="1.8">GAİN</text></svg>`;
    default:
      return '';
  }
}

function renderHome() {
  const box = document.getElementById('viewBox'); if (!box) return;
  const { sorted, hidden } = getDashLayout();
  const syncMeta = getSyncCardMeta(st);
  const banner = dashEditMode
    ? `<div class="dash-edit-banner"><span>✋ Kartları sürükleyip sıralayın • Aktif/Pasif yapın</span><button class="p-btn" style="padding:6px 12px;font-size:12px" onclick="toggleEditDash(false)">✓ Bitti</button></div>`
    : '';
  const cards = sorted.filter(id => dashEditMode || !hidden.includes(id)).map(id => {
    const d = DASH_DEFS.find(x => x.id === id); if (!d) return '';
    const isHidden = hidden.includes(id);
    let sub = d.sub;
    if (id === 'radio' && st.radioPlaying && st.activeMediaType === 'radio') sub = st.activeRadioName;
    if (id === 'park' && st.parkSaved) sub = st.parkDistM >= 0 ? (st.parkDistM >= 1000 ? `${(st.parkDistM / 1000).toFixed(1)} km uzakta` : `${st.parkDistM} m uzakta`) : 'Konum kayıtlı';
    if (id === 'sync') sub = syncMeta.text;
    const rightTop = dashEditMode
      ? `<button class="dc-vis-btn${isHidden ? ' off' : ''}" onclick="event.stopPropagation();toggleDashHidden('${id}')" onpointerdown="event.stopPropagation()">${isHidden ? '🙈 Pasif' : '👁️ Aktif'}</button>`
      : (id === 'sync'
          ? `<span id="dcDot_sync" class="dc-live-dot${syncMeta.cls ? ' ' + syncMeta.cls : ''}"></span>`
          : '<span class="dc-go">›</span>');
    const brandHtml = brandLogoHtml(id);
    const icoInner = brandHtml || d.ico;
    const icoCls = 'dc-ico' + (brandHtml && id !== 'tod' ? ' has-brand' : '');
    const wmInner = brandHtml ? '' : d.ico;
    return `<div class="dash-card${isHidden ? ' passive' : ''}${id === 'tod' ? ' tod-card' : ''}" data-card-id="${id}" style="--dc-glow:${d.tint};--dc-edge:${d.edge || 'var(--accent)'};--dc-ico-bg:${d.icoBg}" role="button" tabindex="0" onclick="onDashCardClick('${id}')"><div class="dc-top"><div class="${icoCls}">${icoInner}</div>${rightTop}</div><div class="dc-bot"><div class="dc-lbl">${esc(d.lbl)}</div><div class="dc-sub"${id === 'sync' ? ' id="dcSub_sync"' : ''}>${esc(sub)}</div></div><div class="dc-wm">${wmInner}</div></div>`;
  }).join('');
  box.innerHTML = `${banner}<div id="dashGrid" class="dash-grid${dashEditMode ? ' editing' : ''}">${cards}</div>`;
  initDashLongPressAndDrag();
}

function onDashCardClick(id) {
  if (Date.now() < (window._dashSuppressClickUntil || 0)) return;
  if (dashEditMode) return;
  openDashItem(id);
}

function toggleEditDash(force) {
  const next = typeof force === 'boolean' ? force : !dashEditMode;
  dashEditMode = next;
  if (curView !== 'home') goView('home');
  else renderHome();
  toast(dashEditMode ? 'Düzenleme modu: Sürükleyip sıralayın veya Aktif/Pasif yapın' : 'Ana ekran düzeni kaydedildi ✓');
}

async function reorderDashCard(fromId, toId) {
  if (!fromId || !toId || fromId === toId) return;
  const { sorted } = getDashLayout();
  const fromIdx = sorted.indexOf(fromId);
  const toIdx = sorted.indexOf(toId);
  if (fromIdx < 0 || toIdx < 0) return;
  sorted.splice(fromIdx, 1);
  sorted.splice(toIdx, 0, fromId);
  await savePrefs({ dashOrder: JSON.stringify(sorted) });
  renderHome();
}

function initDashLongPressAndDrag() {
  const grid = document.getElementById('dashGrid');
  if (!grid) return;
  grid.addEventListener('contextmenu', e => e.preventDefault());

  let holdTimer = null;
  let activeId = null;
  let activeCard = null;
  let pointerId = null;
  let startX = 0, startY = 0;
  let dragging = false;
  let ghost = null;
  let hoverTargetId = null;

  const getCurGrid = () => document.getElementById('dashGrid');

  const cleanup = () => {
    clearTimeout(holdTimer);
    holdTimer = null;
    if (ghost) { ghost.remove(); ghost = null; }
    if (activeCard) activeCard.classList.remove('dragging');
    getCurGrid()?.querySelectorAll('.dash-card.drop-target, .dash-card.dragging').forEach(el => {
      el.classList.remove('drop-target', 'dragging');
    });
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onEnd);
    window.removeEventListener('pointercancel', onEnd);
    dragging = false;
    activeId = null;
    activeCard = null;
    pointerId = null;
    hoverTargetId = null;
  };

  const beginDrag = (cardEl, cx, cy) => {
    if (!cardEl || dragging) return;
    dragging = true;
    const rect = cardEl.getBoundingClientRect();
    cardEl.classList.add('dragging');
    ghost = cardEl.cloneNode(true);
    ghost.classList.remove('dragging');
    ghost.classList.add('dash-drag-ghost');
    ghost.style.width = rect.width + 'px';
    ghost.style.height = rect.height + 'px';
    ghost.style.left = (cx - rect.width / 2) + 'px';
    ghost.style.top = (cy - rect.height / 2) + 'px';
    document.body.appendChild(ghost);
  };

  const onMove = (e) => {
    if (pointerId !== null && e.pointerId !== pointerId) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (!dashEditMode) {
      if (Math.hypot(dx, dy) > 12) cleanup();
      return;
    }
    const curGrid = getCurGrid();
    if (!dragging && Math.hypot(dx, dy) > 8) {
      const curCard = curGrid?.querySelector(`.dash-card[data-card-id="${activeId}"]`) || activeCard;
      activeCard = curCard;
      beginDrag(curCard, e.clientX, e.clientY);
    }
    if (dragging && ghost) {
      e.preventDefault?.();
      const w = parseFloat(ghost.style.width) || 140;
      const h = parseFloat(ghost.style.height) || 110;
      ghost.style.left = (e.clientX - w / 2) + 'px';
      ghost.style.top = (e.clientY - h / 2) + 'px';
      const els = document.elementsFromPoint(e.clientX, e.clientY);
      const targetCard = els.find(el => el.classList?.contains('dash-card') && el !== ghost && el.dataset.cardId !== activeId);
      const nextTargetId = targetCard?.dataset?.cardId || null;
      if (nextTargetId !== hoverTargetId) {
        curGrid?.querySelectorAll('.dash-card.drop-target').forEach(el => el.classList.remove('drop-target'));
        hoverTargetId = nextTargetId;
        if (targetCard) targetCard.classList.add('drop-target');
      }
    }
  };

  const onEnd = () => {
    const fromId = activeId;
    const toId = hoverTargetId;
    const wasDragging = dragging;
    cleanup();
    if (wasDragging) {
      window._dashSuppressClickUntil = Date.now() + 450;
      if (fromId && toId && fromId !== toId) reorderDashCard(fromId, toId);
    }
  };

  grid.addEventListener('pointerdown', (e) => {
    if (e.button && e.button !== 0) return;
    if (e.target.closest('.dc-vis-btn')) return;
    const card = e.target.closest('.dash-card');
    if (!card) return;
    cleanup();
    activeId = card.dataset.cardId;
    activeCard = card;
    pointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;

    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);

    if (!dashEditMode) {
      holdTimer = setTimeout(() => {
        if (!activeId) return;
        try { navigator.vibrate?.(35); } catch (err) {}
        window._dashSuppressClickUntil = Date.now() + 600;
        const holdCardId = activeId;
        const hx = startX, hy = startY;
        dashEditMode = true;
        renderHome();
        toast('Düzenleme modu: Kartları sürükleyin veya Aktif/Pasif yapın');
        const newCard = getCurGrid()?.querySelector(`.dash-card[data-card-id="${holdCardId}"]`);
        if (newCard && activeId === holdCardId) {
          activeCard = newCard;
          beginDrag(newCard, hx, hy);
        }
      }, 500);
    }
  });
}

async function moveDashCard(id, dir) { const { sorted } = getDashLayout(), i = sorted.indexOf(id), j = i + dir; if (i < 0 || j < 0 || j >= sorted.length) return; [sorted[i], sorted[j]] = [sorted[j], sorted[i]]; await savePrefs({ dashOrder: JSON.stringify(sorted) }); renderHome(); }
async function toggleDashHidden(id) { const { hidden } = getDashLayout(), clean = hidden.filter(x => x !== '__init__' && x !== '__v3_plat__' && x !== '__v4_media__'), next = clean.includes(id) ? clean.filter(x => x !== id) : [...clean, id]; await savePrefs({ dashHidden: JSON.stringify(['__init__', '__v3_plat__', '__v4_media__', ...next]) }); renderHome(); }
function openDashItem(id) {
  if (id === 'sync') { openSyncControlModal(); return; }
  if (PLATFORM_URLS[id]) { openExternalSite(PLATFORM_URLS[id]); return; }
  if (id === 'ytm') { if (!cfgGet('ytTurbo', false)) openExternalSite('https://music.youtube.com'); else goView('ytm'); return; }
  if (id === 'yt') { if (!cfgGet('ytTurbo', false)) openExternalSite('https://m.youtube.com'); else goView('yt'); return; }
  if (id === 'eq') { openSettings('eq'); return; }
  if (id === 'settings') { openSettings('menu'); return; }
  goView(id);
}

function renderGetz() {
  const box = document.getElementById('viewBox'); if (!box) return;
  _lastDtcSig = '';
  _lastHealthSig = '';
  window._getzDtcScanned = false;
  box.innerHTML = `<div class="sub-hdr">${uiBackBtn()}<div class="sub-ttl">Hyundai Getz</div><button id="getzDemoBtn" class="s-btn" onclick="toggleObdDemo()">🧪 Demo</button></div><div class="obd-top-bar"><div><b id="getzStat">Bağlanıyor...</b><div id="getzDiagMsg" style="font-size:11.5px;color:var(--muted)">Hazır</div></div><div style="display:flex;gap:6px"><button class="s-btn" onclick="obdReconnectCmd()">🔌 Bağlan</button><button class="s-btn" onclick="openSpeedo()">🏎️ Kadran</button></div></div><div class="obd-grid"><div class="obd-tile"><small>Hız</small><b id="gzSpd">0 km/s</b></div><div class="obd-tile"><small>Devir</small><b id="gzRpm">0 RPM</b></div><div class="obd-tile" id="gzTempBox"><small>Motor Suyu</small><b id="gzTemp">0 °C</b></div><div class="obd-tile" id="gzVoltBox"><small>Akü Voltajı</small><b id="gzVolt">0.0 V</b></div><div class="obd-tile"><small>Turbo MAP</small><b id="gzMap">0 kPa</b></div><div class="obd-tile"><small>Yakıt Rayı</small><b id="gzRail">0 bar</b></div><div class="obd-tile"><small>MAF Hava</small><b id="gzMaf">0.0 g/s</b></div><div class="obd-tile" id="gzMilBox"><small>Motor Işığı</small><b id="gzMil">Sönük</b></div></div><div class="row-actions"><button class="p-btn" onclick="obdScanCmd()">🔍 Arıza Tara</button><button class="s-btn" onclick="obdHealthCmd()">🩺 Getz Sağlık</button><button class="s-btn" onclick="obdExplainCmd('dtc')">🤖 AI Yorumla</button><button class="s-btn red" onclick="confirmClearDtc()">🧹 Arıza Sil</button></div><div id="gzHealthBox"></div><div id="gzDtcList" class="dtc-list"></div>`;
  updateGetzLive(st);
}
function renderGetzHealthBox(hr) {
  const hb = document.getElementById('gzHealthBox'); if (!hb) return;
  if (!hr || (!st.demoMode && hr.isDemo) || !Array.isArray(hr.checks) || !hr.checks.length) { hb.innerHTML = ''; _lastHealthSig = ''; return; }
  const sig = JSON.stringify(hr);
  if (sig === _lastHealthSig && hb.innerHTML.trim()) return;
  _lastHealthSig = sig;
  const stCls = hr.state === 'bad' ? 'bad' : hr.state === 'warn' ? 'warn' : 'ok';
  const dot = c => c.state === 'bad' ? '🔴' : c.state === 'warn' ? '🟡' : c.state === 'ok' ? '🟢' : '🔵';
  hb.innerHTML =
    `<div class="gz-health-card">` +
      `<div class="gz-h-top">` +
        `<div><div style="font-size:13.5px;font-weight:900">🩺 Getz Sağlık Raporu</div><div style="font-size:11px;color:var(--muted)">${esc(hr.adapter || 'Vgate Pro 2S')} • ${esc(hr.protocol || 'OBD2')}</div></div>` +
        `<div style="display:flex;align-items:center;gap:6px"><span class="gz-h-score ${stCls}">${hr.score ?? '--'} / 100</span><button class="s-btn" style="padding:5px 9px;font-size:11.5px" onclick="obdExplainCmd('health')">🤖 AI</button></div>` +
      `</div>` +
      `<div style="font-size:12px;color:var(--text)">${esc(hr.summary || '')}</div>` +
      `<div class="gz-h-grid">${hr.checks.map(c => `<div class="gz-h-item ${esc(c.state || 'info')}"><div class="gz-h-row"><span>${dot(c)} ${esc(c.title)}</span><b>${esc(c.value)}</b></div><div class="gz-h-det">${esc(c.detail)}</div></div>`).join('')}</div>` +
    `</div>`;
}
function renderDtcList(arr) {
  const dl = document.getElementById('gzDtcList'); if (!dl) return;
  const codesNow = new Set(arr.map(d => d.code));
  for (const c of Array.from(selectedDtcCodes)) { if (!codesNow.has(c)) selectedDtcCodes.delete(c); }
  const scanned = !!window._getzDtcScanned;
  const sig = (scanned ? 'S:' : 'N:') + arr.map(d => `${d.code}:${d.pending ? 1 : 0}:${d.permanent ? 1 : 0}:${selectedDtcCodes.has(d.code) ? 1 : 0}`).join('|');
  if (sig === _lastDtcSig) return;
  _lastDtcSig = sig;
  if (!arr.length) {
    dl.innerHTML = scanned ? '<div class="set-card" style="font-size:12.5px;color:#34D399">✓ Kayıtlı arıza kodu yok.</div>' : '';
    return;
  }
  const allChecked = arr.every(d => selectedDtcCodes.has(d.code));
  const selCount = arr.filter(d => selectedDtcCodes.has(d.code)).length;
  const toolbar =
    `<div class="dtc-toolbar">` +
      `<label class="dtc-sel-all"><input type="checkbox" class="dtc-chk" ${allChecked ? 'checked' : ''} onchange="toggleAllDtcs(this.checked)"><span>Tümünü Seç (${selCount}/${arr.length})</span></label>` +
      `<div style="display:flex;gap:6px">` +
        (selCount > 0 ? `<button class="s-btn red" style="padding:6px 10px;font-size:12px" onclick="confirmClearDtc(true)">🧹 Seçilenleri Sil (${selCount})</button>` : '') +
        `<button class="s-btn red" style="padding:6px 10px;font-size:12px" onclick="confirmClearDtc(false)">🧹 Tümünü Sil</button>` +
      `</div>` +
    `</div>`;
  const items = arr.map(d => {
    const chk = selectedDtcCodes.has(d.code);
    const badge = d.permanent ? '<span class="dtc-badge perm">Kalıcı</span>' : d.pending ? '<span class="dtc-badge pend">Bekleyen</span>' : '<span class="dtc-badge">Aktif</span>';
    return `<div class="dtc-item selectable${chk ? ' checked' : ''}" onclick="toggleDtcCode('${esc(d.code)}')">` +
      `<input type="checkbox" class="dtc-chk" ${chk ? 'checked' : ''} onclick="event.stopPropagation();toggleDtcCode('${esc(d.code)}')">` +
      `<div style="flex:1;min-width:0"><b>${esc(d.code)}</b>${badge}<div style="font-size:12px;color:var(--muted)">${esc(d.desc)}</div></div>` +
      `<button class="s-btn" onclick="event.stopPropagation();obdExplainCmd('dtc')" title="Yapay Zeka Yorumu">🤖</button>` +
    `</div>`;
  }).join('');
  dl.innerHTML = toolbar + items;
}
function toggleDtcCode(code) {
  if (selectedDtcCodes.has(code)) selectedDtcCodes.delete(code);
  else selectedDtcCodes.add(code);
  _lastDtcSig = '';
  renderDtcList(st.dtcs || []);
}
function toggleAllDtcs(checked) {
  selectedDtcCodes.clear();
  if (checked) (st.dtcs || []).forEach(d => selectedDtcCodes.add(d.code));
  _lastDtcSig = '';
  renderDtcList(st.dtcs || []);
}
function updateGetzLive(s) {
  if (!s || curView !== 'getz') return;
  const demoNow = !!s.demoMode;
  if (window._prevDemoMode !== undefined && window._prevDemoMode !== demoNow) {
    selectedDtcCodes.clear();
    _lastDtcSig = '';
    _lastHealthSig = '';
    if (!demoNow && !(s.dtcs || []).length) window._getzDtcScanned = false;
  }
  window._prevDemoMode = demoNow;
  const _hz = parseFloat(s.obdHz || '0'), _rtt = Number(s.obdRttMs || 0);
  const _telem = (s.ecuLive && !demoNow && _hz > 0.2) ? ` • ${_hz.toFixed(1)} Hz / ${_rtt} ms` : '';
  setTxt('getzStat', `${s.obdStatus || 'Bekleniyor'}${s.protocolName ? ' (' + s.protocolName + ')' : ''}${_telem}`); setTxt('getzDiagMsg', s.diagMessage || 'Hazır');
  setTxt('gzSpd', `${s.speed || 0} km/s`); setTxt('gzRpm', `${s.rpm || 0} RPM`); setTxt('gzTemp', `${s.coolantTemp || 0} °C`); setTxt('gzVolt', `${s.voltage || '0.0'} V`);
  setTxt('gzMap', `${s.mapKpa || 0} kPa${s.mapKpa > 101 ? ` (+${((s.mapKpa - 101) / 100).toFixed(2)} bar)` : ''}`);
  setTxt('gzRail', `${s.railBar || 0} bar`); setTxt('gzMaf', `${s.mafGs || '0.0'} g/s`); setTxt('gzMil', s.milOn ? 'YANIK ⚠️' : 'Sönük ✓');
  const demoBtn = document.getElementById('getzDemoBtn'); if (demoBtn) demoBtn.textContent = demoNow ? '🧪 Demo Açık' : '🧪 Demo';
  document.getElementById('gzTempBox')?.classList.toggle('warn', (s.coolantTemp || 0) >= (s.maxTemp || 102));
  const vNum = parseFloat(s.voltage || '0'); document.getElementById('gzVoltBox')?.classList.toggle('warn', vNum > 0.5 && vNum < 11.7);
  const mBox = document.getElementById('gzMilBox'); if (mBox) { mBox.classList.toggle('warn', !!s.milOn); mBox.classList.toggle('ok', !s.milOn); }
  renderGetzHealthBox(s.healthReport);
  renderDtcList(s.dtcs || []);
}
function obdReconnectCmd() {
  fetch('/api/obd/reconnect').then(() => { toast('Vgate Pro 2S bağlanıyor...'); pollState(); });
  if (_isPhoneClient) emitSync('obd_cmd', { action: 'open_getz', toast: 'Vgate Pro 2S bağlanıyor...' });
}
function obdScanCmd() {
  window._getzDtcScanned = true;
  _lastDtcSig = '';
  fetch('/api/obd/scan').then(() => { toast('Arıza kodları taranıyor...'); pollState(); });
  if (_isPhoneClient) emitSync('obd_cmd', { action: 'open_getz', toast: 'Arıza kodları taranıyor...' });
}
function obdHealthCmd() {
  fetch('/api/obd/health').then(() => { toast('Getz Sağlık testi başladı...'); pollState(); });
  if (_isPhoneClient) emitSync('obd_cmd', { action: 'open_getz', toast: 'Getz Sağlık testi başladı...' });
}
function obdExplainCmd(mode = 'dtc') {
  fetch(`/api/obd/explain?mode=${encodeURIComponent(mode)}`).then(() => { toast('Yapay zeka yorumluyor...'); pollState(); });
  if (_isPhoneClient) emitSync('obd_cmd', { action: 'open_getz', toast: 'Yapay zeka yorumluyor...' });
}
function obdClearCmd(onlySelected = false) {
  closeModal();
  const codes = onlySelected ? Array.from(selectedDtcCodes) : [];
  const q = codes.length ? `?codes=${encodeURIComponent(codes.join(','))}` : '';
  selectedDtcCodes.clear();
  _lastDtcSig = '';
  fetch(`/api/obd/clear${q}`).then(() => { toast('Arıza kodları araç beyninden siliniyor...'); pollState(); });
  if (_isPhoneClient) emitSync('obd_cmd', { action: 'open_getz', toast: 'Arıza kodları araç beyninden siliniyor...' });
}
function toggleObdDemo() {
  const next = !st.demoMode;
  selectedDtcCodes.clear();
  _lastDtcSig = '';
  _lastHealthSig = '';
  if (!next) window._getzDtcScanned = false;
  fetch(`/api/demo?on=${next ? 1 : 0}`).then(() => { toast(next ? 'OBD Demo açıldı' : 'OBD Demo kapatıldı'); pollState(); });
  if (_isPhoneClient) emitSync('obd_cmd', { action: 'open_getz', toast: next ? 'OBD Demo açıldı' : 'OBD Demo kapatıldı' });
}
function confirmClearDtc(preferSelected) {
  const sel = Array.from(selectedDtcCodes);
  const useSel = (preferSelected === true) || (preferSelected === undefined && sel.length > 0 && sel.length < (st.dtcs || []).length);
  const desc = useSel
    ? `Seçili kodlar (<b>${esc(sel.join(', '))}</b>) Vgate Pro 2S üzerinden araç beyninden (OBD2 Mode 04) temizlenecektir.`
    : 'Hyundai Getz motor beynindeki (ECU) tüm kayıtlı arıza kodları ve motor arıza ışığı Vgate Pro 2S üzerinden sıfırlanacaktır.';
  showModal(`<h3>Arıza Kodlarını Sil?</h3><p style="font-size:12px;color:var(--muted)">${desc}</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="s-btn" onclick="closeModal()">İptal</button><button class="p-btn" onclick="obdClearCmd(${useSel ? 'true' : 'false'})">Evet, Araç Beyninden Sil</button></div>`);
}

let radioSubView = null; // null | 'country_list' | 'tag_list' | 'search'
let radioSubQuery = '';
let radioSubTitle = '';
let _radDragSuppressUntil = 0;

function getRadioOrderKey(cat, q) {
  if (cat === 'country') return 'country_' + String(q || '').toLowerCase();
  if (cat === 'tag') return 'tag_' + String(q || '').toLowerCase();
  return String(cat || 'tr');
}

function getSavedRadioOrders() {
  try {
    const ext = typeof getExtra === 'function' ? getExtra() : {};
    if (ext.radioOrders && typeof ext.radioOrders === 'object') return ext.radioOrders;
    return JSON.parse(localStorage.getItem('kral_radio_orders') || '{}');
  } catch (e) { return {}; }
}

function saveRadioOrder(orderKey, ids) {
  try {
    const all = getSavedRadioOrders();
    all[orderKey] = ids.slice(0, 300);
    localStorage.setItem('kral_radio_orders', JSON.stringify(all));
    if (typeof eSet === 'function') eSet('radioOrders', all);
  } catch (e) {}
}

function applySavedRadioOrder(items, orderKey) {
  if (!Array.isArray(items) || !items.length) return items;
  const order = getSavedRadioOrders()[orderKey];
  if (!Array.isArray(order) || !order.length) return items;
  const rank = new Map();
  order.forEach((id, idx) => rank.set(String(id), idx));
  return items.slice().sort((a, b) => {
    const ra = rank.has(String(a.id)) ? rank.get(String(a.id)) : 999999;
    const rb = rank.has(String(b.id)) ? rank.get(String(b.id)) : 999999;
    if (ra !== rb) return ra - rb;
    return 0;
  });
}

function radioBack() {
  if (radioSubView === 'country_list') {
    radioSubView = null;
    radioSubQuery = '';
    radioSubTitle = '';
    activeRadioCat = 'countries';
    updateRadioHeader();
    openRadioCountries();
    return true;
  }
  if (radioSubView === 'tag_list') {
    radioSubView = null;
    radioSubQuery = '';
    radioSubTitle = '';
    activeRadioCat = 'tags';
    updateRadioHeader();
    openRadioTags();
    return true;
  }
  if (radioSubView === 'search') {
    radioSubView = null;
    radioSubQuery = '';
    radioSubTitle = '';
    updateRadioHeader();
    if (activeRadioCat === 'countries') openRadioCountries();
    else if (activeRadioCat === 'tags') openRadioTags();
    else if (activeRadioCat === 'fav') openRadioFavs();
    else openRadioCat(activeRadioCat);
    return true;
  }
  if (activeRadioCat === 'countries' || activeRadioCat === 'tags') {
    activeRadioCat = 'tr';
    document.querySelectorAll('#radTabs .tab-pill').forEach(p => p.classList.toggle('on', p.dataset.cat === 'tr'));
    updateRadioHeader();
    openRadioCat('tr');
    return true;
  }
  return false;
}

function updateRadioHeader() {
  const ttlEl = document.getElementById('radSubTtl');
  if (!ttlEl) return;
  if (radioSubView === 'country_list') ttlEl.textContent = `Ülkeler › ${radioSubTitle || radioSubQuery}`;
  else if (radioSubView === 'tag_list') ttlEl.textContent = `Türler › ${radioSubTitle || radioSubQuery}`;
  else if (radioSubView === 'search') ttlEl.textContent = `Arama › ${radioSubQuery}`;
  else if (activeRadioCat === 'countries') ttlEl.textContent = 'Canlı Radyo › Ülkeler';
  else if (activeRadioCat === 'tags') ttlEl.textContent = 'Canlı Radyo › Türler';
  else ttlEl.textContent = 'Canlı Radyo';
}

function renderRadioView() {
  const box = document.getElementById('viewBox'); if (!box) return;
  const trCnt = (st.stations || []).length || 15, favCnt = getFavs().filter(x => x.type === 'radio' || x.type === 'radio_url').length;
  const tabs = [
    { id: 'tr', lbl: 'Türk Radyoları', cnt: trCnt, ico: goldSvg('flag') }, { id: 'top', lbl: 'Popüler', cnt: '', ico: goldSvg('fire') },
    { id: 'turkce', lbl: 'Türkçe Pop', cnt: '', ico: goldSvg('music') }, { id: 'arabesk', lbl: 'Arabesk', cnt: '', ico: goldSvg('radio') },
    { id: 'haber', lbl: 'Haber / Spor', cnt: '', ico: goldSvg('news') }, { id: 'countries', lbl: 'Ülkeler', cnt: '', ico: goldSvg('globe') },
    { id: 'tags', lbl: 'Türler', cnt: '', ico: goldSvg('tag') }, { id: 'fav', lbl: 'Favoriler', cnt: favCnt, ico: goldSvg('heart') }
  ];
  const backAction = "if(!radioBack())goView('home')";
  box.innerHTML = `<div class="sub-hdr">${uiBackBtn(backAction, 'Geri')}<div id="radSubTtl" class="sub-ttl">Canlı Radyo</div>${uiRefreshBtn('refreshRadioList(this)', 'Yenile', 'btnRadRefresh')}</div><div class="row-actions"><input id="radSearchIn" class="inp" style="flex:1" placeholder="Radyo veya tür ara..." onkeydown="if(event.key==='Enter')openRadioSearch(this.value)"><button class="p-btn" onclick="openRadioSearch(document.getElementById('radSearchIn').value)">Ara</button></div><div id="radTabs" class="tab-strip">${tabs.map(t => `<button class="tab-pill${activeRadioCat === t.id ? ' on' : ''}" data-cat="${t.id}" onclick="selectRadioTab('${t.id}',this)"><span class="tp-ico">${t.ico}</span><span class="tp-txt">${esc(t.lbl)}</span>${t.cnt !== '' ? `<span class="tp-cnt">${t.cnt}</span>` : ''}</button>`).join('')}</div><div id="radList" class="ch-grid"><small style="color:var(--muted)">Yükleniyor...</small></div>`;
  updateRadioHeader();
  if (radioSubView === 'country_list' && radioSubQuery) openRadioCat('country', radioSubQuery, radioSubTitle);
  else if (radioSubView === 'tag_list' && radioSubQuery) openRadioCat('tag', radioSubQuery, radioSubTitle);
  else if (radioSubView === 'search' && radioSubQuery) openRadioCat('search', radioSubQuery);
  else if (activeRadioCat === 'countries') openRadioCountries();
  else if (activeRadioCat === 'tags') openRadioTags();
  else if (activeRadioCat === 'fav') openRadioFavs();
  else openRadioCat(activeRadioCat);
}

function refreshRadioList(btn) {
  btn?.classList.add('spinning');
  toast('Radyo linkleri taranıyor...');
  fetch('/api/radio/refresh').finally(() => setTimeout(() => {
    btn?.classList.remove('spinning');
    if (curView !== 'radio') return;
    if (radioSubView === 'country_list') openRadioCat('country', radioSubQuery, radioSubTitle);
    else if (radioSubView === 'tag_list') openRadioCat('tag', radioSubQuery, radioSubTitle);
    else if (radioSubView === 'search') openRadioCat('search', radioSubQuery);
    else if (activeRadioCat === 'countries') openRadioCountries();
    else if (activeRadioCat === 'tags') openRadioTags();
    else if (activeRadioCat === 'fav') openRadioFavs();
    else openRadioCat(activeRadioCat);
  }, 900));
}

function selectRadioTab(cat, el) {
  radioSubView = null; radioSubQuery = ''; radioSubTitle = '';
  activeRadioCat = cat;
  document.querySelectorAll('#radTabs .tab-pill').forEach(p => p.classList.toggle('on', p.dataset.cat === cat));
  el?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  updateRadioHeader();
  if (cat === 'countries') openRadioCountries();
  else if (cat === 'tags') openRadioTags();
  else if (cat === 'fav') openRadioFavs();
  else openRadioCat(cat);
}

function openRadioSearch(q) {
  const qq = String(q || '').trim();
  if (!qq) { toast('Aranacak radyo adını yazın'); return; }
  radioSubView = 'search'; radioSubQuery = qq; radioSubTitle = qq;
  updateRadioHeader();
  openRadioCat('search', qq);
}

function renderRadioCardsHtml(items) {
  return items.map((r, i) => {
    const isPlaying = st.radioPlaying && st.activeRadioId === r.id;
    const isCur = r.type === 'radio';
    const favType = isCur ? 'radio' : 'radio_url';
    const logoHtml = r.logo
      ? `<img src="${esc(r.logo)}" onerror="this.remove()">`
      : (isCur ? '📻' : '📻');
    const logoStyle = (!r.logo && r.color) ? ` style="background:${esc(r.color)}22;color:${esc(r.color)}"` : '';
    const subTxt = isPlaying ? '● Çalıyor' : (r.tags || r.sub || (isCur ? 'Türk Radyosu' : 'İnternet Radyosu'));
    return `<div class="ch-card${isPlaying ? ' playing' : ''}" data-rad-idx="${i}" data-rad-id="${esc(r.id)}" onclick="onRadioCardClick(${i})"><div class="ch-logo"${logoStyle}>${logoHtml}</div><div class="ch-meta"><div class="ch-name">${esc(r.name)}</div><div class="ch-info">${esc(subTxt)}</div></div><button class="fav-ico${isFav(favType, r.id) ? ' on' : ''}" onclick="event.stopPropagation();toggleRadioFavIdx(${i})">${isFav(favType, r.id) ? '♥' : '♡'}</button></div>`;
  }).join('');
}

function onRadioCardClick(i) {
  if (Date.now() < _radDragSuppressUntil) return;
  playRadioByIdx(i);
}

function initRadioDragReorder(listEl, orderKey) {
  if (!listEl) return;
  let holdTimer = null, dragging = false, activeCard = null, activeIdx = -1, ghost = null;
  let pointerId = null, startX = 0, startY = 0, dropIdx = -1;

  const clearGhost = () => {
    if (ghost) { ghost.remove(); ghost = null; }
    listEl.querySelectorAll('.ch-card').forEach(c => c.classList.remove('rad-dragging', 'rad-drop-target'));
  };

  const cleanup = () => {
    clearTimeout(holdTimer); holdTimer = null;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onEnd);
    window.removeEventListener('pointercancel', onEnd);
    clearGhost();
    dragging = false; activeCard = null; activeIdx = -1; dropIdx = -1; pointerId = null;
  };

  const beginDrag = (card, x, y) => {
    dragging = true;
    _radDragSuppressUntil = Date.now() + 800;
    try { navigator.vibrate?.(35); } catch (e) {}
    const rect = card.getBoundingClientRect();
    card.classList.add('rad-dragging');
    ghost = card.cloneNode(true);
    ghost.classList.remove('rad-dragging');
    ghost.classList.add('dash-drag-ghost');
    ghost.style.width = rect.width + 'px';
    ghost.style.height = rect.height + 'px';
    ghost.style.left = (x - rect.width / 2) + 'px';
    ghost.style.top = (y - rect.height / 2) + 'px';
    document.body.appendChild(ghost);
    toast('Sürükleyip bırakın • Sıralama kaydedilir');
  };

  const onMove = (e) => {
    if (pointerId !== null && e.pointerId !== pointerId) return;
    if (!dragging) {
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 10) cleanup();
      return;
    }
    e.preventDefault();
    if (ghost) {
      ghost.style.left = (e.clientX - ghost.offsetWidth / 2) + 'px';
      ghost.style.top = (e.clientY - ghost.offsetHeight / 2) + 'px';
    }
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.ch-card[data-rad-idx]');
    listEl.querySelectorAll('.ch-card').forEach(c => c.classList.remove('rad-drop-target'));
    if (el && listEl.contains(el)) {
      const idx = Number(el.dataset.radIdx);
      if (idx !== activeIdx) {
        el.classList.add('rad-drop-target');
        dropIdx = idx;
      } else {
        dropIdx = -1;
      }
    } else {
      dropIdx = -1;
    }
  };

  const onEnd = () => {
    if (dragging && activeIdx >= 0 && dropIdx >= 0 && activeIdx !== dropIdx) {
      _radDragSuppressUntil = Date.now() + 500;
      const moved = radioItemsCache.splice(activeIdx, 1)[0];
      radioItemsCache.splice(dropIdx, 0, moved);
      saveRadioOrder(orderKey, radioItemsCache.map(r => r.id));
      listEl.innerHTML = renderRadioCardsHtml(radioItemsCache);
      toast('Radyo sırası kaydedildi ✓');
    } else if (dragging) {
      _radDragSuppressUntil = Date.now() + 400;
    }
    cleanup();
  };

  listEl.onpointerdown = (e) => {
    if (e.target.closest('button.fav-ico')) return;
    const card = e.target.closest('.ch-card[data-rad-idx]');
    if (!card || !listEl.contains(card)) return;
    cleanup();
    activeCard = card;
    activeIdx = Number(card.dataset.radIdx);
    pointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    holdTimer = setTimeout(() => {
      if (activeCard === card) beginDrag(card, startX, startY);
    }, 500);
  };
}

async function openRadioCat(cat, q = '', displayTitle = '') {
  const isSub = (cat === 'country' || cat === 'tag' || cat === 'search');
  if (!isSub) {
    radioSubView = null; radioSubQuery = ''; radioSubTitle = '';
    activeRadioCat = cat;
    document.querySelectorAll('#radTabs .tab-pill').forEach(p => p.classList.toggle('on', p.dataset.cat === cat));
  } else {
    radioSubView = cat === 'country' ? 'country_list' : cat === 'tag' ? 'tag_list' : 'search';
    radioSubQuery = q;
    radioSubTitle = displayTitle || q;
    const tabId = cat === 'country' ? 'countries' : cat === 'tag' ? 'tags' : activeRadioCat;
    document.querySelectorAll('#radTabs .tab-pill').forEach(p => p.classList.toggle('on', p.dataset.cat === tabId));
  }
  updateRadioHeader();
  const listEl = document.getElementById('radList'); if (!listEl) return;
  const orderKey = getRadioOrderKey(cat, q);

  // Türk Radyoları açıldığında 15 küratörlü istasyonu anında göster, ardından tüm TR listesini getir
  if (cat === 'tr' && (st.stations || []).length) {
    const instant = (st.stations || []).map(r => ({ type: 'radio', id: r.id, name: r.name, color: r.color, url: '', logo: '', tags: 'Türk Radyosu • Popüler' }));
    radioItemsCache = applySavedRadioOrder(instant, orderKey);
    listEl.innerHTML = renderRadioCardsHtml(radioItemsCache);
    initRadioDragReorder(listEl, orderKey);
  } else {
    listEl.innerHTML = '<small style="color:var(--muted)">İstasyonlar getiriliyor...</small>';
  }

  try {
    const res = await (await fetch(`/api/radio/browse?cat=${encodeURIComponent(cat)}&q=${encodeURIComponent(q)}`)).json();
    // Eğer kullanıcı bekleme sırasında başka sekmeye geçtiyse eski sonucu basma
    if (curView !== 'radio') return;
    if (!isSub && activeRadioCat !== cat) return;
    if (isSub && (radioSubQuery !== q)) return;
    const fetched = (res.items || []).map((r, i) => ({
      type: r.type === 'radio' ? 'radio' : 'radio_url',
      id: r.id || ('rb_' + i),
      name: r.name || 'Radyo',
      url: r.url || '',
      logo: r.logo || '',
      color: r.color || '',
      sub: r.country || r.tags || r.info || 'İnternet Radyosu',
      tags: r.tags || r.info || ''
    }));
    if (!fetched.length) {
      if (cat === 'tr' && radioItemsCache.length) return;
      listEl.innerHTML = '<small style="color:var(--muted)">İstasyon bulunamadı.</small>';
      return;
    }
    radioItemsCache = applySavedRadioOrder(fetched, orderKey);
    listEl.innerHTML = renderRadioCardsHtml(radioItemsCache);
    initRadioDragReorder(listEl, orderKey);
    if (cat === 'tr') {
      const cntEl = document.querySelector('#radTabs .tab-pill[data-cat="tr"] .tp-cnt');
      if (cntEl) cntEl.textContent = String(radioItemsCache.length);
    }
  } catch (e) {
    if (!(cat === 'tr' && radioItemsCache.length)) {
      listEl.innerHTML = '<small style="color:var(--muted)">Radyo listesi alınamadı.</small>';
    }
  }
}

async function openRadioCountries() {
  radioSubView = null; radioSubQuery = ''; radioSubTitle = '';
  activeRadioCat = 'countries';
  updateRadioHeader();
  const listEl = document.getElementById('radList'); if (!listEl) return;
  listEl.innerHTML = '<small style="color:var(--muted)">Ülkeler yükleniyor...</small>';
  try {
    const items = (await (await fetch('/api/radio/countries')).json()).items || [];
    window._radCountries = items;
    listEl.innerHTML = items.slice(0, 70).map((c, i) => {
      const cnt = c.stationcount || c.count || 0;
      return `<div class="ch-card" onclick="openRadioCat('country',window._radCountries[${i}].code||window._radCountries[${i}].name||window._radCountries[${i}],window._radCountries[${i}].name||window._radCountries[${i}].code)"><div class="ch-logo" style="color:var(--accent)">${goldSvg('globe')}</div><div class="ch-meta"><div class="ch-name">${esc(c.name || c.country || c)}</div><div class="ch-info">${cnt ? cnt + ' istasyon' : 'Ülke'}</div></div></div>`;
    }).join('');
  } catch (e) { listEl.innerHTML = '<small style="color:var(--muted)">Ülkeler yüklenemedi.</small>'; }
}

async function openRadioTags() {
  radioSubView = null; radioSubQuery = ''; radioSubTitle = '';
  activeRadioCat = 'tags';
  updateRadioHeader();
  const listEl = document.getElementById('radList'); if (!listEl) return;
  listEl.innerHTML = '<small style="color:var(--muted)">Türler yükleniyor...</small>';
  try {
    const items = (await (await fetch('/api/radio/tags')).json()).items || [];
    window._radTags = items;
    listEl.innerHTML = items.slice(0, 70).map((t, i) => {
      const cnt = t.stationcount || t.count || 0;
      return `<div class="ch-card" onclick="openRadioCat('tag',window._radTags[${i}].name||window._radTags[${i}],window._radTags[${i}].name||window._radTags[${i}])"><div class="ch-logo" style="color:var(--accent)">${goldSvg('tag')}</div><div class="ch-meta"><div class="ch-name">${esc(t.name || t)}</div><div class="ch-info">${cnt ? cnt + ' istasyon' : 'Tür'}</div></div></div>`;
    }).join('');
  } catch (e) { listEl.innerHTML = '<small style="color:var(--muted)">Türler yüklenemedi.</small>'; }
}

function openRadioFavs() {
  radioSubView = null; radioSubQuery = ''; radioSubTitle = '';
  activeRadioCat = 'fav';
  updateRadioHeader();
  const listEl = document.getElementById('radList'); if (!listEl) return;
  const favs = getFavs().filter(x => x.type === 'radio' || x.type === 'radio_url');
  radioItemsCache = applySavedRadioOrder(favs, 'fav');
  if (!radioItemsCache.length) { listEl.innerHTML = '<small style="color:var(--muted)">Henüz favori radyo eklemediniz.</small>'; return; }
  listEl.innerHTML = renderRadioCardsHtml(radioItemsCache);
  initRadioDragReorder(listEl, 'fav');
}

function playRadioByIdx(i) {
  const r = radioItemsCache[i]; if (!r) return;
  switchToAudioMedia('radio', r.id, r.name, r.type === 'radio' ? 'Türk Radyosu' : (r.sub || 'İnternet Radyosu'), r.logo || '');
  if (r.type === 'radio') fetch(`/api/radio/play?id=${encodeURIComponent(r.id)}`).then(() => {
    pollState();
    const listEl = document.getElementById('radList');
    if (listEl && curView === 'radio') listEl.innerHTML = renderRadioCardsHtml(radioItemsCache);
  });
  else fetch(`/api/radio/playUrl?id=${encodeURIComponent(r.id)}&name=${encodeURIComponent(r.name)}&url=${encodeURIComponent(r.url)}&logo=${encodeURIComponent(r.logo || '')}&sub=${encodeURIComponent(r.sub || 'İnternet Radyosu')}`).then(() => {
    pollState();
    const listEl = document.getElementById('radList');
    if (listEl && curView === 'radio') listEl.innerHTML = renderRadioCardsHtml(radioItemsCache);
  });
}

function toggleRadioFavIdx(i) {
  const r = radioItemsCache[i];
  if (r) toggleFavItem(r).then(() => {
    if (curView !== 'radio') return;
    if (activeRadioCat === 'fav' && !radioSubView) openRadioFavs();
    else {
      const listEl = document.getElementById('radList');
      if (listEl) listEl.innerHTML = renderRadioCardsHtml(radioItemsCache);
    }
  });
}

async function renderTvView() {
  const box = document.getElementById('viewBox'); if (!box) return;
  box.classList.add('tv-mode');
  box.innerHTML = `<div id="tvLayout" class="tv-layout"><div id="tvPlayerPane" class="tv-player-pane"><div id="tvVideoSlot" class="tv-video-slot"></div></div><div class="tv-channels-pane"><div class="tv-ctrl-bar">${uiBackBtn()}<div class="sub-ttl tv-ttl">Canlı TV</div><input id="tvFilter" class="inp tv-search" placeholder="Kanal ara..." oninput="drawTvGrid(this.value)"><button class="s-btn tv-act-btn" onclick="openM3uModal()">+ M3U</button>${uiRefreshBtn('refreshTvList(this)', '', 'btnTvRefresh')}</div><div id="tvTabs" class="tab-strip tv-tabs"></div><div id="tvGrid" class="ch-grid tv-grid"><small style="color:var(--muted)">Kanallar yükleniyor...</small></div></div></div>`;
  if (activeVideoSource && activeVideoSource.type === 'tv') attachActiveVideoToCurrentSlot();
  if (!tvChannelsCache.length) {
    try { const res = await (await fetch('/api/tv/list')).json(); tvChannelsCache = res.channels || []; tvCustomM3uCache = res.customM3u || []; }
    catch (e) { const g = document.getElementById('tvGrid'); if (g) g.innerHTML = '<small style="color:var(--muted)">TV listesi yüklenemedi.</small>'; return; }
  }
  buildTvTabs(); drawTvGrid('');
}
function buildTvGroups() {
  const map = new Map(); tvChannelsCache.forEach(c => { const grp = (c.group || 'Genel').trim() || 'Genel'; map.set(grp, (map.get(grp) || 0) + 1); });
  const arr = Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  const prio = ['ULUSAL', 'HABER', 'SPOR', 'SİNEMA', 'SINEMA', 'DİZİ', 'DIZI', 'ÇOCUK', 'COCUK', 'MÜZİK', 'MUZIK', 'BELGESEL'];
  arr.sort((a, b) => { const ia = prio.findIndex(p => a.name.toUpperCase().includes(p)), ib = prio.findIndex(p => b.name.toUpperCase().includes(p)); if (ia >= 0 && ib >= 0) return ia - ib; if (ia >= 0) return -1; if (ib >= 0) return 1; return b.count - a.count; });
  tvGroupsCache = arr; return arr;
}
function buildTvTabs() {
  const tabsEl = document.getElementById('tvTabs'); if (!tabsEl) return;
  const groups = buildTvGroups(); if (!activeTvGroup || (activeTvGroup !== 'TÜMÜ' && !groups.some(g => g.name === activeTvGroup))) activeTvGroup = groups[0]?.name || 'TÜMÜ';
  tabsEl.innerHTML = [...groups.map((g, i) => `<button class="tab-pill${activeTvGroup === g.name ? ' on' : ''}" onclick="selectTvTabIdx(${i},this)"><span class="tp-ico">${tvGroupIcon(g.name)}</span><span class="tp-txt">${esc(g.name)}</span><span class="tp-cnt">${g.count}</span></button>`), `<button class="tab-pill${activeTvGroup === 'TÜMÜ' ? ' on' : ''}" onclick="selectTvTabAll(this)"><span class="tp-ico">${goldSvg('all')}</span><span class="tp-txt">TÜMÜ</span><span class="tp-cnt">${tvChannelsCache.length}</span></button>`].join('');
}
function selectTvTabIdx(i, el) { const g = tvGroupsCache[i]; if (!g) return; activeTvGroup = g.name; document.querySelectorAll('#tvTabs .tab-pill').forEach(p => p.classList.remove('on')); el?.classList.add('on'); el?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' }); drawTvGrid((document.getElementById('tvFilter') || {}).value || ''); }
function selectTvTabAll(el) { activeTvGroup = 'TÜMÜ'; document.querySelectorAll('#tvTabs .tab-pill').forEach(p => p.classList.remove('on')); el?.classList.add('on'); el?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' }); drawTvGrid((document.getElementById('tvFilter') || {}).value || ''); }
function drawTvGrid(q) {
  const g = document.getElementById('tvGrid'); if (!g) return;
  const query = (q || '').trim().toLowerCase(), showAll = activeTvGroup === 'TÜMÜ' || query.length > 0;
  const list = tvChannelsCache.map((c, idx) => ({ ...c, _idx: idx })).filter(c => (showAll || ((c.group || 'Genel').trim() || 'Genel') === activeTvGroup) && (!query || c.name.toLowerCase().includes(query)));
  if (!list.length) { g.innerHTML = '<small style="color:var(--muted)">Kanal bulunamadı.</small>'; return; }
  const activeId = (activeVideoSource && activeVideoSource.type === 'tv') ? activeVideoSource.id : (st.activeMediaType === 'tv' ? st.activeRadioId : '');
  g.innerHTML = list.map(c => `<div class="ch-card${activeId && activeId === c.id ? ' playing' : ''}" data-ch-id="${esc(c.id)}" onclick="selectTvChannelIdx(${c._idx})"><div class="ch-logo">${c.logo ? `<img src="${esc(c.logo)}" onerror="this.remove()">` : '📺'}</div><div class="ch-meta"><div class="ch-name">${esc(c.name)}</div><div class="ch-info">${esc(c.group || 'Canlı TV')}</div></div><button class="fav-ico${isFav('tv', c.id) ? ' on' : ''}" onclick="event.stopPropagation();toggleTvFavIdx(${c._idx})">${isFav('tv', c.id) ? '♥' : '♡'}</button></div>`).join('');
}
function updateTvGridHighlight(activeId) {
  document.querySelectorAll('#tvGrid .ch-card').forEach(el => el.classList.toggle('playing', !!activeId && el.dataset.chId === activeId));
}
async function refreshTvList(btn) {
  btn?.classList.add('spinning');
  toast('TV listesi yenileniyor...');
  try { tvChannelsCache = (await (await fetch('/api/tv/refresh')).json()).channels || []; buildTvTabs(); drawTvGrid((document.getElementById('tvFilter') || {}).value || ''); toast('TV listesi yenilendi ✓'); }
  catch (e) { toast('TV listesi yenilenemedi'); }
  finally { setTimeout(() => btn?.classList.remove('spinning'), 350); }
}
function selectTvChannelIdx(idx) {
  const c = tvChannelsCache[idx]; if (!c) return;
  if (prefs.hideVideoSpeed && (st.speed || 0) >= 20) {
    switchToAudioMedia('tv', c.id, c.name, 'Canlı TV (Ses)', c.logo || '');
    fetch(`/api/tv/play?id=${encodeURIComponent(c.id)}&name=${encodeURIComponent(c.name)}&url=${encodeURIComponent(c.url)}&logo=${encodeURIComponent(c.logo || '')}&audioOnly=1`).then(pollState);
    toast(`${c.name} ses modunda açıldı (20 km/s+)`); return;
  }
  playVideoInView('tv', c.id, c.name, c.url, c.logo || '', c.urls || null, false);
}
function toggleTvFavIdx(idx) { const c = tvChannelsCache[idx]; if (c) toggleFavItem({ type: 'tv', id: c.id, name: c.name, url: c.url, logo: c.logo || '' }); }
function openM3uModal() {
  const listHtml = tvCustomM3uCache.length ? tvCustomM3uCache.map((u, i) => `<div class="set-row" style="font-size:11.5px;gap:6px"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1">${esc(u)}</span><button class="s-btn red" style="padding:4px 8px" onclick="delM3uIdx(${i})">✕</button></div>`).join('') : '<small style="color:var(--muted)">Ekli özel M3U listesi yok.</small>';
  showModal(`<h3>Özel M3U Listeleri</h3><input id="m3uIn" class="inp" placeholder="https://.../liste.m3u"><div style="display:flex;flex-direction:column;gap:6px;max-height:140px;overflow-y:auto">${listHtml}</div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="s-btn" onclick="closeModal()">Kapat</button><button class="p-btn" onclick="addM3uUrl()">+ Ekle</button></div>`);
}
async function addM3uUrl() { const u = (document.getElementById('m3uIn') || {}).value?.trim(); if (!u) return; closeModal(); await fetch(`/api/tv/m3u/add?url=${encodeURIComponent(u)}`); tvChannelsCache = []; await renderTvView(); }
async function delM3uIdx(i) { const u = tvCustomM3uCache[i]; if (!u) return; closeModal(); await fetch(`/api/tv/m3u/del?url=${encodeURIComponent(u)}`); tvChannelsCache = []; await renderTvView(); }

function renderYtView(audioOnly) {
  const box = document.getElementById('viewBox'); if (!box) return;
  if (!cfgGet('ytTurbo', false) && !_inSyncApply && !(activeVideoSource && activeVideoSource.type === 'yt')) {
    openExternalSite(audioOnly ? 'https://music.youtube.com' : 'https://m.youtube.com');
    return;
  }
  box.innerHTML = `<div class="sub-hdr">${uiBackBtn()}<div class="sub-ttl">${audioOnly ? 'YouTube Music' : 'YouTube Turbo'}</div><button class="s-btn" onclick="openExternalSite('${audioOnly ? 'https://music.youtube.com' : 'https://m.youtube.com'}')">🌐 Kişisel Hesap</button></div><div id="ytVideoSlot"></div><div class="row-actions"><input id="ytSearchIn" class="inp" style="flex:1" placeholder="${audioOnly ? 'Şarkı veya sanatçı ara...' : 'Video ara...'}" onkeydown="if(event.key==='Enter')searchYt(${audioOnly})"><button class="p-btn" onclick="searchYt(${audioOnly})">🔍 Ara</button></div><div id="ytResults" class="ch-grid"><small style="color:var(--muted)">Arama yapın veya sesli "Kral ... çal" deyin.</small></div>`;
  if (!audioOnly && activeVideoSource && activeVideoSource.type === 'yt') attachActiveVideoToCurrentSlot();
}
async function searchYt(audioOnly) {
  const q = (document.getElementById('ytSearchIn') || {}).value?.trim(); if (!q) return;
  const resEl = document.getElementById('ytResults'); if (resEl) resEl.innerHTML = '<small style="color:var(--muted)">Aranıyor...</small>';
  try {
    const res = await (await fetch(`/api/yt/search?q=${encodeURIComponent(q)}`)).json(); ytItemsCache = res.items || [];
    if (!ytItemsCache.length) { if (resEl) resEl.innerHTML = `<small style="color:var(--muted)">${esc(res.error || 'Sonuç bulunamadı.')}</small>`; return; }
    resEl.innerHTML = ytItemsCache.map((it, i) => `<div class="ch-card" onclick="playYtIdx(${i},${audioOnly})"><div class="ch-logo">${it.thumb ? `<img src="${esc(it.thumb)}">` : '▶️'}</div><div class="ch-meta"><div class="ch-name">${esc(it.title)}</div><div class="ch-info">${esc(it.channel || 'YouTube')}</div></div></div>`).join('');
  } catch (e) { if (resEl) resEl.innerHTML = '<small style="color:var(--muted)">Arama hatası.</small>'; }
}
async function playYtIdx(idx, audioOnly) {
  const it = ytItemsCache[idx]; if (!it) return; toast('Yükleniyor...');
  try {
    const res = await (await fetch(`/api/yt/play?url=${encodeURIComponent(it.url)}&type=${audioOnly ? 'audio' : 'video'}&logo=${encodeURIComponent(it.thumb || '')}`)).json();
    if (!res.ok) { toast(res.error || 'Oynatılamadı'); return; }
    if (audioOnly || !res.videoUrl) {
      switchToAudioMedia('yt', res.id || 'yt', res.title || it.title, 'YouTube Music', it.thumb || '');
      toast('🎵 Çalınıyor: ' + (res.title || it.title)); pollState();
    } else playVideoInView('yt', res.id, res.title || it.title, res.videoUrl, it.thumb || '', null, false);
  } catch (e) { toast('YouTube açılamadı'); }
}

function hasLeftDockVisible() {
  return !_isPhoneClient && curView !== 'tv' && window.innerWidth > 720 && window.innerHeight > 460;
}
function isFullPlayerOpen() {
  return !!document.getElementById('fullPlayer')?.classList.contains('show');
}
function restoreStaticArtIfNeeded(s) {
  const mi = getEffectiveMediaInfo(s || st || {});
  const effType = mi.type;
  const effLogo = mi.logo || '';
  const artFallback = effType === 'tv' ? '📺' : (effType === 'yt' || effType === 'ytm') ? '🎵' : effType === 'spotify' ? '🎧' : '📻';
  const artHtml = effLogo ? `<img src="${esc(effLogo)}" onerror="this.parentElement.textContent='${artFallback}'">` : artFallback;
  const artKey = effLogo || artFallback;
  const artEl = document.getElementById('ldArt');
  if (artEl && !artEl.classList.contains('tv-dock-active') && !artEl.querySelector('.video-stage')) {
    if (artEl.dataset.logo !== artKey || !artEl.innerHTML.trim()) { artEl.dataset.logo = artKey; artEl.innerHTML = artHtml; }
  }
  const fpArt = document.getElementById('fpArt');
  if (fpArt && !fpArt.classList.contains('fp-video-active') && !fpArt.querySelector('.video-stage')) {
    if (fpArt.dataset.logo !== artKey || !fpArt.innerHTML.trim()) { fpArt.dataset.logo = artKey; fpArt.innerHTML = artHtml; }
  }
}
function syncVideoSlotClasses(slotId, type) {
  const tvLayout = document.getElementById('tvLayout');
  if (tvLayout) tvLayout.classList.toggle('has-video', slotId === 'tvVideoSlot');
  const fp = document.getElementById('fullPlayer');
  if (fp) {
    fp.classList.toggle('video-mode', slotId === 'fpArt');
    fp.classList.toggle('is-tv', slotId === 'fpArt' && type === 'tv');
    fp.classList.toggle('is-tv-audio', !activeVideoSource && st.activeMediaType === 'tv');
  }
  const fpArt = document.getElementById('fpArt');
  if (fpArt) {
    const isFp = slotId === 'fpArt';
    fpArt.classList.toggle('fp-video-active', isFp);
    if (!isFp && !fpArt.querySelector('.video-stage')) fpArt.dataset.logo = '';
  }
  const ldArt = document.getElementById('ldArt');
  if (ldArt) {
    const isLd = slotId === 'ldArt';
    ldArt.classList.toggle('tv-dock-active', isLd);
    if (!isLd && !ldArt.querySelector('.video-stage')) ldArt.dataset.logo = '';
  }
  restoreStaticArtIfNeeded(st);
}
function getVideoSlot(type) {
  if (spOpen) return document.getElementById('videoParking');
  if (isFullPlayerOpen()) {
    const fpArt = document.getElementById('fpArt');
    if (fpArt) return fpArt;
  }
  if (type === 'tv' && curView === 'tv') {
    const tvSlot = document.getElementById('tvVideoSlot');
    if (tvSlot) return tvSlot;
  }
  if (type === 'yt' && curView === 'yt') {
    const ytSlot = document.getElementById('ytVideoSlot');
    if (ytSlot) return ytSlot;
  }
  if (type === 'local' && curView === 'media') {
    const mSlot = document.getElementById('mediaVideoSlot');
    if (mSlot) return mSlot;
  }
  if (type === 'tv' && hasLeftDockVisible()) {
    const art = document.getElementById('ldArt');
    if (art) return art;
  }
  return document.getElementById('videoParking');
}
function parkVideoStageIfInViewBox() {
  const vb = document.getElementById('viewBox');
  const stage = vb?.querySelector('.video-stage');
  const parking = document.getElementById('videoParking');
  if (stage && parking) parking.appendChild(stage);
}
function attachActiveVideoToCurrentSlot() {
  if (!activeVideoSource) { syncVideoSlotClasses('', ''); return; }
  const stage = document.querySelector('.video-stage');
  const vid = document.getElementById('kralVid');
  if (!stage || !vid) { mountVideoStage(activeVideoSource, false); return; }
  const slot = getVideoSlot(activeVideoSource.type);
  if (!slot) return;
  const shouldPlay = !vid.paused && !videoUserPaused;
  if (stage.parentElement !== slot) {
    slot.innerHTML = '';
    slot.appendChild(stage);
    if (shouldPlay) vid.play().catch(() => {});
  }
  syncVideoSlotClasses(slot.id, activeVideoSource.type);
}

function stopExtIfActive() {
  if (extBgMedia && extBgMedia.active) {
    _extBgActiveStopGuard = Date.now();
    _extBgHoldUntil = 0;
    extBgMedia = { active: false };
    try { window.AndroidHost?.stopExtBgMedia?.(); } catch (e) {}
    if (_isPhoneClient && !_inSyncApply) {
      emitSync('media_stop', { stopExt: true }, 'aa');
    }
  }
}

function switchToAudioMedia(type, id, name, sub, logo) {
  stopExtIfActive();
  closeActiveVideo(false);
  if (_isPhoneClient && !_inSyncApply) emitSync('video_cmd', { action: 'close_local' });
  st.activeMediaType = type || 'radio';
  st.activeRadioId = id || '';
  st.activeRadioName = name || 'Seçilmedi';
  st.activeMediaSub = sub || 'Canlı Yayın';
  st.activeMediaLogo = logo || '';
  st.radioPlaying = true;
  applyLiveState(st);
}

function playVideoInView(type, id, title, url, logo, urls, forceFs) {
  stopExtIfActive();
  if (prefs.drivingWarn !== false && (st.speed || 0) >= 20) toast('⚠️ Sürüş güvenliği: Hareket halindeyken dikkatli olun');
  const urlList = Array.isArray(urls) && urls.length ? urls : [url];
  activeVideoSource = { type, id, title, url: urlList[0], urls: urlList, urlIdx: 0, logo };
  activeVideoStartedAt = Date.now();
  videoUserPaused = false;
  if (engNodes && engCtx) {
    try { engNodes.master.gain.setTargetAtTime(0, engCtx.currentTime, 0.04); } catch (e) {}
  }
  if (type === 'tv') {
    st.activeMediaType = 'tv';
    st.activeRadioId = id;
    st.activeRadioName = title;
    st.activeMediaSub = 'Canlı TV';
    st.activeMediaUrl = urlList[0];
    st.activeMediaLogo = logo || '';
    st.radioPlaying = true;
    updateTvGridHighlight(id);
    if (!_inSyncApply) {
      fetch(`/api/tv/play?id=${encodeURIComponent(id)}&name=${encodeURIComponent(title)}&url=${encodeURIComponent(urlList[0])}&logo=${encodeURIComponent(logo || '')}&audioOnly=0`).then(pollState);
      if (_isPhoneClient) {
        emitSync('tv_play', { id, name: title, url: urlList[0], urls: urlList, logo: logo || '', audioOnly: false, fullscreen: !!forceFs }, 'aa');
      } else {
        emitSync('tv_play', { id, name: title, url: urlList[0], logo: logo || '' }, 'phone');
      }
    }
  } else {
    if (!_inSyncApply && st.radioPlaying && st.activeMediaType === 'radio') fetch('/api/radio/stop').catch(() => {});
    st.activeMediaType = type;
    st.activeRadioId = id;
    st.activeRadioName = title;
    st.activeMediaSub = type === 'yt' ? 'YouTube' : 'Telefon Medyası';
    st.activeMediaLogo = logo || '';
    st.radioPlaying = true;
    if (_isPhoneClient && !_inSyncApply) {
      if (type === 'yt') emitSync('yt_play', { id, title, url: urlList[0], logo: logo || '', fullscreen: !!forceFs }, 'aa');
      else if (type === 'local') emitSync('local_video', { id, title, url: urlList[0], fullscreen: !!forceFs }, 'aa');
    }
  }
  mountVideoStage(activeVideoSource, !!forceFs);
  syncVideoPlayUi();
  updateClockAndGreet();
}

function syncVideoPlayUi() {
  const mi = getEffectiveMediaInfo(st);
  const isPlaying = mi.playing;
  const hasMedia = mi.hasMedia;
  const title = mi.title;
  const catLbl = mi.catLbl;
  const sub = mi.sub;
  document.getElementById('hdrMediaBar')?.classList.toggle('show', !!hasMedia);
  document.getElementById('miniBar')?.classList.toggle('has-media', !!hasMedia);
  setTxt('hdrMediaTitle', title); setTxt('hdrPlayBtn', isPlaying ? '⏸' : '▶');
  setTxt('ldCat', catLbl); setTxt('ldTitle', title); setTxt('ldSub', sub); setTxt('ldPlay', isPlaying ? '⏸' : '▶');
  setTxt('mbTitle', title); setTxt('mbSub', sub); setTxt('mbPlay', isPlaying ? '⏸' : '▶');
  setTxt('fpTitle', title); setTxt('fpSub', sub); setTxt('fpPlay', isPlaying ? '⏸' : '▶');
  setTxt('fpStatus', isPlaying ? (mi.source === 'ext' ? '● ARKA PLAN' : '● CANLI') : 'DURAKLATILDI');
  setTxt('spMediaTitle', hasMedia ? title : 'Medya seçilmedi'); setTxt('spMediaSub', hasMedia ? sub : 'Canlı yayın veya müzik'); setTxt('spPlayBtn', isPlaying ? '⏸' : '▶');
  document.getElementById('hdrAudioWave')?.classList.toggle('paused', !isPlaying);
}

function tryNextVideoUrl(src) {
  if (!src || !Array.isArray(src.urls) || src.urlIdx + 1 >= src.urls.length) return false;
  src.urlIdx++;
  src.url = src.urls[src.urlIdx];
  toast(`Yedek yayın deneniyor (${src.urlIdx + 1}/${src.urls.length})...`);
  mountVideoStage(src, !!document.querySelector('.video-stage.fs'));
  return true;
}

function mountVideoStage(src, forceFs) {
  const slot = getVideoSlot(src.type); if (!slot) return;
  destroyHls();
  document.querySelectorAll('.video-stage').forEach(el => el.remove());
  const autoMutePhone = _isPhoneClient && !!st.aaConnected && cfgGet('aaAutoSync', true);
  phoneVideoMutedForAa = autoMutePhone;
  const aaMuteBtnHtml = (_isPhoneClient && st.aaConnected)
    ? `<button id="vidAaMuteBtn" class="s-btn${autoMutePhone ? ' aa-live' : ''}" onclick="togglePhoneVideoMute()">${autoMutePhone ? '🔇 Araçta Çalıyor' : '🔊 Tel Sesi Açık'}</button>`
    : '';
  slot.innerHTML = `<div class="video-stage"><video id="kralVid" controls autoplay playsinline${autoMutePhone ? ' muted' : ''}></video><div class="video-bar"><b style="font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(src.title)}</b><div style="display:flex;gap:6px;flex-shrink:0">${aaMuteBtnHtml}${src.type === 'tv' ? '<button class="s-btn" onclick="switchTvAudioOnly()">🔊 Sadece Ses</button>' : ''}<button class="s-btn fs-btn" onclick="toggleVideoFullscreen()">⛶ Tam Ekran</button><button class="s-btn red" onclick="closeActiveVideo(true)">✕</button></div></div></div>`;
  syncVideoSlotClasses(slot.id, src.type);
  const stage = slot.querySelector('.video-stage');
  const vid = document.getElementById('kralVid'); if (!vid || !stage) return;
  if (autoMutePhone) {
    vid.muted = true;
  } else if (_remoteVolPct !== null && isFinite(_remoteVolPct)) {
    vid.volume = Math.max(0, Math.min(1, _remoteVolPct / 100));
    vid.muted = _remoteVolPct === 0;
  }

  vid.addEventListener('play', () => {
    videoUserPaused = false;
    syncVideoPlayUi();
    if (_isPhoneClient && !_inSyncApply && !window._suppressVidEmit) {
      emitSync('video_cmd', { action: 'play' }, 'aa');
      fetch('/api/media/state?playing=1').catch(() => {});
    }
  });
  vid.addEventListener('pause', () => {
    if (vid.readyState >= 1) {
      videoUserPaused = true;
      syncVideoPlayUi();
      if (_isPhoneClient && !_inSyncApply && !window._suppressVidEmit && !vid.ended) {
        emitSync('video_cmd', { action: 'pause' }, 'aa');
        fetch('/api/media/state?playing=0').catch(() => {});
      }
    }
  });

  let lastTapT = 0;
  stage.addEventListener('touchend', e => {
    if (e.target.closest('button')) return;
    const now = Date.now();
    if (now - lastTapT < 340) {
      lastTapT = 0;
      if (e.cancelable) e.preventDefault();
      toggleVideoFullscreen();
    } else {
      lastTapT = now;
    }
  }, { passive: false });
  stage.addEventListener('dblclick', e => {
    if (e.target.closest('button')) return;
    toggleVideoFullscreen();
  });

  const isHls = src.type === 'tv' && (src.url.includes('.m3u8') || !src.url.includes('.mp4'));
  const playUrl = isHls ? `/api/tv/proxy?u=${encodeURIComponent(src.url)}` : src.url;
  if (isHls && window.Hls && Hls.isSupported()) {
    hlsInst = new Hls({ enableWorker: true, lowLatencyMode: true }); hlsInst.loadSource(playUrl); hlsInst.attachMedia(vid);
    hlsInst.on(Hls.Events.MANIFEST_PARSED, () => vid.play().catch(() => {}));
    hlsInst.on(Hls.Events.ERROR, (_, data) => {
      if (data.fatal) {
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR) hlsInst.recoverMediaError();
        else if (!tryNextVideoUrl(src)) { destroyHls(); vid.src = src.url; vid.play().catch(() => {}); }
      }
    });
  } else {
    vid.src = playUrl;
    vid.onerror = () => tryNextVideoUrl(src);
    vid.play().catch(() => {});
  }
  if (forceFs || Date.now() < (window._wantVideoFullscreenUntil || 0)) {
    window._wantVideoFullscreenUntil = 0;
    setVideoFullscreen(true);
  }
}
function switchTvAudioOnly() {
  if (!activeVideoSource || activeVideoSource.type !== 'tv') return;
  const s = activeVideoSource;
  closeActiveVideo(false);
  if (_isPhoneClient && !_inSyncApply) emitSync('video_cmd', { action: 'audio_only' });
  fetch(`/api/tv/play?id=${encodeURIComponent(s.id)}&name=${encodeURIComponent(s.title)}&url=${encodeURIComponent(s.url)}&logo=${encodeURIComponent(s.logo || '')}&audioOnly=1`).then(pollState);
  toast('Ses moduna geçildi 🔊');
}
function destroyHls() { if (hlsInst) { try { hlsInst.destroy(); } catch (e) {} hlsInst = null; } }
function closeActiveVideo(stopBackend) {
  const wasTv = activeVideoSource?.type === 'tv';
  const prevSync = _inSyncApply;
  _inSyncApply = true;
  try { setVideoFullscreen(false); } finally { _inSyncApply = prevSync; }
  destroyHls();
  activeVideoSource = null;
  videoUserPaused = false;
  phoneVideoMutedForAa = false;
  document.querySelectorAll('.video-stage').forEach(el => el.remove());
  ['tvVideoSlot', 'ytVideoSlot', 'mediaVideoSlot', 'videoParking'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = ''; });
  syncVideoSlotClasses('', '');
  updateTvGridHighlight('');
  if (stopBackend) {
    if (isFullPlayerOpen()) document.getElementById('fullPlayer')?.classList.remove('show');
    if (_isPhoneClient && !_inSyncApply) {
      emitSync('video_cmd', { action: 'close' });
      if (wasTv) emitSync('media_stop', { stopExt: false }, 'aa');
    }
    if (wasTv) fetch('/api/radio/stop').then(pollState);
  }
  if (window._resetIdleToSpeedo) window._resetIdleToSpeedo();
}

function renderMediaView() {
  const box = document.getElementById('viewBox'); if (!box) return;
  box.innerHTML = `<div class="sub-hdr">${uiBackBtn()}<div class="sub-ttl">Telefon Medyası</div></div><div id="mediaVideoSlot"></div><div class="chip-row"><button class="chip on" id="mTabAud" onclick="loadLocalMediaTab('audio')">🎵 Müzikler</button><button class="chip" id="mTabVid" onclick="loadLocalMediaTab('video')">🎬 Videolar</button></div><div id="localMediaList" class="ch-grid"><small style="color:var(--muted)">Taranıyor...</small></div>`;
  loadLocalMediaTab('audio');
}
async function loadLocalMediaTab(type) {
  document.getElementById('mTabAud')?.classList.toggle('on', type === 'audio'); document.getElementById('mTabVid')?.classList.toggle('on', type === 'video');
  const el = document.getElementById('localMediaList'); if (!el) return;
  try {
    localMediaCache = (await (await fetch(`/api/media/list?type=${type}`)).json()).items || [];
    if (!localMediaCache.length) { el.innerHTML = '<small style="color:var(--muted)">Dosya bulunamadı.</small>'; return; }
    el.innerHTML = localMediaCache.map((it, i) => `<div class="ch-card" onclick="playLocalIdx(${i},'${type}')"><div class="ch-logo">${type === 'audio' ? '🎵' : '🎬'}</div><div class="ch-meta"><div class="ch-name">${esc(it.title)}</div><div class="ch-info">${esc(it.artist || (type === 'audio' ? 'Müzik' : 'Video'))}</div></div></div>`).join('');
  } catch (e) { el.innerHTML = '<small style="color:var(--muted)">Medya okunamadı.</small>'; }
}
function playLocalIdx(i, type) {
  const it = localMediaCache[i]; if (!it) return;
  if (type === 'audio') {
    switchToAudioMedia('local', String(it.id), it.title, it.artist || 'Telefon Medyası', '');
    fetch(`/api/media/playAudio?id=${it.id}&title=${encodeURIComponent(it.title)}`).then(pollState);
  } else playVideoInView('local', String(it.id), it.title, `/api/media/stream?type=video&id=${it.id}`, '', null, false);
}

function renderWebView() {
  const box = document.getElementById('viewBox'); if (!box) return;
  const links = [
    { id: 'google', name: 'Google', url: 'https://www.google.com', ico: '🔍' }, { id: 'ytm', name: 'YT Müzik', url: 'https://music.youtube.com', ico: '🎵' },
    { id: 'yt', name: 'YouTube', url: 'https://m.youtube.com', ico: '▶️' }, { id: 'netflix', name: 'Netflix', url: 'https://www.netflix.com', ico: '🎞️' },
    { id: 'prime', name: 'Prime Video', url: 'https://www.primevideo.com', ico: '📦' }, { id: 'disney', name: 'Disney+', url: 'https://www.disneyplus.com', ico: '✨' },
    { id: 'tod', name: 'TOD TV', url: 'https://www.todtv.com.tr', ico: '⚽' }, { id: 'tabii', name: 'tabii', url: 'https://www.tabii.com', ico: '📡' },
    { id: 'spotify', name: 'Spotify', url: 'https://open.spotify.com', ico: '🎧' }
  ];
  box.innerHTML = `<div class="sub-hdr">${uiBackBtn()}<div class="sub-ttl">Web Tarayıcı</div></div><div class="row-actions"><input id="webUrlIn" class="inp" style="flex:1" placeholder="https://..." onkeydown="if(event.key==='Enter')openExternalSite(this.value)"><button class="p-btn" onclick="openExternalSite(document.getElementById('webUrlIn').value)">Git</button></div><div class="ch-grid">${links.map(l => { const bHtml = brandLogoHtml(l.id); return `<div class="ch-card" onclick="openExternalSite('${l.url}')"><div class="ch-logo${bHtml ? ' has-brand' : ''}">${bHtml || l.ico}</div><div class="ch-meta"><div class="ch-name">${l.name}</div><div class="ch-info">${l.url}</div></div></div>`; }).join('')}</div>`;
}
function openExternalSite(url) {
  if (!url) return;
  const full = url.startsWith('http://') || url.startsWith('https://') ? url : 'https://' + url;
  const eType = guessExtType(full);
  const eLabel = defaultExtLabel(eType);
  if (eType === 'ytm' || eType === 'yt' || eType === 'spotify') {
    window.onExtBgMedia({ active: true, type: eType, title: eLabel, sub: eLabel, playing: true, url: full }, true);
  }
  if (_isPhoneClient && !_inSyncApply && cfgGet('aaAutoSync', true)) {
    emitSync('ext_url', { url: full, type: eType, label: eLabel, autoPlay: true }, 'aa');
  }
  if (window.AndroidHost?.openExternalWeb) window.AndroidHost.openExternalWeb(full);
  else window.location.href = full;
}

const NAV_PLACE_ICONS = ['⭐', '👨‍👩‍👧', '🏥', '🛒', '🍽️', '🏖️', '🎓', '⚽', '🏋️', '🔧', '🏢', '📍'];
function getNavPlaces() {
  const arr = jParse(prefs.navPlaces || '[]', []);
  return Array.isArray(arr) ? arr : [];
}
function formatDistTr(m) {
  if (m === undefined || m === null || m < 0) return 'Hesaplanıyor';
  return m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${m} m`;
}

function renderNavView() {
  const box = document.getElementById('viewBox'); if (!box) return;
  const places = getNavPlaces();
  window._navPlacesCache = places;
  const homeAddr = (prefs.navHome || '').trim();
  const workAddr = (prefs.navWork || '').trim();
  const homeHasCoord = !!(prefs.navHomeCoord || '').trim();
  const workHasCoord = !!(prefs.navWorkCoord || '').trim();

  const favHtml = places.length
    ? `<div class="nav-fav-list">${places.map((p, i) => `<div class="nav-place-card"><div class="nav-place-ico">${esc(p.ico || '⭐')}</div><div class="nav-place-meta"><div class="nav-place-name">${esc(p.name || 'Kayıtlı Yer')}</div><div class="nav-place-addr">${p.lat && p.lon ? '📍 ' : ''}${esc(p.addr || `${p.lat}, ${p.lon}`)}</div></div><div class="nav-place-acts"><button class="nav-go-btn" onclick="goNavFavIdx(${i})">🧭 Git</button><button class="nav-mini-btn" onclick="openNavPlaceModal(${i})" title="Düzenle">✏️</button><button class="nav-mini-btn red" onclick="deleteNavPlace(${i})" title="Sil">✕</button></div></div>`).join('')}</div>`
    : `<div class="set-card" style="padding:11px 13px"><p style="font-size:12px;color:var(--muted)">Ev ve İş dışında sık gittiğiniz yerleri (aile, yazlık, spor salonu, AVM vb.) ekleyip tek dokunuşla navigasyon başlatabilirsiniz.</p></div>`;

  box.innerHTML =
    `<div class="sub-hdr">${uiBackBtn()}<div class="sub-ttl">Yol Tarifi &amp; Navigasyon</div></div>` +
    `<div class="row-actions"><input id="navQ" class="inp" style="flex:1" placeholder="Hedef, ilçe veya mekan yaz..." onkeydown="if(event.key==='Enter')navGo('custom',this.value)"><button class="p-btn" onclick="navGo('custom',document.getElementById('navQ').value)">🧭 Başlat</button></div>` +
    `<div class="nav-sec-hdr"><span class="nav-sec-ttl">Ev &amp; İş</span></div>` +
    `<div class="nav-hw-grid">` +
      `<div class="nav-place-card"><div class="nav-place-ico">🏠</div><div class="nav-place-meta"><div class="nav-place-name">Ev Adresi</div><div class="nav-place-addr">${homeAddr ? `${homeHasCoord ? '📍 ' : ''}${esc(homeAddr)}` : 'Ayarlanmadı'}</div></div><div class="nav-place-acts"><button class="nav-mini-btn" onclick="editNavAddr('home')" title="Ayarla">✏️</button><button class="nav-go-btn" onclick="poiClick('home')">🧭 Git</button></div></div>` +
      `<div class="nav-place-card"><div class="nav-place-ico">💼</div><div class="nav-place-meta"><div class="nav-place-name">İş Adresi</div><div class="nav-place-addr">${workAddr ? `${workHasCoord ? '📍 ' : ''}${esc(workAddr)}` : 'Ayarlanmadı'}</div></div><div class="nav-place-acts"><button class="nav-mini-btn" onclick="editNavAddr('work')" title="Ayarla">✏️</button><button class="nav-go-btn" onclick="poiClick('work')">🧭 Git</button></div></div>` +
    `</div>` +
    `<div class="nav-sec-hdr"><span class="nav-sec-ttl">Favori Adresler (${places.length})</span><button class="p-btn" style="padding:6px 11px;font-size:12px" onclick="openNavPlaceModal(-1)">+ Yeni Yer Ekle</button></div>` +
    favHtml +
    `<div class="nav-sec-hdr"><span class="nav-sec-ttl">Yakındaki Yerler</span></div>` +
    `<div class="ch-grid">` +
      `<div class="ch-card" onclick="navGo('benzinlik')"><div class="ch-logo">⛽</div><div class="ch-meta"><div class="ch-name">Benzinlik</div><div class="ch-info">En yakın akaryakıt</div></div></div>` +
      `<div class="ch-card" onclick="navGo('dinlenme')"><div class="ch-logo">☕</div><div class="ch-meta"><div class="ch-name">Dinlenme Tesisi</div><div class="ch-info">Mola noktası</div></div></div>` +
      `<div class="ch-card" onclick="navGo('otopark')"><div class="ch-logo">🅿️</div><div class="ch-meta"><div class="ch-name">Otopark</div><div class="ch-info">Yakındaki park alanı</div></div></div>` +
      `<div class="ch-card" onclick="navGo('sarj')"><div class="ch-logo">⚡</div><div class="ch-meta"><div class="ch-name">Şarj İstasyonu</div><div class="ch-info">EV şarj noktası</div></div></div>` +
    `</div>`;
}

function poiClick(kind) {
  const val = kind === 'home' ? (prefs.navHome || '').trim() : (prefs.navWork || '').trim();
  const coord = kind === 'home' ? (prefs.navHomeCoord || '').trim() : (prefs.navWorkCoord || '').trim();
  if (!val && !coord) editNavAddr(kind);
  else navGo(kind);
}

function editNavAddr(kind) {
  const isHome = kind === 'home';
  const coordRaw = isHome ? (prefs.navHomeCoord || '') : (prefs.navWorkCoord || '');
  const parts = coordRaw.split(',').map(x => x.trim());
  openPlacePickerModal({
    mode: kind,
    title: isHome ? '🏠 Ev Adresi Ayarla' : '💼 İş Adresi Ayarla',
    showName: false,
    addr: isHome ? (prefs.navHome || '') : (prefs.navWork || ''),
    lat: parts.length === 2 ? parts[0] : '',
    lon: parts.length === 2 ? parts[1] : ''
  });
}

function openNavPlaceModal(idx) {
  const places = getNavPlaces();
  const p = idx >= 0 ? places[idx] : null;
  openPlacePickerModal({
    mode: 'fav',
    idx,
    title: p ? '✏️ Favori Adresi Düzenle' : '⭐ Yeni Favori Adres Ekle',
    showName: true,
    name: p?.name || '',
    ico: p?.ico || '⭐',
    addr: p?.addr || '',
    lat: p?.lat || '',
    lon: p?.lon || ''
  });
}

function openManualParkPicker() {
  openPlacePickerModal({
    mode: 'park',
    title: '🅿️ Park Konumunu Manuel Seç',
    showName: false,
    addr: st.parkAddr || '',
    lat: st.parkLat || '',
    lon: st.parkLon || ''
  });
}

function openPlacePickerModal(opts) {
  window._placePick = {
    mode: opts.mode,
    idx: opts.idx ?? -1,
    ico: opts.ico || '⭐',
    lat: opts.lat || '',
    lon: opts.lon || '',
    results: []
  };
  const icoHtml = opts.showName
    ? `<div class="nav-ico-row">${NAV_PLACE_ICONS.map(ic => `<button type="button" class="nav-ico-pick${window._placePick.ico === ic ? ' sel' : ''}" onclick="pickPlaceIcon(this,'${ic}')">${ic}</button>`).join('')}</div>` +
      `<input id="ppNameIn" class="inp" value="${esc(opts.name || '')}" placeholder="Yer adı (örn. Annemler, Spor Salonu, Yazlık)">`
    : '';
  const hasCoord = !!(opts.lat && opts.lon);
  showModal(
    `<h3>${esc(opts.title)}</h3>` +
    icoHtml +
    `<div style="display:flex;gap:7px;flex-wrap:wrap">` +
      `<button type="button" class="p-btn" style="flex:1;min-width:140px" onclick="fillPlaceFromGps()">📍 Şu Anki Konum (GPS)</button>` +
      `<button type="button" class="s-btn" style="flex:1;min-width:140px;border-color:rgba(217,180,91,0.55);color:#FDE68A" onclick="openMapPickerModal()">🗺️ Haritadan Seç</button>` +
    `</div>` +
    `<div style="display:flex;gap:6px">` +
      `<input id="ppSearchIn" class="inp" style="flex:1" placeholder="Adres, mahalle veya mekan ara..." onkeydown="if(event.key==='Enter')searchPlaceModal()">` +
      `<button type="button" class="s-btn" onclick="searchPlaceModal()">🔍 Ara</button>` +
    `</div>` +
    `<div id="ppResults" class="nav-res-list"></div>` +
    `<input id="ppAddrIn" class="inp" value="${esc(opts.addr || '')}" placeholder="Seçilen adres veya manuel adres / koordinat" oninput="onPlaceAddrManualInput(this.value)">` +
    `<div id="ppCoordStat">${hasCoord ? `<span class="nav-coord-badge">📍 Kesin GPS koordinatı kayıtlı (${esc(opts.lat)}, ${esc(opts.lon)})</span>` : '<small style="color:var(--muted)">İpucu: GPS, Arama veya Haritadan Seç ile nokta atışı rota açılır.</small>'}</div>` +
    `<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:4px">` +
      (opts.mode === 'home' || opts.mode === 'work' ? `<button type="button" class="s-btn red" style="margin-right:auto" onclick="clearHomeWorkAddr('${opts.mode}')">Temizle</button>` : '') +
      `<button type="button" class="s-btn" onclick="closeModal()">İptal</button>` +
      `<button type="button" class="p-btn" onclick="savePlacePickerModal()">✓ Kaydet</button>` +
    `</div>`
  );
}

let _mpMap = null;
let _mpMarker = null;
let _mpState = { lat: 41.0082, lon: 28.9784, addr: '', name: '', results: [] };
let _mpRevTimer = null;

function ensureLeafletLoaded() {
  if (window.L && typeof window.L.map === 'function') return Promise.resolve(true);
  if (window._leafletLoadingPromise) return window._leafletLoadingPromise;
  window._leafletLoadingPromise = new Promise((resolve) => {
    try {
      if (!document.getElementById('leaflet-css')) {
        const lnk = document.createElement('link');
        lnk.id = 'leaflet-css';
        lnk.rel = 'stylesheet';
        lnk.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(lnk);
      }
      const scr = document.createElement('script');
      scr.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      scr.onload = () => resolve(!!(window.L && window.L.map));
      scr.onerror = () => resolve(false);
      document.head.appendChild(scr);
      setTimeout(() => resolve(!!(window.L && window.L.map)), 9000);
    } catch (e) {
      resolve(false);
    }
  });
  return window._leafletLoadingPromise;
}

function ensureMapPickerDom() {
  let el = document.getElementById('mapPickOverlay');
  if (el) return el;
  el = document.createElement('div');
  el.id = 'mapPickOverlay';
  el.onclick = (e) => { if (e.target === el) closeMapPickerModal(); };
  el.innerHTML =
    `<div class="mp-card">` +
      `<div class="mp-hdr">` +
        `<h3>🗺️ Haritadan Konum Seç</h3>` +
        `<div style="flex:1"></div>` +
        `<button type="button" class="s-btn" style="padding:6px 10px" onclick="gpsMapPicker()">📍 Konumum</button>` +
        `<button type="button" class="back-btn" onclick="closeMapPickerModal()" title="Kapat">✕</button>` +
      `</div>` +
      `<div class="mp-search-row">` +
        `<input id="mpSearchIn" class="inp" placeholder="Haritada ara (ilçe, sokak, mekan)..." onkeydown="if(event.key==='Enter')searchMapPicker()">` +
        `<button type="button" class="s-btn" onclick="searchMapPicker()">🔍 Ara</button>` +
      `</div>` +
      `<div id="mpRes" class="mp-res"></div>` +
      `<div class="mp-map-wrap">` +
        `<div id="mpMap"></div>` +
        `<div class="mp-hint">Haritaya dokunun veya pini sürükleyin</div>` +
      `</div>` +
      `<div class="mp-foot">` +
        `<div class="mp-addr-box">` +
          `<div id="mpAddrTxt" class="mp-addr-txt">Konum seçiliyor...</div>` +
          `<div id="mpCoordTxt" class="mp-coord-txt">--</div>` +
        `</div>` +
        `<div class="mp-actions">` +
          `<button type="button" class="s-btn" onclick="closeMapPickerModal()">İptal</button>` +
          `<button type="button" class="p-btn" onclick="confirmMapPicker()">✓ Bu Konumu Seç</button>` +
        `</div>` +
      `</div>` +
    `</div>`;
  document.body.appendChild(el);
  return el;
}

async function openMapPickerModal() {
  const ov = ensureMapPickerDom();
  ov.classList.add('show');
  const existingLat = parseFloat(window._placePick?.lat);
  const existingLon = parseFloat(window._placePick?.lon);
  const gpsLat = parseFloat(st.lat || st.parkLat);
  const gpsLon = parseFloat(st.lon || st.parkLon);
  const initLat = isFinite(existingLat) ? existingLat : (isFinite(gpsLat) && Math.abs(gpsLat) > 0.1 ? gpsLat : 41.0082);
  const initLon = isFinite(existingLon) ? existingLon : (isFinite(gpsLon) && Math.abs(gpsLon) > 0.1 ? gpsLon : 28.9784);
  _mpState = {
    lat: initLat,
    lon: initLon,
    addr: (document.getElementById('ppAddrIn')?.value || '').trim(),
    name: '',
    results: []
  };
  const resBox = document.getElementById('mpRes'); if (resBox) resBox.innerHTML = '';
  const si = document.getElementById('mpSearchIn'); if (si) si.value = '';
  setTxt('mpAddrTxt', _mpState.addr || 'Haritadan bir nokta seçin');
  setTxt('mpCoordTxt', `${initLat.toFixed(6)}, ${initLon.toFixed(6)}`);

  const mapDiv = document.getElementById('mpMap');
  const ok = await ensureLeafletLoaded();
  if (!ok) {
    if (mapDiv) mapDiv.innerHTML = '<div style="padding:24px;text-align:center;color:#FCA5A5;font-size:13px">Harita yüklenemedi. İnternet bağlantınızı kontrol edin veya yukarıdaki Arama / GPS butonunu kullanın.</div>';
    return;
  }
  try {
    if (!_mpMap) {
      _mpMap = L.map('mpMap', { zoomControl: true, attributionControl: false }).setView([initLat, initLon], 15);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(_mpMap);
      _mpMarker = L.marker([initLat, initLon], { draggable: true }).addTo(_mpMap);
      _mpMap.on('click', (e) => setMapPickerPin(e.latlng.lat, e.latlng.lng, false));
      _mpMarker.on('dragend', () => {
        const ll = _mpMarker.getLatLng();
        setMapPickerPin(ll.lat, ll.lng, false);
      });
    } else {
      _mpMap.setView([initLat, initLon], 15);
      _mpMarker.setLatLng([initLat, initLon]);
    }
    setTimeout(() => { try { _mpMap.invalidateSize(); } catch (e) {} }, 120);
    if (!_mpState.addr) reverseGeocodeMapPicker(initLat, initLon);
  } catch (e) {
    if (mapDiv) mapDiv.innerHTML = '<div style="padding:24px;text-align:center;color:#FCA5A5;font-size:13px">Harita başlatılamadı.</div>';
  }
}

function closeMapPickerModal() {
  document.getElementById('mapPickOverlay')?.classList.remove('show');
}

function setMapPickerPin(lat, lon, pan) {
  const nLat = Number(lat), nLon = Number(lon);
  if (!isFinite(nLat) || !isFinite(nLon)) return;
  _mpState.lat = nLat;
  _mpState.lon = nLon;
  if (_mpMarker) _mpMarker.setLatLng([nLat, nLon]);
  if (pan && _mpMap) _mpMap.setView([nLat, nLon], Math.max(_mpMap.getZoom() || 15, 16));
  setTxt('mpCoordTxt', `${nLat.toFixed(6)}, ${nLon.toFixed(6)}`);
  clearTimeout(_mpRevTimer);
  setTxt('mpAddrTxt', 'Adres çözümleniyor...');
  _mpRevTimer = setTimeout(() => reverseGeocodeMapPicker(nLat, nLon), 320);
}

async function reverseGeocodeMapPicker(lat, lon) {
  try {
    const r = await (await fetch(`/api/nav/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`)).json();
    if (r && r.ok && r.addr) {
      _mpState.addr = String(r.addr).trim();
      setTxt('mpAddrTxt', _mpState.addr);
      return;
    }
  } catch (e) {}
  try {
    const nr = await (await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&accept-language=tr`)).json();
    if (nr && nr.display_name) {
      _mpState.addr = nr.display_name;
      setTxt('mpAddrTxt', _mpState.addr);
      return;
    }
  } catch (e) {}
  _mpState.addr = `${Number(lat).toFixed(6)}, ${Number(lon).toFixed(6)}`;
  setTxt('mpAddrTxt', _mpState.addr);
}

async function gpsMapPicker() {
  setTxt('mpAddrTxt', 'GPS konumu alınıyor...');
  try {
    const res = await (await fetch('/api/nav/currentLoc')).json();
    if (!res.ok) { toast(res.error || 'Konum alınamadı'); return; }
    const lat = Number(res.lat), lon = Number(res.lon);
    _mpState.lat = lat; _mpState.lon = lon;
    _mpState.addr = (res.addr || res.city || `${lat.toFixed(6)}, ${lon.toFixed(6)}`).trim();
    if (_mpMarker) _mpMarker.setLatLng([lat, lon]);
    if (_mpMap) _mpMap.setView([lat, lon], 16);
    setTxt('mpAddrTxt', _mpState.addr);
    setTxt('mpCoordTxt', `${lat.toFixed(6)}, ${lon.toFixed(6)}`);
  } catch (e) {
    toast('GPS konumu alınamadı');
  }
}

async function searchMapPicker() {
  const q = (document.getElementById('mpSearchIn')?.value || '').trim();
  const box = document.getElementById('mpRes');
  if (q.length < 2) { toast('En az 2 karakter yazın'); return; }
  if (box) box.innerHTML = '<small style="color:var(--muted)">Aranıyor...</small>';
  try {
    const res = await (await fetch(`/api/nav/search?q=${encodeURIComponent(q)}`)).json();
    const items = res.items || [];
    _mpState.results = items;
    if (!items.length) {
      if (box) box.innerHTML = '<small style="color:var(--muted)">Sonuç bulunamadı.</small>';
      return;
    }
    if (box) {
      box.innerHTML = items.slice(0, 6).map((it, i) => `<button type="button" class="nav-res-item" onclick="selectMapSearchResult(${i})"><b>${esc(it.name)}</b><small>${esc(it.addr)}</small></button>`).join('');
    }
  } catch (e) {
    if (box) box.innerHTML = '<small style="color:#FCA5A5">Arama hatası (internet bağlantısını kontrol edin).</small>';
  }
}

function selectMapSearchResult(i) {
  const it = _mpState.results?.[i];
  if (!it) return;
  const lat = Number(it.lat), lon = Number(it.lon);
  _mpState.lat = lat; _mpState.lon = lon;
  _mpState.addr = it.addr || it.name || `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
  _mpState.name = it.name || '';
  if (_mpMarker) _mpMarker.setLatLng([lat, lon]);
  if (_mpMap) _mpMap.setView([lat, lon], 16);
  const box = document.getElementById('mpRes'); if (box) box.innerHTML = '';
  setTxt('mpAddrTxt', _mpState.addr);
  setTxt('mpCoordTxt', `${lat.toFixed(6)}, ${lon.toFixed(6)}`);
}

function confirmMapPicker() {
  const lat = Number(_mpState.lat).toFixed(6);
  const lon = Number(_mpState.lon).toFixed(6);
  const addr = (_mpState.addr || `${lat}, ${lon}`).trim();
  if (window._placePick) {
    window._placePick.lat = lat;
    window._placePick.lon = lon;
  }
  const addrIn = document.getElementById('ppAddrIn');
  if (addrIn) addrIn.value = addr;
  const nameIn = document.getElementById('ppNameIn');
  if (nameIn && !nameIn.value.trim() && _mpState.name) nameIn.value = _mpState.name;
  const cs = document.getElementById('ppCoordStat');
  if (cs) cs.innerHTML = `<span class="nav-coord-badge">🗺️ Haritadan seçildi (${esc(lat)}, ${esc(lon)})</span>`;
  closeMapPickerModal();
  toast('Haritadan konum seçildi ✓');
}

function pickPlaceIcon(btn, ic) {
  if (!window._placePick) return;
  window._placePick.ico = ic;
  document.querySelectorAll('.nav-ico-pick').forEach(b => b.classList.remove('sel'));
  btn?.classList.add('sel');
}

function onPlaceAddrManualInput(val) {
  if (!window._placePick) return;
  const m = String(val || '').trim().match(/^(-?\d+\.\d+),\s*(-?\d+\.\d+)$/);
  if (m) {
    window._placePick.lat = m[1];
    window._placePick.lon = m[2];
    const cs = document.getElementById('ppCoordStat');
    if (cs) cs.innerHTML = `<span class="nav-coord-badge">📍 Koordinat algılandı (${esc(m[1])}, ${esc(m[2])})</span>`;
  } else {
    window._placePick.lat = '';
    window._placePick.lon = '';
    const cs = document.getElementById('ppCoordStat');
    if (cs) cs.innerHTML = '<small style="color:var(--muted)">Manuel adres olarak kaydedilecek.</small>';
  }
}

async function fillPlaceFromGps() {
  const cs = document.getElementById('ppCoordStat');
  if (cs) cs.innerHTML = '<small style="color:var(--accent)">📍 GPS konumu ve adres alınıyor...</small>';
  try {
    const res = await (await fetch('/api/nav/currentLoc')).json();
    if (!res.ok) {
      if (cs) cs.innerHTML = `<small style="color:#FCA5A5">${esc(res.error || 'Konum alınamadı')}</small>`;
      toast(res.error || 'GPS konumu alınamadı');
      return;
    }
    const lat = Number(res.lat).toFixed(6), lon = Number(res.lon).toFixed(6);
    const addr = (res.addr || res.city || `${lat}, ${lon}`).trim();
    if (window._placePick) { window._placePick.lat = lat; window._placePick.lon = lon; }
    const addrIn = document.getElementById('ppAddrIn');
    if (addrIn) addrIn.value = addr;
    if (cs) cs.innerHTML = `<span class="nav-coord-badge">📍 GPS konumu alındı (${esc(lat)}, ${esc(lon)})</span>`;
    toast('Mevcut konum dolduruldu ✓');
  } catch (e) {
    if (cs) cs.innerHTML = '<small style="color:#FCA5A5">Konum alınırken hata oluştu.</small>';
  }
}

async function searchPlaceModal() {
  const q = (document.getElementById('ppSearchIn') || {}).value?.trim() || '';
  const box = document.getElementById('ppResults');
  if (q.length < 2) { toast('En az 2 karakter yazın'); return; }
  if (box) box.innerHTML = '<small style="color:var(--muted)">Aranıyor...</small>';
  try {
    const res = await (await fetch(`/api/nav/search?q=${encodeURIComponent(q)}`)).json();
    const items = res.items || [];
    if (window._placePick) window._placePick.results = items;
    if (!items.length) {
      if (box) box.innerHTML = '<small style="color:var(--muted)">Sonuç bulunamadı. Daha genel bir adres veya ilçe adı deneyin.</small>';
      return;
    }
    if (box) {
      box.innerHTML = items.map((it, i) => `<button type="button" class="nav-res-item" onclick="selectPlaceResult(${i},this)"><b>${esc(it.name)}</b><small>${esc(it.addr)}</small></button>`).join('');
    }
  } catch (e) {
    if (box) box.innerHTML = '<small style="color:#FCA5A5">Adres araması yapılamadı (internet bağlantısını kontrol edin).</small>';
  }
}

function selectPlaceResult(i, btn) {
  const it = window._placePick?.results?.[i];
  if (!it) return;
  const lat = Number(it.lat).toFixed(6), lon = Number(it.lon).toFixed(6);
  window._placePick.lat = lat;
  window._placePick.lon = lon;
  const addrIn = document.getElementById('ppAddrIn');
  if (addrIn) addrIn.value = it.addr || it.name;
  const nameIn = document.getElementById('ppNameIn');
  if (nameIn && !nameIn.value.trim()) nameIn.value = it.name;
  document.querySelectorAll('.nav-res-item').forEach(el => el.classList.remove('sel'));
  btn?.classList.add('sel');
  const cs = document.getElementById('ppCoordStat');
  if (cs) cs.innerHTML = `<span class="nav-coord-badge">📍 Seçildi (${esc(lat)}, ${esc(lon)})</span>`;
}

async function clearHomeWorkAddr(kind) {
  closeModal();
  await savePrefs(kind === 'home' ? { navHome: '', navHomeCoord: '' } : { navWork: '', navWorkCoord: '' });
  toast('Adres temizlendi');
  if (curView === 'nav') renderNavView();
}

async function savePlacePickerModal() {
  const pp = window._placePick; if (!pp) return;
  const addr = (document.getElementById('ppAddrIn') || {}).value?.trim() || '';
  const coord = (pp.lat && pp.lon) ? `${pp.lat},${pp.lon}` : '';
  if (!addr && !coord) { toast('Önce konum seçin veya adres yazın'); return; }

  if (pp.mode === 'home' || pp.mode === 'work') {
    closeModal();
    await savePrefs(pp.mode === 'home'
      ? { navHome: addr || coord, navHomeCoord: coord }
      : { navWork: addr || coord, navWorkCoord: coord });
    toast(`${pp.mode === 'home' ? 'Ev' : 'İş'} adresi kaydedildi ✓`);
    if (curView === 'nav') renderNavView();
    return;
  }

  if (pp.mode === 'park') {
    if (!pp.lat || !pp.lon) { toast('Park yeri için GPS veya listeden bir konum seçin'); return; }
    closeModal();
    const res = await (await fetch(`/api/park/save?lat=${encodeURIComponent(pp.lat)}&lon=${encodeURIComponent(pp.lon)}&addr=${encodeURIComponent(addr)}`)).json();
    toast(res.ok ? 'Park konumu kaydedildi ✓' : (res.error || 'Kaydedilemedi'));
    await pollState();
    if (curView === 'park') renderParkView();
    return;
  }

  const name = (document.getElementById('ppNameIn') || {}).value?.trim() || addr.split(',')[0].trim() || 'Favori Yer';
  const places = getNavPlaces();
  const entry = { id: 'p_' + Date.now(), name, ico: pp.ico || '⭐', addr: addr || coord, lat: pp.lat || '', lon: pp.lon || '' };
  if (pp.idx >= 0 && pp.idx < places.length) {
    entry.id = places[pp.idx].id || entry.id;
    places[pp.idx] = entry;
  } else {
    places.push(entry);
  }
  closeModal();
  await savePrefs({ navPlaces: JSON.stringify(places) });
  toast('Favori adres kaydedildi ✓');
  if (curView === 'nav') renderNavView();
}

async function deleteNavPlace(idx) {
  const places = getNavPlaces();
  if (idx < 0 || idx >= places.length) return;
  places.splice(idx, 1);
  await savePrefs({ navPlaces: JSON.stringify(places) });
  toast('Adres silindi');
  if (curView === 'nav') renderNavView();
}

function goNavFavIdx(idx) {
  const p = (window._navPlacesCache || getNavPlaces())[idx];
  if (!p) return;
  navGo('custom', p.addr || p.name, p.lat || '', p.lon || '');
}

async function navGo(dest, q = '', lat = '', lon = '') {
  if (dest === 'custom' && !String(q || '').trim() && !lat) { toast('Lütfen bir hedef veya adres yazın'); return; }
  const hasHost = !!(window.AndroidHost && typeof window.AndroidHost.openNavigationUri === 'function');
  toast('Navigasyon başlatılıyor...');
  try {
    const url = `/api/nav/go?dest=${encodeURIComponent(dest)}&q=${encodeURIComponent(q || '')}&lat=${encodeURIComponent(lat || '')}&lon=${encodeURIComponent(lon || '')}&launch=${hasHost ? '0' : '1'}`;
    const res = await (await fetch(url)).json();
    if (hasHost && res && res.ok) {
      window.AndroidHost.openNavigationUri(res.primaryUri || '', res.fallbackUri || '', res.webUri || '', res.pkg || '');
    }
  } catch (e) {
    toast('Navigasyon başlatılamadı');
  }
}

function renderParkView() {
  const box = document.getElementById('viewBox'); if (!box) return;
  const saved = !!st.parkSaved;
  const tStr = st.parkTime ? new Date(st.parkTime).toLocaleString('tr-TR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-';
  const gpsOk = !!st.hasRealGps;
  const addrTxt = (st.parkAddr || '').trim() || (st.parkLat && st.parkLon ? `${Number(st.parkLat).toFixed(5)}, ${Number(st.parkLon).toFixed(5)}` : 'Konum kaydedildi');

  box.innerHTML =
    `<div class="sub-hdr">${uiBackBtn()}<div class="sub-ttl">Arabam Nerede?</div></div>` +
    `<div class="set-card">` +
      `<div class="set-row"><div><h4>${saved ? '🅿️ Araç Konumu Kayıtlı' : '🅿️ Park Konumu Kaydedilmedi'}</h4><p id="parkAddrSub">${saved ? esc(addrTxt) : 'Park ettiğinizde tek dokunuşla GPS konumunu veya manuel adresi kaydedin.'}</p></div>${!gpsOk ? '<button class="s-btn" style="padding:6px 10px;font-size:11.5px" onclick="refreshWeather()">📍 GPS Yenile</button>' : ''}</div>` +
      (saved
        ? `<div class="park-stat-row">` +
            `<div class="park-stat"><small>Mesafe</small><b id="parkDistVal">${esc(formatDistTr(st.parkDistM))}</b></div>` +
            `<div class="park-stat"><small>Kayıt Zamanı</small><b id="parkTimeVal">${esc(tStr)}</b></div>` +
            `<div class="park-stat"><small>Koordinat</small><b>${st.parkLat && st.parkLon ? `${Number(st.parkLat).toFixed(4)}, ${Number(st.parkLon).toFixed(4)}` : '-'}</b></div>` +
          `</div>` +
          `<div style="display:flex;gap:6px;margin-top:2px">` +
            `<input id="parkNoteIn" class="inp" style="flex:1" value="${esc(st.parkNote || '')}" placeholder="Park notu ekle (örn. AVM -2. Kat, C14 sütunu)" onkeydown="if(event.key==='Enter')saveParkNote()">` +
            `<button class="s-btn" onclick="saveParkNote()">💾 Notu Kaydet</button>` +
          `</div>`
        : '') +
      `<div class="row-actions" style="margin-top:6px;margin-bottom:0">` +
        `<button class="p-btn" onclick="saveParkNow()">📍 ${saved ? 'Konumu Güncelle (GPS)' : 'Şu Anki Konumu Kaydet'}</button>` +
        `<button class="s-btn" onclick="openManualParkPicker()">🔍 Manuel Konum Seç</button>` +
        (saved
          ? `<button class="p-btn" onclick="parkOpen('walk')">🚶 Yürüyerek Git</button>` +
            `<button class="s-btn" onclick="parkOpen('drive')">🚗 Araçla Git</button>` +
            `<button class="s-btn" onclick="parkOpen('map')">🗺️ Haritada Gör</button>` +
            `<button class="s-btn red" onclick="forgetParkLoc()">🗑️ Sil</button>`
          : '') +
      `</div>` +
    `</div>`;
}

function updateParkLive(s) {
  if (!s || curView !== 'park') return;
  const distEl = document.getElementById('parkDistVal');
  if (distEl && s.parkSaved) distEl.textContent = formatDistTr(s.parkDistM);
  const addrEl = document.getElementById('parkAddrSub');
  if (addrEl && s.parkSaved && s.parkAddr) addrEl.textContent = s.parkAddr;
}

async function saveParkNow() {
  toast('Park konumu alınıyor...');
  try {
    const res = await (await fetch('/api/park/save')).json();
    toast(res.ok ? 'Park konumu kaydedildi ✓' : (res.error || 'GPS bekleniyor...'));
    await pollState();
    if (curView === 'park') renderParkView();
  } catch (e) { toast('Park konumu kaydedilemedi'); }
}

async function saveParkNote() {
  const note = (document.getElementById('parkNoteIn') || {}).value?.trim() || '';
  try {
    await fetch(`/api/park/note?note=${encodeURIComponent(note)}`);
    st.parkNote = note;
    toast('Park notu kaydedildi ✓');
  } catch (e) { toast('Not kaydedilemedi'); }
}

async function forgetParkLoc() {
  await fetch('/api/park/forget');
  toast('Park konumu silindi');
  await pollState();
  if (curView === 'park') renderParkView();
}

async function parkOpen(mode) {
  const hasHost = !!(window.AndroidHost && typeof window.AndroidHost.openNavigationUri === 'function');
  toast(mode === 'walk' ? 'Yürüyüş rotası açılıyor...' : mode === 'drive' ? 'Sürüş rotası açılıyor...' : 'Haritada açılıyor...');
  try {
    const res = await (await fetch(`/api/park/open?mode=${encodeURIComponent(mode)}&launch=${hasHost ? '0' : '1'}`)).json();
    if (!res.ok) { toast(res.error || 'Kayıtlı park konumu yok'); return; }
    if (hasHost) {
      window.AndroidHost.openNavigationUri(res.primaryUri || '', res.fallbackUri || '', res.webUri || '', res.pkg || '');
    }
  } catch (e) { toast('Harita açılamadı'); }
}

function getFavs() { return jParse(prefs.favorites || '[]', []); }
function isFav(type, id) { return getFavs().some(x => x.type === type && x.id === id); }
async function toggleFavItem(item) {
  let arr = getFavs(); const exists = arr.some(x => x.type === item.type && x.id === item.id);
  arr = exists ? arr.filter(x => !(x.type === item.type && x.id === item.id)) : [...arr, item];
  await savePrefs({ favorites: JSON.stringify(arr) }); toast(exists ? 'Favorilerden çıkarıldı' : 'Favorilere eklendi ♥'); applyLiveState(st);
  if (curView === 'tv') drawTvGrid((document.getElementById('tvFilter') || {}).value || '');
  if (curView === 'radio' && !['countries', 'tags', 'fav'].includes(activeRadioCat)) openRadioCat(activeRadioCat);
  if (curView === 'fav') renderFavView();
}
function toggleCurrentFav() {
  const id = activeVideoSource?.id || st.activeRadioId; if (!id) return;
  const isTv = activeVideoSource?.type === 'tv' || st.activeMediaType === 'tv';
  const type = isTv ? 'tv' : (id.startsWith('rb_') ? 'radio_url' : 'radio');
  toggleFavItem({ type, id, name: activeVideoSource?.title || st.activeRadioName, url: activeVideoSource?.url || st.activeMediaUrl || '', logo: activeVideoSource?.logo || st.activeMediaLogo || '' });
}
function renderFavView() {
  const box = document.getElementById('viewBox'); if (!box) return; favItemsCache = getFavs();
  box.innerHTML = `<div class="sub-hdr">${uiBackBtn()}<div class="sub-ttl">Favoriler</div></div>` +
    (favItemsCache.length ? `<div class="ch-grid">${favItemsCache.map((f, i) => `<div class="ch-card" onclick="playFavIdx(${i})"><div class="ch-logo">${f.logo ? `<img src="${esc(f.logo)}">` : (f.type === 'tv' ? '📺' : '📻')}</div><div class="ch-meta"><div class="ch-name">${esc(f.name)}</div><div class="ch-info">${esc((f.type || '').toUpperCase())}</div></div><button class="fav-ico on" onclick="event.stopPropagation();toggleFavItem(favItemsCache[${i}])">♥</button></div>`).join('')}</div>`
      : '<div class="set-card"><p style="color:var(--muted)">Henüz favori eklemediniz.</p></div>');
}
function playFavIdx(i) {
  const f = favItemsCache[i]; if (!f) return;
  if (f.type === 'radio') {
    switchToAudioMedia('radio', f.id, f.name, 'Favori Radyo', f.logo || '');
    fetch(`/api/radio/play?id=${encodeURIComponent(f.id)}`).then(pollState);
  } else if (f.type === 'radio_url') {
    switchToAudioMedia('radio', f.id, f.name, 'Favori Radyo', f.logo || '');
    fetch(`/api/radio/playUrl?id=${encodeURIComponent(f.id)}&name=${encodeURIComponent(f.name)}&url=${encodeURIComponent(f.url)}&logo=${encodeURIComponent(f.logo || '')}&sub=Favori%20Radyo`).then(pollState);
  } else if (f.type === 'tv') {
    goView('tv');
    setTimeout(() => playVideoInView('tv', f.id, f.name, f.url, f.logo || '', f.urls || null, false), 120);
  }
}

function renderShortcutsView() {
  const box = document.getElementById('viewBox'); if (!box) return; const list = jParse(prefs.shortcuts || '[]', []); window._scCache = list;
  box.innerHTML = `<div class="sub-hdr">${uiBackBtn()}<div class="sub-ttl">Kısayollar</div><button class="p-btn" onclick="addShortcutModal()">+ Ekle</button></div>${list.length ? `<div class="ch-grid">${list.map((s, i) => `<div class="ch-card" onclick="openExternalSite(window._scCache[${i}].url)"><div class="ch-logo">⚡</div><div class="ch-meta"><div class="ch-name">${esc(s.name)}</div><div class="ch-info">${esc(s.url)}</div></div><button class="s-btn red" style="padding:5px 8px" onclick="event.stopPropagation();delShortcut(${i})">✕</button></div>`).join('')}</div>` : '<div class="set-card"><p style="color:var(--muted)">Kısayol ekleyin.</p></div>'}`;
}
function addShortcutModal() { showModal(`<h3>Yeni Kısayol</h3><input id="scName" class="inp" placeholder="Ad"><input id="scUrl" class="inp" placeholder="https://..."><div style="display:flex;gap:8px;justify-content:flex-end"><button class="s-btn" onclick="closeModal()">İptal</button><button class="p-btn" onclick="saveNewShortcut()">Kaydet</button></div>`); }
async function saveNewShortcut() { const name = (document.getElementById('scName') || {}).value?.trim(), url = (document.getElementById('scUrl') || {}).value?.trim(); if (!name || !url) return; const list = jParse(prefs.shortcuts || '[]', []); list.push({ name, url }); closeModal(); await savePrefs({ shortcuts: JSON.stringify(list) }); renderShortcutsView(); }
async function delShortcut(idx) { const list = jParse(prefs.shortcuts || '[]', []); list.splice(idx, 1); await savePrefs({ shortcuts: JSON.stringify(list) }); renderShortcutsView(); }

async function renderPhoneAppsView() {
  const box = document.getElementById('viewBox'); if (!box) return;
  box.innerHTML = `<div class="sub-hdr">${uiBackBtn()}<div class="sub-ttl">Telefon Uygulamaları</div></div><div id="paGrid" class="ch-grid"><small style="color:var(--muted)">Yükleniyor...</small></div>`;
  try { phoneAppsCache = (await (await fetch('/api/apps/list')).json()).items || []; document.getElementById('paGrid').innerHTML = phoneAppsCache.slice(0, 80).map((a, i) => `<div class="ch-card" onclick="hostCall('launchAppPkg',phoneAppsCache[${i}].pkg)"><div class="ch-logo">📱</div><div class="ch-meta"><div class="ch-name">${esc(a.name)}</div><div class="ch-info">${esc(a.pkg)}</div></div></div>`).join(''); } catch (e) {}
}
function renderMirrorView() {
  const box = document.getElementById('viewBox'); if (!box) return;
  box.innerHTML = `<div class="sub-hdr">${uiBackBtn()}<div class="sub-ttl">Ekran Yansıtma</div></div><div class="set-card"><h4>Android Auto Ekran Yansıtma</h4><p style="font-size:12px;color:var(--muted)">Torima Android Auto ekranında KRAL Tam Ekran (Fermata Fork) üzerinden tam yetkili kokpit projeksiyonu aktiftir.</p><div class="row-actions" style="margin-top:6px"><button class="p-btn" onclick="openSettings('repair_root')">🔧 Onarım &amp; Kurulum</button><button class="s-btn" onclick="hostCall('openOverlaySettings')">🪟 Üstte Göster İzni</button></div></div>`;
}

var dashcamStatus = null, dashcamFiles = [], dashcamCat = 'all', _dashcamDlTimer = null;

function renderDashcamView() {
  const box = document.getElementById('viewBox'); if (!box) return;
  const cats = [
    { id: 'all', lbl: 'Tümü' },
    { id: 'front', lbl: 'Ön Kamera' },
    { id: 'rear', lbl: 'Arka Kamera' },
    { id: 'locked', lbl: 'Kilitli / Olay' },
    { id: 'photo', lbl: 'Fotoğraflar' }
  ];
  box.innerHTML =
    `<div class="sub-hdr">${uiBackBtn()}<div class="sub-ttl">📹 Araç Kamerası</div>${uiRefreshBtn('refreshDashcamAll(this)', 'Tara', 'btnCamRefresh')}</div>` +
    `<div class="cam-status-card">` +
      `<div class="cam-st-top">` +
        `<div><b id="camStatTitle">Torima V85x DVR taranıyor...</b><div id="camStatSub" class="cam-st-sub">Wi-Fi: v85x_... • IP: 192.168.1.1</div></div>` +
        `<span id="camBadge" class="cam-badge wait">Bekleniyor</span>` +
      `</div>` +
      `<div class="row-actions" style="margin-top:8px">` +
        `<input id="camIpIn" class="inp" style="flex:1;min-width:120px" value="${esc(dashcamStatus?.ip || '192.168.1.1')}" placeholder="192.168.1.1">` +
        `<button class="p-btn" onclick="applyDashcamIp()">🔌 Bağlan</button>` +
      `</div>` +
      `<div class="cam-live-row">` +
        `<button id="camLiveFrontBtn" class="s-btn" onclick="launchDashcamLive('front')">📹 Ön Canlı İzle</button>` +
        `<button id="camLiveRearBtn" class="s-btn" onclick="launchDashcamLive('rear')">🔄 Arka Canlı İzle</button>` +
        `<button class="s-btn" onclick="sendDashcamCmd('snap')">📸 Fotoğraf</button>` +
        `<button class="s-btn" onclick="sendDashcamCmd('rec_start')">⏺️ Kayıt</button>` +
        `<button class="s-btn" onclick="sendDashcamCmd('rec_stop')">⏹️ Durdur</button>` +
      `</div>` +
      `<div id="camDlBar" class="cam-dl-bar" style="display:none"></div>` +
      `<div class="cam-tip">💡 Android Auto açıkken Torima SD karta arka planda kayıt alır. Canlı izlemek veya kayıtları indirmek için telefonun Wi-Fi'ını <b>v85x_893500</b> ağına bağlayın.</div>` +
    `</div>` +
    `<div id="camCatStrip" class="tab-strip" style="margin-top:8px">${cats.map(c => `<button class="tab-pill${dashcamCat === c.id ? ' on' : ''}" data-cat="${c.id}" onclick="selectDashcamCat('${c.id}')"><span class="tp-txt">${c.lbl}</span></button>`).join('')}</div>` +
    `<div id="camFileList" class="cam-file-list"><small style="color:var(--muted)">SD kart kayıtları taranıyor...</small></div>`;

  refreshDashcamAll();
}

async function refreshDashcamAll(btn) {
  btn?.classList.add('spinning');
  try {
    const res = await fetch('/api/dashcam/status?probe=1', { cache: 'no-store' });
    dashcamStatus = await res.json();
    updateDashcamStatusUi();
    await loadDashcamFiles(true);
  } catch (e) {
    setTxt('camStatTitle', 'Kamera servisine ulaşılamadı');
  } finally {
    btn?.classList.remove('spinning');
  }
}

async function applyDashcamIp() {
  const ip = (document.getElementById('camIpIn')?.value || '').trim();
  if (!ip) { toast('IP adresi girin'); return; }
  toast(`Kamera taranıyor (${ip})... en fazla 20 sn sürebilir`);
  try {
    const res = await fetch(`/api/dashcam/config?ip=${encodeURIComponent(ip)}`, { cache: 'no-store' });
    dashcamStatus = await res.json();
    updateDashcamStatusUi();
    if (dashcamStatus?.connected) {
      toast(`Kamera bağlandı (${dashcamStatus.ip || ip})`);
    } else {
      toast(dashcamStatus?.statusMessage || 'Kameraya ulaşılamadı');
    }
    await loadDashcamFiles(true);
  } catch (e) { toast('Bağlantı hatası'); }
}

function updateDashcamStatusUi() {
  const s = dashcamStatus;
  if (!s || curView !== 'dashcam') return;
  const ipIn = document.getElementById('camIpIn');
  if (ipIn && s.ip && document.activeElement !== ipIn) ipIn.value = s.ip;
  setTxt('camStatTitle', s.connected ? `📹 ${s.deviceName || 'Torima V85x DVR'}` : 'Kamera Bağlantısı Bekleniyor');
  const ssidTxt = s.ssid ? `Wi-Fi: ${s.ssid}` : 'Wi-Fi bağlı değil';
  const sdTxt = s.sdInfo ? ` • ${s.sdInfo}` : '';
  const apiTxt = s.connected && s.apiStyle ? ` • ${s.apiStyle}` : '';
  setTxt('camStatSub', s.connected ? `${ssidTxt} • ${s.ip}${sdTxt}${apiTxt}` : (s.statusMessage || `${ssidTxt} • ${s.ip}`));
  const badge = document.getElementById('camBadge');
  if (badge) {
    badge.textContent = s.connected ? 'Bağlı ✓' : 'Bağlı Değil';
    badge.className = 'cam-badge ' + (s.connected ? 'ok' : 'wait');
  }
  const dlBar = document.getElementById('camDlBar');
  if (dlBar) {
    if (s.downloadBusy || (s.downloadMessage && s.downloadMessage.length > 0)) {
      dlBar.style.display = 'block';
      dlBar.textContent = s.downloadBusy ? `⬇️ ${s.downloadName}: %${s.downloadProgress}` : s.downloadMessage;
    } else {
      dlBar.style.display = 'none';
    }
  }
}

function selectDashcamCat(cat) {
  dashcamCat = cat;
  document.querySelectorAll('#camCatStrip .tab-pill').forEach(p => p.classList.toggle('on', p.dataset.cat === cat));
  loadDashcamFiles(false);
}

async function loadDashcamFiles(forceRefresh) {
  const listEl = document.getElementById('camFileList');
  if (!listEl) return;
  if (!dashcamStatus?.connected) {
    const diag = dashcamStatus?.statusMessage
      ? `<p style="font-size:11.5px;color:#FBBF24;margin-top:6px">${esc(dashcamStatus.statusMessage)}</p>`
      : '';
    listEl.innerHTML = `<div class="set-card"><h4>Kameraya Bağlanın</h4><p style="font-size:12px;color:var(--muted)">Torima Wi-Fi ağına (<b>v85x_893500</b>) bağlandıktan sonra <b>Bağlan</b> düğmesine dokunun.</p>${diag}</div>`;
    return;
  }
  listEl.innerHTML = `<small style="color:var(--muted)">SD kart dosyaları listeleniyor...</small>`;
  try {
    const res = await fetch(`/api/dashcam/files?cat=${encodeURIComponent(dashcamCat)}&refresh=${forceRefresh ? '1' : '0'}`, { cache: 'no-store' });
    const j = await res.json();
    dashcamFiles = Array.isArray(j.items) ? j.items : [];
    if (j.rtspOnly || dashcamStatus?.apiStyle === 'rtsp_only') {
      listEl.innerHTML = `<div class="set-card"><h4>RTSP Canlı Akış Hazır</h4><p style="font-size:12px;color:var(--muted)">Kamera RTSP üzerinden bağlandı ancak HTTP dosya sunucusu yanıt vermedi. Yukarıdan <b>Ön Kamera Canlı</b> / <b>Arka Kamera Canlı</b> akışını açabilirsiniz.</p></div>`;
      return;
    }
    if (!dashcamFiles.length) {
      listEl.innerHTML = `<div class="set-card"><p style="font-size:12px;color:var(--muted)">Bu kategoride kayıt bulunamadı. Kartta test kaydı olduğundan emin olun.</p></div>`;
      return;
    }
    listEl.innerHTML = dashcamFiles.map((f, idx) => {
      const camLbl = f.cam === 'rear' ? 'ARKA' : 'ÖN';
      const lockBadge = f.locked ? `<span class="cam-tag lock">🔒 KİLİTLİ</span>` : '';
      const camBadge = `<span class="cam-tag ${f.cam === 'rear' ? 'rear' : 'front'}">${camLbl}</span>`;
      const meta = [f.time, f.sizeText].filter(Boolean).join(' • ') || f.path;
      return `<div class="cam-file-row">` +
        `<div class="cam-file-ico">${f.type === 'photo' ? '🖼️' : '🎞️'}</div>` +
        `<div class="cam-file-meta">` +
          `<div class="cam-file-name">${esc(f.name)}</div>` +
          `<div class="cam-file-sub">${camBadge}${lockBadge} <span>${esc(meta)}</span></div>` +
        `</div>` +
        `<div class="cam-file-acts">` +
          `<button class="p-btn" style="padding:6px 10px;font-size:11.5px" onclick="playDashcamFile(${idx})">${f.type === 'photo' ? '👁️ Aç' : '▶ İzle'}</button>` +
          `<button class="s-btn" style="padding:6px 10px;font-size:11.5px" onclick="downloadDashcamFile(${idx})">⬇️</button>` +
          `<button class="s-btn red" style="padding:6px 9px;font-size:11.5px" onclick="confirmDeleteDashcamFile(${idx})">🗑️</button>` +
        `</div>` +
      `</div>`;
    }).join('');
  } catch (e) {
    listEl.innerHTML = `<small style="color:#F87171">Kayıt listesi alınamadı</small>`;
  }
}

function launchDashcamLive(cam) {
  const s = dashcamStatus;
  if (!s?.connected) { toast('Önce kameraya bağlanın (v85x_893500)'); return; }
  const isRear = cam === 'rear';
  const rtsp = isRear ? (s.rearRtspUrl || s.frontRtspUrl) : (s.frontRtspUrl || s.rearRtspUrl);
  const altRtsp = isRear ? (s.frontRtspUrl || '') : (s.rearRtspUrl || '');
  const title = isRear ? 'Arka Kamera (Canlı)' : 'Ön Kamera (Canlı)';

  if (rtsp && window.AndroidHost?.openDashcamLive) {
    window.AndroidHost.openDashcamLive(rtsp, title, altRtsp);
    return;
  }
  if (s.mjpegUrl) {
    showModal(
      `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b>📹 ${esc(title)}</b><button class="back-btn" onclick="closeModal()">✕</button></div>` +
      `<img src="/api/dashcam/mjpeg?cam=${encodeURIComponent(cam)}&t=${Date.now()}" style="width:100%;max-height:68vh;object-fit:contain;border-radius:10px;background:#000" onerror="toast('Canlı görüntü akışı alınamadı')">`
    );
    return;
  }
  toast(rtsp ? 'Canlı RTSP akışı telefon uygulamasında açılır' : 'Bu cihazda canlı akış URL bulunamadı');
}

function playDashcamFile(idx) {
  const f = dashcamFiles[idx];
  if (!f) return;
  const streamUrl = `/api/dashcam/video?path=${encodeURIComponent(f.path)}`;
  if (f.type === 'photo') {
    showModal(
      `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b>🖼️ ${esc(f.name)}</b><div style="display:flex;gap:6px"><button class="s-btn" onclick="downloadDashcamFile(${idx})">⬇️ İndir</button><button class="back-btn" onclick="closeModal()">✕</button></div></div>` +
      `<img src="${streamUrl}" style="width:100%;max-height:72vh;object-fit:contain;border-radius:10px;background:#000">`
    );
    return;
  }
  showModal(
    `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b>🎞️ ${esc(f.name)}</b><div style="display:flex;gap:6px"><button class="s-btn" onclick="downloadDashcamFile(${idx})">⬇️ İndir</button><button class="back-btn" onclick="closeModal()">✕</button></div></div>` +
    `<video src="${streamUrl}" controls autoplay playsinline style="width:100%;max-height:70vh;border-radius:10px;background:#000"></video>`
  );
}

async function downloadDashcamFile(idx) {
  const f = dashcamFiles[idx];
  if (!f) return;
  try {
    const res = await fetch(`/api/dashcam/download?path=${encodeURIComponent(f.path)}&name=${encodeURIComponent(f.name)}`, { cache: 'no-store' });
    const j = await res.json();
    if (!j.ok) { toast(j.error || 'İndirilemedi'); return; }
    toast(`İndiriliyor: ${f.name}`);
    clearInterval(_dashcamDlTimer);
    _dashcamDlTimer = setInterval(async () => {
      try {
        const sr = await fetch('/api/dashcam/status', { cache: 'no-store' });
        dashcamStatus = await sr.json();
        updateDashcamStatusUi();
        if (!dashcamStatus.downloadBusy) {
          clearInterval(_dashcamDlTimer);
          _dashcamDlTimer = null;
          if (dashcamStatus.downloadMessage) toast(dashcamStatus.downloadMessage);
        }
      } catch (e) { clearInterval(_dashcamDlTimer); }
    }, 650);
  } catch (e) { toast('İndirme başlatılamadı'); }
}

function confirmDeleteDashcamFile(idx) {
  const f = dashcamFiles[idx];
  if (!f) return;
  showModal(
    `<h3 style="margin:0 0 8px">Kaydı Sil</h3>` +
    `<p style="font-size:13px;color:var(--muted)"><b>${esc(f.name)}</b> SD karttan silinsin mi?</p>` +
    `<div class="row-actions" style="margin-top:12px"><button class="s-btn red" onclick="deleteDashcamFile(${idx})">🗑️ Evet, Sil</button><button class="s-btn" onclick="closeModal()">Vazgeç</button></div>`
  );
}

async function deleteDashcamFile(idx) {
  const f = dashcamFiles[idx];
  closeModal();
  if (!f) return;
  try {
    const res = await fetch(`/api/dashcam/cmd?cmd=delete&path=${encodeURIComponent(f.path)}`, { cache: 'no-store' });
    const j = await res.json();
    if (j.ok) { toast('Kayıt silindi'); loadDashcamFiles(true); }
    else toast(j.error || 'Silinemedi');
  } catch (e) { toast('Silme hatası'); }
}

async function sendDashcamCmd(cmd) {
  if (!dashcamStatus?.connected) { toast('Önce kameraya bağlanın'); return; }
  try {
    const res = await fetch(`/api/dashcam/cmd?cmd=${encodeURIComponent(cmd)}`, { cache: 'no-store' });
    const j = await res.json();
    if (j.ok) {
      toast(cmd === 'snap' ? 'Fotoğraf çekildi 📸' : cmd === 'rec_start' ? 'Kayıt başlatıldı ⏺️' : 'Kayıt durduruldu ⏹️');
      if (cmd === 'snap' || cmd === 'rec_stop') setTimeout(() => loadDashcamFiles(true), 800);
    } else {
      toast(j.error || 'Komut desteklenmiyor');
    }
  } catch (e) { toast('Komut gönderilemedi'); }
}

function triggerVoice() { fetch('/api/voice/start').then(() => pollState()); }
function refreshWeather() { toast('Hava durumu güncelleniyor...'); fetch('/api/weather/refresh').then(() => setTimeout(pollState, 1200)); }
function mediaToggle() {
  const v = document.getElementById('kralVid');
  if (v && activeVideoSource) {
    if (v.paused) {
      videoUserPaused = false;
      v.play().catch(() => {});
      if (_isPhoneClient && !_inSyncApply) emitSync('video_cmd', { action: 'play' });
    } else {
      videoUserPaused = true;
      v.pause();
      if (_isPhoneClient && !_inSyncApply) emitSync('video_cmd', { action: 'pause' });
    }
    syncVideoPlayUi();
    return;
  }
  const mi = getEffectiveMediaInfo(st);
  if (mi.source === 'ext' && (window.AndroidHost?.extMediaControl || _isPhoneClient)) {
    _extBgHoldUntil = Date.now() + 2800;
    const nextPlay = !extBgMedia.playing;
    extBgMedia.playing = nextPlay;
    const explicitCmd = nextPlay ? 'play' : 'pause';
    if (window.AndroidHost?.extMediaControl) window.AndroidHost.extMediaControl(explicitCmd);
    if (_isPhoneClient && !_inSyncApply) emitSync('ext_media_cmd', { cmd: explicitCmd }, 'aa');
    syncVideoPlayUi();
    return;
  }
  fetch('/api/media/toggle').then(() => setTimeout(pollState, 180));
}
function mediaSkip(dir) {
  const mi = getEffectiveMediaInfo(st);
  if (mi.source === 'ext' && (window.AndroidHost?.extMediaControl || _isPhoneClient)) {
    _extBgHoldUntil = Date.now() + 5500;
    const cmd = dir > 0 ? 'next' : 'prev';
    if (window.AndroidHost?.extMediaControl) window.AndroidHost.extMediaControl(cmd);
    if (_isPhoneClient && !_inSyncApply) emitSync('ext_media_cmd', { cmd }, 'aa');
    syncVideoPlayUi();
    return;
  }
  if ((activeVideoSource?.type === 'tv' || st.activeMediaType === 'tv') && tvChannelsCache.length) {
    const curId = activeVideoSource?.id || st.activeRadioId;
    const curIdx = tvChannelsCache.findIndex(c => c.id === curId);
    const nextIdx = curIdx < 0 ? 0 : (curIdx + dir + tvChannelsCache.length) % tvChannelsCache.length;
    const c = tvChannelsCache[nextIdx];
    if (c) {
      if (prefs.hideVideoSpeed && (st.speed || 0) >= 20) {
        switchToAudioMedia('tv', c.id, c.name, 'Canlı TV (Ses)', c.logo || '');
        fetch(`/api/tv/play?id=${encodeURIComponent(c.id)}&name=${encodeURIComponent(c.name)}&url=${encodeURIComponent(c.url)}&logo=${encodeURIComponent(c.logo || '')}&audioOnly=1`).then(pollState);
        toast(`${c.name} ses modunda açıldı (20 km/s+)`);
        return;
      }
      const wasFs = !!document.querySelector('.video-stage.fs');
      playVideoInView('tv', c.id, c.name, c.url, c.logo || '', c.urls || null, wasFs);
      return;
    }
  }
  fetch(`/api/media/skip?dir=${dir}`).then(() => setTimeout(pollState, 250));
}
function mediaSeek(sec) {
  const v = document.getElementById('kralVid');
  if (v) {
    v.currentTime = Math.max(0, v.currentTime + sec);
    if (_isPhoneClient && !_inSyncApply) emitSync('video_cmd', { action: 'seek', sec });
    return;
  }
  fetch(`/api/media/seek?sec=${sec}`);
}
function stopMedia() {
  const mi = getEffectiveMediaInfo(st);
  if (mi.source === 'ext') {
    stopExtIfActive();
    if (_isPhoneClient && !_inSyncApply) emitSync('media_stop', { stopExt: true }, 'aa');
    closeFullPlayer();
    syncVideoPlayUi();
    restoreStaticArtIfNeeded(st);
    toast('Arka plan medya durduruldu');
    return;
  }
  stopExtIfActive();
  closeActiveVideo(false);
  closeFullPlayer();
  if (_isPhoneClient && !_inSyncApply) emitSync('media_stop', { stopExt: false }, 'aa');
  fetch('/api/radio/stop').then(() => { toast('Medya durduruldu'); pollState(); });
}
function openChannelsFromDock() {
  const mi = getEffectiveMediaInfo(st);
  if (mi.source === 'ext') {
    if (window.AndroidHost?.extMediaControl) { window.AndroidHost.extMediaControl('reopen'); return; }
    openExternalSite(mi.type === 'ytm' ? 'https://music.youtube.com' : 'https://m.youtube.com');
    return;
  }
  if (activeVideoSource?.type === 'tv' || st.activeMediaType === 'tv') goView('tv'); else if (st.activeMediaType === 'yt') goView('ytm'); else if (st.activeMediaType === 'local') goView('media'); else goView('radio');
}
function dockOpenClick() {
  const mi = getEffectiveMediaInfo(st);
  if (mi.source === 'ext' && window.AndroidHost?.extMediaControl) { window.AndroidHost.extMediaControl('reopen'); return; }
  if (activeVideoSource) { setVideoFullscreen(true); return; }
  openFullPlayer();
}
async function resumeTvVideoInFullPlayer() {
  if (prefs.hideVideoSpeed && (st.speed || 0) >= 20) { toast('20 km/s üstü: TV ses modunda kalıyor 🔊'); return; }
  if (!tvChannelsCache.length) {
    try { const res = await (await fetch('/api/tv/list')).json(); tvChannelsCache = res.channels || []; tvCustomM3uCache = res.customM3u || []; } catch (e) {}
  }
  const match = tvChannelsCache.find(c => (st.activeRadioId && c.id === st.activeRadioId) || (st.activeRadioName && c.name === st.activeRadioName));
  const id = match?.id || st.activeRadioId || 'tv';
  const name = match?.name || st.activeRadioName || 'Canlı TV';
  const url = match?.url || st.activeMediaUrl || '';
  const logo = match?.logo || st.activeMediaLogo || '';
  const urls = match?.urls || (url ? [url] : null);
  if (!url && !urls?.length) return;
  playVideoInView('tv', id, name, url || urls[0], logo, urls, false);
}
function openFullPlayer() {
  const mi = getEffectiveMediaInfo(st);
  if (mi.source === 'ext' && window.AndroidHost?.extMediaControl) {
    window.AndroidHost.extMediaControl('reopen');
    return;
  }
  const fp = document.getElementById('fullPlayer');
  if (!fp) return;
  fp.classList.add('show');
  if (activeVideoSource) {
    attachActiveVideoToCurrentSlot();
  } else if (st.activeMediaType === 'tv' && (st.activeMediaUrl || st.activeRadioId)) {
    resumeTvVideoInFullPlayer();
  } else {
    syncVideoSlotClasses('', '');
  }
  syncVideoPlayUi();
}
function closeFullPlayer() {
  if (document.querySelector('.video-stage.fs')) setVideoFullscreen(false);
  const fp = document.getElementById('fullPlayer');
  if (fp) fp.classList.remove('show', 'video-mode', 'is-tv');
  if (activeVideoSource) attachActiveVideoToCurrentSlot();
  else syncVideoSlotClasses('', '');
}

/* ============ 6 YENİ FOTOGERÇEKÇİ KADRAN + ZEN + 45sn DÖNÜŞ ============ */
function loadGaugeConfigs(preferRemote = false) {
  if (!preferRemote) {
    const savedMode = localStorage.getItem('kral_sp_mode');
    if (savedMode !== null) spMode = Math.min(5, Math.max(0, Number(savedMode) || 0));
  }
  const remoteRaw = cfgGet('gaugeCfgV2', '');
  const raw = preferRemote ? (remoteRaw || localStorage.getItem('kral_gauge_cfg_v2') || '') : (remoteRaw || localStorage.getItem('kral_gauge_cfg_v2') || '');
  const parsed = jParse(raw || '{}', {}); gaugeCfgs = {};
  for (let i = 0; i < 6; i++) gaugeCfgs[i] = Object.assign({}, GAUGE_DEFAULTS[i], parsed[i] || {});
  if (remoteRaw) { try { localStorage.setItem('kral_gauge_cfg_v2', remoteRaw); } catch (e) {} }
}
function saveGaugeConfigs(persistRemote = true) { const str = JSON.stringify(gaugeCfgs); localStorage.setItem('kral_gauge_cfg_v2', str); localStorage.setItem('kral_sp_mode', String(spMode)); if (persistRemote && typeof eSet === 'function') eSet('gaugeCfgV2', str); }

function initIdleToSpeedo() {
  const DEFAULT_IDLE_MS = 60000;
  let activeWaitMs = DEFAULT_IDLE_MS;
  let lastTouchMs = Date.now();
  const schedule = (waitMs) => {
    clearTimeout(idleSpeedoTimer);
    if (spOpen) return;
    idleSpeedoTimer = setTimeout(() => {
      const elapsed = Date.now() - lastTouchMs;
      if (elapsed < activeWaitMs - 50) {
        schedule(activeWaitMs - elapsed);
        return;
      }
      const voiceBusy = st.voiceState === 'preparing' || st.voiceState === 'listening' || st.voiceState === 'processing';
      const extOpen = !!window.__kralExtVisible;
      const mediaPlaying = !!activeVideoSource ||
        !!document.querySelector('.video-stage.fs') ||
        document.hidden ||
        extOpen ||
        (isFullPlayerOpen() && (st.activeMediaType === 'tv' || st.activeMediaType === 'yt' || st.activeMediaType === 'local')) ||
        curView === 'yt';
      const engineOk = _isPhoneClient || isEngineRunningForAuto(st);
      const modalOpen = !!document.getElementById('modalBg')?.classList.contains('show');
      if (!spOpen && engineOk && !mediaPlaying && !modalOpen && !voiceBusy) {
        openSpeedo(true);
      } else if (!spOpen) {
        reset();
      }
    }, Math.max(1000, waitMs));
  };
  const reset = (customMs) => {
    if (typeof customMs === 'number' && customMs >= 1000) activeWaitMs = customMs;
    lastTouchMs = Date.now();
    schedule(activeWaitMs);
  };
  ['pointerdown', 'touchstart', 'pointermove', 'keydown'].forEach(ev => document.addEventListener(ev, () => reset(), { passive: true, capture: true }));
  document.addEventListener('scroll', () => reset(), { passive: true, capture: true });
  window._resetIdleToSpeedo = reset;
  reset(DEFAULT_IDLE_MS);
}

function resetSpeedoHudTimer() {
  clearTimeout(spHudTimer);
  if (!spOpen || !spHudOpen) return;
  const drawerOpen = document.getElementById('spCustomDrawer')?.classList.contains('show') ||
    document.getElementById('spSoundDrawer')?.classList.contains('show');
  if (drawerOpen) return;
  spHudTimer = setTimeout(() => {
    if (spOpen && spHudOpen &&
      !document.getElementById('spCustomDrawer')?.classList.contains('show') &&
      !document.getElementById('spSoundDrawer')?.classList.contains('show')) {
      setSpeedoHud(false);
    }
  }, 15000);
}

function setSpeedoHud(open) {
  spHudOpen = !!open;
  spZen = !spHudOpen;
  const ov = document.getElementById('speedoOverlay');
  ov?.classList.toggle('hud-open', spHudOpen);
  clearTimeout(spHudTimer);
  if (spHudOpen) resetSpeedoHudTimer();
  if (_isPhoneClient && !_inSyncApply) emitSync('obd_cmd', { action: 'speedo_zen', zen: spZen });
}

function toggleSpeedoZen(force) {
  const nextZen = (typeof force === 'boolean') ? force : !spZen;
  setSpeedoHud(!nextZen);
}

function openSpeedo(autoOpened) {
  clearTimeout(idleSpeedoTimer);
  window._spAutoOpened = !!autoOpened;
  window._spEngineOffSinceMs = 0;
  spOpen = true;
  spHudOpen = false;
  spZen = true;
  const ov = document.getElementById('speedoOverlay');
  ov?.classList.add('show');
  ov?.classList.remove('hud-open');
  document.body.classList.add('speedo-active');
  document.getElementById('spMapBg')?.classList.toggle('on', cfgGet('spMapAnim', false));
  const prevSync = _inSyncApply;
  _inSyncApply = true;
  try { setSpeedoMode(spMode); } finally { _inSyncApply = prevSync; }
  syncLiveObdTarget(st, true);
  _liveGaugeDirty = true;
  ensureLiveGaugeRaf();
  ensureFastObdLoop();
  if (_isPhoneClient && !_inSyncApply) emitSync('obd_cmd', { action: 'open_speedo', zen: true, mode: spMode });
}

function exitSpeedoToHome() {
  closeSpeedo();
  goView('home');
}

function closeSpeedo() {
  const wasOpen = spOpen;
  clearTimeout(spHudTimer);
  window._spAutoOpened = false;
  window._spEngineOffSinceMs = 0;
  if (spDemoRunning) {
    const prevSync = _inSyncApply;
    _inSyncApply = true;
    try { toggleGaugeDemo(); } finally { _inSyncApply = prevSync; }
  }
  stopRevTest();
  spOpen = false;
  spHudOpen = false;
  spZen = true;
  stopLiveGaugeRaf();
  document.getElementById('speedoOverlay')?.classList.remove('show', 'hud-open', 'zen');
  document.body.classList.remove('speedo-active');
  closeGaugeCustom();
  closeEngineSound();
  if (window._resetIdleToSpeedo) window._resetIdleToSpeedo(wasOpen ? 90000 : undefined);
}

function resetTripStats(btn) {
  const el = btn || document.getElementById('spTripResetBtn');
  if (el) {
    el.classList.remove('spinning');
    void el.offsetWidth;
    el.classList.add('spinning');
    setTimeout(() => el.classList.remove('spinning'), 680);
  }
  tripStats = { distKm: 0, sec: 0, maxSpd: 0, fuelL: 0, lastMs: Date.now() };
  updateSpeedoLive(st);
  toast('Yolculuk verileri sıfırlandı');
  if (_isPhoneClient && !_inSyncApply) emitSync('obd_cmd', { action: 'reset_trip' });
}

function initSpeedoSwipe() {
  const zone = document.getElementById('spSwipeZone');
  if (!zone) return;

  const hudTop = document.getElementById('spHudTop');
  if (hudTop) {
    hudTop.addEventListener('pointerdown', () => { if (spOpen && spHudOpen) resetSpeedoHudTimer(); }, { passive: true });
    hudTop.addEventListener('click', () => { if (spOpen && spHudOpen) resetSpeedoHudTimer(); });
  }

  if (!window._kralGhostShieldReady) {
    window._kralGhostShieldReady = true;
    window._blockGhostClickUntil = 0;
    document.addEventListener('click', e => {
      if (Date.now() < (window._blockGhostClickUntil || 0)) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
      }
    }, true);
  }

  let sx = 0, sy = 0, moved = false, lastActMs = 0;
  const handleTap = (clientX, clientY) => {
    const now = Date.now();
    if (now - lastActMs < 320) return;
    lastActMs = now;

    const rect = zone.getBoundingClientRect();
    const relX = (clientX - rect.left) / Math.max(1, rect.width);
    const relY = (clientY - rect.top) / Math.max(1, rect.height);

    // Üst kenara dokunma iptal (eski özelleştirme açma bölgesi kaldırıldı)
    if (relY < 0.16) return;

    // Orta alan (sol/sağ kadran arası): HUD butonlarını + yuvarlak Home ikonunu aç/kapat (15 sn oto-gizle)
    if (relX >= 0.22 && relX <= 0.78 && relY <= 0.88) {
      window._blockGhostClickUntil = now + 350;
      setSpeedoHud(!spHudOpen);
      return;
    }

    // Sağ / sol kenar alanları: HUD açıkken kadranı değiştirir ve 15 sn sayacını sıfırlar
    if (spHudOpen) {
      if (relX < 0.22) { stepSpeedoMode(-1); resetSpeedoHudTimer(); return; }
      if (relX > 0.78) { stepSpeedoMode(1); resetSpeedoHudTimer(); return; }
    }
  };

  zone.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; moved = false; }, { passive: true });
  zone.addEventListener('touchmove', e => { if (Math.abs(e.touches[0].clientX - sx) > 14 || Math.abs(e.touches[0].clientY - sy) > 14) moved = true; }, { passive: true });
  zone.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy)) {
      stepSpeedoMode(dx < 0 ? 1 : -1);
      if (spHudOpen) resetSpeedoHudTimer();
      return;
    }
    if (!moved && Math.abs(dx) < 18 && Math.abs(dy) < 18) {
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      handleTap(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    }
  }, { passive: false });
  zone.addEventListener('click', e => {
    if (e.target.closest('button')) return;
    e.stopPropagation();
    handleTap(e.clientX, e.clientY);
  });
}

function stepSpeedoMode(dir) { setSpeedoMode((spMode + dir + 6) % 6); }
function setSpeedoMode(m) {
  spMode = ((m % 6) + 6) % 6; localStorage.setItem('kral_sp_mode', String(spMode));
  _liveGaugeDirty = true;
  renderGaugeFrame(spDemoRunning ? getDemoSample() : st);
  if (_isPhoneClient && !_inSyncApply) emitSync('obd_cmd', { action: 'speedo_mode', mode: spMode });
}

/* ============ SSE PUSH (/api/obd/stream) + FALLBACK + 60 FPS SIFIR GECİKMELİ İBRE ============ */
var _fastObdTimer = null, _fastObdBusy = false, _lastFastObdSeq = -1, _obdEventSrc = null, _obdSseRetryTimer = null;
var _prevEcuLive = false, _obdSseHealthy = false;
var _liveGaugeRaf = null, _liveGaugeLastMs = 0, _liveGaugeDirty = false;
var _liveGaugeTarget = { rpm: 0, speed: 0, throttle: 0, mapKpa: 100, railBar: 0 };
var _liveGaugeCur = { rpm: 0, speed: 0, throttle: 0, mapKpa: 100, railBar: 0 };
var _lastDrawnGauge = { rpm: -1, speed: -1, throttle: -1, mapKpa: -1, railBar: -1 };

function _shouldFastPollObd() {
  return !document.hidden && !spDemoRunning && !engRevActive &&
    (spOpen || curView === 'getz' || !!(engCfg && engCfg.enabled));
}

function syncLiveObdTarget(s, snap) {
  if (!s) return;
  const tRpm = Math.max(0, Number(s.rpm || 0));
  const tSpd = Math.max(0, Number(s.speed || 0));
  const tThr = Math.max(0, Math.min(100, Number(s.throttle || 0)));
  const tMap = Math.max(0, Number(s.mapKpa || 100));
  const tRail = Math.max(0, Number(s.railBar || 0));
  if (tRpm !== _liveGaugeTarget.rpm || tSpd !== _liveGaugeTarget.speed ||
      tThr !== _liveGaugeTarget.throttle || tMap !== _liveGaugeTarget.mapKpa ||
      tRail !== _liveGaugeTarget.railBar) {
    _liveGaugeTarget.rpm = tRpm;
    _liveGaugeTarget.speed = tSpd;
    _liveGaugeTarget.throttle = tThr;
    _liveGaugeTarget.mapKpa = tMap;
    _liveGaugeTarget.railBar = tRail;
    _liveGaugeDirty = true;
  }
  if (snap) {
    _liveGaugeCur.rpm = tRpm;
    _liveGaugeCur.speed = tSpd;
    _liveGaugeCur.throttle = tThr;
    _liveGaugeCur.mapKpa = tMap;
    _liveGaugeCur.railBar = tRail;
    _liveGaugeDirty = true;
  }
}

function updateGetzFastNumbers(d) {
  if (curView !== 'getz' || !d) return;
  if (d.obdStatus) {
    const hzNum = parseFloat(d.hz || '0');
    const rttNum = Number(d.rttMs || 0);
    const telem = (d.ecuLive && !d.demoMode && hzNum > 0.2) ? ` • ${hzNum.toFixed(1)} Hz / ${rttNum} ms` : '';
    setTxt('getzStat', `${d.obdStatus}${st.protocolName ? ' (' + st.protocolName + ')' : ''}${telem}`);
  }
  setTxt('gzSpd', `${d.speed || 0} km/s`);
  setTxt('gzRpm', `${d.rpm || 0} RPM`);
  setTxt('gzTemp', `${d.coolantTemp || 0} °C`);
  setTxt('gzVolt', `${d.voltage || '0.0'} V`);
  const mk = Number(d.mapKpa || 0);
  setTxt('gzMap', `${mk} kPa${mk > 101 ? ` (+${((mk - 101) / 100).toFixed(2)} bar)` : ''}`);
  setTxt('gzRail', `${d.railBar || 0} bar`);
  setTxt('gzMaf', `${d.mafGs || '0.0'} g/s`);
  setTxt('gzMil', d.milOn ? 'YANIK ⚠️' : 'Sönük ✓');
}

function applyFastObdPacket(d) {
  if (!d || typeof d !== 'object') return;
  const wasEcuLive = _prevEcuLive;
  const nowEcuLive = !!d.ecuLive;
  _prevEcuLive = nowEcuLive;

  st.obdSeq = d.obdSeq;
  st.ecuLive = nowEcuLive;
  st.demoMode = !!d.demoMode;
  if (d.obdStatus) st.obdStatus = d.obdStatus;
  if (d.rttMs != null) st.obdRttMs = Number(d.rttMs || 0);
  if (d.hz != null) st.obdHz = d.hz;
  st.rpm = Number(d.rpm || 0);
  st.speed = Number(d.speed || 0);
  st.throttle = Number(d.throttle || 0);
  st.coolantTemp = Number(d.coolantTemp || 0);
  st.voltage = d.voltage != null ? d.voltage : st.voltage;
  st.mapKpa = Number(d.mapKpa || 0);
  st.mafGs = d.mafGs != null ? d.mafGs : st.mafGs;
  st.railBar = Number(d.railBar || 0);
  st.iatTemp = Number(d.iatTemp || 0);
  st.milOn = !!d.milOn;

  // Araç kapatılıp tekrar çalıştırıldığında motor sesini otomatik uyandır / yenile
  if (nowEcuLive && !wasEcuLive && engCfg && engCfg.enabled) {
    if (typeof reviveEngineAudio === 'function') reviveEngineAudio('ecu_online');
  }

  syncLiveObdTarget(st, false);
  if (typeof d.obdSeq === 'number' && d.obdSeq !== _lastFastObdSeq) {
    _lastFastObdSeq = d.obdSeq;
    _liveGaugeDirty = true;
  }
  if (engCfg && engCfg.enabled && !spDemoRunning && !engRevActive) {
    if (st.rpm >= 250) feedEngineSample(st);
    else if (!nowEcuLive) { engTargetRpm = 850; engTargetThr = 0; engTargetBoost = 0; }
  }
  if (curView === 'getz') updateGetzFastNumbers(d);
  if (spOpen && !spDemoRunning && !engRevActive) ensureLiveGaugeRaf();
}

function stopLiveGaugeRaf() {
  if (_liveGaugeRaf) { cancelAnimationFrame(_liveGaugeRaf); _liveGaugeRaf = null; }
  _liveGaugeLastMs = 0;
}

function ensureLiveGaugeRaf() {
  if (_liveGaugeRaf || !spOpen || spDemoRunning || engRevActive) return;
  _liveGaugeLastMs = 0;
  _liveGaugeRaf = requestAnimationFrame(liveGaugeRafStep);
}

function liveGaugeRafStep(now) {
  if (!spOpen || spDemoRunning || engRevActive) {
    _liveGaugeRaf = null;
    _liveGaugeLastMs = 0;
    return;
  }
  const dt = _liveGaugeLastMs ? Math.min(0.05, Math.max(0.004, (now - _liveGaugeLastMs) / 1000)) : 0.016;
  _liveGaugeLastMs = now;

  // Motor Sesi aktifken canlı OBD verisi yoksa motor test animasyonunu ezme
  if (engCfg?.enabled && engCurRpm > 890 && Number(st.rpm || 0) < 250) {
    _liveGaugeRaf = requestAnimationFrame(liveGaugeRafStep);
    return;
  }

  // Maksimum senkron tepki: RPM ~90ms içinde %98, hız ~110ms içinde %96 hedefe oturur
  const kRpm = 1 - Math.exp(-dt * 42);
  const kSpd = 1 - Math.exp(-dt * 30);
  const kAux = 1 - Math.exp(-dt * 24);

  const stepVal = (cur, tgt, k, eps) => (Math.abs(tgt - cur) <= eps ? tgt : cur + (tgt - cur) * k);
  _liveGaugeCur.rpm = stepVal(_liveGaugeCur.rpm, _liveGaugeTarget.rpm, kRpm, 1.0);
  _liveGaugeCur.speed = stepVal(_liveGaugeCur.speed, _liveGaugeTarget.speed, kSpd, 0.05);
  _liveGaugeCur.throttle = stepVal(_liveGaugeCur.throttle, _liveGaugeTarget.throttle, kAux, 0.3);
  _liveGaugeCur.mapKpa = stepVal(_liveGaugeCur.mapKpa, _liveGaugeTarget.mapKpa, kAux, 0.4);
  _liveGaugeCur.railBar = stepVal(_liveGaugeCur.railBar, _liveGaugeTarget.railBar, kAux, 0.8);

  const rRpm = Math.round(_liveGaugeCur.rpm);
  const rSpd = Math.round(_liveGaugeCur.speed);
  const rThr = Math.round(_liveGaugeCur.throttle);
  const rMap = Math.round(_liveGaugeCur.mapKpa);
  const rRail = Math.round(_liveGaugeCur.railBar);

  if (_liveGaugeDirty ||
      rRpm !== _lastDrawnGauge.rpm ||
      rSpd !== _lastDrawnGauge.speed ||
      rThr !== _lastDrawnGauge.throttle ||
      rMap !== _lastDrawnGauge.mapKpa ||
      rRail !== _lastDrawnGauge.railBar) {
    _liveGaugeDirty = false;
    _lastDrawnGauge.rpm = rRpm;
    _lastDrawnGauge.speed = rSpd;
    _lastDrawnGauge.throttle = rThr;
    _lastDrawnGauge.mapKpa = rMap;
    _lastDrawnGauge.railBar = rRail;
    renderGaugeFrame(Object.assign({}, st, {
      rpm: rRpm, speed: rSpd, throttle: rThr, mapKpa: rMap, railBar: rRail
    }));
  }

  _liveGaugeRaf = requestAnimationFrame(liveGaugeRafStep);
}

function stopObdSse() {
  clearTimeout(_obdSseRetryTimer);
  _obdSseRetryTimer = null;
  if (_obdEventSrc) {
    try { _obdEventSrc.close(); } catch (e) {}
    _obdEventSrc = null;
  }
  _obdSseHealthy = false;
}

function ensureObdSse() {
  if (!_shouldFastPollObd()) { stopObdSse(); return; }
  if (_obdEventSrc || typeof EventSource !== 'function') return;
  try {
    const es = new EventSource('/api/obd/stream');
    _obdEventSrc = es;
    es.onopen = () => {
      _obdSseHealthy = true;
      if (_fastObdTimer) { clearTimeout(_fastObdTimer); _fastObdTimer = null; }
    };
    es.onmessage = (ev) => {
      if (!_shouldFastPollObd()) return;
      _obdSseHealthy = true;
      try {
        applyFastObdPacket(JSON.parse(ev.data));
      } catch (e) {}
    };
    es.onerror = () => {
      _obdSseHealthy = false;
      try { es.close(); } catch (e) {}
      if (_obdEventSrc === es) _obdEventSrc = null;
      // SSE düşerse anında polling yedeğine geç ve 2.5 sn sonra SSE tekrar dene
      if (_shouldFastPollObd()) {
        if (!_fastObdTimer && !_fastObdBusy) fastObdTick();
        if (!_obdSseRetryTimer) {
          _obdSseRetryTimer = setTimeout(() => { _obdSseRetryTimer = null; ensureObdSse(); }, 2500);
        }
      }
    };
  } catch (e) {
    _obdEventSrc = null;
    _obdSseHealthy = false;
  }
}

function ensureFastObdLoop() {
  if (!_shouldFastPollObd()) {
    if (_fastObdTimer) { clearTimeout(_fastObdTimer); _fastObdTimer = null; }
    return;
  }
  ensureObdSse();
  if (_obdSseHealthy || _fastObdTimer || _fastObdBusy) return;
  fastObdTick();
}

async function fastObdTick() {
  _fastObdTimer = null;
  if (!_shouldFastPollObd() || _obdSseHealthy) return;
  if (_fastObdBusy) return;
  _fastObdBusy = true;
  let nextDelay = 45;
  try {
    const res = await fetch('/api/obd/fast', { cache: 'no-store' });
    if (res.ok) {
      applyFastObdPacket(await res.json());
    }
  } catch (e) {
    nextDelay = 220;
  } finally {
    _fastObdBusy = false;
    if (_shouldFastPollObd() && !_obdSseHealthy) {
      _fastObdTimer = setTimeout(fastObdTick, nextDelay);
    }
  }
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    ensureFastObdLoop();
    if (spOpen && !spDemoRunning && !engRevActive) ensureLiveGaugeRaf();
    if (engCfg && engCfg.enabled && typeof reviveEngineAudio === 'function') reviveEngineAudio('visibility');
  }
});
window.addEventListener('focus', () => {
  ensureFastObdLoop();
  if (engCfg && engCfg.enabled && typeof reviveEngineAudio === 'function') reviveEngineAudio('focus');
});
window.addEventListener('pageshow', () => {
  ensureFastObdLoop();
  if (engCfg && engCfg.enabled && typeof reviveEngineAudio === 'function') reviveEngineAudio('pageshow');
});

function updateSpeedoLive(s) {
  syncLiveObdTarget(s, false);
  if (spOpen && !spDemoRunning && !engRevActive) {
    _liveGaugeDirty = true;
    ensureLiveGaugeRaf();
    ensureFastObdLoop();
  }
}
var demoSim = {
  phase: 'idle', gear: 0, speed: 0, rpm: 850, throttle: 0, boost: 0.02,
  timer: 0, lastMs: 0, shiftFromRpm: 3900, shiftToRpm: 2100
};
const DEMO_GEARS = [
  null,
  { minSpd: 0, maxSpd: 32, minRpm: 950, maxRpm: 3950, accel: 11.2 },
  { minSpd: 32, maxSpd: 64, minRpm: 1950, maxRpm: 4020, accel: 9.0 },
  { minSpd: 64, maxSpd: 102, minRpm: 2150, maxRpm: 4050, accel: 7.4 },
  { minSpd: 102, maxSpd: 142, minRpm: 2350, maxRpm: 4020, accel: 6.0 },
  { minSpd: 142, maxSpd: 172, minRpm: 2550, maxRpm: 3720, accel: 4.3 }
];

function resetDemoSim() {
  demoSim = { phase: 'idle', gear: 0, speed: 0, rpm: 850, throttle: 0, boost: 0.02, timer: 0, lastMs: performance.now(), shiftFromRpm: 3900, shiftToRpm: 2100 };
}

function getDemoSample() {
  const now = performance.now();
  const dt = Math.min(0.08, Math.max(0.008, (now - (demoSim.lastMs || now)) / 1000));
  demoSim.lastMs = now;
  demoSim.timer += dt;

  if (demoSim.phase === 'idle') {
    demoSim.gear = 0;
    demoSim.speed = 0;
    demoSim.throttle = 0;
    demoSim.rpm += (850 - demoSim.rpm) * Math.min(1, dt * 6);
    demoSim.boost += (0.02 - demoSim.boost) * Math.min(1, dt * 5);
    if (demoSim.timer >= 1.5) {
      demoSim.phase = 'accel'; demoSim.gear = 1; demoSim.timer = 0;
    }
  } else if (demoSim.phase === 'accel') {
    const g = DEMO_GEARS[demoSim.gear] || DEMO_GEARS[1];
    demoSim.throttle += (84 - demoSim.throttle) * Math.min(1, dt * 5.5);
    const prog = Math.min(1, Math.max(0, (demoSim.speed - g.minSpd) / Math.max(1, g.maxSpd - g.minSpd)));
    // Doğal tork eğrisi: orta devirlerde hafif daha istekli, üstte yumuşak ivme
    const torqueCurve = 0.88 + Math.sin(prog * Math.PI) * 0.24;
    demoSim.speed = Math.min(g.maxSpd, demoSim.speed + g.accel * torqueCurve * dt);
    const targetRpm = g.minRpm + ((demoSim.speed - g.minSpd) / Math.max(1, g.maxSpd - g.minSpd)) * (g.maxRpm - g.minRpm);
    demoSim.rpm += (targetRpm - demoSim.rpm) * Math.min(1, dt * 11);
    const targetBoost = Math.min(1.25, Math.max(0.08, ((demoSim.rpm - 1250) / 2600) * 1.18));
    demoSim.boost += (targetBoost - demoSim.boost) * Math.min(1, dt * 4.5);

    if (demoSim.speed >= g.maxSpd - 0.15) {
      if (demoSim.gear < 5) {
        demoSim.phase = 'shift';
        demoSim.timer = 0;
        demoSim.shiftFromRpm = demoSim.rpm;
        demoSim.shiftToRpm = DEMO_GEARS[demoSim.gear + 1].minRpm;
        demoSim.gear += 1;
        if (engCfg && engCfg.enabled) {
          triggerBovHiss();
          if (engCfg.pops) triggerExhaustPop(0.65);
        }
      } else {
        demoSim.phase = 'cruise';
        demoSim.timer = 0;
      }
    }
  } else if (demoSim.phase === 'shift') {
    // Gerçekçi 0.42 sn vites geçişi (debriyaj + gaz kesme + devir düşüşü)
    const shiftDur = 0.42;
    const f = Math.min(1, demoSim.timer / shiftDur);
    demoSim.throttle += (0 - demoSim.throttle) * Math.min(1, dt * 16);
    demoSim.rpm = demoSim.shiftFromRpm + (demoSim.shiftToRpm - demoSim.shiftFromRpm) * (1 - Math.pow(1 - f, 2));
    demoSim.boost += (0.12 - demoSim.boost) * Math.min(1, dt * 8);
    demoSim.speed = Math.max(0, demoSim.speed - 1.2 * dt);
    if (demoSim.timer >= shiftDur) {
      demoSim.phase = 'accel';
      demoSim.timer = 0;
    }
  } else if (demoSim.phase === 'cruise') {
    demoSim.throttle += (36 - demoSim.throttle) * Math.min(1, dt * 4);
    demoSim.rpm += (3520 - demoSim.rpm) * Math.min(1, dt * 4);
    demoSim.boost += (0.45 - demoSim.boost) * Math.min(1, dt * 3);
    if (demoSim.timer >= 2.2) {
      demoSim.phase = 'decel';
      demoSim.timer = 0;
    }
  } else if (demoSim.phase === 'decel') {
    demoSim.throttle += (0 - demoSim.throttle) * Math.min(1, dt * 10);
    demoSim.speed = Math.max(0, demoSim.speed - 21 * dt);
    const ng = demoSim.speed <= 2 ? 0 : demoSim.speed < 32 ? 1 : demoSim.speed < 64 ? 2 : demoSim.speed < 102 ? 3 : demoSim.speed < 142 ? 4 : 5;
    if (ng !== demoSim.gear && ng > 0) {
      demoSim.gear = ng;
      demoSim.rpm = Math.min(3400, demoSim.rpm + 420); // Vites küçültme ara gazı
    } else {
      demoSim.gear = ng;
    }
    const gObj = DEMO_GEARS[demoSim.gear];
    const targetRpm = gObj
      ? gObj.minRpm + ((demoSim.speed - gObj.minSpd) / Math.max(1, gObj.maxSpd - gObj.minSpd)) * (gObj.maxRpm - gObj.minRpm) * 0.85
      : 850;
    demoSim.rpm += (targetRpm - demoSim.rpm) * Math.min(1, dt * 6);
    demoSim.boost += (0.02 - demoSim.boost) * Math.min(1, dt * 6);
    if (demoSim.speed <= 0.3 && demoSim.rpm < 950) {
      demoSim.phase = 'idle'; demoSim.gear = 0; demoSim.speed = 0; demoSim.timer = 0;
    }
  }

  tripStats.distKm += (demoSim.speed / 3600) * dt;
  const speed = Math.round(demoSim.speed);
  const rpm = Math.round(demoSim.rpm);
  const s = {
    speed, rpm, demoGear: demoSim.gear === 0 ? 'N' : String(demoSim.gear),
    throttle: Math.round(demoSim.throttle), coolantTemp: 89,
    mapKpa: Math.round(101 + demoSim.boost * 100),
    railBar: Math.round(290 + (demoSim.throttle / 100) * 950 + (rpm / 4500) * 260),
    mafGs: (8.5 + (rpm / 4500) * 58 + (demoSim.throttle / 100) * 18).toFixed(1),
    iatTemp: Math.round(26 + demoSim.boost * 14), voltage: '14.2', milOn: false,
    weatherTemp: st.weatherTemp && st.weatherTemp !== '--' ? st.weatherTemp : '19',
    maxSpeed: st.maxSpeed || 120, maxTemp: st.maxTemp || 102,
    hasRealGps: true, city: st.city || 'GPS AKTİF'
  };
  if (engCfg && engCfg.enabled && !engRevActive) feedEngineSample(s);
  return s;
}

function toggleGaugeDemo() {
  spDemoRunning = !spDemoRunning; const btn = document.getElementById('spTestGasBtn');
  if (btn) { btn.classList.toggle('active', spDemoRunning); btn.textContent = spDemoRunning ? '⏹ Durdur' : '▶ Test'; }
  if (spDemoRunning) {
    stopLiveGaugeRaf();
    spDemoTick = 0;
    resetDemoSim();
    spDemoTimer = setInterval(() => { spDemoTick++; renderGaugeFrame(getDemoSample()); }, 33);
  } else {
    clearInterval(spDemoTimer); spDemoTimer = null;
    syncLiveObdTarget(st, true);
    renderGaugeFrame(st);
    if (spOpen) ensureLiveGaugeRaf();
    ensureFastObdLoop();
  }
  if (_isPhoneClient && !_inSyncApply) emitSync('obd_cmd', { action: 'speedo_demo', on: spDemoRunning });
}

function polar(cx, cy, r, deg) { const rad = (deg - 90) * Math.PI / 180; return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }; }
function arcPath(cx, cy, r, a1, a2) { const p1 = polar(cx, cy, r, a1), p2 = polar(cx, cy, r, a2); return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${r} ${r} 0 ${Math.abs(a2 - a1) > 180 ? 1 : 0} ${a2 >= a1 ? 1 : 0} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`; }
function wedgePath(cx, cy, rOut, rIn, a1, a2) {
  if (Math.abs(a2 - a1) < 1) return '';
  const p1 = polar(cx, cy, rOut, a1), p2 = polar(cx, cy, rOut, a2), p3 = polar(cx, cy, rIn, a2), p4 = polar(cx, cy, rIn, a1);
  const big = Math.abs(a2 - a1) > 180 ? 1 : 0;
  return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${rOut} ${rOut} 0 ${big} 1 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} L ${p3.x.toFixed(1)} ${p3.y.toFixed(1)} A ${rIn} ${rIn} 0 ${big} 0 ${p4.x.toFixed(1)} ${p4.y.toFixed(1)} Z`;
}
function miniClockSvg(cx, cy, r, accent) {
  const d = new Date(), h = d.getHours() % 12, m = d.getMinutes(), ha = (h + m / 60) * 30, ma = m * 6;
  let tk = '';
  for (let i = 0; i < 12; i++) { const a = i * 30, p1 = polar(cx, cy, r - 6, a), p2 = polar(cx, cy, r - 1.5, a); tk += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${i % 3 === 0 ? '#FFFFFF' : '#94A3B8'}" stroke-width="${i % 3 === 0 ? 1.8 : 1}"/>`; }
  const hp = polar(cx, cy, r * 0.5, ha), mp = polar(cx, cy, r * 0.72, ma);
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#050811" stroke="${accent}" stroke-width="1.8"/>${tk}<line class="clk-hand" x1="${cx}" y1="${cy}" x2="${hp.x.toFixed(1)}" y2="${hp.y.toFixed(1)}" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round"/><line class="clk-hand" x1="${cx}" y1="${cy}" x2="${mp.x.toFixed(1)}" y2="${mp.y.toFixed(1)}" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="2.5" fill="#FFFFFF"/>`;
}
function drawTicks(cx, cy, R, maxVal, steps, majStep, startAng, sweep, redFrom, fnt, sz, labelDiv, dialCol = '#F8FAFC') {
  let out = '';
  for (let i = 0; i <= steps; i++) {
    const a = startAng + (i / steps) * sweep, maj = i % majStep === 0, val = (i / steps) * maxVal;
    const isRed = redFrom !== null && val >= redFrom - 0.001;
    const p1 = polar(cx, cy, R - (maj ? 15 : 8), a), p2 = polar(cx, cy, R - 2, a);
    const tickCol = isRed ? '#EF4444' : dialCol;
    out += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${tickCol}" stroke-opacity="${isRed || maj ? '1' : '0.44'}" stroke-width="${maj ? 2.4 : 1.15}"/>`;
    if (maj) {
      const tp = polar(cx, cy, R - (sz >= 13 ? 30 : 28), a);
      const lbl = labelDiv ? (val / labelDiv) : Math.round(val);
      out += `<text x="${tp.x.toFixed(1)}" y="${(tp.y + sz * 0.35).toFixed(1)}" fill="${isRed ? '#EF4444' : dialCol}" font-size="${sz}" text-anchor="middle" style="${fnt}">${lbl}</text>`;
    }
  }
  return out;
}

function gaugeNeedleSvg(cx, cy, len, tail, ang, color, filterId, idPrefix) {
  // Gerçekçi konik spor ibre: hareketli katmanda ağır GaussianBlur yerine çift katmanlı hafif parlaklık (60 FPS sıfır takılma)
  const tipY = cy - len, baseY = cy + tail;
  const pts = `${cx},${tipY} ${(cx + 3.4).toFixed(1)},${cy} ${(cx + 2.1).toFixed(1)},${baseY} ${(cx - 2.1).toFixed(1)},${baseY} ${(cx - 3.4).toFixed(1)},${cy}`;
  const hiPts = `${cx},${tipY + 4} ${(cx + 1.0).toFixed(1)},${cy - 2} ${(cx - 1.0).toFixed(1)},${cy - 2}`;
  const gid = idPrefix ? ` id="${idPrefix}NdlG"` : '';
  const pid = idPrefix ? ` id="${idPrefix}NdlP"` : '';
  const glid = idPrefix ? ` id="${idPrefix}NdlGlow"` : '';
  const capRingId = idPrefix ? ` id="${idPrefix}CapRing"` : '';
  const capDotId = idPrefix ? ` id="${idPrefix}CapDot"` : '';
  return `<g${gid} transform="rotate(${ang.toFixed(1)} ${cx} ${cy})" style="will-change:transform">` +
    `<polygon${glid} points="${pts}" fill="none" stroke="${color}" stroke-width="5.2" stroke-opacity="0.24" stroke-linejoin="round"/>` +
    `<polygon${pid} class="g-needle" points="${pts}" fill="${color}" stroke="${color}" stroke-width="0.8" stroke-linejoin="round"/>` +
    `<polygon points="${hiPts}" fill="#FFFFFF" opacity="0.28"/>` +
  `</g>` +
  `<circle cx="${cx}" cy="${cy}" r="12" fill="#0A0F1A" stroke="#334155" stroke-width="2.2"/>` +
  `<circle${capRingId} cx="${cx}" cy="${cy}" r="6" fill="#161E2E" stroke="${color}" stroke-width="1.6"/>` +
  `<circle${capDotId} cx="${cx}" cy="${cy}" r="2.4" fill="${color}"/>`;
}

function gaugeArcPointerSvg(cx, cy, rOut, rIn, ang, color, filterId, idPrefix) {
  // Yaylı kadranlarda 0 km/s'de dahi ibre rengini anında net gösteren sıfır gecikmeli ibre ucu
  const tipY = cy - rOut, inY = cy - rIn;
  const pts = `${cx},${tipY} ${(cx + 3.8).toFixed(1)},${inY} ${(cx - 3.8).toFixed(1)},${inY}`;
  const gid = idPrefix ? ` id="${idPrefix}NdlG"` : '';
  const pid = idPrefix ? ` id="${idPrefix}NdlP"` : '';
  const glid = idPrefix ? ` id="${idPrefix}NdlGlow"` : '';
  return `<g${gid} transform="rotate(${ang.toFixed(1)} ${cx} ${cy})" style="will-change:transform">` +
    `<polygon${glid} points="${pts}" fill="none" stroke="${color}" stroke-width="4.4" stroke-opacity="0.26" stroke-linejoin="round"/>` +
    `<polygon${pid} class="g-needle" points="${pts}" fill="${color}" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="0.7"/>` +
  `</g>`;
}

function gaugeFaceDefs(face, acc) {
  return `
    <pattern id="gfCarbon" width="10" height="10" patternUnits="userSpaceOnUse">
      <rect width="10" height="10" fill="#06080E"/>
      <path d="M0 0h5v5H0zM5 5h5v5H5z" fill="#131926"/>
      <path d="M0 0h5v1.6H0zM5 5h5v1.6H5z" fill="#232D42" opacity="0.85"/>
      <path d="M5 0h5v1.2H5zM0 5h5v1.2H0z" fill="#0A0E17"/>
    </pattern>
    <radialGradient id="gfMetal" cx="32%" cy="26%" r="74%">
      <stop offset="0%" stop-color="#38475F"/><stop offset="32%" stop-color="#1A2436"/><stop offset="68%" stop-color="#0D1320"/><stop offset="100%" stop-color="#04070D"/>
    </radialGradient>
    <radialGradient id="gfGlass" cx="50%" cy="38%" r="68%">
      <stop offset="0%" stop-color="${acc}" stop-opacity="0.24"/><stop offset="48%" stop-color="#091326" stop-opacity="0.96"/><stop offset="100%" stop-color="#02050B"/>
    </radialGradient>
    <radialGradient id="gfStealth" cx="50%" cy="48%" r="68%">
      <stop offset="0%" stop-color="#0E121B"/><stop offset="70%" stop-color="#05070B"/><stop offset="100%" stop-color="#010204"/>
    </radialGradient>
    <pattern id="gfAlcantara" width="6" height="6" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill="#0D1017"/>
      <circle cx="1.5" cy="1.5" r="0.8" fill="#1C2230" opacity="0.8"/>
      <circle cx="4.5" cy="4.2" r="0.7" fill="#171C28" opacity="0.85"/>
      <circle cx="4.5" cy="1.2" r="0.5" fill="#283044" opacity="0.45"/>
    </pattern>
    <pattern id="gfHex" width="16" height="14" patternUnits="userSpaceOnUse">
      <rect width="16" height="14" fill="#050810"/>
      <path d="M4 0 L12 0 L16 7 L12 14 L4 14 L0 7 Z" fill="none" stroke="#1E293B" stroke-width="1.15"/>
      <path d="M4 1 L12 1 L15 7" fill="none" stroke="${acc}" stroke-opacity="0.18" stroke-width="0.7"/>
    </pattern>
    <radialGradient id="gfSunburst" cx="50%" cy="50%" r="58%">
      <stop offset="0%" stop-color="#334155"/><stop offset="28%" stop-color="#172033"/><stop offset="56%" stop-color="#243148"/><stop offset="82%" stop-color="#0B111E"/><stop offset="100%" stop-color="#04070E"/>
    </radialGradient>
    <pattern id="gfGtStripe" width="44" height="44" patternUnits="userSpaceOnUse">
      <rect width="44" height="44" fill="#070A12"/>
      <rect x="14" y="0" width="6" height="44" fill="${acc}" fill-opacity="0.16"/>
      <rect x="24" y="0" width="6" height="44" fill="${acc}" fill-opacity="0.16"/>
      <line x1="0" y1="22" x2="44" y2="22" stroke="#FFFFFF" stroke-opacity="0.03" stroke-width="1"/>
    </pattern>
    <linearGradient id="gfTopSheen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.14"/>
      <stop offset="42%" stop-color="#FFFFFF" stop-opacity="0.02"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.28"/>
    </linearGradient>`;
}
function gaugeFaceFill(face) {
  if (face === 'carbon') return 'url(#gfCarbon)';
  if (face === 'metal') return 'url(#gfMetal)';
  if (face === 'stealth') return 'url(#gfStealth)';
  if (face === 'alcantara') return 'url(#gfAlcantara)';
  if (face === 'hex') return 'url(#gfHex)';
  if (face === 'sunburst') return 'url(#gfSunburst)';
  if (face === 'gt_stripe') return 'url(#gfGtStripe)';
  return 'url(#gfGlass)';
}
function gaugeDialOverlay(cx, cy, R, face) {
  const rings = face === 'metal' || face === 'sunburst'
    ? `<circle cx="${cx}" cy="${cy}" r="${(R * 0.86).toFixed(1)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.06" stroke-width="0.9"/><circle cx="${cx}" cy="${cy}" r="${(R * 0.64).toFixed(1)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="0.9"/>`
    : '';
  const glassArc = `<path d="M ${(cx - R * 0.78).toFixed(1)} ${(cy - R * 0.34).toFixed(1)} A ${R} ${R} 0 0 1 ${(cx + R * 0.78).toFixed(1)} ${(cy - R * 0.34).toFixed(1)} Q ${cx} ${(cy - R * 0.08).toFixed(1)} ${(cx - R * 0.78).toFixed(1)} ${(cy - R * 0.34).toFixed(1)} Z" fill="url(#gfTopSheen)" opacity="${face === 'stealth' ? '0.35' : '0.85'}"/>`;
  return `${rings}<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#gfTopSheen)" opacity="0.35"/>${glassArc}`;
}
function samplePolyline(pts, ratio) {
  const r = Math.min(1, Math.max(0, ratio));
  let total = 0;
  const lens = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    lens.push(l); total += l;
  }
  let target = r * total;
  for (let i = 0; i < lens.length; i++) {
    if (target <= lens[i] || i === lens.length - 1) {
      const f = lens[i] > 0 ? target / lens[i] : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
    }
    target -= lens[i];
  }
  return pts[pts.length - 1];
}
function shiftStripSvg(rpm, motorOn, lowVolt, milOn, highTemp, acc) {
  const leds = [2600, 3100, 3550, 3900, 4200, 4550].map((thr, idx) => {
    const on = rpm >= thr;
    const col = idx >= 3 ? '#EF4444' : idx >= 2 ? '#F59E0B' : acc;
    return `<rect id="dgLed${idx}" x="${386 + idx * 19}" y="12" width="14" height="5" rx="2.5" fill="${on ? col : 'rgba(255,255,255,0.12)'}"/>`;
  }).join('');
  return `${leds}<g font-size="13" text-anchor="middle"><text x="330" y="34" fill="#22C55E">◀</text><text id="dgIcoMotor" x="372" y="34" fill="${motorOn ? acc : '#1E293B'}">💡</text><text id="dgIcoVolt" x="414" y="34" fill="${lowVolt ? '#EF4444' : '#334155'}">🔋</text><text id="dgIcoMil" x="466" y="34" fill="${milOn ? '#FACC15' : '#334155'}">⚠️</text><text id="dgIcoTemp" x="508" y="34" fill="${highTemp ? '#EF4444' : '#334155'}">🌡️</text><text x="550" y="34" fill="#22C55E">▶</text></g>`;
}

var _dgLayoutKey = '', _dgRefs = {};
var _dgLPts = [[135, 288], [48, 214], [54, 128], [138, 56], [305, 38]];
var _dgRPts = [[745, 288], [832, 214], [826, 128], [742, 56], [575, 38]];

function _cacheGaugeRefs(stage) {
  const g = (id) => stage.querySelector('#' + id);
  _dgRefs = {
    svg: stage.querySelector('svg'),
    spdNdlG: g('dgSpdNdlG'), spdNdlP: g('dgSpdNdlP'), spdNdlGlow: g('dgSpdNdlGlow'),
    rpmNdlG: g('dgRpmNdlG'), rpmNdlP: g('dgRpmNdlP'), rpmNdlGlow: g('dgRpmNdlGlow'),
    rpmCapRing: g('dgRpmCapRing'), rpmCapDot: g('dgRpmCapDot'),
    spdArc: g('dgSpdArc'), rpmArc: g('dgRpmArc'),
    spdWdg: g('dgSpdWdg'), rpmWdg: g('dgRpmWdg'),
    spdDash: g('dgSpdDash'), rpmDash: g('dgRpmDash'),
    spdDot: g('dgSpdDot'), rpmDot: g('dgRpmDot'),
    railArc: g('dgRailArc'), railNdlG: g('dgRailNdlG'),
    tempArc: g('dgTempArc'), tempNdlG: g('dgTempNdlG'),
    spdTxt: g('dgSpdTxt'), rpmTxt: g('dgRpmTxt'), rpmSubTxt: g('dgRpmSubTxt'),
    gearTxt: g('dgGearTxt'), gearLineTxt: g('dgGearLineTxt'),
    railTxt: g('dgRailTxt'), tempTxt: g('dgTempTxt'),
    voltTxt: g('dgVoltTxt'), boostTxt: g('dgBoostTxt'),
    tripTxt: g('dgTripTxt'), consTxt: g('dgConsTxt'),
    voltBoostTxt: g('dgVoltBoostTxt'), consVoltTxt: g('dgConsVoltTxt'),
    totTxt: g('dgTotTxt'), sportGearTxt: g('dgSportGearTxt'),
    clockTxt: g('dgClockTxt'), outTempTxt: g('dgOutTempTxt'),
    clockOutTxt: g('dgClockOutTxt'), iatTxt: g('dgIatTxt'),
    railClockTxt: g('dgRailClockTxt'), gearTempOutTxt: g('dgGearTempOutTxt'),
    consRpmTxt: g('dgConsRpmTxt'), boostMafTxt: g('dgBoostMafTxt'),
    icoMotor: g('dgIcoMotor'), icoVolt: g('dgIcoVolt'), icoMil: g('dgIcoMil'), icoTemp: g('dgIcoTemp'),
    leds: [0, 1, 2, 3, 4, 5].map(i => g('dgLed' + i)),
    railSegs: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => g('dgRS' + i)),
    tempSegs: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => g('dgTS' + i)),
    lastRpmRed: null, lastSpd: null, lastRpm: null
  };
}

function _setAttr(el, k, v) { if (el && el.getAttribute(k) !== v) el.setAttribute(k, v); }
function _setTxtEl(el, v) { if (el && el.textContent !== v) el.textContent = v; }

function _updateGaugeDynamic(s, cfg, acc, ndl, maxSpd) {
  const r = _dgRefs;
  if (!r || !r.svg) return;
  const spd = Math.max(0, Number(s.speed || 0)), rpm = Math.max(0, Number(s.rpm || 0)), temp = Number(s.coolantTemp || 0);
  const mapKpa = Number(s.mapKpa || 100), railBar = Number(s.railBar || 0), iatTemp = Number(s.iatTemp || 0);
  const volt = parseFloat(s.voltage || '0') || 0, milOn = !!s.milOn;
  const outTemp = s.weatherTemp && s.weatherTemp !== '--' ? s.weatherTemp : '--';
  const boostBar = Math.max(0, (mapKpa - 101) / 100), boostPsi = Math.max(0, (mapKpa - 101) * 0.145038);
  const instCons = calcInstantConsumption(s);
  const avgCons = tripStats.distKm > 0.05 ? Number(((tripStats.fuelL / tripStats.distKm) * 100).toFixed(1)) : (instCons || 4.9);
  const gear = s.demoGear || (spd === 0 ? 'N' : spd < 34 ? '1' : spd < 68 ? '2' : spd < 106 ? '3' : spd < 146 ? '4' : '5');
  const hm = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  const distStr = tripStats.distKm.toFixed(1), totStr = String(Math.round(123456 + tripStats.distKm));
  const highTemp = temp >= (s.maxTemp || 102), lowVolt = volt > 0.5 && volt < 11.7, motorOn = rpm > 300 || spd > 0;
  const railR = Math.min(1, Math.max(0, railBar / 1600)), tempR = Math.min(1, Math.max(0, (temp - 40) / 90));
  const isRed = rpm >= 4000;
  const rpmNdl = isRed ? '#EF4444' : ndl;
  const sa = -135 + Math.min(1, spd / maxSpd) * 270;
  const ra = -135 + Math.min(1, rpm / 6000) * 270;

  const mp = document.getElementById('spMotorPill');
  if (mp) {
    const mpTxt = motorOn ? `${rpm} RPM` : 'Motor Kapalı';
    if (mp.textContent !== mpTxt) mp.textContent = mpTxt;
    mp.classList.toggle('on', motorOn);
  }
  setTxt('spGps', s.hasRealGps ? (s.city || 'GPS AKTİF').toUpperCase() : 'KONUM BEKLENİYOR');

  // Shift LEDs & warning icons
  const thrs = [2600, 3100, 3550, 3900, 4200, 4550];
  for (let i = 0; i < 6; i++) {
    if (r.leds[i]) _setAttr(r.leds[i], 'fill', rpm >= thrs[i] ? (i >= 3 ? '#EF4444' : i >= 2 ? '#F59E0B' : acc) : 'rgba(255,255,255,0.12)');
  }
  _setAttr(r.icoMotor, 'fill', motorOn ? acc : '#1E293B');
  _setAttr(r.icoVolt, 'fill', lowVolt ? '#EF4444' : '#334155');
  _setAttr(r.icoMil, 'fill', milOn ? '#FACC15' : '#334155');
  _setAttr(r.icoTemp, 'fill', highTemp ? '#EF4444' : '#334155');

  if (r.lastRpmRed !== isRed) {
    r.lastRpmRed = isRed;
    if (r.rpmNdlP) { _setAttr(r.rpmNdlP, 'fill', rpmNdl); _setAttr(r.rpmNdlP, 'stroke', rpmNdl); }
    if (r.rpmNdlGlow) _setAttr(r.rpmNdlGlow, 'stroke', rpmNdl);
    if (r.rpmCapRing) _setAttr(r.rpmCapRing, 'stroke', rpmNdl);
    if (r.rpmCapDot) _setAttr(r.rpmCapDot, 'fill', rpmNdl);
    if (r.rpmArc) _setAttr(r.rpmArc, 'stroke', rpmNdl);
    if (r.rpmDash) _setAttr(r.rpmDash, 'stroke', rpmNdl);
    if (r.rpmDot) _setAttr(r.rpmDot, 'fill', rpmNdl);
  }

  if (spMode === 0) {
    _setAttr(r.spdNdlG, 'transform', `rotate(${sa.toFixed(2)} 228 188)`);
    _setAttr(r.rpmNdlG, 'transform', `rotate(${ra.toFixed(2)} 652 188)`);
    const railA = -145 + railR * 110, tempA = 145 - tempR * 110;
    _setAttr(r.railArc, 'd', arcPath(88, 224, 62, -145, railA));
    _setAttr(r.railNdlG, 'transform', `rotate(${railA.toFixed(1)} 88 224)`);
    _setAttr(r.tempArc, 'd', arcPath(792, 224, 62, tempA, 145));
    _setAttr(r.tempArc, 'stroke', highTemp ? '#EF4444' : acc);
    _setAttr(r.tempNdlG, 'transform', `rotate(${tempA.toFixed(1)} 792 224)`);
    _setTxtEl(r.spdTxt, String(spd));
    _setTxtEl(r.gearTxt, String(gear));
    _setTxtEl(r.railTxt, `RAY ${railBar} b`);
    _setTxtEl(r.tempTxt, `${temp}°C`); _setAttr(r.tempTxt, 'fill', highTemp ? '#EF4444' : acc);
    _setTxtEl(r.tripTxt, distStr);
    _setTxtEl(r.consTxt, String(avgCons));
    _setTxtEl(r.voltBoostTxt, `${volt.toFixed(1)}V • ${boostBar.toFixed(2)}b`);
    _setTxtEl(r.outTempTxt, outTemp !== '--' ? '+' + outTemp + '.0 °C' : '-- °C');
    return;
  }

  if (spMode === 1) {
    _setAttr(r.spdNdlG, 'transform', `rotate(${sa.toFixed(2)} 228 186)`);
    _setAttr(r.rpmNdlG, 'transform', `rotate(${ra.toFixed(2)} 652 186)`);
    _setAttr(r.spdArc, 'd', arcPath(228, 186, 134, -135, sa));
    _setAttr(r.rpmArc, 'd', arcPath(652, 186, 134, -135, ra));
    _setAttr(r.railArc, 'd', arcPath(74, 250, 52, -145, -145 + railR * 105));
    _setAttr(r.tempArc, 'd', arcPath(806, 250, 52, 145 - tempR * 105, 145));
    _setAttr(r.tempArc, 'stroke', highTemp ? '#EF4444' : acc);
    _setTxtEl(r.spdTxt, String(spd));
    _setTxtEl(r.gearTxt, String(gear));
    _setTxtEl(r.rpmSubTxt, motorOn ? `${rpm} RPM` : 'READY');
    _setTxtEl(r.railTxt, `RAY ${railBar}`);
    _setTxtEl(r.tempTxt, `${temp}°C`);
    _setTxtEl(r.totTxt, totStr);
    _setTxtEl(r.tripTxt, distStr);
    _setTxtEl(r.sportGearTxt, `SPORT ${gear}`);
    _setTxtEl(r.outTempTxt, outTemp !== '--' ? '+' + outTemp + '.0 °C' : '-- °C');
    return;
  }

  if (spMode === 2) {
    _setAttr(r.spdNdlG, 'transform', `rotate(${sa.toFixed(2)} 175 182)`);
    _setAttr(r.rpmNdlG, 'transform', `rotate(${ra.toFixed(2)} 705 182)`);
    _setAttr(r.spdWdg, 'd', wedgePath(175, 182, 118, 56, -135, sa));
    _setAttr(r.rpmWdg, 'd', wedgePath(705, 182, 118, 56, -135, ra));
    for (let i = 0; i < 10; i++) {
      if (r.railSegs[i]) _setAttr(r.railSegs[i], 'fill', railR * 10 > i ? acc : 'rgba(255,255,255,0.12)');
      if (r.tempSegs[i]) _setAttr(r.tempSegs[i], 'fill', tempR * 10 > i ? (i >= 8 ? '#EF4444' : acc) : 'rgba(255,255,255,0.12)');
    }
    _setTxtEl(r.spdTxt, String(spd));
    _setTxtEl(r.rpmTxt, String(rpm));
    _setTxtEl(r.gearTxt, String(gear));
    _setTxtEl(r.railTxt, `RAY ${railBar} bar`);
    _setTxtEl(r.tempTxt, `SU ${temp}°C`);
    _setTxtEl(r.tripTxt, `${distStr} km`);
    _setTxtEl(r.clockTxt, hm);
    _setTxtEl(r.outTempTxt, `${outTemp}°C`);
    return;
  }

  if (spMode === 3) {
    _setAttr(r.spdNdlG, 'transform', `rotate(${sa.toFixed(2)} 212 190)`);
    _setAttr(r.rpmNdlG, 'transform', `rotate(${ra.toFixed(2)} 668 190)`);
    _setTxtEl(r.spdTxt, String(spd));
    _setTxtEl(r.tripTxt, `km/h • ${distStr} km`);
    _setTxtEl(r.consVoltTxt, `${avgCons} L/100 • ${volt.toFixed(1)}V`);
    _setTxtEl(r.gearLineTxt, `N  [${gear}]  D`);
    _setTxtEl(r.railTxt, `RAY ${railBar} bar`);
    _setTxtEl(r.boostTxt, `TURBO ${boostBar.toFixed(2)} b`);
    _setTxtEl(r.tempTxt, `50 • ${temp}°C • 130`); _setAttr(r.tempTxt, 'fill', highTemp ? '#EF4444' : '#94A3B8');
    _setTxtEl(r.outTempTxt, outTemp !== '--' ? outTemp + '.0 °C' : '--');
    _setTxtEl(r.clockTxt, hm);
    return;
  }

  if (spMode === 4) {
    const spR = Math.min(1, spd / maxSpd), rpR = Math.min(1, rpm / 6000);
    const [spDotX, spDotY] = samplePolyline(_dgLPts, spR);
    const [rpDotX, rpDotY] = samplePolyline(_dgRPts, rpR);
    _setAttr(r.spdDash, 'stroke-dasharray', `${Math.round(spR * 390)} 440`);
    _setAttr(r.rpmDash, 'stroke-dasharray', `${Math.round(rpR * 390)} 440`);
    _setAttr(r.spdDot, 'cx', spDotX.toFixed(1)); _setAttr(r.spdDot, 'cy', spDotY.toFixed(1));
    _setAttr(r.rpmDot, 'cx', rpDotX.toFixed(1)); _setAttr(r.rpmDot, 'cy', rpDotY.toFixed(1));
    _setTxtEl(r.spdTxt, String(spd));
    _setTxtEl(r.tripTxt, `${distStr} km`);
    _setTxtEl(r.consRpmTxt, `${avgCons} L/100 • ${rpm} RPM`);
    _setTxtEl(r.boostMafTxt, `TURBO ${boostBar.toFixed(2)} b • MAF ${s.mafGs || '0.0'}`);
    _setTxtEl(r.railClockTxt, `RAY ${railBar} bar  •  ${hm}`);
    _setTxtEl(r.gearTempOutTxt, `${cfg.showGear ? 'D' + gear + '  •  ' : ''}${temp}°C  •  ${outTemp}°C`);
    _setAttr(r.gearTempOutTxt, 'fill', highTemp ? '#EF4444' : '#E2E8F0');
    return;
  }

  // spMode === 5 (Classic dual arc)
  _setAttr(r.rpmNdlG, 'transform', `rotate(${ra.toFixed(2)} 198 186)`);
  _setAttr(r.spdNdlG, 'transform', `rotate(${sa.toFixed(2)} 682 186)`);
  _setAttr(r.rpmArc, 'd', arcPath(198, 186, 122, -135, ra));
  _setAttr(r.spdArc, 'd', arcPath(682, 186, 122, -135, sa));
  _setTxtEl(r.gearTxt, String(gear));
  _setTxtEl(r.rpmTxt, `${rpm} RPM`);
  _setTxtEl(r.spdTxt, String(spd));
  _setTxtEl(r.boostTxt, `${boostPsi.toFixed(1)} psi`);
  _setTxtEl(r.railTxt, `${railBar} bar`);
  _setTxtEl(r.iatTxt, `${iatTemp} °C`);
  _setTxtEl(r.voltTxt, `${volt.toFixed(1)} V`); _setAttr(r.voltTxt, 'fill', lowVolt ? '#EF4444' : '#34D399');
  _setTxtEl(r.clockOutTxt, `${hm}  •  ${outTemp}°C`);
  _setTxtEl(r.tempTxt, `${temp}°C`); _setAttr(r.tempTxt, 'fill', highTemp ? '#EF4444' : acc);
  _setTxtEl(r.tripTxt, `TRIP ${distStr} km`);
}

function renderGaugeFrame(s) {
  const stage = document.getElementById('spClusterStage'); if (!stage) return;
  const def = GAUGE_DEFAULTS[spMode] || GAUGE_DEFAULTS[0];
  const cfg = Object.assign({}, def, gaugeCfgs[spMode] || {});
  const acc = cfg.accent || def.accent;
  const ndl = cfg.needle || def.needle;
  const dialCol = cfg.dialColor || def.dialColor || '#F8FAFC';
  const face = cfg.face || def.face || 'glass';
  const maxSpd = Math.max(180, Math.round((Number(cfg.maxSpd || 240)) / 20) * 20);
  const radioShort = (st.activeRadioName && st.activeRadioName !== 'Seçilmedi') ? st.activeRadioName.slice(0, 14) : 'RADYO';
  const layoutKey = `${spMode}|${acc}|${ndl}|${dialCol}|${face}|${maxSpd}|${cfg.font}|${cfg.showGear ? 1 : 0}|${cfg.showShift ? 1 : 0}|${cfg.showBars ? 1 : 0}|${radioShort}`;

  if (_dgLayoutKey === layoutKey && _dgRefs.svg && stage.firstElementChild === _dgRefs.svg) {
    _updateGaugeDynamic(s, cfg, acc, ndl, maxSpd);
    return;
  }

  const faceFill = gaugeFaceFill(face);
  const faceDefs = gaugeFaceDefs(face, acc);
  const spd = Math.max(0, Number(s.speed || 0)), rpm = Math.max(0, Number(s.rpm || 0)), temp = Number(s.coolantTemp || 0);
  const mapKpa = Number(s.mapKpa || 100), railBar = Number(s.railBar || 0), iatTemp = Number(s.iatTemp || 0);
  const volt = parseFloat(s.voltage || '0') || 0, milOn = !!s.milOn;
  const outTemp = s.weatherTemp && s.weatherTemp !== '--' ? s.weatherTemp : '--';
  const spdSteps = Math.max(2, Math.round(maxSpd / 10));
  const spdFontSz = maxSpd >= 260 ? 10.5 : maxSpd >= 240 ? 11.2 : 12;
  const boostBar = Math.max(0, (mapKpa - 101) / 100), boostPsi = Math.max(0, (mapKpa - 101) * 0.145038), instCons = calcInstantConsumption(s);
  const avgCons = tripStats.distKm > 0.05 ? Number(((tripStats.fuelL / tripStats.distKm) * 100).toFixed(1)) : (instCons || 4.9);
  const gear = s.demoGear || (spd === 0 ? 'N' : spd < 34 ? '1' : spd < 68 ? '2' : spd < 106 ? '3' : spd < 146 ? '4' : '5');
  const hm = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  const distStr = tripStats.distKm.toFixed(1), totStr = String(Math.round(123456 + tripStats.distKm));
  const fnt = cfg.font === 'italic' ? 'font-style:italic;font-weight:900;' : cfg.font === 'tech' ? 'letter-spacing:1.2px;font-weight:900;' : 'font-weight:900;';
  const highTemp = temp >= (s.maxTemp || 102), lowVolt = volt > 0.5 && volt < 11.7, motorOn = rpm > 300 || spd > 0;
  const railR = Math.min(1, Math.max(0, railBar / 1600)), tempR = Math.min(1, Math.max(0, (temp - 40) / 90));
  const redAngStart = 45, redAngEnd = 135;
  const rpmNdl = rpm >= 4000 ? '#EF4444' : ndl;

  if (spMode === 0) {
    const lx = 228, ly = 188, rx = 652, ry = 188, R = 128;
    const sa = -135 + Math.min(1, spd / maxSpd) * 270, ra = -135 + Math.min(1, rpm / 6000) * 270;
    const railA = -145 + railR * 110, tempA = 145 - tempR * 110;
    stage.innerHTML = `<svg viewBox="0 0 880 370"><defs>${faceDefs}
      <radialGradient id="bBg" cx="50%" cy="48%" r="68%"><stop offset="0%" stop-color="${acc}" stop-opacity="0.22"/><stop offset="58%" stop-color="#030A18"/><stop offset="100%" stop-color="#010308"/></radialGradient>
      <linearGradient id="bFl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${acc}" stop-opacity="0"/><stop offset="100%" stop-color="${acc}" stop-opacity="0.32"/></linearGradient>
      <filter id="bGl" filterUnits="userSpaceOnUse" x="-40" y="-40" width="960" height="450"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs><rect width="880" height="370" fill="url(#bBg)"/>
    <polygon points="270,370 400,220 480,220 610,370" fill="url(#bFl)"/>
    <line x1="270" y1="370" x2="405" y2="218" stroke="${acc}" stroke-width="2" opacity="0.65" filter="url(#bGl)"/>
    <line x1="610" y1="370" x2="475" y2="218" stroke="${acc}" stroke-width="2" opacity="0.65" filter="url(#bGl)"/>
    <line x1="350" y1="295" x2="530" y2="295" stroke="${acc}" stroke-width="1" opacity="0.4"/>
    ${cfg.showShift ? shiftStripSvg(rpm, motorOn, lowVolt, milOn, highTemp, acc) : ''}
    ${miniClockSvg(440, 102, 34, acc)}
    <text id="dgOutTempTxt" x="440" y="156" fill="#E0F2FE" font-size="13" font-weight="800" text-anchor="middle">${outTemp !== '--' ? '+' + outTemp + '.0 °C' : '-- °C'}</text>
    ${cfg.showBars ? `
      <path d="${arcPath(88, 224, 62, -145, -35)}" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="5" stroke-linecap="round"/>
      <path id="dgRailArc" d="${arcPath(88, 224, 62, -145, railA)}" fill="none" stroke="${acc}" stroke-width="5" stroke-linecap="round"/>
      <g id="dgRailNdlG" transform="rotate(${railA.toFixed(1)} 88 224)"><line x1="88" y1="228" x2="88" y2="170" stroke="${ndl}" stroke-width="3" stroke-linecap="round"/></g>
      <text id="dgRailTxt" x="64" y="302" fill="${acc}" font-size="11" font-weight="800" text-anchor="middle">RAY ${railBar} b</text>
      <path d="${arcPath(792, 224, 62, 35, 145)}" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="5" stroke-linecap="round"/>
      <path id="dgTempArc" d="${arcPath(792, 224, 62, tempA, 145)}" fill="none" stroke="${highTemp ? '#EF4444' : acc}" stroke-width="5" stroke-linecap="round"/>
      <g id="dgTempNdlG" transform="rotate(${tempA.toFixed(1)} 792 224)"><line x1="792" y1="228" x2="792" y2="170" stroke="${ndl}" stroke-width="3" stroke-linecap="round"/></g>
      <text id="dgTempTxt" x="816" y="302" fill="${highTemp ? '#EF4444' : acc}" font-size="11" font-weight="800" text-anchor="middle">${temp}°C</text>
    ` : ''}
    <circle cx="${lx}" cy="${ly}" r="${R + 9}" fill="none" stroke="${acc}" stroke-width="7" opacity="0.62" filter="url(#bGl)"/>
    <circle cx="${lx}" cy="${ly}" r="${R + 3}" fill="${faceFill}" stroke="#E0F2FE" stroke-width="2.2"/>
    ${gaugeDialOverlay(lx, ly, R + 1, face)}
    <circle cx="${lx}" cy="${ly}" r="48" fill="#030A18" stroke="${acc}" stroke-width="2" opacity="0.88"/>
    ${drawTicks(lx, ly, R, maxSpd, spdSteps, 2, -135, 270, null, fnt, spdFontSz, 0, dialCol)}
    <text x="${lx}" y="${ly + 32}" fill="${acc}" font-size="11" font-weight="800" text-anchor="middle">km/h</text>
    <text id="dgSpdTxt" x="${lx}" y="${ly + 82}" fill="${dialCol}" font-size="30" text-anchor="middle" style="${fnt}">${spd}</text>
    ${gaugeNeedleSvg(lx, ly, 114, 18, sa, ndl, 'bGl', 'dgSpd')}
    <circle cx="${rx}" cy="${ry}" r="${R + 9}" fill="none" stroke="${acc}" stroke-width="7" opacity="0.62" filter="url(#bGl)"/>
    <circle cx="${rx}" cy="${ry}" r="${R + 3}" fill="${faceFill}" stroke="#E0F2FE" stroke-width="2.2"/>
    ${gaugeDialOverlay(rx, ry, R + 1, face)}
    <path d="${arcPath(rx, ry, R + 1, redAngStart, redAngEnd)}" fill="none" stroke="#EF4444" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="${rx}" cy="${ry}" r="48" fill="#030A18" stroke="${acc}" stroke-width="2" opacity="0.88"/>
    ${drawTicks(rx, ry, R, 6, 30, 5, -135, 270, 4, fnt, 15, 0, dialCol)}
    <text x="${rx}" y="${ry + 32}" fill="${acc}" font-size="10.5" font-weight="800" text-anchor="middle">1/min x 1000</text>
    ${cfg.showGear ? `<text id="dgGearTxt" x="${rx}" y="${ry + 84}" fill="${dialCol}" font-size="32" text-anchor="middle" style="${fnt}">${gear}</text>` : ''}
    ${gaugeNeedleSvg(rx, ry, 114, 18, ra, rpmNdl, 'bGl', 'dgRpm')}
    ${cfg.showBars ? `<rect x="276" y="328" width="328" height="30" rx="8" fill="rgba(2,10,28,0.88)" stroke="${acc}" stroke-opacity="0.55"/>
    <text x="342" y="348" fill="${acc}" font-size="11.5" font-weight="800" text-anchor="middle">TRIP <tspan id="dgTripTxt" fill="#fff">${distStr}</tspan> km</text>
    <text x="442" y="348" fill="${acc}" font-size="11.5" font-weight="800" text-anchor="middle"><tspan id="dgConsTxt">${avgCons}</tspan> <tspan fill="#94A3B8">L/100</tspan></text>
    <text id="dgVoltBoostTxt" x="542" y="348" fill="${acc}" font-size="11.5" font-weight="800" text-anchor="middle">${volt.toFixed(1)}V • ${boostBar.toFixed(2)}b</text>` : ''}</svg>`;
  } else if (spMode === 1) {
    const lx = 228, ly = 186, rx = 652, ry = 186, R = 126;
    const sa = -135 + Math.min(1, spd / maxSpd) * 270, ra = -135 + Math.min(1, rpm / 6000) * 270;
    stage.innerHTML = `<svg viewBox="0 0 880 370"><defs>${faceDefs}
      <radialGradient id="rIn" cx="50%" cy="50%" r="54%"><stop offset="45%" stop-color="#050101"/><stop offset="82%" stop-color="${acc}" stop-opacity="0.48"/><stop offset="100%" stop-color="${acc}" stop-opacity="0.88"/></radialGradient>
      <filter id="rGl" filterUnits="userSpaceOnUse" x="-40" y="-40" width="960" height="450"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs><rect width="880" height="370" fill="#020102"/>
    <path d="M 190 368 L 410 245 L 470 245 L 690 368" fill="${acc}" fill-opacity="0.08" stroke="${acc}" stroke-width="2.2" filter="url(#rGl)"/>
    ${cfg.showShift ? shiftStripSvg(rpm, motorOn, lowVolt, milOn, highTemp, acc) : ''}
    ${miniClockSvg(440, 118, 34, acc)}
    <text id="dgOutTempTxt" x="440" y="172" fill="#E2E8F0" font-size="13" font-weight="800" text-anchor="middle">${outTemp !== '--' ? '+' + outTemp + '.0 °C' : '-- °C'}</text>
    <circle cx="${lx}" cy="${ly}" r="${R + 8}" fill="${face === 'stealth' ? 'url(#rIn)' : faceFill}" stroke="${acc}" stroke-width="2.6" filter="url(#rGl)"/>
    ${gaugeDialOverlay(lx, ly, R + 6, face)}
    <circle cx="${lx}" cy="${ly}" r="64" fill="#060203" stroke="${acc}" stroke-opacity="0.55" stroke-width="1.5"/>
    ${drawTicks(lx, ly, R, maxSpd, spdSteps, 2, -135, 270, null, fnt, spdFontSz, 0, dialCol)}
    <text id="dgSpdTxt" x="${lx}" y="${ly + 16}" fill="${dialCol}" font-size="50" text-anchor="middle" style="${fnt}">${spd}</text>
    <text x="${lx}" y="${ly + 36}" fill="${acc}" font-size="12" font-weight="800" text-anchor="middle">km/h</text>
    <path id="dgSpdArc" d="${arcPath(lx, ly, R + 8, -135, sa)}" fill="none" stroke="${ndl}" stroke-width="6" stroke-linecap="round"/>
    ${gaugeArcPointerSvg(lx, ly, R + 6, R - 20, sa, ndl, 'rGl', 'dgSpd')}
    <circle cx="${rx}" cy="${ry}" r="${R + 8}" fill="${face === 'stealth' ? 'url(#rIn)' : faceFill}" stroke="${acc}" stroke-width="2.6" filter="url(#rGl)"/>
    ${gaugeDialOverlay(rx, ry, R + 6, face)}
    <path d="${arcPath(rx, ry, R + 1, redAngStart, redAngEnd)}" fill="none" stroke="#EF4444" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="${rx}" cy="${ry}" r="64" fill="#060203" stroke="${acc}" stroke-opacity="0.55" stroke-width="1.5"/>
    ${drawTicks(rx, ry, R, 6, 30, 5, -135, 270, 4, fnt, 16, 0, dialCol)}
    ${cfg.showGear ? `<text id="dgGearTxt" x="${rx}" y="${ry + 22}" fill="${dialCol}" font-size="58" text-anchor="middle" style="${fnt}">${gear}</text>` : ''}
    <text id="dgRpmSubTxt" x="${rx}" y="${ry + 44}" fill="${acc}" font-size="11" font-weight="800" text-anchor="middle">${motorOn ? rpm + ' RPM' : 'READY'}</text>
    <path id="dgRpmArc" d="${arcPath(rx, ry, R + 8, -135, ra)}" fill="none" stroke="${rpmNdl}" stroke-width="6" stroke-linecap="round"/>
    ${gaugeArcPointerSvg(rx, ry, R + 6, R - 20, ra, rpmNdl, 'rGl', 'dgRpm')}
    ${cfg.showBars ? `
      <path d="${arcPath(74, 250, 52, -145, -40)}" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="6"/>
      <path id="dgRailArc" d="${arcPath(74, 250, 52, -145, -145 + railR * 105)}" fill="none" stroke="${acc}" stroke-width="6"/>
      <text id="dgRailTxt" x="64" y="325" fill="${acc}" font-size="11" font-weight="800" text-anchor="middle">RAY ${railBar}</text>
      <path d="${arcPath(806, 250, 52, 40, 145)}" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="6"/>
      <path id="dgTempArc" d="${arcPath(806, 250, 52, 145 - tempR * 105, 145)}" fill="none" stroke="${highTemp ? '#EF4444' : acc}" stroke-width="6"/>
      <text id="dgTempTxt" x="816" y="325" fill="${acc}" font-size="11" font-weight="800" text-anchor="middle">${temp}°C</text>
      <rect x="260" y="324" width="360" height="28" rx="99" fill="rgba(18,4,4,0.9)" stroke="${acc}" stroke-width="1.2"/>
      <text x="340" y="343" fill="#CBD5E1" font-size="11.5" font-weight="800" text-anchor="middle">TOTAL <tspan id="dgTotTxt" fill="#fff">${totStr}</tspan> km</text>
      <text x="465" y="343" fill="#CBD5E1" font-size="11.5" font-weight="800" text-anchor="middle">TRIP <tspan id="dgTripTxt" fill="#fff">${distStr}</tspan></text>
      <text id="dgSportGearTxt" x="562" y="343" fill="${ndl}" font-size="11.5" font-weight="900" text-anchor="middle">SPORT ${gear}</text>
    ` : ''}</svg>`;
  } else if (spMode === 2) {
    const lx = 175, ly = 182, rx = 705, ry = 182, R = 122;
    const sa = -135 + Math.min(1, spd / maxSpd) * 270, ra = -135 + Math.min(1, rpm / 6000) * 270;
    const segs = (idPre, x0, y0, ratio, isRedEnd) => {
      let out = ''; for (let i = 0; i < 10; i++) {
        const on = ratio * 10 > i, col = on ? (isRedEnd && i >= 8 ? '#EF4444' : acc) : 'rgba(255,255,255,0.12)';
        out += `<rect id="${idPre}${i}" x="${x0 + i * 16}" y="${y0}" width="12" height="10" rx="2" fill="${col}"/>`;
      } return out;
    };
    stage.innerHTML = `<svg viewBox="0 0 880 370"><defs>${faceDefs}
      <linearGradient id="mBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#050814"/><stop offset="100%" stop-color="#0B132B"/></linearGradient>
      <linearGradient id="mWdg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${acc}" stop-opacity="0.86"/><stop offset="100%" stop-color="${ndl}" stop-opacity="0.34"/></linearGradient>
      <filter id="mGl" filterUnits="userSpaceOnUse" x="-40" y="-40" width="960" height="450"><feGaussianBlur stdDeviation="4.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs><rect width="880" height="370" fill="url(#mBg)"/>
    ${cfg.showShift ? shiftStripSvg(rpm, motorOn, lowVolt, milOn, highTemp, acc) : ''}
    <rect x="296" y="64" width="288" height="44" rx="10" fill="rgba(15,23,42,0.88)" stroke="${acc}" stroke-opacity="0.6"/>
    <text x="352" y="83" fill="#94A3B8" font-size="9" font-weight="800" text-anchor="middle">DRIVE MODE</text>
    <text x="352" y="99" fill="#E0F2FE" font-size="11.5" font-weight="900" text-anchor="middle">SPORT</text>
    ${cfg.showGear ? `<text id="dgGearTxt" x="440" y="97" fill="${acc}" font-size="30" text-anchor="middle" style="${fnt}">${gear}</text>` : ''}
    <text x="528" y="83" fill="#94A3B8" font-size="9" font-weight="800" text-anchor="middle">RADIO</text>
    <text x="528" y="99" fill="#E0F2FE" font-size="10.5" font-weight="800" text-anchor="middle">${esc(radioShort)}</text>
    <polygon points="310,270 365,152 515,152 570,270" fill="${acc}" fill-opacity="0.14" stroke="${acc}" stroke-width="1.5"/>
    <ellipse cx="440" cy="240" rx="92" ry="18" fill="none" stroke="${acc}" stroke-width="3.6" filter="url(#mGl)"/>
    <g transform="translate(368,166)">
      <path d="M18 58 L30 22 Q72 8 114 22 L126 58 L124 72 L20 72 Z" fill="#0B1120" stroke="${acc}" stroke-width="1.8"/>
      <path d="M36 26 Q72 16 108 26 L114 44 L30 44 Z" fill="${acc}" opacity="0.22"/>
      <rect x="24" y="48" width="20" height="7" rx="3" fill="#EF4444" filter="url(#mGl)"/>
      <rect x="100" y="48" width="20" height="7" rx="3" fill="#EF4444" filter="url(#mGl)"/>
      <rect x="26" y="68" width="20" height="10" rx="3" fill="#020617"/><rect x="98" y="68" width="20" height="10" rx="3" fill="#020617"/>
    </g>
    <circle cx="${lx}" cy="${ly}" r="${R}" fill="${faceFill}" stroke="${acc}" stroke-width="3.5" filter="url(#mGl)"/>
    ${gaugeDialOverlay(lx, ly, R - 1, face)}
    <path id="dgSpdWdg" d="${wedgePath(lx, ly, R - 4, 56, -135, sa)}" fill="url(#mWdg)"/>
    <circle cx="${lx}" cy="${ly}" r="52" fill="#0C1024" stroke="${acc}" stroke-width="2.2"/>
    ${drawTicks(lx, ly, R, maxSpd, spdSteps, 2, -135, 270, null, fnt, spdFontSz - 0.5, 0, dialCol)}
    ${gaugeArcPointerSvg(lx, ly, R - 3, 55, sa, ndl, 'mGl', 'dgSpd')}
    <text id="dgSpdTxt" x="${lx}" y="${ly + 14}" fill="${dialCol}" font-size="38" text-anchor="middle" style="${fnt}">${spd}</text>
    <text x="${lx}" y="${ly + 82}" fill="#94A3B8" font-size="11" font-weight="800" text-anchor="middle">km/h</text>
    <circle cx="${rx}" cy="${ry}" r="${R}" fill="${faceFill}" stroke="${acc}" stroke-width="3.5" filter="url(#mGl)"/>
    ${gaugeDialOverlay(rx, ry, R - 1, face)}
    <path id="dgRpmWdg" d="${wedgePath(rx, ry, R - 4, 56, -135, ra)}" fill="url(#mWdg)"/>
    <path d="${arcPath(rx, ry, R - 1, redAngStart, redAngEnd)}" fill="none" stroke="#EF4444" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="${rx}" cy="${ry}" r="52" fill="#0C1024" stroke="${acc}" stroke-width="2.2"/>
    ${drawTicks(rx, ry, R, 6, 30, 5, -135, 270, 4, fnt, 14, 0, dialCol)}
    ${gaugeArcPointerSvg(rx, ry, R - 3, 55, ra, rpmNdl, 'mGl', 'dgRpm')}
    <text id="dgRpmTxt" x="${rx}" y="${ry + 12}" fill="${dialCol}" font-size="28" text-anchor="middle" style="${fnt}">${rpm}</text>
    <text x="${rx}" y="${ry + 82}" fill="#94A3B8" font-size="11" font-weight="800" text-anchor="middle">RPM</text>
    ${cfg.showBars ? `
      <text id="dgRailTxt" x="275" y="294" fill="#94A3B8" font-size="10.5" font-weight="800">RAY ${railBar} bar</text>${segs('dgRS', 275, 300, railR, false)}
      <text id="dgTempTxt" x="458" y="294" fill="#94A3B8" font-size="10.5" font-weight="800">SU ${temp}°C</text>${segs('dgTS', 458, 300, tempR, true)}
      <text id="dgTripTxt" x="295" y="344" fill="#E2E8F0" font-size="13" font-weight="800">${distStr} km</text>
      <text id="dgClockTxt" x="440" y="344" fill="${acc}" font-size="13" font-weight="800" text-anchor="middle">${hm}</text>
      <text id="dgOutTempTxt" x="585" y="344" fill="#E2E8F0" font-size="13" font-weight="800" text-anchor="end">${outTemp}°C</text>
    ` : ''}</svg>`;
  } else if (spMode === 3) {
    const lx = 212, ly = 190, rx = 668, ry = 190, R = 132;
    const sa = -135 + Math.min(1, spd / maxSpd) * 270, ra = -135 + Math.min(1, rpm / 6000) * 270;
    stage.innerHTML = `<svg viewBox="0 0 880 370"><defs>${faceDefs}
      <linearGradient id="cbFl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${acc}" stop-opacity="0"/><stop offset="100%" stop-color="${acc}" stop-opacity="0.3"/></linearGradient>
      <filter id="cbGl" filterUnits="userSpaceOnUse" x="-40" y="-40" width="960" height="450"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs><rect width="880" height="370" fill="#020307"/>
    <polygon points="275,370 390,235 490,235 605,370" fill="url(#cbFl)"/>
    ${cfg.showShift ? shiftStripSvg(rpm, motorOn, lowVolt, milOn, highTemp, acc) : ''}
    <text id="dgOutTempTxt" x="348" y="54" fill="#E2E8F0" font-size="12" font-weight="800">${outTemp !== '--' ? outTemp + '.0 °C' : '--'}</text>
    <text id="dgClockTxt" x="532" y="54" fill="#E2E8F0" font-size="12" font-weight="800" text-anchor="end">${hm}</text>
    <rect x="380" y="106" width="120" height="106" rx="16" fill="rgba(8,14,24,0.92)" stroke="${acc}" stroke-width="2" filter="url(#cbGl)"/>
    <text id="dgSpdTxt" x="440" y="154" fill="${dialCol}" font-size="38" text-anchor="middle" style="${fnt}">${spd}</text>
    <text id="dgTripTxt" x="440" y="175" fill="${acc}" font-size="11" font-weight="800" text-anchor="middle">km/h • ${distStr} km</text>
    ${cfg.showBars ? `<text id="dgConsVoltTxt" x="440" y="198" fill="#94A3B8" font-size="10.5" font-weight="700" text-anchor="middle">${avgCons} L/100 • ${volt.toFixed(1)}V</text>` : ''}
    <circle cx="${lx}" cy="${ly}" r="${R + 10}" fill="${faceFill}" stroke="${acc}" stroke-width="8" filter="url(#cbGl)"/>
    ${gaugeDialOverlay(lx, ly, R + 2, face)}
    <circle cx="${lx}" cy="${ly}" r="${R + 2}" fill="none" stroke="#E2E8F0" stroke-width="1.6"/>
    ${drawTicks(lx, ly, R, maxSpd, spdSteps, 2, -135, 270, null, fnt, spdFontSz, 0, dialCol)}
    ${gaugeNeedleSvg(lx, ly, 118, 18, sa, ndl, 'cbGl', 'dgSpd')}
    ${cfg.showGear ? `<text id="dgGearLineTxt" x="${lx}" y="${ly + 76}" fill="${dialCol}" font-size="18" font-weight="900" text-anchor="middle">N  [${gear}]  D</text>` : ''}
    ${cfg.showBars ? `<text id="dgRailTxt" x="${lx}" y="${ly + 102}" fill="#94A3B8" font-size="10.5" font-weight="800" text-anchor="middle">RAY ${railBar} bar</text>` : ''}
    <circle cx="${rx}" cy="${ry}" r="${R + 10}" fill="${faceFill}" stroke="${acc}" stroke-width="8" filter="url(#cbGl)"/>
    ${gaugeDialOverlay(rx, ry, R + 2, face)}
    <circle cx="${rx}" cy="${ry}" r="${R + 2}" fill="none" stroke="#E2E8F0" stroke-width="1.6"/>
    <path d="${arcPath(rx, ry, R + 1, redAngStart, redAngEnd)}" fill="none" stroke="#EF4444" stroke-width="4.5" stroke-linecap="round"/>
    ${drawTicks(rx, ry, R, 6, 30, 5, -135, 270, 4, fnt, 15, 0, dialCol)}
    ${gaugeNeedleSvg(rx, ry, 118, 18, ra, rpmNdl, 'cbGl', 'dgRpm')}
    ${cfg.showBars ? `<text id="dgBoostTxt" x="${rx}" y="${ry + 80}" fill="#E2E8F0" font-size="13" font-weight="800" text-anchor="middle">TURBO ${boostBar.toFixed(2)} b</text>
    <text id="dgTempTxt" x="${rx}" y="${ry + 102}" fill="${highTemp ? '#EF4444' : '#94A3B8'}" font-size="10.5" font-weight="800" text-anchor="middle">50 • ${temp}°C • 130</text>` : ''}</svg>`;
  } else if (spMode === 4) {
    const spR = Math.min(1, spd / maxSpd), rpR = Math.min(1, rpm / 6000);
    const lPts = _dgLPts, rPts = _dgRPts;
    const lCurve = 'M ' + lPts.map(p => p.join(' ')).join(' L ');
    const rCurve = 'M ' + rPts.map(p => p.join(' ')).join(' L ');
    let spdLabels = '';
    const spMaj = Math.round(maxSpd / 20);
    for (let i = 0; i <= spMaj; i++) {
      const val = i * 20;
      const [px, py] = samplePolyline(lPts, i / spMaj);
      const ox = px < 110 ? 22 : py < 72 ? 4 : 18;
      const oy = py < 72 ? 19 : 5;
      spdLabels += `<text x="${(px + ox).toFixed(1)}" y="${(py + oy).toFixed(1)}" fill="${dialCol}" font-size="10.5" text-anchor="middle" style="${fnt}">${val}</text>`;
    }
    let rpmLabels = '';
    for (let i = 0; i <= 6; i++) {
      const [px, py] = samplePolyline(rPts, i / 6);
      const ox = px > 770 ? -20 : py < 72 ? -4 : -16;
      const oy = py < 72 ? 19 : 5;
      const isRed = i >= 4;
      rpmLabels += `<text x="${(px + ox).toFixed(1)}" y="${(py + oy).toFixed(1)}" fill="${isRed ? '#EF4444' : dialCol}" font-size="12.5" text-anchor="middle" style="${fnt}">${i}</text>`;
    }
    const redSegPts = [samplePolyline(rPts, 4 / 6), rPts[3], rPts[4]];
    const redCurve = `M ${redSegPts[0][0].toFixed(1)} ${redSegPts[0][1].toFixed(1)} L ${rPts[3][0]} ${rPts[3][1]} L ${rPts[4][0]} ${rPts[4][1]}`;
    const [spDotX, spDotY] = samplePolyline(lPts, spR);
    const [rpDotX, rpDotY] = samplePolyline(rPts, rpR);
    stage.innerHTML = `<svg viewBox="0 0 880 370"><defs>${faceDefs}
      <filter id="mkGl" filterUnits="userSpaceOnUse" x="-40" y="-40" width="960" height="450"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs><rect width="880" height="370" fill="${faceFill}"/>
    ${cfg.showShift ? shiftStripSvg(rpm, motorOn, lowVolt, milOn, highTemp, acc) : ''}
    <polygon points="365,270 432,90 448,90 515,270" fill="${acc}" fill-opacity="0.18"/>
    <line x1="365" y1="270" x2="432" y2="90" stroke="${acc}" stroke-width="1.5" opacity="0.65"/>
    <line x1="515" y1="270" x2="448" y2="90" stroke="${acc}" stroke-width="1.5" opacity="0.65"/>
    <g transform="translate(396,204)">
      <path d="M12 40 L20 14 Q44 4 68 14 L76 40 L74 52 L14 52 Z" fill="#0B1528" stroke="${acc}" stroke-width="1.6"/>
      <rect x="14" y="34" width="14" height="5" rx="2" fill="#E0F2FE" filter="url(#mkGl)"/>
      <rect x="60" y="34" width="14" height="5" rx="2" fill="#E0F2FE" filter="url(#mkGl)"/>
    </g>
    <path d="${lCurve}" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="8" stroke-linejoin="round"/>
    <path id="dgSpdDash" d="${lCurve}" fill="none" stroke="${ndl}" stroke-width="5.5" stroke-dasharray="${Math.round(spR * 390)} 440" stroke-linejoin="round"/>
    <path d="${lCurve}" fill="none" stroke="${dialCol}" stroke-opacity="0.65" stroke-width="1.3" stroke-linejoin="round"/>
    <circle id="dgSpdDot" class="g-needle" cx="${spDotX.toFixed(1)}" cy="${spDotY.toFixed(1)}" r="6" fill="${ndl}" stroke="#FFFFFF" stroke-width="1.5"/>
    ${spdLabels}
    <rect x="150" y="156" width="128" height="46" rx="8" fill="rgba(5,12,27,0.88)" stroke="${acc}" stroke-opacity="0.55"/>
    <text id="dgSpdTxt" x="202" y="191" fill="${dialCol}" font-size="38" text-anchor="middle" style="${fnt}">${spd}</text>
    <text x="254" y="188" fill="#94A3B8" font-size="11" font-weight="700">km/h</text>
    <path d="${rCurve}" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="8" stroke-linejoin="round"/>
    <path d="${redCurve}" fill="none" stroke="rgba(239,68,68,0.55)" stroke-width="8" stroke-linejoin="round"/>
    <path id="dgRpmDash" d="${rCurve}" fill="none" stroke="${rpmNdl}" stroke-width="5.5" stroke-dasharray="${Math.round(rpR * 390)} 440" stroke-linejoin="round"/>
    <path d="${rCurve}" fill="none" stroke="${dialCol}" stroke-opacity="0.65" stroke-width="1.3" stroke-linejoin="round"/>
    <circle id="dgRpmDot" class="g-needle" cx="${rpDotX.toFixed(1)}" cy="${rpDotY.toFixed(1)}" r="6" fill="${rpmNdl}" stroke="#FFFFFF" stroke-width="1.5"/>
    ${rpmLabels}
    ${cfg.showBars ? `
      <text x="660" y="148" fill="#E2E8F0" font-size="12" font-weight="800" text-anchor="middle">TRIP <tspan id="dgTripTxt" fill="#fff">${distStr} km</tspan></text>
      <text id="dgConsRpmTxt" x="660" y="176" fill="#94A3B8" font-size="12" font-weight="800" text-anchor="middle">${avgCons} L/100 • ${rpm} RPM</text>
      <text id="dgBoostMafTxt" x="660" y="204" fill="${acc}" font-size="12" font-weight="800" text-anchor="middle">TURBO ${boostBar.toFixed(2)} b • MAF ${s.mafGs || '0.0'}</text>
      <text id="dgRailClockTxt" x="150" y="340" fill="#94A3B8" font-size="12.5" font-weight="800">RAY ${railBar} bar  •  ${hm}</text>
    ` : ''}
    <text id="dgGearTempOutTxt" x="730" y="340" fill="${highTemp ? '#EF4444' : '#E2E8F0'}" font-size="12.5" font-weight="800" text-anchor="end">${cfg.showGear ? 'D' + gear + '  •  ' : ''}${temp}°C  •  ${outTemp}°C</text></svg>`;
  } else {
    const lx = 198, ly = 186, rx = 682, ry = 186, R = 124;
    const ra = -135 + Math.min(1, rpm / 6000) * 270, sa = -135 + Math.min(1, spd / maxSpd) * 270;
    stage.innerHTML = `<svg viewBox="0 0 880 370"><defs>${faceDefs}
      <radialGradient id="cBg" cx="50%" cy="50%" r="70%"><stop offset="0%" stop-color="${acc}" stop-opacity="0.22"/><stop offset="100%" stop-color="#030712"/></radialGradient>
      <filter id="cGl" filterUnits="userSpaceOnUse" x="-40" y="-40" width="960" height="450"><feGaussianBlur stdDeviation="4.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs><rect width="880" height="370" fill="url(#cBg)"/>
    ${cfg.showShift ? shiftStripSvg(rpm, motorOn, lowVolt, milOn, highTemp, acc) : ''}
    ${cfg.showBars ? `<rect x="336" y="74" width="208" height="218" rx="14" fill="rgba(4,12,28,0.9)" stroke="${acc}" stroke-width="1.6"/>
    <text x="440" y="106" fill="${acc}" font-size="11" font-weight="800" text-anchor="middle">🎵 ${esc(radioShort)}</text>
    <line x1="354" y1="118" x2="526" y2="118" stroke="${acc}" stroke-opacity="0.32"/>
    <text x="360" y="148" fill="#94A3B8" font-size="11" font-weight="700">TURBO</text><text id="dgBoostTxt" x="520" y="148" fill="#fff" font-size="14" font-weight="900" text-anchor="end">${boostPsi.toFixed(1)} psi</text>
    <text x="360" y="180" fill="#94A3B8" font-size="11" font-weight="700">YAKIT RAY</text><text id="dgRailTxt" x="520" y="180" fill="#fff" font-size="14" font-weight="900" text-anchor="end">${railBar} bar</text>
    <text x="360" y="212" fill="#94A3B8" font-size="11" font-weight="700">EMME</text><text id="dgIatTxt" x="520" y="212" fill="#fff" font-size="14" font-weight="900" text-anchor="end">${iatTemp} °C</text>
    <text x="360" y="244" fill="#94A3B8" font-size="11" font-weight="700">AKÜ</text><text id="dgVoltTxt" x="520" y="244" fill="${lowVolt ? '#EF4444' : '#34D399'}" font-size="14" font-weight="900" text-anchor="end">${volt.toFixed(1)} V</text>
    <text id="dgClockOutTxt" x="440" y="274" fill="${acc}" font-size="11" font-weight="800" text-anchor="middle">${hm}  •  ${outTemp}°C</text>` : ''}
    <circle cx="${lx}" cy="${ly}" r="${R + 7}" fill="${faceFill}" stroke="${acc}" stroke-width="5" opacity="0.88" filter="url(#cGl)"/>
    ${gaugeDialOverlay(lx, ly, R + 4, face)}
    <path d="${arcPath(lx, ly, R + 1, redAngStart, redAngEnd)}" fill="none" stroke="#EF4444" stroke-width="4.5" stroke-linecap="round"/>
    <path id="dgRpmArc" d="${arcPath(lx, ly, R - 2, -135, ra)}" fill="none" stroke="${rpmNdl}" stroke-width="8" stroke-linecap="round"/>
    ${drawTicks(lx, ly, R, 6, 30, 5, -135, 270, 4, fnt, 14, 0, dialCol)}
    ${gaugeArcPointerSvg(lx, ly, R + 4, R - 22, ra, rpmNdl, 'cGl', 'dgRpm')}
    ${cfg.showGear ? `<text id="dgGearTxt" x="${lx}" y="${ly + 14}" fill="${dialCol}" font-size="48" text-anchor="middle" style="${fnt}">${gear}</text>` : ''}
    <text id="dgRpmTxt" x="${lx}" y="${ly + 38}" fill="${acc}" font-size="11" font-weight="800" text-anchor="middle">${rpm} RPM</text>
    <circle cx="${rx}" cy="${ry}" r="${R + 7}" fill="${faceFill}" stroke="${acc}" stroke-width="5" opacity="0.88" filter="url(#cGl)"/>
    ${gaugeDialOverlay(rx, ry, R + 4, face)}
    <path id="dgSpdArc" d="${arcPath(rx, ry, R - 2, -135, sa)}" fill="none" stroke="${ndl}" stroke-width="8" stroke-linecap="round"/>
    ${drawTicks(rx, ry, R, maxSpd, spdSteps, 2, -135, 270, null, fnt, spdFontSz, 0, dialCol)}
    ${gaugeArcPointerSvg(rx, ry, R + 4, R - 22, sa, ndl, 'cGl', 'dgSpd')}
    <text id="dgSpdTxt" x="${rx}" y="${ry + 16}" fill="${dialCol}" font-size="48" text-anchor="middle" style="${fnt}">${spd}</text>
    <text x="${rx}" y="${ry + 38}" fill="${acc}" font-size="11" font-weight="800" text-anchor="middle">km/h</text>
    ${cfg.showBars ? `<text id="dgTempTxt" x="64" y="340" fill="${highTemp ? '#EF4444' : acc}" font-size="12" font-weight="800">${temp}°C</text>
    <text id="dgTripTxt" x="816" y="340" fill="${acc}" font-size="12" font-weight="800" text-anchor="end">TRIP ${distStr} km</text>` : ''}</svg>`;
  }

  _dgLayoutKey = layoutKey;
  _cacheGaugeRefs(stage);
  _updateGaugeDynamic(s, cfg, acc, ndl, maxSpd);
}

const ACCENT_PALETTE = ['#22D3EE', '#38BDF8', '#3B82F6', '#6366F1', '#A855F7', '#EC4899', '#F43F5E', '#EF4444', '#F97316', '#F59E0B', '#D9B45B', '#FACC15', '#22C55E', '#10B981'];
const NEEDLE_PALETTE = ['#FF3B30', '#EF4444', '#F97316', '#F59E0B', '#FACC15', '#D9B45B', '#22C55E', '#10B981', '#22D3EE', '#38BDF8', '#6366F1', '#A855F7', '#EC4899', '#FFFFFF'];
const DIAL_PALETTE = ['#F8FAFC', '#CBD5E1', '#E0F2FE', '#38BDF8', '#22D3EE', '#34D399', '#A3E635', '#FDE047', '#F59E0B', '#D9B45B', '#FB923C', '#FB7185', '#C084FC', '#EF4444'];
const FACE_OPTIONS = [
  ['carbon', '3D Karbon'], ['metal', 'Titanyum Metal'], ['glass', 'Safir Cam'], ['stealth', 'Mat Stealth'],
  ['alcantara', 'Alcantara Süet'], ['hex', 'Petek Spor'], ['sunburst', 'Lüks Sunburst'], ['gt_stripe', 'GT Yarış']
];
function openGaugeCustom() { closeEngineSound(); clearTimeout(spHudTimer); document.getElementById('spCustomDrawer')?.classList.add('show'); setTxt('spCdSub', MODE_NAMES[spMode]); renderGaugeCustomControls(); }
function closeGaugeCustom() { document.getElementById('spCustomDrawer')?.classList.remove('show'); if (spOpen && spHudOpen) resetSpeedoHudTimer(); }
function renderGaugeCustomControls() {
  const cfg = Object.assign({}, GAUGE_DEFAULTS[spMode], gaugeCfgs[spMode] || {});
  document.getElementById('gcAccentRow').innerHTML = ACCENT_PALETTE.map(c => `<div class="gc-swatch${cfg.accent === c ? ' on' : ''}" style="background:${c}" onclick="setGaugeField('accent','${c}')"></div>`).join('');
  document.getElementById('gcNeedleRow').innerHTML = NEEDLE_PALETTE.map(c => `<div class="gc-swatch${cfg.needle === c ? ' on' : ''}" style="background:${c}" onclick="setGaugeField('needle','${c}')"></div>`).join('');
  const dialRow = document.getElementById('gcDialRow');
  if (dialRow) dialRow.innerHTML = DIAL_PALETTE.map(c => `<div class="gc-swatch${cfg.dialColor === c ? ' on' : ''}" style="background:${c}" onclick="setGaugeField('dialColor','${c}')"></div>`).join('');
  document.getElementById('gcFaceRow').innerHTML = FACE_OPTIONS.map(([k, l]) => `<button class="chip${cfg.face === k ? ' on' : ''}" onclick="setGaugeField('face','${k}')">${l}</button>`).join('');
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

/* ============ FİZİKSEL MODELLEMELİ STÜDYO MOTOR SESİ (AudioWorklet • Sıfır Döngü / Sıfır Takılma) ============ */
const ENGINE_PROFILES = [
  { id: 'amg', name: 'Mercedes-AMG C63 V8', desc: '4.0L Cross-plane V8 Biturbo gürleme', tag: 'V8T',
    angles: [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875],
    amps: [1.0, 0.58, 0.96, 0.54, 0.60, 1.0, 0.56, 0.94],
    banks: [0, 1, 1, 0, 0, 1, 1, 0],
    subMix: 0.42, cylFreq: 76, pulseMs: 11.8, harmonicMix: 0.46, bright: 0.38,
    delayLMs: 4.1, delayRMs: 5.9, combFb: 0.36, combMix: 0.34,
    lpIdle: 260, lpMax: 1650, drive: 2.35, bias: 0.11,
    intake: 0.16, mech: 0.08, diesel: 0,
    turboMul: 0.55, turboBaseHz: 1150, flutter: 0, popMul: 1.05, idleRpm: 720, redRpm: 6200 },
  { id: 'sti', name: 'Subaru WRX STI', desc: '2.5L Eşitsiz manifold Boxer-4 + flutter', tag: 'B4T',
    angles: [0.0, 0.23, 0.55, 0.74],
    amps: [1.0, 0.78, 0.96, 0.74],
    banks: [0, 1, 0, 1],
    subMix: 0.48, cylFreq: 68, pulseMs: 13.6, harmonicMix: 0.36, bright: 0.34,
    delayLMs: 2.6, delayRMs: 9.4, combFb: 0.38, combMix: 0.40,
    lpIdle: 240, lpMax: 1480, drive: 2.5, bias: 0.13,
    intake: 0.20, mech: 0.09, diesel: 0,
    turboMul: 0.90, turboBaseHz: 1280, flutter: 1, popMul: 0.95, idleRpm: 780, redRpm: 6200 },
  { id: 'gtr', name: 'Nissan GT-R R35', desc: 'VR38DETT Twin-Turbo V6 + ıslık & flutter', tag: 'V6T',
    angles: [0.0, 0.166, 0.333, 0.50, 0.666, 0.833],
    amps: [1.0, 0.86, 0.97, 0.84, 0.98, 0.88],
    banks: [0, 1, 0, 1, 0, 1],
    subMix: 0.32, cylFreq: 96, pulseMs: 9.2, harmonicMix: 0.56, bright: 0.54,
    delayLMs: 3.1, delayRMs: 4.3, combFb: 0.44, combMix: 0.38,
    lpIdle: 290, lpMax: 2100, drive: 2.15, bias: 0.08,
    intake: 0.22, mech: 0.10, diesel: 0,
    turboMul: 1.05, turboBaseHz: 1450, flutter: 1, popMul: 0.85, idleRpm: 800, redRpm: 6600 },
  { id: 'm3', name: 'BMW M3 E46 (S54)', desc: '3.2L Metalik sıralı-6 atmosferik çığlık', tag: 'I6',
    angles: [0, 1/6, 2/6, 3/6, 4/6, 5/6],
    amps: [1.0, 0.94, 0.98, 0.92, 0.97, 0.95],
    banks: [0, 1, 0, 1, 0, 1],
    subMix: 0.18, cylFreq: 132, pulseMs: 6.8, harmonicMix: 0.72, bright: 0.76,
    delayLMs: 2.85, delayRMs: 3.18, combFb: 0.52, combMix: 0.46,
    lpIdle: 360, lpMax: 2900, drive: 2.85, bias: 0.10,
    intake: 0.24, mech: 0.12, diesel: 0,
    turboMul: 0.0, turboBaseHz: 1400, flutter: 0, popMul: 0.55, idleRpm: 820, redRpm: 7200 },
  { id: 'gt3', name: 'Porsche 911 GT3', desc: '4.0L Atmosferik Flat-6 keskin yarış sesi', tag: 'F6',
    angles: [0, 1/6, 2/6, 3/6, 4/6, 5/6],
    amps: [1.0, 0.82, 0.99, 0.82, 0.99, 0.84],
    banks: [0, 1, 0, 1, 0, 1],
    subMix: 0.22, cylFreq: 148, pulseMs: 6.0, harmonicMix: 0.78, bright: 0.84,
    delayLMs: 2.25, delayRMs: 2.58, combFb: 0.48, combMix: 0.44,
    lpIdle: 390, lpMax: 3400, drive: 2.45, bias: 0.07,
    intake: 0.22, mech: 0.14, diesel: 0,
    turboMul: 0.0, turboBaseHz: 1500, flutter: 0, popMul: 0.65, idleRpm: 850, redRpm: 7500 },
  { id: 'v10', name: 'Lamborghini Huracán V10', desc: '5.2L Odd-fire 54°/90° egzotik çığlık', tag: 'V10',
    angles: [0, 0.075, 0.20, 0.275, 0.40, 0.475, 0.60, 0.675, 0.80, 0.875],
    amps: [1.0, 0.74, 0.97, 0.72, 0.99, 0.75, 0.96, 0.74, 0.98, 0.73],
    banks: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
    subMix: 0.16, cylFreq: 172, pulseMs: 5.4, harmonicMix: 0.82, bright: 0.88,
    delayLMs: 1.95, delayRMs: 2.32, combFb: 0.45, combMix: 0.42,
    lpIdle: 410, lpMax: 3700, drive: 2.55, bias: 0.06,
    intake: 0.26, mech: 0.13, diesel: 0,
    turboMul: 0.0, turboBaseHz: 1600, flutter: 0, popMul: 0.95, idleRpm: 860, redRpm: 7600 },
  { id: 'm5v10', name: 'BMW M5 E60 (S85 V10)', desc: '5.0L F1 ilhamlı yüksek devir V10', tag: 'S85',
    angles: [0, 0.10, 0.20, 0.30, 0.40, 0.50, 0.60, 0.70, 0.80, 0.90],
    amps: [1.0, 0.90, 0.97, 0.92, 0.98, 0.91, 0.96, 0.92, 0.99, 0.91],
    banks: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
    subMix: 0.14, cylFreq: 186, pulseMs: 5.1, harmonicMix: 0.84, bright: 0.92,
    delayLMs: 1.72, delayRMs: 1.98, combFb: 0.50, combMix: 0.45,
    lpIdle: 430, lpMax: 3900, drive: 2.75, bias: 0.08,
    intake: 0.24, mech: 0.14, diesel: 0,
    turboMul: 0.0, turboBaseHz: 1600, flutter: 0, popMul: 0.70, idleRpm: 840, redRpm: 7600 },
  { id: 'i20n', name: 'Hyundai i20 N', desc: '1.6 T-GDi WRC Turbo-4 + sert patlama', tag: 'T4',
    angles: [0, 0.25, 0.50, 0.75],
    amps: [1.0, 0.88, 0.97, 0.86],
    banks: [0, 0, 1, 1],
    subMix: 0.30, cylFreq: 90, pulseMs: 9.8, harmonicMix: 0.48, bright: 0.52,
    delayLMs: 3.3, delayRMs: 3.85, combFb: 0.38, combMix: 0.34,
    lpIdle: 280, lpMax: 1950, drive: 2.65, bias: 0.11,
    intake: 0.20, mech: 0.09, diesel: 0,
    turboMul: 0.92, turboBaseHz: 1380, flutter: 1, popMul: 1.25, idleRpm: 820, redRpm: 6300 },
  { id: 'getz', name: 'Hyundai Getz 1.5 CRDi', desc: 'Gerçek D4FA Turbo-Dizel + VGT ıslığı', tag: 'CRDi',
    angles: [0, 0.25, 0.50, 0.75],
    amps: [1.0, 0.92, 0.98, 0.90],
    banks: [0, 0, 1, 1],
    subMix: 0.40, cylFreq: 72, pulseMs: 10.6, harmonicMix: 0.32, bright: 0.30,
    delayLMs: 4.8, delayRMs: 5.2, combFb: 0.26, combMix: 0.22,
    lpIdle: 250, lpMax: 1350, drive: 2.1, bias: 0.09,
    intake: 0.16, mech: 0.18, diesel: 1,
    turboMul: 0.88, turboBaseHz: 1650, flutter: 0, popMul: 0.0, idleRpm: 800, redRpm: 4900 }
];

var engCfg = { enabled: false, profile: 'amg', vol: 80, pops: true, turbo: true };
var engCtx = null, engNodes = null, engRaf = null, engRevActive = false;
var engTargetRpm = 850, engCurRpm = 850, engTargetThr = 0, engCurThr = 0, engTargetBoost = 0, engPrevThr = 0, engLastPopMs = 0;
var engLastFrameMs = 0, engLastGaugeDrawMs = 0, engLimiterPhase = 0;
var _engWorkletBlobUrl = null, _engWorkletReadyCtx = null, _engWatchdogTimer = null;
var _engLastAudioTime = -1, _engStuckChecks = 0, _engReviveLock = false;

function _resolveEngineProfile(id) {
  const clean = (id && typeof id === 'string' && !id.startsWith('real:')) ? id : 'amg';
  return ENGINE_PROFILES.find(x => x.id === clean) || ENGINE_PROFILES[0];
}

function loadRealEnginePacks() { /* Eski video-tabanlı ses paketleri kaldırıldı; tüm sesler gerçek zamanlı fiziksel sentez */ }

function loadEngineSoundCfg(preferRemote = false) {
  const remoteRaw = cfgGet('engSoundCfg', '');
  const saved = jParse((remoteRaw || localStorage.getItem('kral_eng_sound_cfg')) || '{}', {});
  engCfg = Object.assign({ enabled: false, profile: 'amg', vol: 80, pops: true, turbo: true }, saved);
  // Eski real:* profili kayıtlıysa yeni fiziksel sentezleyiciye sorunsuz geçir
  if (!engCfg.profile || String(engCfg.profile).startsWith('real:') || !ENGINE_PROFILES.some(x => x.id === engCfg.profile)) {
    engCfg.profile = 'amg';
    saveEngineSoundCfg(false);
  }
  if (remoteRaw) { try { localStorage.setItem('kral_eng_sound_cfg', remoteRaw); } catch (e) {} }
  document.getElementById('spSoundBtn')?.classList.toggle('active', !!engCfg.enabled);
  if (preferRemote && document.getElementById('spSoundDrawer')?.classList.contains('show')) renderEngineSoundUI();
}
function saveEngineSoundCfg(persistRemote = true) {
  const str = JSON.stringify(engCfg);
  localStorage.setItem('kral_eng_sound_cfg', str);
  if (persistRemote && typeof eSet === 'function') eSet('engSoundCfg', str);
}

function openEngineSound() {
  closeGaugeCustom();
  clearTimeout(spHudTimer);
  document.getElementById('spSoundDrawer')?.classList.add('show');
  renderEngineSoundUI();
  // Çekmece açıldığında motor sesi açıksa ve ses bağlamı uyku/kopuk kaldıysa hemen canlandır
  if (engCfg.enabled) reviveEngineAudio('drawer_open');
}
function closeEngineSound() {
  stopRevTest();
  document.getElementById('spSoundDrawer')?.classList.remove('show');
  if (spOpen && spHudOpen) resetSpeedoHudTimer();
}
function renderEngineSoundUI() {
  document.getElementById('engTogOn')?.classList.toggle('on', !!engCfg.enabled);
  document.getElementById('engTogPops')?.classList.toggle('on', !!engCfg.pops);
  document.getElementById('engTogTurbo')?.classList.toggle('on', !!engCfg.turbo);
  document.getElementById('spSoundBtn')?.classList.toggle('active', !!engCfg.enabled);
  const sl = document.getElementById('engVolSlider'); if (sl) sl.value = engCfg.vol;
  setTxt('engVolVal', engCfg.vol);
  const grid = document.getElementById('engProfileGrid');
  if (!grid) return;
  grid.innerHTML = ENGINE_PROFILES.map(p =>
    `<button class="eng-card${engCfg.profile === p.id ? ' on' : ''}" onclick="selectEngineProfile('${p.id}')"><div><b>${esc(p.name)}</b><small>${esc(p.desc)}</small></div><span class="eng-badge">${p.tag}</span></button>`
  ).join('');
}
function toggleEngOpt(k) {
  engCfg[k] = !engCfg[k];
  saveEngineSoundCfg();
  renderEngineSoundUI();
  if (k === 'enabled') {
    if (engCfg.enabled) startEngineAudio(true, true);
    else stopEngineAudio(false);
  } else if (engNodes && engNodes.sendParams) {
    engNodes.sendParams();
  }
}
function setEngVol(v) {
  engCfg.vol = Math.max(0, Math.min(100, Number(v) || 0));
  setTxt('engVolVal', engCfg.vol);
  saveEngineSoundCfg();
  if (engNodes && engNodes.sendParams) engNodes.sendParams();
}
function selectEngineProfile(id) {
  engCfg.profile = _resolveEngineProfile(id).id;
  engCfg.enabled = true;
  saveEngineSoundCfg();
  renderEngineSoundUI();
  startEngineAudio(true, false);
}
function startRevTest() {
  engRevActive = true;
  document.getElementById('engRevBtn')?.classList.add('revving');
  if (!engCfg.enabled) { engCfg.enabled = true; saveEngineSoundCfg(); renderEngineSoundUI(); }
  startEngineAudio(false, false);
  reviveEngineAudio('rev_tap');
  if (_isPhoneClient && !_inSyncApply) emitSync('obd_cmd', { action: 'eng_rev', active: true });
}
function stopRevTest() {
  const wasRev = engRevActive;
  engRevActive = false;
  document.getElementById('engRevBtn')?.classList.remove('revving');
  if (wasRev && _isPhoneClient && !_inSyncApply) emitSync('obd_cmd', { action: 'eng_rev', active: false });
  if (wasRev) {
    if (spOpen) ensureLiveGaugeRaf();
    ensureFastObdLoop();
  }
}

/* ---------- Paylaşılan Fiziksel DSP Çekirdeği (AudioWorklet + ScriptProcessor Yedek) ---------- */
const ENGINE_WORKLET_CODE = `
class KralEngineDSP {
  constructor(sr) {
    this.sr = sr || 48000;
    this.invSr = 1 / this.sr;
    this.p = {
      angles: [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875],
      amps: [1, 0.58, 0.96, 0.54, 0.6, 1, 0.56, 0.94],
      banks: [0, 1, 1, 0, 0, 1, 1, 0],
      subMix: 0.42, cylFreq: 76, pulseMs: 11.8, harmonicMix: 0.46, bright: 0.38,
      delayLMs: 4.1, delayRMs: 5.9, combFb: 0.36, combMix: 0.34,
      lpIdle: 260, lpMax: 1650, drive: 2.35, bias: 0.11,
      intake: 0.16, mech: 0.08, diesel: 0,
      turboMul: 0.55, turboBaseHz: 1150, flutter: 0, popMul: 1.05
    };
    this.tRpm = 850; this.cRpm = 850;
    this.tThr = 0; this.cThr = 0;
    this.tBoost = 0; this.cBoost = 0;
    this.tGain = 0; this.cGain = 0;
    this.popsOn = true; this.turboOn = true;
    this.crankPhase = 0;
    this.harmPhase = 0;
    this.turboPhase = 0;
    this.prevThr = 0;
    this.prevAngle = 0;
    this.lp1 = 0; this.lp2 = 0;
    this.intakeLp = 0; this.noiseLp = 0; this.brown = 0;
    this.dcX = 0; this.dcY = 0;
    this.rng = 0x12345678;
    // Silindir yanma darbeleri (maks 16 eşzamanlı örtüşen ateşleme)
    this.grains = [];
    for (let i = 0; i < 16; i++) {
      this.grains.push({ active: false, age: 0, len: 1, atk: 1, dec: 1, freq: 80, amp: 0, bank: 0, clatter: 0, grit: 0 });
    }
    this.gCursor = 0;
    // Çift egzoz manifoldu dalga kılavuzu (sol/sağ bank rezonatörü)
    this.maxDelay = Math.ceil(this.sr * 0.025);
    this.bufL = new Float32Array(this.maxDelay);
    this.bufR = new Float32Array(this.maxDelay);
    this.idxL = 0; this.idxR = 0;
    this.combLpL = 0; this.combLpR = 0;
    // Overrun patlama (pops & bangs) ve BOV / flutter
    this.popEnv = 0; this.popFreq = 180; this.popPhase = 0; this.popCooldown = 0;
    this.bovEnv = 0; this.bovTime = 0; this.bovFlutter = 0; this.bovCooldown = 0;
    this.nextJit = [];
    this.reseedJitters();
  }
  rand() {
    let x = this.rng;
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    this.rng = x >>> 0;
    return (this.rng / 4294967296);
  }
  reseedJitters() {
    const n = this.p.angles.length;
    this.nextJit = new Float32Array(n);
    for (let i = 0; i < n; i++) this.nextJit[i] = (this.rand() - 0.5) * 0.007;
  }
  setProfile(p) {
    if (!p || !Array.isArray(p.angles)) return;
    this.p = Object.assign({}, this.p, p);
    this.reseedJitters();
  }
  setState(s) {
    if (s.rpm != null) this.tRpm = Math.max(450, Math.min(8200, s.rpm));
    if (s.thr != null) this.tThr = Math.max(0, Math.min(100, s.thr));
    if (s.boost != null) this.tBoost = Math.max(0, Math.min(1.6, s.boost));
    if (s.gain != null) this.tGain = Math.max(0, Math.min(1.2, s.gain));
    if (s.pops != null) this.popsOn = !!s.pops;
    if (s.turbo != null) this.turboOn = !!s.turbo;
  }
  spawnGrain(amp, bank) {
    const g = this.grains[this.gCursor];
    this.gCursor = (this.gCursor + 1) & 15;
    const rpmNorm = Math.min(1, Math.max(0, (this.cRpm - 700) / 4800));
    const thrNorm = this.cThr * 0.01;
    const msScale = Math.max(0.55, 1.0 - rpmNorm * 0.36);
    const len = Math.max(96, Math.round(this.p.pulseMs * msScale * 0.001 * this.sr * (0.94 + this.rand() * 0.12)));
    g.active = true;
    g.age = 0;
    g.len = len;
    g.atk = Math.max(6, len * (0.08 + (1 - thrNorm) * 0.05));
    g.dec = Math.max(20, len * 0.32);
    g.freq = this.p.cylFreq * (0.86 + rpmNorm * 0.56) * (0.95 + this.rand() * 0.10);
    g.amp = amp * (0.88 + this.rand() * 0.24) * (0.68 + thrNorm * 0.52);
    g.bank = bank ? 1 : 0;
    g.clatter = this.p.diesel ? (1.0 - rpmNorm * 0.72) : 0;
    g.grit = 0.25 + thrNorm * 0.55 + this.p.bright * 0.25;
  }
  processBlock(outL, outR) {
    const p = this.p;
    const angles = p.angles;
    const nCyl = angles.length;
    const invSr = this.invSr;
    const rpmSlew = 1 - Math.exp(-invSr * 26);
    const thrSlew = 1 - Math.exp(-invSr * 28);
    const boostSlew = 1 - Math.exp(-invSr * 16);
    const gainSlew = 1 - Math.exp(-invSr * 22);
    const dL = Math.max(8, Math.min(this.maxDelay - 2, Math.round(p.delayLMs * 0.001 * this.sr)));
    const dR = Math.max(8, Math.min(this.maxDelay - 2, Math.round(p.delayRMs * 0.001 * this.sr)));
    const twoPi = 6.28318530718;

    for (let i = 0; i < outL.length; i++) {
      // 1) Pürüzsüz örnek-başı parametre takibi (sıfır takılma / sıfır basamak sesi)
      this.cRpm += (this.tRpm - this.cRpm) * rpmSlew;
      this.cThr += (this.tThr - this.cThr) * thrSlew;
      this.cBoost += (this.tBoost - this.cBoost) * boostSlew;
      this.cGain += (this.tGain - this.cGain) * gainSlew;

      if (this.cGain < 0.0005) {
        outL[i] = 0; if (outR) outR[i] = 0;
        continue;
      }

      const rpmN = Math.min(1, Math.max(0, (this.cRpm - 720) / 4800));
      const thrN = this.cThr * 0.01;
      const white = this.rand() * 2 - 1;
      this.brown = (this.brown + 0.032 * white) / 1.032;

      // 2) Gazdan çekme algılama -> BOV / Flutter & Overrun patlama
      if (this.bovCooldown > 0) this.bovCooldown--;
      if (this.popCooldown > 0) this.popCooldown--;
      if (this.prevThr - this.cThr > 14 && this.cBoost > 0.22 && this.turboOn && p.turboMul > 0 && this.bovCooldown === 0) {
        this.bovEnv = Math.min(1.0, this.cBoost * 0.95);
        this.bovTime = 0;
        this.bovFlutter = p.flutter ? 1 : 0;
        this.bovCooldown = Math.round(this.sr * 0.42);
      }
      if (this.popsOn && p.popMul > 0 && this.cRpm > 2050 && this.cThr < 14 && this.popCooldown === 0) {
        if (this.rand() < (0.00018 * p.popMul * (0.4 + rpmN))) {
          this.popEnv = (0.45 + this.rand() * 0.55) * Math.min(1.15, p.popMul);
          this.popFreq = 110 + this.rand() * 140;
          this.popCooldown = Math.round(this.sr * (0.09 + this.rand() * 0.24));
        }
      }
      this.prevThr += (this.cThr - this.prevThr) * (1 - Math.exp(-invSr * 4.5));

      // 3) Gerçek 720° krank açısı biriktirici + silindir ateşlemeleri
      const prev = this.crankPhase;
      let cur = prev + (this.cRpm / 120) * invSr;
      const wrapped = cur >= 1;
      if (wrapped) cur -= Math.floor(cur);
      this.crankPhase = cur;

      for (let c = 0; c < nCyl; c++) {
        let a = angles[c] + this.nextJit[c];
        if (a < 0) a += 1; else if (a >= 1) a -= 1;
        const fired = wrapped ? (a >= prev || a < cur) : (a >= prev && a < cur);
        if (fired) {
          this.spawnGrain(p.amps[c] || 1, p.banks[c] || 0);
          this.nextJit[c] = (this.rand() - 0.5) * (0.006 + (1 - rpmN) * 0.004);
        }
      }

      // 4) Aktif silindir yanma darbelerini topla (sol/sağ bank ayrı!)
      let bL = 0, bR = 0;
      for (let k = 0; k < 16; k++) {
        const g = this.grains[k];
        if (!g.active) continue;
        const d = g.age++;
        if (d >= g.len) { g.active = false; continue; }
        const env = (1 - Math.exp(-d / g.atk)) * Math.exp(-d / g.dec);
        const ph = twoPi * g.freq * d * invSr;
        let val = Math.sin(ph) + 0.48 * p.bright * Math.sin(ph * 1.98 + 0.35) + 0.22 * g.grit * Math.sin(ph * 3.03);
        val += 0.14 * white * env;
        // 1.5 CRDi dizel enjeksiyon tıkırtısı (yüksek devirde otomatik yumuşar)
        if (g.clatter > 0.02) {
          const clk = Math.exp(-d / (this.sr * 0.0014)) * Math.sin(twoPi * 1280 * d * invSr);
          val += clk * g.clatter * 0.52;
        }
        val *= env * g.amp;
        if (g.bank === 0) bL += val; else bR += val;
      }

      // 5) Sürekli faz kilitli egzoz harmonik gövdesi (rölanti homurtusu + üst devir çığlığı)
      const fireHz = (this.cRpm / 120) * nCyl;
      this.harmPhase += fireHz * invSr;
      if (this.harmPhase >= 1) this.harmPhase -= 1;
      const hp = twoPi * this.harmPhase;
      const crankSub = Math.sin(twoPi * this.crankPhase * 2) * p.subMix * (0.42 + (1 - rpmN) * 0.30);
      const h1 = Math.sin(hp) * 0.52;
      const h2 = Math.sin(hp * 2 + 0.2) * (0.34 + thrN * 0.22) * p.harmonicMix;
      const h3 = Math.sin(hp * 3 + 0.5) * (0.18 + rpmN * 0.28) * p.bright * p.harmonicMix;
      const body = (crankSub + h1 + h2 + h3) * (0.28 + thrN * 0.34 + rpmN * 0.18);

      // 6) Çift bank egzoz manifoldu dalga kılavuzu (gerçek metalik boru/boxer rezonansı)
      const readIdxL = (this.idxL - dL + this.maxDelay) % this.maxDelay;
      const readIdxR = (this.idxR - dR + this.maxDelay) % this.maxDelay;
      this.combLpL += (this.bufL[readIdxL] - this.combLpL) * (0.22 + p.bright * 0.32);
      this.combLpR += (this.bufR[readIdxR] - this.combLpR) * (0.22 + p.bright * 0.32);
      const sigL = bL * 0.62 + body * 0.50;
      const sigR = bR * 0.62 + body * 0.50;
      this.bufL[this.idxL] = sigL + this.combLpL * p.combFb;
      this.bufR[this.idxR] = sigR + this.combLpR * p.combFb;
      this.idxL = (this.idxL + 1) % this.maxDelay;
      this.idxR = (this.idxR + 1) % this.maxDelay;
      const exL = sigL * (1 - p.combMix) + this.combLpL * p.combMix;
      const exR = sigR * (1 - p.combMix) + this.combLpR * p.combMix;
      let ex = (exL + exR) * 0.62;
      let stereoDiff = (exL - exR) * 0.26;

      // 7) Emme havası & mekanik valf dokusu (döngüsüz doğal gürültü)
      const intakeCut = 0.04 + thrN * 0.16 + rpmN * 0.12;
      this.intakeLp += (white - this.intakeLp) * intakeCut;
      const valvetrain = this.intakeLp * p.intake * (0.25 + thrN * 0.85) * (0.65 + 0.35 * Math.sin(hp));
      const rumble = this.brown * (0.28 + thrN * 0.55) * (0.45 + rpmN * 0.55);
      ex += valvetrain + rumble;

      // 8) Turbo ıslığı + BOV / Compressor flutter
      let turboSig = 0;
      if (this.turboOn && p.turboMul > 0) {
        const boostN = Math.min(1, Math.max(0, (this.cBoost - 0.14) / 1.05));
        if (boostN > 0.01) {
          const tHz = p.turboBaseHz + boostN * 1850 + rpmN * 420;
          this.turboPhase += tHz * invSr;
          if (this.turboPhase >= 1) this.turboPhase -= 1;
          turboSig += (Math.sin(twoPi * this.turboPhase) * 0.045 + white * 0.018) * boostN * p.turboMul;
        }
        if (this.bovEnv > 0.002) {
          this.bovTime += invSr;
          this.bovEnv *= Math.exp(-invSr * (this.bovFlutter ? 3.8 : 6.2));
          let mod = 1.0;
          if (this.bovFlutter) {
            mod = 0.45 + 0.55 * Math.max(0, Math.sin(twoPi * 15.5 * this.bovTime));
          }
          this.noiseLp += (white - this.noiseLp) * 0.28;
          turboSig += (white - this.noiseLp) * this.bovEnv * mod * 0.18 * p.turboMul;
        }
      }

      // 9) Overrun egzoz patlamaları (pops & bangs)
      let popSig = 0;
      if (this.popEnv > 0.002) {
        this.popPhase += this.popFreq * invSr;
        this.popEnv *= Math.exp(-invSr * 26);
        popSig = (Math.sin(twoPi * this.popPhase) * 0.65 + white * 0.55) * this.popEnv * 0.58;
      }

      // 10) Sıcak asimetrik doygunluk (egzoz tüpü karakteri) + dinamik LP filtre + DC blocker
      const driven = Math.tanh((ex + p.bias * thrN) * (p.drive * (0.72 + thrN * 0.45))) - Math.tanh(p.bias * thrN);
      const cutHz = p.lpIdle + (p.lpMax - p.lpIdle) * (rpmN * 0.62 + thrN * 0.38);
      const alpha = Math.min(0.85, (twoPi * cutHz) / (this.sr + twoPi * cutHz));
      this.lp1 += (driven - this.lp1) * alpha;
      this.lp2 += (this.lp1 - this.lp2) * (alpha * 0.92);

      const mix = (this.lp2 * 0.78 + turboSig + popSig) * this.cGain;
      // DC blocker
      const clean = mix - this.dcX + 0.995 * this.dcY;
      this.dcX = mix; this.dcY = clean;

      const sL = Math.tanh((clean + stereoDiff * 0.35 * this.cGain) * 1.15) * 0.88;
      const sR = Math.tanh((clean - stereoDiff * 0.35 * this.cGain) * 1.15) * 0.88;
      outL[i] = sL;
      if (outR) outR[i] = sR;
    }
  }
}

class KralEngineProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.dsp = new KralEngineDSP(sampleRate);
    this.port.onmessage = (e) => {
      const m = e.data;
      if (!m) return;
      if (m.type === 'profile') this.dsp.setProfile(m.profile);
      else if (m.type === 'state') this.dsp.setState(m);
    };
  }
  process(inputs, outputs) {
    const out = outputs[0];
    if (!out || !out.length) return true;
    const outL = out[0];
    const outR = out.length > 1 ? out[1] : null;
    this.dsp.processBlock(outL, outR);
    return true;
  }
}
registerProcessor('kral-engine-synth', KralEngineProcessor);
`;

function _getEngineWorkletUrl() {
  if (!_engWorkletBlobUrl) {
    const blob = new Blob([ENGINE_WORKLET_CODE], { type: 'application/javascript' });
    _engWorkletBlobUrl = URL.createObjectURL(blob);
  }
  return _engWorkletBlobUrl;
}

function _createFallbackDspInstance(sr) {
  try {
    const fn = new Function('sampleRate', ENGINE_WORKLET_CODE.replace(/class KralEngineProcessor[\s\S]*$/, 'return new KralEngineDSP(sampleRate);'));
    return fn(sr);
  } catch (e) { return null; }
}

function _isEngineMutedNow() {
  const tvBusy = !!(activeVideoSource || st.activeMediaType === 'tv');
  const muteForAa = _isPhoneClient && !!st.aaConnected && cfgGet('aaAutoSync', true);
  return tvBusy || muteForAa;
}

function _desiredEngGain() {
  if (!engCfg.enabled || _isEngineMutedNow()) return 0;
  return Math.max(0, Math.min(1.0, (Number(engCfg.vol) || 0) / 100));
}

function _ensureEngineWatchdog() {
  if (_engWatchdogTimer) return;
  _engWatchdogTimer = setInterval(() => {
    if (!engCfg.enabled || _isEngineMutedNow() || !engCtx) {
      _engStuckChecks = 0;
      _engLastAudioTime = -1;
      return;
    }
    const ct = engCtx.currentTime;
    if (engCtx.state !== 'running') {
      reviveEngineAudio('watchdog_state_' + engCtx.state);
      return;
    }
    if (_engLastAudioTime >= 0 && Math.abs(ct - _engLastAudioTime) < 0.002) {
      _engStuckChecks++;
      if (_engStuckChecks >= 2) {
        _engStuckChecks = 0;
        _engLastAudioTime = -1;
        reviveEngineAudio('watchdog_clock_frozen');
      }
    } else {
      _engStuckChecks = 0;
      _engLastAudioTime = ct;
    }
  }, 1000);
}

function _attachCtxLifecycle(ctx) {
  try {
    ctx.addEventListener('statechange', () => {
      if (ctx !== engCtx) return;
      if (engCfg.enabled && !_isEngineMutedNow() && (ctx.state === 'suspended' || ctx.state === 'interrupted' || ctx.state === 'closed')) {
        setTimeout(() => { if (engCfg.enabled && ctx === engCtx) reviveEngineAudio('statechange_' + ctx.state); }, 180);
      }
    });
  } catch (e) {}
}

async function _buildNewEngineContext() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (engCtx) {
    try { await engCtx.close(); } catch (e) {}
    engCtx = null;
  }
  _engWorkletReadyCtx = null;
  _engLastAudioTime = -1;
  _engStuckChecks = 0;
  const ctx = new AC({ latencyHint: 'interactive' });
  _attachCtxLifecycle(ctx);
  engCtx = ctx;
  return ctx;
}

async function _startSynthNodes(p, forceNewCtx) {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) { toast('Bu cihaz Web Audio desteklemiyor'); return; }

  let needNewCtx = !!forceNewCtx || !engCtx || engCtx.state === 'closed' || engCtx.state === 'interrupted';
  if (needNewCtx) {
    stopEngineAudioNodesOnly();
    await _buildNewEngineContext();
  }
  if (!engCtx) return;

  if (engCtx.state === 'suspended') {
    try {
      await Promise.race([
        engCtx.resume(),
        new Promise((_, rej) => setTimeout(() => rej(new Error('resume_timeout')), 450))
      ]);
    } catch (e) {
      // Android WebView'de Bluetooth/araç açılışından sonra askıda kalan AudioContext'i sıfırdan aç
      stopEngineAudioNodesOnly();
      await _buildNewEngineContext();
      if (engCtx && engCtx.state === 'suspended') {
        try { await engCtx.resume(); } catch (_) {}
      }
    }
  }
  if (!engCtx) return;

  stopEngineAudioNodesOnly();
  const ctx = engCtx;

  const sendParamsToWorklet = (node) => {
    try {
      node.port.postMessage({
        type: 'state',
        rpm: engTargetRpm, thr: engTargetThr, boost: engTargetBoost,
        gain: _desiredEngGain(), pops: !!engCfg.pops, turbo: !!engCfg.turbo
      });
    } catch (e) {}
  };

  // Önce AudioWorklet (ayrı gerçek zamanlı ses thread'i -> sıfır UI takılması!)
  let usedWorklet = false;
  if (ctx.audioWorklet && typeof AudioWorkletNode === 'function') {
    try {
      if (_engWorkletReadyCtx !== ctx) {
        await ctx.audioWorklet.addModule(_getEngineWorkletUrl());
        _engWorkletReadyCtx = ctx;
      }
      const worklet = new AudioWorkletNode(ctx, 'kral-engine-synth', {
        numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2]
      });
      worklet.port.postMessage({ type: 'profile', profile: p });
      sendParamsToWorklet(worklet);
      worklet.connect(ctx.destination);
      engNodes = {
        mode: 'worklet', p, node: worklet,
        sendParams: () => sendParamsToWorklet(worklet)
      };
      usedWorklet = true;
    } catch (e) {
      usedWorklet = false;
    }
  }

  // Yedek: Eski WebView'ler için paylaşılan fiziksel DSP çekirdekli ScriptProcessor
  if (!usedWorklet) {
    const dsp = _createFallbackDspInstance(ctx.sampleRate);
    if (!dsp) { toast('Ses motoru başlatılamadı'); return; }
    dsp.setProfile(p);
    dsp.setState({
      rpm: engTargetRpm, thr: engTargetThr, boost: engTargetBoost,
      gain: _desiredEngGain(), pops: !!engCfg.pops, turbo: !!engCfg.turbo
    });
    const proc = ctx.createScriptProcessor(1024, 0, 2);
    proc.onaudioprocess = (ev) => {
      dsp.processBlock(ev.outputBuffer.getChannelData(0), ev.outputBuffer.getChannelData(1));
    };
    proc.connect(ctx.destination);
    engNodes = {
      mode: 'script', p, node: proc, dsp,
      sendParams: () => dsp.setState({
        rpm: engTargetRpm, thr: engTargetThr, boost: engTargetBoost,
        gain: _desiredEngGain(), pops: !!engCfg.pops, turbo: !!engCfg.turbo
      })
    };
  }

  _ensureEngineWatchdog();
  setTxt('engStatSub', `${p.name} • ${Math.round(engCurRpm)} RPM`);
  if (!engRaf) engineLoop();
}

function startEngineAudio(rebuild, forceNewCtx) {
  if (_engReviveLock && !rebuild && !forceNewCtx) return;
  ensureFastObdLoop();
  const p = _resolveEngineProfile(engCfg.profile);
  if (engNodes && !rebuild && !forceNewCtx && engCtx && engCtx.state === 'running') {
    if (engNodes.sendParams) engNodes.sendParams();
    if (!engRaf) engineLoop();
    return;
  }
  _startSynthNodes(p, !!forceNewCtx).catch(() => { toast('Ses başlatılamadı'); });
}

async function reviveEngineAudio(reason) {
  if (!engCfg.enabled || _engReviveLock) return;
  _engReviveLock = true;
  try {
    const p = _resolveEngineProfile(engCfg.profile);
    const dead = !engCtx || engCtx.state === 'closed' || engCtx.state === 'interrupted' ||
      reason === 'watchdog_clock_frozen' || reason === 'devicechange' || reason === 'ecu_online';
    if (dead || !engNodes) {
      await _startSynthNodes(p, true);
    } else if (engCtx.state === 'suspended') {
      try {
        await Promise.race([
          engCtx.resume(),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 350))
        ]);
      } catch (e) {
        await _startSynthNodes(p, true);
      }
      if (engCtx && engCtx.state !== 'running') {
        await _startSynthNodes(p, true);
      } else if (engNodes?.sendParams) {
        engNodes.sendParams();
      }
    } else if (engNodes?.sendParams) {
      engNodes.sendParams();
    }
    if (!engRaf && engNodes && engCtx) engineLoop();
  } catch (e) {
  } finally {
    _engReviveLock = false;
  }
}

try {
  navigator.mediaDevices?.addEventListener?.('devicechange', () => {
    if (engCfg && engCfg.enabled) setTimeout(() => reviveEngineAudio('devicechange'), 260);
  });
} catch (e) {}

function stopEngineAudioNodesOnly() {
  if (!engNodes) return;
  try {
    if (engNodes.node) {
      engNodes.node.onaudioprocess = null;
      engNodes.node.disconnect();
    }
  } catch (e) {}
  engNodes = null;
}
function stopEngineAudio(closeCtx) {
  if (engRaf) { cancelAnimationFrame(engRaf); engRaf = null; }
  stopEngineAudioNodesOnly();
  if (closeCtx && engCtx) {
    try { engCtx.close(); } catch (e) {}
    engCtx = null;
    _engWorkletReadyCtx = null;
  }
  _engLastAudioTime = -1;
  _engStuckChecks = 0;
}

function feedEngineSample(s) {
  const rpm = Number(s.rpm || 0);
  const p = _resolveEngineProfile(engCfg.profile);
  engTargetRpm = rpm > 200 ? rpm : (p.idleRpm || 800);
  engTargetThr = Math.min(100, Math.max(0, Number(s.throttle || 0)));
  engTargetBoost = Math.max(0, (Number(s.mapKpa || 100) - 101) / 100);
}

function engineLoop() {
  if (!engCfg.enabled || !engNodes || !engCtx) { engRaf = null; engLastFrameMs = 0; return; }
  const now = performance.now();
  const dt = engLastFrameMs ? Math.min(0.05, Math.max(0.004, (now - engLastFrameMs) / 1000)) : 0.016;
  engLastFrameMs = now;
  const p = engNodes.p || _resolveEngineProfile(engCfg.profile);

  // Gaz ver testi: gerçekçi devir tırmanma ve yumuşak kesici
  if (engRevActive) {
    engTargetThr = Math.min(100, engTargetThr + 250 * dt);
    const maxRev = p.diesel ? 4850 : 5400;
    const climbRate = engTargetRpm < 2200 ? 1280 : engTargetRpm < 3800 ? 1580 : engTargetRpm < 4700 ? 1120 : 720;
    const thrFactor = 0.35 + (engTargetThr / 100) * 0.65;
    if (engTargetRpm >= maxRev - 60) {
      engLimiterPhase += dt * 19;
      engTargetRpm = maxRev + Math.sin(engLimiterPhase) * 105;
    } else {
      engTargetRpm = Math.min(maxRev + 40, engTargetRpm + climbRate * thrFactor * dt);
    }
    engTargetBoost = Math.min(1.25, Math.max(0.05, ((engTargetRpm - 1350) / 3100) * (engTargetThr / 100) * 1.25));
  } else if (!spDemoRunning && Number(st.rpm || 0) < 250) {
    const idleRpm = p.idleRpm || 800;
    engTargetThr = Math.max(0, engTargetThr - 340 * dt);
    const decayRate = engTargetRpm > 2500 ? 1220 : engTargetRpm > 1400 ? 880 : 540;
    engTargetRpm = Math.max(idleRpm, engTargetRpm - decayRate * dt);
    engTargetBoost = Math.max(0, engTargetBoost - 2.2 * dt);
  }

  // Canlı OBD verisi akarken neredeyse sıfır gecikmeli ses takibi; AudioWorklet ayrıca sample-accurate slew uygular
  const liveObdTracking = !engRevActive && !spDemoRunning && Number(st.rpm || 0) >= 250;
  const rpmSmooth = 1 - Math.exp(-dt * (liveObdTracking ? 32 : 10));
  const thrSmooth = 1 - Math.exp(-dt * (liveObdTracking ? 28 : 11));
  engCurRpm += (engTargetRpm - engCurRpm) * rpmSmooth;
  engCurThr += (engTargetThr - engCurThr) * thrSmooth;
  engPrevThr = engTargetThr;

  if (engNodes.sendParams) engNodes.sendParams();

  setTxt('engStatSub', `${p.tag} • ${Math.round(engCurRpm)} RPM • Gaz %${Math.round(engCurThr)}`);

  // Motor Sesi penceresinde Gaz Ver yapılırken arkadaki kadran devir ibresini canlı ve sıfır innerHTML ile hareket ettir
  if (spOpen && !spDemoRunning && Number(st.rpm || 0) < 250 && (engRevActive || engCurRpm > (p.idleRpm || 800) + 60) && now - engLastGaugeDrawMs > 16) {
    engLastGaugeDrawMs = now;
    renderGaugeFrame(Object.assign({}, st, {
      rpm: Math.round(engCurRpm),
      throttle: Math.round(engCurThr),
      mapKpa: Math.round(101 + engTargetBoost * 100),
      railBar: Math.round(290 + (engCurThr / 100) * 850)
    }));
  }
  engRaf = requestAnimationFrame(engineLoop);
}
