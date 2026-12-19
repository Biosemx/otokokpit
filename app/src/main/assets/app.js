let st = { maxTemp: 102, maxSpeed: 120, voiceAlerts: true, demoMode: false, autoListen: false, speed: 0 };
let la = -1, ly = -1, lc = -1, rb = false, arm = false, at = null;

function tab(n) {
  document.querySelectorAll('.tb').forEach((b, i) => b.classList.toggle('on', i === n - 1));
  document.querySelectorAll('.pnl').forEach((p, i) => p.classList.toggle('on', i === n - 1));
}

function wI(c) {
  return c === 0 ? '☀️' : c <= 2 ? '🌤️' : c === 3 ? '☁️' : c <= 48 ? '🌫️' : c <= 67 ? '🌧️' : c <= 77 ? '❄️' : c <= 82 ? '🌦️' : '⛈️';
}

function bRad(ls) {
  const g = document.getElementById('rg');
  g.innerHTML = '';
  ls.forEach(x => {
    const b = document.createElement('button');
    b.className = 'rb'; b.id = 'r_' + x.id;
    b.onclick = () => fetch('/api/radio/play?id=' + encodeURIComponent(x.id)).then(poll);
    b.innerHTML = '<span class="bdg" style="background:' + x.color + '">' + x.name.slice(0, 2).toUpperCase() + '</span><span>' + x.name + '</span>';
    g.appendChild(b);
  });
  rb = true;
}

async function lim(t, d) {
  const q = t === 't'
    ? 'maxTemp=' + Math.min(130, Math.max(70, (st.maxTemp || 102) + d))
    : 'maxSpeed=' + Math.min(240, Math.max(40, (st.maxSpeed || 120) + d));
  await fetch('/api/limits?' + q); poll();
}
async function tAl() { await fetch('/api/limits?alerts=' + (st.voiceAlerts ? 0 : 1)); poll(); }
async function tDm() { await fetch('/api/demo?on=' + (st.demoMode ? 0 : 1)); poll(); }
async function rStp() { await fetch('/api/radio/stop'); poll(); }
async function rRef() { await fetch('/api/radio/refresh'); poll(); }
async function wRef() { await fetch('/api/weather/refresh'); poll(); }
async function vGo() { await fetch('/api/voice/start'); poll(); }
async function tAuto() { await fetch('/api/voice/auto?on=' + (st.autoListen ? 0 : 1)); poll(); }
async function dGo(c) { await fetch('/api/obd/' + c); poll(); }
async function dExp(m) { await fetch('/api/obd/explain?mode=' + m); poll(); }

async function dClr() {
  if (st.speed > 0) { alert('Önce aracı durdurun!'); return; }
  const b = document.getElementById('bCl');
  if (!arm) {
    arm = true; b.textContent = '⚠️ Emin misin?'; b.style.background = '#DC2626';
    at = setTimeout(() => { arm = false; b.textContent = '🗑️ Kodları Sil'; b.style.background = '#991B1B'; }, 4000);
    return;
  }
  clearTimeout(at); arm = false; b.textContent = '🗑️ Kodları Sil'; b.style.background = '#991B1B';
  await fetch('/api/obd/clear'); poll();
}

function fmtDur(s) {
  if (!s || s < 0) return '';
  const m = Math.floor(s / 60), r = s % 60;
  return m + ':' + (r < 10 ? '0' : '') + r;
}

async function ytSearch(preset) {
  const inp = document.getElementById('ytQ');
  if (preset) inp.value = preset;
  const q = inp.value.trim();
  if (!q) return;
  const stEl = document.getElementById('ytSt');
  stEl.textContent = 'Aranıyor...';
  try {
    const res = await (await fetch('/api/yt/search?q=' + encodeURIComponent(q))).json();
    const list = document.getElementById('ytList');
    if (!res.ok || !res.items || !res.items.length) {
      stEl.textContent = res.error || 'Sonuç bulunamadı';
      return;
    }
    stEl.textContent = res.items.length + ' sonuç';
    list.innerHTML = '';
    res.items.forEach(it => {
      const row = document.createElement('div');
      row.className = 'yt-item';
      row.innerHTML =
        '<img class="yt-th" src="' + (it.thumb || '') + '" alt="">' +
        '<div class="yt-info"><div class="yt-ttl"></div><div class="yt-ch"></div></div>' +
        '<div class="yt-acts">' +
        '<button class="mb" style="background:#059669">🎵 Dinle</button>' +
        '<button class="mb" style="background:#DC2626">🎬 İzle</button>' +
        '</div>';
      row.querySelector('.yt-ttl').textContent = it.title;
      row.querySelector('.yt-ch').textContent = it.channel + (it.dur > 0 ? ' • ' + fmtDur(it.dur) : '');
      const btns = row.querySelectorAll('button');
      btns[0].onclick = () => ytPlay(it.url, 'audio');
      btns[1].onclick = () => ytPlay(it.url, 'video');
      list.appendChild(row);
    });
  } catch (e) {
    stEl.textContent = 'Bağlantı hatası';
  }
}

