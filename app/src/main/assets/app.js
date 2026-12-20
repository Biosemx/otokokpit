/* ============ KRAL (OTOKOKPİT PRO) • KOYU-ALTIN & COOLWALK TEMA ============ */
:root {
  --bg: #07090E; --bg-2: #0D111A; --card: rgba(18, 23, 34, 0.90); --card-hi: rgba(28, 35, 52, 0.95);
  --border: rgba(217, 180, 91, 0.22); --border-hi: rgba(217, 180, 91, 0.58);
  --accent: #D9B45B; --accent-2: #F59E0B; --accent-glow: rgba(217, 180, 91, 0.32);
  --text: #F8FAFC; --muted: #94A3B8; --danger: #EF4444; --ok: #10B981; --ui-scale: 1;
}

body[data-pattern="gold"] { --accent:#D9B45B; --accent-2:#F59E0B; --border:rgba(217,180,91,0.24); --border-hi:rgba(217,180,91,0.62); --accent-glow:rgba(217,180,91,0.32); background-image:radial-gradient(circle at 18% 12%,rgba(217,180,91,0.14),transparent 44%),radial-gradient(circle at 86% 88%,rgba(245,158,11,0.09),transparent 46%),linear-gradient(135deg,rgba(255,255,255,0.015) 25%,transparent 25%,transparent 50%,rgba(255,255,255,0.015) 50%,rgba(255,255,255,0.015) 75%,transparent 75%); background-size:100% 100%,100% 100%,26px 26px; }
body[data-pattern="ice"] { --accent:#38BDF8; --accent-2:#0EA5E9; --border:rgba(56,189,248,0.24); --border-hi:rgba(56,189,248,0.65); --accent-glow:rgba(56,189,248,0.32); background-image:radial-gradient(circle at 20% 15%,rgba(56,189,248,0.16),transparent 45%),repeating-linear-gradient(-45deg,rgba(56,189,248,0.025) 0 2px,transparent 2px 18px); }
body[data-pattern="silver"] { --accent:#CBD5E1; --accent-2:#94A3B8; --border:rgba(203,213,225,0.24); --border-hi:rgba(226,232,240,0.6); --accent-glow:rgba(203,213,225,0.26); background-image:radial-gradient(circle at 50% 0%,rgba(226,232,240,0.12),transparent 55%),repeating-linear-gradient(45deg,rgba(255,255,255,0.02) 0 1px,transparent 1px 16px),repeating-linear-gradient(-45deg,rgba(255,255,255,0.02) 0 1px,transparent 1px 16px); }
body[data-pattern="coral"] { --accent:#FB7185; --accent-2:#F43F5E; --border:rgba(251,113,133,0.24); --border-hi:rgba(251,113,133,0.65); --accent-glow:rgba(251,113,133,0.3); background-image:radial-gradient(circle at 18% 15%,rgba(251,113,133,0.15),transparent 45%),radial-gradient(rgba(251,113,133,0.07) 1.2px,transparent 1.2px); background-size:100% 100%,20px 20px; }
body[data-pattern="red"] { --accent:#EF4444; --accent-2:#DC2626; --border:rgba(239,68,68,0.25); --border-hi:rgba(239,68,68,0.65); --accent-glow:rgba(239,68,68,0.34); background-image:radial-gradient(circle at 80% 10%,rgba(239,68,68,0.16),transparent 45%),repeating-linear-gradient(125deg,rgba(239,68,68,0.03) 0 6px,transparent 6px 14px); }
body[data-pattern="orange"] { --accent:#F97316; --accent-2:#EA580C; --border:rgba(249,115,22,0.25); --border-hi:rgba(249,115,22,0.65); --accent-glow:rgba(249,115,22,0.34); background-image:radial-gradient(circle at 20% 80%,rgba(249,115,22,0.15),transparent 45%),linear-gradient(45deg,#0b0e14 25%,transparent 25%),linear-gradient(-45deg,#0b0e14 25%,transparent 25%); background-size:100% 100%,14px 14px,14px 14px; }

* { box-sizing:border-box; margin:0; padding:0; -webkit-tap-highlight-color:transparent; }
html, body { width:100%; height:100%; overflow:hidden; background-color:var(--bg); color:var(--text); font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; user-select:none; font-size:calc(14px * var(--ui-scale)); }
button, input, select, textarea { font-family:inherit; color:inherit; outline:none; }
button { cursor:pointer; border:none; background:none; }
::-webkit-scrollbar { width:5px; height:5px; }
::-webkit-scrollbar-thumb { background:rgba(217,180,91,0.35); border-radius:99px; }

#introAnim { position:fixed; inset:0; z-index:9999; background:radial-gradient(circle at center,#141926 0%,#05070B 75%); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:18px; transition:opacity 0.45s ease,visibility 0.45s ease; }
#introAnim.hide { opacity:0; visibility:hidden; pointer-events:none; }
.ia-crest { position:relative; width:132px; height:132px; display:flex; align-items:center; justify-content:center; }
.ia-ring { position:absolute; inset:0; border-radius:50%; border:3px solid transparent; border-top-color:var(--accent); border-right-color:var(--accent-2); box-shadow:0 0 32px var(--accent-glow); animation:spinRing 1.3s linear infinite; }
.ia-core { font-size:28px; font-weight:900; letter-spacing:4px; background:linear-gradient(135deg,#FFF3C4,var(--accent),#B45309); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
.ia-sub { font-size:12px; letter-spacing:3px; color:var(--muted); font-weight:700; }
@keyframes spinRing { to { transform:rotate(360deg); } }

#shell { display:flex; width:100%; height:100%; overflow:hidden; }
#rail { width:56px; flex-shrink:0; display:none; background:rgba(9,12,18,0.96); border-right:1px solid var(--border); flex-direction:column; align-items:center; justify-content:center; gap:12px; padding:10px 6px; z-index:10; }
.rail-btn { width:44px; height:44px; border-radius:14px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; justify-content:center; font-size:20px; }
.rail-btn.gold { background:linear-gradient(135deg,rgba(217,180,91,0.28),rgba(245,158,11,0.14)); border-color:var(--border-hi); }
.rail-btn.listening { background:rgba(239,68,68,0.35); border-color:#EF4444; box-shadow:0 0 18px rgba(239,68,68,0.55); animation:pulseMic 1s infinite; }

#leftDock { width:246px; flex-shrink:0; background:linear-gradient(180deg,rgba(16,21,32,0.95),rgba(9,12,18,0.98)); border-right:1px solid var(--border); padding:14px; display:flex; flex-direction:column; justify-content:space-between; }
.ld-top { display:flex; align-items:center; justify-content:space-between; gap:6px; }
.live-pill { display:inline-flex; align-items:center; gap:5px; padding:3px 8px; border-radius:99px; font-size:10px; font-weight:800; letter-spacing:0.6px; background:rgba(239,68,68,0.18); border:1px solid rgba(239,68,68,0.45); color:#FCA5A5; }
.live-dot { width:6px; height:6px; border-radius:50%; background:#EF4444; animation:blinkDot 1.2s infinite; }
@keyframes blinkDot { 0%,100%{opacity:1} 50%{opacity:0.25} }
.ld-cat { font-size:11px; font-weight:700; color:var(--accent); flex:1; text-align:center; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.fav-ico { font-size:20px; color:var(--muted); padding:4px; transition:transform 0.15s,color 0.15s; }
.fav-ico.on { color:#F43F5E; transform:scale(1.1); }
.ld-art { width:100%; aspect-ratio:16/10; border-radius:16px; background:radial-gradient(circle at top left,rgba(217,180,91,0.18),rgba(15,23,42,0.9)); border:1px solid var(--border); display:flex; align-items:center; justify-content:center; font-size:46px; overflow:hidden; }
.ld-art img { width:100%; height:100%; object-fit:cover; }
.ld-title { font-size:16px; font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.ld-sub { font-size:12px; color:var(--muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-top:2px; }
.ld-ctrl { display:flex; align-items:center; justify-content:center; gap:8px; }
.c-btn { width:40px; height:40px; border-radius:12px; background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.1); display:flex; align-items:center; justify-content:center; font-size:16px; }
.c-btn:active { transform:scale(0.92); }
.c-btn.big { width:48px; height:48px; border-radius:15px; font-size:19px; background:linear-gradient(135deg,var(--accent),var(--accent-2)); color:#090B10; font-weight:900; border:none; box-shadow:0 6px 18px var(--accent-glow); }
.ld-acts { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; }
.ld-pill { padding:7px 6px; border-radius:10px; font-size:11px; font-weight:700; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.09); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.ld-pill.hi { border-color:var(--border-hi); color:var(--accent); background:rgba(217,180,91,0.12); }

#rightPane { flex:1; min-width:0; height:100%; display:flex; flex-direction:column; overflow:hidden; padding:10px 14px; gap:8px; }
#hdr { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-shrink:0; min-height:46px; }
.hdr-left { min-width:0; flex:1; }
#greetTxt { font-size:18px; font-weight:900; letter-spacing:0.2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.hdr-sub { font-size:11.5px; color:var(--muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }

.hdr-media-bar { display:none; align-items:center; gap:6px; padding:5px 8px 5px 10px; border-radius:99px; background:rgba(15,21,34,0.85); backdrop-filter:blur(12px); border:1px solid var(--border-hi); box-shadow:0 4px 18px rgba(0,0,0,0.38); max-width:340px; flex-shrink:1; }
.hdr-media-bar.show { display:flex; }
.hdr-wave { display:flex; align-items:flex-end; gap:2px; height:15px; cursor:pointer; flex-shrink:0; }
.hdr-wave span { width:2.5px; height:6px; border-radius:2px; background:var(--accent); animation:eqWave 0.9s ease-in-out infinite; }
.hdr-wave.paused span { animation-play-state:paused; height:4px !important; opacity:0.45; }
.hdr-wave span:nth-child(2){animation-delay:0.15s} .hdr-wave span:nth-child(3){animation-delay:0.3s} .hdr-wave span:nth-child(4){animation-delay:0.45s} .hdr-wave span:nth-child(5){animation-delay:0.6s}
@keyframes eqWave { 0%,100%{height:4px} 50%{height:15px} }
.hm-name { font-size:12px; font-weight:800; color:var(--text); max-width:115px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; cursor:pointer; padding:0 3px; }
.hm-btn { width:28px; height:28px; border-radius:50%; background:rgba(255,255,255,0.08); display:flex; align-items:center; justify-content:center; font-size:12px; flex-shrink:0; }
.hm-btn.play { background:var(--accent); color:#090B10; font-weight:900; }
.hm-btn.stop { background:rgba(239,68,68,0.25); color:#FCA5A5; border:1px solid rgba(239,68,68,0.5); }

#wWidget { display:flex; align-items:center; gap:7px; cursor:pointer; padding:5px 11px; border-radius:14px; background:var(--card); border:1px solid rgba(255,255,255,0.08); flex-shrink:0; }
#wIco { font-size:20px; }
#wTemp { font-size:16px; font-weight:900; color:var(--accent); }
.w-meta { display:flex; flex-direction:column; line-height:1.15; max-width:110px; }
#wCity { font-size:11px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
#wDesc { font-size:10px; color:var(--muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }

.hdr-right { display:flex; align-items:center; gap:7px; flex-shrink:0; }
#clockTxt { font-size:17px; font-weight:900; letter-spacing:0.5px; color:var(--text); margin-right:2px; }
.hdr-ico { width:40px; height:40px; border-radius:13px; background:var(--card); border:1px solid rgba(255,255,255,0.1); display:flex; align-items:center; justify-content:center; font-size:18px; }
.hdr-ico.sp-ico { padding:1px; border-color:rgba(34,211,238,0.45); background:#070B14; }
.hdr-ico.mic { background:linear-gradient(135deg,rgba(217,180,91,0.28),rgba(245,158,11,0.14)); border-color:var(--border-hi); }
.hdr-ico.mic.listening { background:rgba(239,68,68,0.35); border-color:#EF4444; animation:pulseMic 1s infinite; }
@keyframes pulseMic { 0%,100%{transform:scale(1)} 50%{transform:scale(1.08)} }
body.is-phone #btnSpeedoHdr { display:none !important; }

#alertBar { display:none; padding:8px 12px; border-radius:12px; flex-shrink:0; background:rgba(220,38,38,0.22); border:1px solid #EF4444; color:#FECACA; font-size:12.5px; font-weight:800; align-items:center; gap:8px; }
#alertBar.show { display:flex; }
#aiBar { display:none; padding:8px 12px; border-radius:12px; flex-shrink:0; background:rgba(217,180,91,0.14); border:1px solid var(--border-hi); color:#FDE68A; font-size:12.5px; font-weight:700; align-items:center; justify-content:space-between; gap:8px; }
#aiBar.show { display:flex; }

#viewBox { flex:1; min-height:0; overflow-y:auto; overflow-x:hidden; padding-right:2px; }

.dash-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:10px; padding-bottom:8px; }
.dash-card { position:relative; overflow:hidden; border-radius:18px; padding:13px 14px; background:linear-gradient(145deg,var(--dc-tint,var(--card-hi)),rgba(12,15,22,0.94)); border:1px solid rgba(255,255,255,0.09); display:flex; flex-direction:column; justify-content:space-between; gap:10px; min-height:112px; text-align:left; cursor:pointer; transition:transform 0.14s,border-color 0.2s,box-shadow 0.2s; }
.dash-card:active { transform:scale(0.97); }
.dash-card:hover { border-color:var(--border-hi); box-shadow:0 8px 22px rgba(0,0,0,0.35); }
.dash-card.passive { opacity:0.45; border-style:dashed; border-color:var(--border); }
.dc-top { display:flex; align-items:center; justify-content:space-between; position:relative; z-index:2; }
.dc-ico { width:44px; height:44px; border-radius:13px; background:var(--dc-ico-bg,rgba(217,180,91,0.16)); display:flex; align-items:center; justify-content:center; font-size:22px; }
.dc-go { width:28px; height:28px; border-radius:50%; background:rgba(255,255,255,0.06); color:var(--muted); display:flex; align-items:center; justify-content:center; font-size:15px; font-weight:800; }
.dc-bot { position:relative; z-index:2; min-width:0; }
.dc-lbl { font-size:15px; font-weight:800; color:var(--text); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.dc-sub { font-size:11.5px; color:var(--muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-top:2px; }
.dc-wm { position:absolute; right:-4px; bottom:-8px; font-size:58px; opacity:0.07; pointer-events:none; z-index:1; line-height:1; }
.tod-card .dc-ico { width:100%; justify-content:center; }
.tod-txt { font-size:24px; font-weight:900; font-style:italic; letter-spacing:2px; color:#34D399; }
.dc-edit-bar { position:relative; z-index:4; display:flex; justify-content:space-between; align-items:center; gap:6px; padding-bottom:4px; border-bottom:1px solid rgba(255,255,255,0.08); }
.dc-ebtn { width:28px; height:26px; border-radius:8px; background:rgba(0,0,0,0.55); border:1px solid rgba(255,255,255,0.18); font-size:12px; display:flex; align-items:center; justify-content:center; }

.tab-strip { display:flex; align-items:center; gap:8px; overflow-x:auto; flex-shrink:0; padding:2px 2px 8px 2px; margin-bottom:6px; scrollbar-width:none; }
.tab-strip::-webkit-scrollbar { display:none; }
.tab-pill { flex:0 0 auto; display:inline-flex; align-items:center; gap:9px; padding:9px 13px; border-radius:15px; background:linear-gradient(145deg,rgba(22,27,38,0.96),rgba(13,16,24,0.98)); border:1px solid rgba(255,255,255,0.08); color:var(--text); transition:transform 0.12s,border-color 0.2s,background 0.2s,box-shadow 0.2s; }
.tab-pill:active { transform:scale(0.96); }
.tab-pill.on { background:linear-gradient(145deg,rgba(217,180,91,0.24),rgba(24,20,12,0.96)); border-color:var(--accent); box-shadow:0 4px 14px var(--accent-glow); }
.tp-ico { width:28px; height:28px; border-radius:9px; background:rgba(217,180,91,0.13); border:1px solid rgba(217,180,91,0.25); color:var(--accent); display:flex; align-items:center; justify-content:center; flex-shrink:0; }
.tp-ico svg { width:15px; height:15px; }
.tab-pill.on .tp-ico { background:var(--accent); color:#090B10; border-color:transparent; }
.tp-txt { font-size:12.5px; font-weight:800; letter-spacing:0.3px; white-space:nowrap; }
.tp-cnt { font-size:10.5px; font-weight:800; padding:2px 7px; border-radius:99px; background:rgba(255,255,255,0.08); color:var(--muted); }
.tab-pill.on .tp-cnt { background:rgba(217,180,91,0.22); color:var(--accent); }

#miniBar { display:none; align-items:center; gap:10px; padding:7px 10px; border-radius:14px; background:var(--card); border:1px solid var(--border); flex-shrink:0; }
#miniBar.show { display:flex; }
.mb-play { width:38px; height:38px; border-radius:11px; background:var(--accent); color:#090B10; font-weight:900; font-size:16px; flex-shrink:0; }
.mb-info { flex:1; min-width:0; cursor:pointer; }
#poiBar { display:flex; gap:7px; flex-shrink:0; overflow-x:auto; padding-bottom:1px; }
.poi-btn { flex:1; min-width:78px; padding:8px 10px; border-radius:13px; background:var(--card); border:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; justify-content:center; gap:6px; font-size:12px; font-weight:700; white-space:nowrap; }
.poi-btn:active { transform:scale(0.96); border-color:var(--accent); }
.poi-ico { font-size:15px; }
#botBar { display:flex; align-items:center; gap:8px; flex-shrink:0; }
.bot-pill { flex:1; padding:9px 14px; border-radius:99px; background:rgba(15,20,30,0.9); border:1px solid var(--border); font-size:12.5px; font-weight:800; color:var(--accent); }
.bot-cir { width:38px; height:38px; border-radius:50%; background:var(--card); border:1px solid var(--border); display:flex; align-items:center; justify-content:center; font-size:16px; }
.bot-cir.active { background:var(--accent); color:#090B10; }

.sub-hdr { display:flex; align-items:center; gap:10px; margin-bottom:10px; }
.back-btn { width:38px; height:38px; border-radius:12px; flex-shrink:0; background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.12); font-size:18px; font-weight:900; display:flex; align-items:center; justify-content:center; }
.sub-ttl { font-size:18px; font-weight:900; color:var(--accent); flex:1; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.row-actions { display:flex; gap:7px; flex-wrap:wrap; margin-bottom:10px; }
.inp { width:100%; padding:10px 12px; border-radius:12px; background:rgba(7,10,16,0.9); border:1px solid rgba(255,255,255,0.14); font-size:13px; color:var(--text); }
.inp:focus { border-color:var(--accent); }
.p-btn { padding:9px 15px; border-radius:12px; font-size:13px; font-weight:800; background:linear-gradient(135deg,var(--accent),var(--accent-2)); color:#090B10; display:inline-flex; align-items:center; justify-content:center; gap:6px; }
.s-btn { padding:9px 13px; border-radius:12px; font-size:12.5px; font-weight:700; background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.13); display:inline-flex; align-items:center; justify-content:center; gap:5px; }
.s-btn.red { background:rgba(220,38,38,0.22); border-color:rgba(239,68,68,0.5); color:#FCA5A5; }

.obd-top-bar { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; padding:10px 13px; border-radius:14px; background:var(--card); border:1px solid var(--border); margin-bottom:10px; }
.obd-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:9px; margin-bottom:10px; }
.obd-tile { padding:11px; border-radius:14px; background:var(--card); border:1px solid rgba(255,255,255,0.08); display:flex; flex-direction:column; gap:3px; }
.obd-tile small { font-size:10.5px; color:var(--muted); font-weight:700; text-transform:uppercase; }
.obd-tile b { font-size:20px; font-weight:900; color:var(--text); }
.obd-tile.warn b { color:#FCA5A5; }
.obd-tile.ok b { color:#34D399; }
.dtc-list { display:flex; flex-direction:column; gap:7px; }
.dtc-item { padding:10px 12px; border-radius:12px; background:rgba(220,38,38,0.14); border:1px solid rgba(239,68,68,0.4); display:flex; justify-content:space-between; align-items:center; gap:10px; }

.chip-row { display:flex; gap:7px; flex-wrap:wrap; margin-bottom:8px; }
.chip { padding:6px 12px; border-radius:99px; font-size:12px; font-weight:700; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1); }
.chip.on { background:var(--accent); color:#090B10; border-color:transparent; }

.ch-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(185px,1fr)); gap:9px; }
.ch-card { padding:10px 12px; border-radius:14px; background:var(--card); border:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; gap:10px; cursor:pointer; }
.ch-card.playing { border-color:var(--accent); background:rgba(217,180,91,0.14); }
.ch-logo { width:44px; height:44px; border-radius:11px; flex-shrink:0; background:rgba(255,255,255,0.06); display:flex; align-items:center; justify-content:center; font-size:20px; overflow:hidden; }
.ch-logo img { width:100%; height:100%; object-fit:contain; }
.ch-logo svg { width:22px; height:22px; }
.ch-meta { flex:1; min-width:0; }
.ch-name { font-size:13px; font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.ch-info { font-size:11px; color:var(--muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.video-stage { position:relative; width:100%; border-radius:16px; overflow:hidden; background:#000; border:1px solid var(--border-hi); margin-bottom:10px; }
.video-stage video { width:100%; max-height:290px; display:block; background:#000; }
.video-bar { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 12px; background:rgba(10,14,22,0.92); }

.set-menu-list, .set-body { display:flex; flex-direction:column; gap:8px; padding-bottom:12px; }
.set-menu-card { width:100%; text-align:left; padding:12px 14px; border-radius:16px; background:var(--card); border:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; gap:12px; }
.set-menu-card:active { transform:scale(0.98); border-color:var(--accent); }
.smc-ico { width:40px; height:40px; border-radius:12px; flex-shrink:0; background:var(--c-tint,rgba(217,180,91,0.16)); border:1px solid var(--c-badge,rgba(217,180,91,0.28)); display:flex; align-items:center; justify-content:center; font-size:19px; }
.smc-info { flex:1; min-width:0; }
.smc-ttl { font-size:14px; font-weight:800; }
.smc-sub { font-size:11.5px; color:var(--muted); margin-top:2px; }
.smc-arr { font-size:20px; color:var(--muted); }
.set-card { padding:12px 14px; border-radius:15px; background:var(--card); border:1px solid rgba(255,255,255,0.09); display:flex; flex-direction:column; gap:9px; }
.set-row { display:flex; align-items:center; justify-content:space-between; gap:12px; }
.set-row h4 { font-size:13.5px; font-weight:800; }
.set-row p { font-size:11.5px; color:var(--muted); margin-top:2px; }
.tog { width:46px; height:26px; border-radius:99px; flex-shrink:0; background:rgba(148,163,184,0.28); position:relative; transition:background 0.2s; }
.tog::after { content:""; position:absolute; top:3px; left:3px; width:20px; height:20px; border-radius:50%; background:#fff; transition:transform 0.2s; }
.tog.on { background:var(--accent); }
.tog.on::after { transform:translateX(20px); background:#090B10; }
.perm-given { font-size:12px; font-weight:800; color:#34D399; }
.eq-box { display:grid; grid-template-columns:repeat(10,minmax(0,1fr)); gap:4px; padding:12px 6px; border-radius:14px; background:rgba(6,9,15,0.85); border:1px solid rgba(255,255,255,0.08); }
.eq-col { display:flex; flex-direction:column; align-items:center; gap:6px; font-size:10px; color:var(--muted); }
.eq-col span:first-child { color:var(--accent); font-weight:800; }
.eq-col input[type="range"] { writing-mode:vertical-lr; direction:rtl; width:24px; height:105px; accent-color:var(--accent); }

#modalBg { position:fixed; inset:0; z-index:8000; display:none; background:rgba(0,0,0,0.72); backdrop-filter:blur(6px); align-items:center; justify-content:center; padding:16px; }
#modalBg.show { display:flex; }
#modalBox { width:100%; max-width:440px; max-height:86vh; overflow-y:auto; padding:16px; border-radius:18px; background:#101521; border:1px solid var(--border-hi); display:flex; flex-direction:column; gap:10px; }
.m-opt { width:100%; text-align:left; padding:11px 13px; border-radius:12px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.09); font-size:13px; font-weight:700; display:flex; align-items:center; justify-content:space-between; }
.m-opt.sel { background:rgba(217,180,91,0.22); border-color:var(--accent); color:var(--accent); }
#toast { position:fixed; bottom:20px; left:50%; transform:translateX(-50%) translateY(20px); z-index:9500; padding:10px 18px; border-radius:99px; background:rgba(15,21,34,0.96); border:1px solid var(--accent); color:var(--text); font-size:13px; font-weight:800; opacity:0; pointer-events:none; transition:opacity 0.2s,transform 0.2s; }
#toast.show { opacity:1; transform:translateX(-50%) translateY(0); }

#fullPlayer { position:fixed; inset:0; z-index:6000; display:none; flex-direction:column; justify-content:space-between; padding:18px 24px; background:radial-gradient(circle at top,#171E30,#06080D 75%); }
#fullPlayer.show { display:flex; }
.fp-top { display:flex; align-items:center; justify-content:space-between; }
.fp-mid { display:flex; align-items:center; justify-content:center; gap:28px; flex-wrap:wrap; }
.fp-art { width:170px; height:170px; border-radius:26px; background:var(--card); border:2px solid var(--border-hi); display:flex; align-items:center; justify-content:center; font-size:68px; overflow:hidden; box-shadow:0 18px 40px rgba(0,0,0,0.55); }
.fp-art img { width:100%; height:100%; object-fit:cover; }
.fp-info { display:flex; flex-direction:column; gap:12px; min-width:260px; max-width:480px; }
.fp-pills { display:flex; gap:8px; flex-wrap:wrap; }

/* ============ 6 MODLU TAM EKRAN DİJİTAL GÖSTERGE KOKPİTİ ============ */
#speedoOverlay { position:fixed; inset:0; z-index:7000; display:none; flex-direction:column; justify-content:space-between; padding:10px 16px; background:#030509; overflow:hidden; }
#speedoOverlay.show { display:flex; }
.sp-map-bg { position:absolute; inset:0; z-index:0; opacity:0; pointer-events:none; background-image:linear-gradient(rgba(34,211,238,0.07) 1px,transparent 1px),linear-gradient(90deg,rgba(34,211,238,0.07) 1px,transparent 1px); background-size:48px 48px; }
.sp-map-bg.on { opacity:1; animation:mapMove 6s linear infinite; }
@keyframes mapMove { from{background-position:0 0} to{background-position:0 96px} }
.sp-top { display:flex; align-items:center; justify-content:space-between; gap:8px; z-index:2; flex-shrink:0; }
.sp-top-left, .sp-top-right { display:flex; align-items:center; gap:7px; }
.sp-clock { font-size:15px; font-weight:900; }
.sp-gps { font-size:10.5px; font-weight:800; color:#38BDF8; letter-spacing:0.6px; }
.sp-center-title { font-size:13px; font-weight:900; letter-spacing:2px; color:var(--accent); text-transform:uppercase; }
.sp-reset { padding:6px 10px; border-radius:10px; background:rgba(255,255,255,0.09); border:1px solid rgba(255,255,255,0.14); font-size:12px; font-weight:800; }
.sp-test-btn { border-color:rgba(16,185,129,0.5); color:#6EE7B7; }
.sp-test-btn.active { background:rgba(239,68,68,0.28); border-color:#EF4444; color:#FCA5A5; }
.sp-cust-btn { border-color:rgba(217,180,91,0.5); color:var(--accent); }
.sp-pill { padding:5px 10px; border-radius:99px; font-size:11px; font-weight:800; background:rgba(255,255,255,0.08); }
.sp-pill.on { background:rgba(16,185,129,0.22); color:#6EE7B7; border:1px solid rgba(16,185,129,0.45); }

.sp-body { flex:1; min-height:0; width:100%; display:flex; align-items:center; justify-content:center; touch-action:pan-y; overflow:hidden; }
.sp-cluster-stage { width:100%; height:100%; display:flex; align-items:center; justify-content:center; }
.sp-cluster-stage svg { width:100%; height:100%; max-width:1060px; max-height:100%; display:block; }

.sp-dots-wrap { display:flex; flex-direction:column; align-items:center; gap:3px; margin:2px 0; flex-shrink:0; }
.sp-dots-row { display:flex; align-items:center; gap:10px; }
.sp-nav-arr { font-size:20px; width:28px; height:28px; border-radius:50%; background:rgba(255,255,255,0.08); }
.sp-dot { width:9px; height:9px; border-radius:50%; background:rgba(255,255,255,0.22); cursor:pointer; transition:all 0.2s; }
.sp-dot.on { width:22px; border-radius:99px; background:var(--accent); }
.sp-mode-hint { font-size:11px; font-weight:800; color:var(--muted); }

.sp-media { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:7px 14px; border-radius:14px; background:rgba(15,21,34,0.86); border:1px solid rgba(255,255,255,0.1); flex-shrink:0; }
.sp-media-left { display:flex; align-items:center; gap:8px; cursor:pointer; min-width:0; flex:1; }
.sp-med-live { color:#EF4444; font-size:12px; }
.sp-minfo { display:flex; flex-direction:column; min-width:0; }
.sp-minfo b { font-size:13px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.sp-minfo small { font-size:10.5px; color:var(--muted); }
.sp-media-ctrls { display:flex; gap:8px; }
.sp-mbtn { width:34px; height:34px; border-radius:10px; background:rgba(255,255,255,0.08); font-size:14px; }
.sp-mbtn.big { background:var(--accent); color:#090B10; font-weight:900; }
.sp-media-prog { width:100px; }
.sp-prog-bg { width:100%; height:4px; border-radius:99px; background:rgba(255,255,255,0.12); overflow:hidden; }
.sp-prog-fill { width:65%; height:100%; background:var(--accent); }

#spCustomDrawer { position:fixed; inset:0; z-index:7500; display:none; justify-content:flex-end; background:rgba(0,0,0,0.6); backdrop-filter:blur(4px); }
#spCustomDrawer.show { display:flex; }
.sp-cd-panel { width:min(370px,92vw); height:100%; background:#0C101A; border-left:1px solid var(--border-hi); display:flex; flex-direction:column; justify-content:space-between; padding:16px; }
.sp-cd-hdr { display:flex; align-items:center; justify-content:space-between; padding-bottom:10px; border-bottom:1px solid rgba(255,255,255,0.08); }
.sp-cd-title { font-size:16px; font-weight:900; color:var(--accent); }
.sp-cd-sub { font-size:11.5px; color:var(--muted); }
.sp-cd-body { flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:14px; padding:12px 0; }
.gc-group { display:flex; flex-direction:column; gap:7px; }
.gc-lbl { font-size:11.5px; font-weight:800; color:var(--muted); text-transform:uppercase; }
.gc-swatches { display:flex; gap:8px; flex-wrap:wrap; }
.gc-swatch { width:30px; height:30px; border-radius:50%; border:2px solid rgba(255,255,255,0.2); cursor:pointer; }
.gc-swatch.on { border-color:#fff; transform:scale(1.12); box-shadow:0 0 12px rgba(255,255,255,0.45); }
.gc-chips { display:flex; gap:7px; flex-wrap:wrap; }
.gc-tog-row { display:flex; align-items:center; justify-content:space-between; font-size:13px; font-weight:700; padding:4px 0; }
.sp-cd-foot { display:flex; gap:8px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.08); }
.sp-cd-foot button { flex:1; }

@media (max-width:960px) { #leftDock{width:204px;padding:10px} .dash-grid{grid-template-columns:repeat(3,minmax(0,1fr))} .obd-grid{grid-template-columns:repeat(2,minmax(0,1fr))} #wWidget .w-meta{display:none} }
@media (max-width:720px), (max-height:460px) { #leftDock{display:none} #miniBar.has-media{display:flex} .dash-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px} }
@media (max-width:520px) { .dash-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px} .eq-box{grid-template-columns:repeat(5,minmax(0,1fr));gap:8px} .sp-media-prog{display:none} }