async function ytPlay(url, type) {
  const stEl = document.getElementById('ytSt');
  stEl.textContent = type === 'audio' ? 'Ses hazırlanıyor...' : 'Video hazırlanıyor...';
  try {
    const res = await (await fetch('/api/yt/play?type=' + type + '&url=' + encodeURIComponent(url))).json();
    if (!res.ok) { stEl.textContent = res.error || 'Açılamadı'; return; }
    if (type === 'audio') {
      stEl.textContent = '🎵 Arka planda çalıyor';
      ytClose();
      poll();
    } else {
      stEl.textContent = '🎬 Oynatılıyor';
      openInTabVideo(res.id, res.videoUrl, res.title);
    }
  } catch (e) {
    stEl.textContent = 'Oynatma hatası';
  }
}

function openInTabVideo(vidId, videoUrl, title) {
  const wrap = document.getElementById('ytWrap');
  const box = document.getElementById('ytBox');
  document.getElementById('ytTitle').textContent = title || 'Video';
  wrap.style.display = 'flex';
  box.innerHTML = '';
  if (videoUrl) {
    const v = document.createElement('video');
    v.src = videoUrl; v.controls = true; v.autoplay = true; v.playsInline = true;
    v.onerror = () => loadYtEmbed(box, vidId);
    box.appendChild(v);
  } else if (vidId) {
    loadYtEmbed(box, vidId);
  }
}

function loadYtEmbed(box, vidId) {
  if (!vidId) return;
  box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(vidId) + '?autoplay=1&rel=0" allow="autoplay; fullscreen" allowfullscreen></iframe>';
}

function ytClose() {
  document.getElementById('ytBox').innerHTML = '';
  document.getElementById('ytWrap').style.display = 'none';
}

async function poll() {
  try {
    st = await (await fetch('/api/state')).json();
    document.getElementById('otx').textContent = st.obdStatus;
    document.getElementById('dot').className = 'dot' + (st.obdStatus.includes('Bağlı') || st.demoMode ? ' ok' : '');
    document.getElementById('vT').textContent = st.coolantTemp;
    document.getElementById('vS').textContent = st.speed;
    document.getElementById('vR').textContent = st.rpm;
    document.getElementById('vV').textContent = st.voltage;
    document.getElementById('vTh').textContent = st.throttle;
    document.getElementById('lT').textContent = st.maxTemp + '°C';
    document.getElementById('lS').textContent = st.maxSpeed + ' km';
    document.getElementById('bA').textContent = st.voiceAlerts ? '🔊 Uyarı: Açık' : '🔇 Uyarı: Kapalı';
    document.getElementById('bA').classList.toggle('on', st.voiceAlerts);
    document.getElementById('bD').textContent = st.demoMode ? '🧪 Demo: Açık' : '🧪 Demo: Kapalı';
    document.getElementById('bD').classList.toggle('on', st.demoMode);

    const bT = document.getElementById('bT');
    bT.style.width = Math.min(100, Math.max(0, (st.coolantTemp / 120) * 100)) + '%';
    bT.style.background = st.coolantTemp >= st.maxTemp ? '#EF4444' : '#22C55E';
    const bS = document.getElementById('bS');
    bS.style.width = Math.min(100, Math.max(0, (st.speed / 200) * 100)) + '%';
    bS.style.background = st.speed >= st.maxSpeed ? '#EF4444' : '#38BDF8';
    document.getElementById('bR').style.width = Math.min(100, Math.max(0, (st.rpm / 6500) * 100)) + '%';
    document.getElementById('cT').classList.toggle('dng', st.coolantTemp >= st.maxTemp && st.coolantTemp > 0);
    document.getElementById('cS').classList.toggle('dng', st.speed >= st.maxSpeed && st.speed > 0);

    const al = document.getElementById('al');
    if (st.alerts && st.alerts.length) { al.style.display = 'block'; al.textContent = '⚠️ ' + st.alerts.join(' • '); }
    else al.style.display = 'none';

    const ai = document.getElementById('ai');
    if (st.lastTranscript || st.lastAiReply) {
      ai.style.display = 'block';
      ai.textContent = (st.lastTranscript ? '🗣️ "' + st.lastTranscript + '" ' : '') + (st.lastAiReply ? '→ 🤖 ' + st.lastAiReply : '');
    }

    if (!rb && st.stations) bRad(st.stations);
    document.querySelectorAll('.rb').forEach(b => b.classList.toggle('pl', st.radioPlaying && b.id === 'r_' + st.activeRadioId));
    document.getElementById('np').textContent = st.radioPlaying ? st.activeRadioName : (st.activeRadioName || 'Radyo seçin');

    const ytA = document.getElementById('ytAudioBar');
    if (st.radioPlaying && st.activeRadioId === 'yt') {
      ytA.style.display = 'flex';
      document.getElementById('ytAudioTxt').textContent = st.activeRadioName;
    } else {
      ytA.style.display = 'none';
    }

    document.getElementById('wc').textContent = '📍 ' + st.city;
    document.getElementById('wt').textContent = st.weatherTemp;
    document.getElementById('wf').textContent = st.weatherFeels + '°';
    document.getElementById('wh').textContent = st.weatherHumidity + '%';
    document.getElementById('ww').textContent = st.weatherWind + ' km/s';
    document.getElementById('wd').textContent = st.weatherDesc;
    document.getElementById('wi').textContent = wI(st.weatherCode);

    document.getElementById('dm').textContent = st.diagMessage || 'Hazır';
    document.getElementById('ml').textContent = st.milOn ? '🟠 MIL YANIK' : '🟢 MIL Sönük';
    document.getElementById('pr').textContent = st.protocolName || 'Oto';
    document.getElementById('vm').textContent = (st.mapKpa || '--') + ' kPa';
    document.getElementById('vr').textContent = (st.railBar || '--') + ' bar';
    document.getElementById('va').textContent = (st.mafGs || '--') + ' g/s';
    document.getElementById('vi').textContent = (st.iatTemp || '--') + ' °C';

    const dl = document.getElementById('dl');
    if (st.dtcs && st.dtcs.length) {
      dl.innerHTML = st.dtcs.map(d => '<div class="di"><b style="color:#FCA5A5">' + d.code + '</b> ' + (d.pending ? '[Bekleyen] ' : '') + d.desc + '</div>').join('');
    } else if (st.diagMessage && (st.diagMessage.includes('yok') || st.diagMessage.includes('silindi'))) {
      dl.innerHTML = '<b style="color:#22C55E">✅ Kayıtlı arıza kodu yok.</b>';
    }

    const mb = document.getElementById('mb');
    mb.classList.toggle('ls', st.voiceState === 'listening');
    mb.textContent = st.voiceState === 'listening' ? '🔴 Dinliyor' : '🎤 Konuş';
    const ab = document.getElementById('ab');
    ab.classList.toggle('on', st.autoListen);
    ab.textContent = st.autoListen ? '🎧 Kral: Açık' : '🎧 Kral: Kapalı';

    if (la === -1) la = st.pendingActionId || 0;
    else if (st.pendingActionId && st.pendingActionId !== la) {
      la = st.pendingActionId;
      if (st.pendingTab) tab(st.pendingTab);
    }

    if (ly === -1) ly = st.ytPlayActionId || 0;
    else if (st.ytPlayActionId && st.ytPlayActionId !== ly) {
      ly = st.ytPlayActionId;
      tab(3);
      openInTabVideo(st.ytPlayVideoId, st.ytPlayVideoUrl, st.ytPlayTitle);
    }

    if (lc === -1) lc = st.ytCloseActionId || 0;
    else if (st.ytCloseActionId && st.ytCloseActionId !== lc) {
      lc = st.ytCloseActionId;
      ytClose();
    }
  } catch (e) {}
}

setInterval(poll, 1000);
poll();
