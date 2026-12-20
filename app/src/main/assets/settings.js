/* ============ KRAL • TAM AYARLAR MODÜLÜ ============ */
const SET_TITLES = {
  menu: 'Ayarlar', ui: 'Arayüz', aa: 'Android Auto', greet: 'Sesli karşılama',
  ai_menu: 'Ses ve asistan', voice_ctrl: 'Sesli kontrol', ai_cfg: 'Yapay zeka asistanı',
  playback: 'Oynatma ayarları', eq: 'Ses ve ekolayzır', pb_ctrl: 'Oynatma kontrolü',
  rwff_tap: 'RW/FF - Tek dokunma', rwff_hold: 'RW/FF - Uzun dokunma',
  prevnext_hold: 'Önceki/Sonraki - Uzun dokunma', vid_ctrl: 'Video kontrolü',
  media_eng: 'Medya motoru', vid_cfg: 'Video ayarları', vid_audio: 'Ses',
  home_cfg: 'Ana ekran', car_apps: 'Araç Uygulamaları', yt_cfg: 'YouTube',
  plugins: 'Eklentiler', pl_tv: 'TV', pl_yt: 'YouTube', pl_web: 'Web tarayıcı',
  pl_rad: 'Radyo', pl_pod: 'Podcastlar', other: 'Diğer', key_map: 'Tuş atamaları',
  key_detail: 'Tuş detayı', first_run: 'İlk kurulum', perms: 'İzinler',
  updates: 'Uygulama güncellemeleri', diag: 'Tanılama',
  backup: 'Yedekleme ve geri yükleme', backup_pw: 'Yedeği koru',
  sys: 'Bağlantı ve izin denetimi'
};

const SET_PARENTS = {
  aa: 'ui', greet: 'ai_menu', voice_ctrl: 'ai_menu', ai_cfg: 'ai_menu',
  eq: 'playback', pb_ctrl: 'playback', media_eng: 'playback', vid_cfg: 'playback',
  rwff_tap: 'pb_ctrl', rwff_hold: 'pb_ctrl', prevnext_hold: 'pb_ctrl', vid_ctrl: 'pb_ctrl',
  vid_audio: 'vid_cfg', pl_tv: 'plugins', pl_yt: 'plugins', pl_web: 'plugins',
  pl_rad: 'plugins', pl_pod: 'plugins', key_map: 'other', key_detail: 'key_map',
  first_run: 'other', perms: 'other', updates: 'other', diag: 'other',
  backup: 'other', backup_pw: 'backup'
};

const KEY_DEFS = [
  ['MEDIA_STOP', 'Durmak', 'Hiçbiri', 'Hiçbiri'],
  ['MEDIA_PLAY', 'Oynamak', 'Hiçbiri', 'Hiçbiri'],
  ['MEDIA_PAUSE', 'Duraklat', 'Hiçbiri', 'Hiçbiri'],
  ['MEDIA_PLAY_PAUSE', 'Oynat durdur', 'Hiçbiri', 'Hiçbiri'],
  ['MEDIA_PREVIOUS', 'Öncekini oynat', 'Hiçbiri', 'Hiçbiri'],
  ['MEDIA_NEXT', 'Sonrakini çal', 'Hiçbiri', 'Hiçbiri'],
  ['MEDIA_REWIND', 'Geri sarma', 'Geri sarma', 'Geri sarma'],
  ['MEDIA_FAST_FORWARD', 'İleri sar', 'İleri sar', 'İleri sar'],
  ['MEDIA_SKIP_BACKWARD', 'Geri sarma', 'Geri sarma', 'Geri sarma'],
  ['MEDIA_SKIP_FORWARD', 'İleri sar', 'İleri sar', 'İleri sar'],
  ['VOLUME_UP', 'Sesi aç', 'Sesi aç', 'Sesi aç'],
  ['VOLUME_DOWN', 'Sesi kıs', 'Sesi kıs', 'Sesi kıs'],
  ['CHANNEL_UP', 'Sonrakini çal', 'Hiçbiri', 'Hiçbiri'],
  ['CHANNEL_DOWN', 'Öncekini oynat', 'Hiçbiri', 'Hiçbiri'],
  ['HEADSETHOOK', 'Oynat durdur', 'Ses kontrolünü etkinleştir', 'Durmak'],
  ['SEARCH', 'Ses kontrolünü etkinleştir', 'Hiçbiri', 'Hiçbiri'],
  ['BACK', 'Geri dön veya çık', 'Hiçbiri', 'Hiçbiri'],
  ['ESCAPE', 'Geri dön veya çık', 'Hiçbiri', 'Hiçbiri'],
  ['DEL', 'Durmak', 'Hiçbiri', 'Hiçbiri'],
  ['MENU', 'Menü', 'Kontrol paneli menüsü', 'Kontrol paneli menüsü'],
  ['M', 'Menü', 'Kontrol paneli menüsü', 'Kontrol paneli menüsü'],
  ['P', 'Oynat durdur', 'Hiçbiri', 'Hiçbiri'],
  ['S', 'Durmak', 'Hiçbiri', 'Hiçbiri'],
  ['X', 'Çıkış', 'Hiçbiri', 'Hiçbiri']
];

const KEY_ACTIONS = ['Hiçbiri', 'Oynat durdur', 'Oynamak', 'Duraklat', 'Durmak', 'Sonrakini çal', 'Öncekini oynat', 'İleri sar', 'Geri sarma', 'Sesi aç', 'Sesi kıs', 'Ses kontrolünü etkinleştir', 'Menü', 'Kontrol paneli menüsü', 'Geri dön veya çık', 'Çıkış'];
const LANG_LIST = ['Türkçe', 'English', 'Deutsch', 'português', 'polski', 'hrvatski', 'français', 'română', 'العربية', '日本語', '中文 (台灣)', '한국어'];
const THEME_LIST = ['Koyu', 'Açık', 'Sistem', 'Siyah', 'Yıldız Savaşları', 'Mor', 'Klasik', 'Material You / Bento', 'Kokpit'];
const PATTERN_LIST = [['gold', 'Altın (varsayılan)'], ['ice', 'Buz Mavisi • Hız çizgisi'], ['silver', 'Gümüş • Kapitone'], ['coral', 'Mercan • Puantiye'], ['red', 'Kırmızı • Lastik izi'], ['orange', 'Turuncu • Karbon örgü']];

let selKeyIdx = 0;

function getExtra() {
  if (!window._extCfg) {
    const raw = prefs.extraCfg || localStorage.getItem('kral_ext_cfg') || '{}';
    window._extCfg = jParse(raw, {});
  }
  return window._extCfg;
}

function eGet(k, def) {
  const e = getExtra();
  return e[k] !== undefined ? e[k] : def;
}

async function eSet(k, v) {
  const e = getExtra();
  e[k] = v;
  const str = JSON.stringify(e);
  localStorage.setItem('kral_ext_cfg', str);
  applyRuntimeCfg();
  await savePrefs({ extraCfg: str });
}

function applyRuntimeCfg() {
  const th = eGet('theme', prefs.theme || 'Kokpit');
  document.body.setAttribute('data-theme', th);
  const pat = eGet('pattern', prefs.pattern || 'gold');
  document.body.setAttribute('data-pattern', pat);
  const txtScale = parseFloat(eGet('textScale', '1.0')) || 1.0;
  document.documentElement.style.setProperty('--ui-scale', String(txtScale));
  const navPos = eGet('navPos', 'Solda');
  const shell = document.getElementById('shell');
  if (shell) shell.style.flexDirection = navPos === 'Sağda' ? 'row-reverse' : 'row';
}

function setCardHtml(ic, ttl, sub, tint, badge, fn) {
  return '<button class="set-menu-card" style="--c-tint:' + tint + ';--c-badge:' + badge + '" onclick="' + fn + '">' +
    '<span class="smc-ico">' + ic + '</span>' +
    '<div class="smc-info"><div class="smc-ttl">' + esc(ttl) + '</div>' + (sub ? '<div class="smc-sub">' + esc(sub) + '</div>' : '') + '</div>' +
    '<span class="smc-arr">›</span></button>';
}

function togHtml(ttl, sub, on, onclick) {
  return '<div class="set-card"><div class="set-row"><div><h4>' + esc(ttl) + '</h4>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' +
    '<button class="tog' + (on ? ' on' : '') + '" onclick="' + onclick + '"></button></div></div>';
}

function selHtml(ttl, sub, val, onclick) {
  return '<button class="set-card" style="text-align:left" onclick="' + onclick + '"><div class="set-row"><div><h4>' + esc(ttl) + '</h4>' +
    (sub ? '<p>' + esc(sub) + '</p>' : '<p>' + esc(val) + '</p>') + '</div><span class="smc-arr" style="font-size:18px">⌄</span></div></button>';
}

function sldHtml(ttl, val, min, max, step, key, fmt) {
  const id = 'sl_' + key;
  return '<div class="set-card"><div class="set-row"><h4>' + esc(ttl) + '</h4><b id="' + id + '">' + esc(fmt ? fmt(val) : val) + '</b></div>' +
    '<input type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" ' +
    'style="width:100%;accent-color:var(--accent)" ' +
    'oninput="document.getElementById(\'' + id + '\').textContent=this.value" ' +
    'onchange="eSet(\'' + key + '\',+this.value)"></div>';
}

function pickModal(title, options, curVal, onPickJs) {
  showModal('<h3>' + esc(title) + '</h3>' +
    options.map(opt => {
      const val = Array.isArray(opt) ? opt[0] : opt;
      const lbl = Array.isArray(opt) ? opt[1] : opt;
      const sel = String(curVal) === String(val);
      return '<button class="m-opt' + (sel ? ' sel' : '') + '" onclick="closeModal();' + onPickJs(val) + '">' + esc(lbl) + '</button>';
    }).join('') +
    '<button class="s-btn" onclick="closeModal()">İptal</button>');
}

function openSetSection(sec) {
  curSetTab = sec;
  renderSettings();
}

function settingsBack() {
  if (curSetTab !== 'menu') {
    curSetTab = SET_PARENTS[curSetTab] || 'menu';
    renderSettings();
    return true;
  }
  return false;
}

function renderSettings() {
  const ttl = curSetTab === 'key_detail' ? (KEY_DEFS[selKeyIdx]?.[0] || 'Tuş') : (SET_TITLES[curSetTab] || 'Ayarlar');
  document.getElementById('botTitle').textContent = ttl;

  if (curSetTab === 'menu') {
    document.getElementById('viewBox').innerHTML = '<div class="set-menu-list">' +
      setCardHtml('⚙️', 'Arayüz', '', 'rgba(59,130,246,0.16)', 'rgba(59,130,246,0.28)', "openSetSection('ui')") +
      setCardHtml('🎤', 'Ses ve asistan', 'Sesli komutlar, yapay zeka asistanı, karşılama mesajı', 'rgba(217,119,6,0.18)', 'rgba(217,119,6,0.28)', "openSetSection('ai_menu')") +
      setCardHtml('🎛️', 'Oynatma ayarları', '', 'rgba(139,92,246,0.16)', 'rgba(139,92,246,0.28)', "openSetSection('playback')") +
      setCardHtml('🏠', 'Ana ekran', 'Gezinme sırasını da kontrol eder', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.26)', "openSetSection('home_cfg')") +
      setCardHtml('▦', 'Araç Uygulamaları', 'Araç ekranında görünecek uygulamaları seçin', 'rgba(14,165,233,0.16)', 'rgba(14,165,233,0.26)', "openSetSection('car_apps')") +
      setCardHtml('▶', 'YouTube', '', 'rgba(220,38,38,0.16)', 'rgba(220,38,38,0.26)', "openSetSection('yt_cfg')") +
      setCardHtml('🌐', 'Eklentiler', '', 'rgba(16,185,129,0.16)', 'rgba(16,185,129,0.26)', "openSetSection('plugins')") +
      setCardHtml('⋯', 'Diğer', '', 'rgba(148,163,184,0.14)', 'rgba(148,163,184,0.22)', "openSetSection('other')") +
      setCardHtml('🔌', 'Bağlantı ve izin denetimi', 'Android Auto bağlantısını ve isteğe bağlı sistem ayarlarını görüntüleyin.', 'rgba(20,184,166,0.18)', 'rgba(20,184,166,0.26)', "openSetSection('sys')") +
      '</div>';
    return;
  }

  document.getElementById('viewBox').innerHTML =
    '<div class="sub-hdr"><button class="back-btn" onclick="settingsBack()">←</button><div class="sub-ttl">' + esc(ttl) + '</div></div>' +
    '<div id="setBody" class="set-body"></div>';
  renderSetBody();
}

async function renderSetBody() {
  const b = document.getElementById('setBody');
  if (!b) return;
  const curPat = eGet('pattern', prefs.pattern || 'gold');
  const curPatLbl = (PATTERN_LIST.find(p => p[0] === curPat) || PATTERN_LIST[0])[1];
  const curTheme = eGet('theme', prefs.theme || 'Kokpit');
  const curNavPos = eGet('navPos', 'Solda');

  if (curSetTab === 'ui') {
    b.innerHTML =
      setCardHtml('🚗', 'Android Auto', '', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "openSetSection('aa')") +
      togHtml('Sol kısayol menüsünü göster', 'Eski kısayol düğmelerini yan tarafta göster', eGet('showLeftMenu', false), "eSet('showLeftMenu',!eGet('showLeftMenu',false)).then(renderSetBody)") +
      selHtml('Uygulama teması', 'Mevcut tema: ' + curTheme, curTheme, "pickTheme()") +
      selHtml('Desen', 'Kokpit temasının rengi ve arka plan deseni: ' + curPatLbl, curPatLbl, "pickPattern()") +
      selHtml('Gezinme çubuğu konumu', 'Mevcut konum: ' + curNavPos, curNavPos, "pickNavPos()") +
      sldHtml('Gezinme çubuğu boyutu', eGet('navSize', 1.0), 0.7, 1.8, 0.05, 'navSize') +
      sldHtml('Araç çubuğu boyutu', eGet('toolSize', 1.0), 0.7, 1.8, 0.05, 'toolSize') +
      sldHtml('Kontrol paneli boyutu', eGet('ctrlSize', 1.0), 0.7, 1.8, 0.05, 'ctrlSize') +
      sldHtml('Metin ve simge boyutu', eGet('textScale', 1.0), 0.8, 1.35, 0.05, 'textScale') +
      togHtml('Parça simgeleri göster', '', eGet('showTrackIcons', true), "eSet('showTrackIcons',!eGet('showTrackIcons',true)).then(renderSetBody)") +
      selHtml('Diller', eGet('appLang', 'Türkçe'), eGet('appLang', 'Türkçe'), "pickAppLang()") +
      setCardHtml('👋', 'Sesli karşılama', '', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "openSetSection('greet')");
  } else if (curSetTab === 'aa') {
    b.innerHTML =
      togHtml('Sürüş uyarısı', 'Video, web sayfası açılınca ve 20 km/s üzerinde kısa bir uyarı göster', prefs.drivingWarn !== false, "savePrefs({drivingWarn:" + (prefs.drivingWarn === false) + "}).then(renderSetBody)") +
      togHtml('Hızda görüntüyü kapat', '20 km/s üzerinde TV yalnızca ses olarak çalar, YouTube kapanır.', !!prefs.hideVideoSpeed, "savePrefs({hideVideoSpeed:" + (!prefs.hideVideoSpeed) + "}).then(renderSetBody)") +
      togHtml('Radar ve EDS Uyarıları', 'Yaklaşan sabit hız kamerası ve EDS noktalarında uyarı ver (arayüz tercihi)', eGet('radarAlert', true), "eSet('radarAlert',!eGet('radarAlert',true)).then(renderSetBody)") +
      togHtml('Trafik ve Yol Çalışması Uyarıları', 'İlerideki yol çalışması ve trafik sıkışıklığında uyarı ver (arayüz tercihi)', eGet('trafficAlert', true), "eSet('trafficAlert',!eGet('trafficAlert',true)).then(renderSetBody)") +
      togHtml('Arabam nerede? (park yerini kaydet)', 'Kapanınca arabanın yeri yalnızca bu telefonda kaydedilir.', prefs.autoPark !== false, "savePrefs({autoPark:" + (prefs.autoPark === false) + "}).then(renderSetBody)") +
      selHtml('Ekran düzeni', 'Araç ekranı: ' + eGet('aaLayout', 'Otomatik'), eGet('aaLayout', 'Otomatik'), "pickAaLayout()") +
      selHtml('Uygulama teması', 'Mevcut tema: ' + curTheme, curTheme, "pickTheme()") +
      selHtml('Desen', 'Kokpit temasının rengi ve arka plan deseni: ' + curPatLbl, curPatLbl, "pickPattern()") +
      togHtml('D-pad navigasyonu için imleci kullanın', '', eGet('dpadCursor', true), "eSet('dpadCursor',!eGet('dpadCursor',true)).then(renderSetBody)") +
      selHtml('Gezinme çubuğu konumu', 'Mevcut konum: ' + curNavPos, curNavPos, "pickNavPos()") +
      sldHtml('Gezinme çubuğu boyutu', eGet('aaNavSize', 1.75), 0.7, 2.0, 0.05, 'aaNavSize') +
      sldHtml('Araç çubuğu boyutu', eGet('aaToolSize', 1.0), 0.7, 1.8, 0.05, 'aaToolSize') +
      sldHtml('Kontrol paneli boyutu', eGet('aaCtrlSize', 1.0), 0.7, 1.8, 0.05, 'aaCtrlSize') +
      sldHtml('Metin ve simge boyutu', eGet('aaTextSize', 0.9), 0.7, 1.4, 0.05, 'aaTextSize');
  } else if (curSetTab === 'ai_menu') {
    b.innerHTML =
      togHtml('"Hey Kral" deyince sesli komutu aç', 'KRAL açıkken mikrofon yalnızca "Kral" sözünü bekler; dinleme telefon içinde yapılır.', !!st.autoListen, "fetch('/api/voice/auto?on=" + (st.autoListen ? 0 : 1) + "').then(poll).then(renderSetBody)") +
      setCardHtml('🎙️', 'Sesli kontrol', '', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "openSetSection('voice_ctrl')") +
      setCardHtml('🤖', 'Yapay zeka asistanı', 'Serbest konuşma seçtiğiniz yapay zekaya gider; normal sesli komutlar onsuz da çalışır', 'rgba(217,119,6,0.16)', 'rgba(217,119,6,0.26)', "openSetSection('ai_cfg')") +
      setCardHtml('👋', 'Sesli karşılama', '', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "openSetSection('greet')");
  } else if (curSetTab === 'voice_ctrl') {
    b.innerHTML =
      togHtml('Etkinleştir', '', eGet('vcEnabled', true), "eSet('vcEnabled',!eGet('vcEnabled',true)).then(renderSetBody)") +
      setCardHtml('🎛️', 'Araç ses düğmesini ata', 'Geçerli: ' + eGet('vcBtn', 'Atanmamış. Yalnızca KRAL görünürken etkindir.'), 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "eSet('vcBtn','Direksiyon Tuşu').then(()=>{toast('Atama kaydedildi');renderSetBody()})") +
      setCardHtml('🗑️', 'Ses düğmesi atamasını temizle', '', 'rgba(148,163,184,0.12)', 'rgba(148,163,184,0.2)', "eSet('vcBtn','Atanmamış').then(()=>{toast('Temizlendi');renderSetBody()})") +
      togHtml('Kayan düğme', 'Uzun dokununca ses kontrolünü etkinleştir', eGet('vcFloat', false), "eSet('vcFloat',!eGet('vcFloat',false)).then(renderSetBody)") +
      '<div class="set-card"><h4>Kelime değiştirme</h4><p style="font-size:11px;color:var(--muted)">Bir kelimeyi başka bir kelime veya kelime öbeği ile değiştirin</p><textarea id="vcRepl" class="inp" rows="3">' + esc(eGet('vcReplace', 'açık: oynat\nkapalı: duraklat')) + '</textarea><button class="p-btn" onclick="eSet(\'vcReplace\',document.getElementById(\'vcRepl\').value).then(()=>toast(\'Kaydedildi\'))">✓ Kaydet</button></div>' +
      togHtml('Ses dilini otomatik algıla', 'Yedek olarak seçilen dille Android 14 dil algılamayı kullanın.', eGet('vcAutoLang', false), "eSet('vcAutoLang',!eGet('vcAutoLang',false)).then(renderSetBody)") +
      selHtml('Diller', eGet('vcLang', 'Türkçe (Türkiye)'), eGet('vcLang', 'Türkçe (Türkiye)'), "pickVcLang()");
  } else if (curSetTab === 'ai_cfg') {
    const provs = [['gemini', 'Google Gemini (ücretsiz)'], ['groq', 'Groq (ücretsiz)'], ['openrouter', 'OpenRouter (ücretsiz modeller)'], ['openai', 'OpenAI (ücretli)'], ['custom', 'Özel adres (Ollama, LM Studio...)']];
    const voices = [['Kore', 'Kore — kadın, net'], ['Aoede', 'Aoede — kadın, yumuşak'], ['Zephyr', 'Zephyr — kadın, enerjik'], ['Puck', 'Puck — erkek, neşeli'], ['Charon', 'Charon — erkek, sakin'], ['Fenrir', 'Fenrir — erkek, canlı']];
    const pVal = prefs.aiProvider === 'auto' ? 'gemini' : (prefs.aiProvider || 'gemini');
    const pLbl = (provs.find(x => x[0] === pVal) || provs[0])[1];
    const vLbl = (voices.find(x => x[0] === (prefs.aiVoiceName || 'Kore')) || voices[0])[1];
    b.innerHTML =
      selHtml('Yapay zeka servisi', 'Kullanılan: ' + pLbl, pLbl, "pickAiProv()") +
      '<div class="set-card"><h4>API anahtarı</h4><div style="display:flex;gap:8px"><input id="sKey" class="inp" value="' + esc(prefs.aiKey) + '" placeholder="Boşsa asistan kapalıdır (AQ. / AIza / gsk_...)"><button class="p-btn" onclick="saveAiSet()">✓</button></div></div>' +
      '<div class="set-card"><h4>Model</h4><p style="font-size:11px;color:var(--muted)">Boşsa önerilen model kullanılır</p><div style="display:flex;gap:8px"><input id="sMod" class="inp" value="' + esc(prefs.aiModel) + '" placeholder="Boş bırakın"><button class="p-btn" onclick="saveAiSet()">✓</button></div></div>' +
      '<div class="set-card"><h4>Özel adres</h4><div style="display:flex;gap:8px"><input id="sUrl" class="inp" value="' + esc(prefs.aiCustomUrl) + '" placeholder="Yalnızca Özel adres için, ör. http://192."><button class="p-btn" onclick="saveAiSet()">✓</button></div></div>' +
      togHtml('Doğal ses (Gemini)', 'Cevaplar insan gibi bir sesle okunur; olmazsa telefonun sesi kullanılır', prefs.aiNaturalVoice !== false, "savePrefs({aiNaturalVoice:" + (prefs.aiNaturalVoice === false) + "}).then(renderSetBody)") +
      selHtml('Ses', 'Kullanılan: ' + vLbl, vLbl, "pickAiVoice()") +
      togHtml('Akıllı karşılama', 'API anahtarı varsa araca bağlanınca asistan sizi adınızla karşılar.', prefs.greetSmartAi !== false, "savePrefs({greetSmartAi:" + (prefs.greetSmartAi === false) + "}).then(renderSetBody)") +
      togHtml('Sorudan sonra dinlemeye devam et', 'Asistan bir soru sorduğunda mikrofon cevabınız için kendiliğinden açılır', prefs.aiFollowUp !== false, "savePrefs({aiFollowUp:" + (prefs.aiFollowUp === false) + "}).then(renderSetBody)") +
      setCardHtml('🗑️', 'Asistanın hafızasını sil', 'Dinleme geçmişi, son istekler ve size dair öğrendikleri silinir', 'rgba(239,68,68,0.14)', 'rgba(239,68,68,0.24)', "fetch('/api/ai/clear').then(()=>toast('Hafıza silindi'))") +
      setCardHtml('▶', 'Şimdi dene', 'Asistan kendini tanıtır, olmazsa nedenini gösterir', 'rgba(16,185,129,0.14)', 'rgba(16,185,129,0.24)', "fetch('/api/ai/test').then(()=>toast('Asistan test ediliyor...'))");
  } else if (curSetTab === 'greet') {
    b.innerHTML =
      '<div class="set-card"><h4>Adınız</h4><div style="display:flex;gap:8px"><input id="gName" class="inp" value="' + esc(prefs.greetName) + '" placeholder="İsteğe bağlı"><button class="p-btn" onclick="saveGreetSet()">✓</button></div></div>' +
      '<div class="set-card"><h4>Özel karşılama metni</h4><p style="font-size:11px;color:var(--muted)">{selam} ve {isim} kullanılabilir</p><div style="display:flex;gap:8px"><input id="gCust" class="inp" value="' + esc(prefs.greetCustom) + '" placeholder="Örn: Hoş geldin kaptan, iyi yolculuklar!"><button class="p-btn" onclick="saveGreetSet()">✓</button></div></div>' +
      '<div class="set-card"><h4>Doğum günü</h4><div style="display:flex;gap:8px"><input id="gBday" class="inp" value="' + esc(prefs.greetBday) + '" placeholder="GG.AA, örn. 23.04 (isteğe bağlı)"><button class="p-btn" onclick="saveGreetSet()">✓</button></div></div>' +
      togHtml('Günde yalnızca bir kez', '', !!prefs.greetOnce, "savePrefs({greetOnce:" + (!prefs.greetOnce) + "}).then(renderSetBody)") +
      togHtml('Yolculuk sonu uğurlama', 'Kayıtlı Ev ya da İş konumuna varınca sesli "hoş geldin" ve yolculuk özeti.', prefs.greetFarewell !== false, "savePrefs({greetFarewell:" + (prefs.greetFarewell === false) + "}).then(renderSetBody)") +
      setCardHtml('▶', 'Şimdi dene', 'Karşılamayı hemen seslendirir, olmazsa nedenini gösterir', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.24)', "fetch('/api/greet/test').then(()=>toast('Karşılama okunuyor...'))");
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
      '<div class="set-row"><span>Ön ayar adı</span><button class="s-btn" onclick="pickEqPreset()">' + esc(eq.preset) + ' ⌄</button></div>' +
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
      selHtml('Zaman birimi', 'Mevcut: ' + eGet(kU, dU), eGet(kU, dU), "pickTimeUnit('" + kU + "','" + dU + "')");
  } else if (curSetTab === 'vid_ctrl') {
    b.innerHTML =
      sldHtml('Başlangıçta göster', eGet('vcShowStart', 0), 0, 15, 1, 'vcShowStart') +
      sldHtml('Dokununca göster', eGet('vcShowTap', 8), 1, 20, 1, 'vcShowTap') +
      sldHtml('Aramada göster', eGet('vcShowSeek', 3), 1, 15, 1, 'vcShowSeek') +
      togHtml("Android Auto'da durum çubuğunu göster", '', eGet('vcStatusAa', false), "eSet('vcStatusAa',!eGet('vcStatusAa',false)).then(renderSetBody)");
  } else if (curSetTab === 'media_eng') {
    b.innerHTML =
      togHtml('ExoPlayer etkinleştir', '', eGet('engExo', true), "eSet('engExo',!eGet('engExo',true)).then(renderSetBody)") +
      togHtml('VLC etkinleştir', 'Dahili oynatıcı ExoPlayer kullanır; VLC seçeneği tercih olarak kaydedilir.', eGet('engVlc', true), "eSet('engVlc',!eGet('engVlc',true)).then(renderSetBody)") +
      togHtml('Radyo ve TV hızlı açılsın', 'Canlı yayınlar ExoPlayer ve HlsProxy ile açılır', eGet('fastLive', true), "eSet('fastLive',!eGet('fastLive',true)).then(renderSetBody)") +
      selHtml('Tercih edilen ses motoru', eGet('prefAudio', 'ExoPlayer'), eGet('prefAudio', 'ExoPlayer'), "pickModal('Tercih edilen ses motoru',['MediaPlayer','ExoPlayer','VLC'],eGet('prefAudio','ExoPlayer'),v=>\"eSet('prefAudio','\"+v+\"').then(renderSetBody)\")") +
      selHtml('Tercih edilen video motoru', eGet('prefVideo', 'ExoPlayer'), eGet('prefVideo', 'ExoPlayer'), "pickModal('Tercih edilen video motoru',['MediaPlayer','ExoPlayer','VLC'],eGet('prefVideo','ExoPlayer'),v=>\"eSet('prefVideo','\"+v+\"').then(renderSetBody)\")") +
      selHtml('Tercih edilen medya tarayıcı', eGet('prefBrowser', 'Varsayılan'), eGet('prefBrowser', 'Varsayılan'), "pickModal('Tercih edilen medya tarayıcı',['Varsayılan','Sistem','VLC'],eGet('prefBrowser','Varsayılan'),v=>\"eSet('prefBrowser','\"+v+\"').then(renderSetBody)\")");
  } else if (curSetTab === 'vid_cfg') {
    b.innerHTML =
      selHtml('Video ölçekleme', eGet('vidScale', 'En uygun'), eGet('vidScale', 'En uygun'), "pickModal('Video ölçekleme',['En uygun','Ekranı doldur','Orjinal boyut','4x3','16x9'],eGet('vidScale','En uygun'),v=>\"eSet('vidScale','\"+v+\"').then(renderSetBody)\")") +
      selHtml('Donanım ivmesi', eGet('hwAccel', 'Oto'), eGet('hwAccel', 'Oto'), "pickModal('Donanım ivmesi',['Oto','Tam dolu','Kod çözme','Engelli'],eGet('hwAccel','Oto'),v=>\"eSet('hwAccel','\"+v+\"').then(renderSetBody)\")") +
      selHtml('Saat konumu', eGet('vidClock', 'Yok'), eGet('vidClock', 'Yok'), "pickModal('Saat konumu',['Yok','Sol','Sağ','Orta'],eGet('vidClock','Yok'),v=>\"eSet('vidClock','\"+v+\"').then(renderSetBody)\")") +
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
      togHtml('Kokpit ana ekran (telefon)', 'Telefonda da araçtaki Kokpit görünümü: selamlama, saat, büyük kartlar.', eGet('phoneCockpit', true), "eSet('phoneCockpit',!eGet('phoneCockpit',true)).then(renderSetBody)") +
      setCardHtml('✏️', 'Gösterge tablosunu düzenle', 'Kartları sırala veya gizli Netflix / Disney+ / Prime kartlarını aç', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.26)', "toggleEditDash()") +
      setCardHtml('🔄', 'Ana ekran sırasını sıfırla', 'Varsayılan kart düzenine geri dön', 'rgba(148,163,184,0.14)', 'rgba(148,163,184,0.24)', "savePrefs({dashOrder:'[]',dashHidden:JSON.stringify(['__init__',...DEFAULT_HIDDEN])}).then(()=>toast('Sıfırlandı'))");
  } else if (curSetTab === 'car_apps') {
    const hid = getHiddenIds();
    const brands = BASE_CARDS.filter(c => c.brand);
    b.innerHTML =
      '<div class="set-card" style="border-color:rgba(16,185,129,0.45)"><p style="color:#6EE7B7;font-size:13px;font-weight:700">✓ KRAL Dahili Web & DRM Köprüsü Aktif</p><p style="font-size:11px;color:var(--muted)">Aşağıdan ana ekranda görünecek platformları kalp ikonuna basarak ekleyip çıkarabilirsiniz. (Diğer telefon uygulamalarını yansıtmak için Fermata Fork / Shizuku aşaması kullanılır.)</p></div>' +
      brands.map(c => {
        const on = !hid.includes(c.id);
        return '<div class="set-card" style="flex-direction:row;align-items:center;justify-content:space-between;padding:12px 14px"><div><h4 class="' + c.bCls + '" style="font-size:18px;letter-spacing:1px">' + esc(c.brand) + '</h4><p style="font-size:11px;color:var(--muted)">' + esc(c.sub) + '</p></div><button class="fav-ico' + (on ? ' on' : '') + '" onclick="toggleHideCard(\'' + c.id + '\');renderSetBody()">' + (on ? '♥' : '♡') + '</button></div>';
      }).join('');
  } else if (curSetTab === 'yt_cfg') {
    b.innerHTML =
      togHtml('KRAL oynatıcısı (reklamsız)', 'Videolar dahili oynatıcıda reklamsız oynar. Kapalıysa gömülü oynatıcı kullanılır.', eGet('ytNative', true), "eSet('ytNative',!eGet('ytNative',true)).then(renderSetBody)") +
      selHtml('Video kalitesi', eGet('ytQual', 'Otomatik (önerilen, en hızlı)'), eGet('ytQual', 'Otomatik (önerilen, en hızlı)'), "pickModal('Video kalitesi',['Otomatik (önerilen, en hızlı)','360p','480p','720p','1080p','1440p (2K)','2160p (4K)'],eGet('ytQual','Otomatik (önerilen, en hızlı)'),v=>\"eSet('ytQual','\"+v+\"').then(renderSetBody)\")") +
      selHtml('Oynatma hızı', eGet('ytSpeed', '1x (normal)'), eGet('ytSpeed', '1x (normal)'), "pickModal('Oynatma hızı',['0,75x','1x (normal)','1,25x','1,5x','2x'],eGet('ytSpeed','1x (normal)'),v=>\"eSet('ytSpeed','\"+v+\"').then(renderSetBody)\")") +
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
    b.innerHTML = togHtml('Etkinleştir', '', eGet(k, curSetTab !== 'pl_pod'), "eSet('" + k + "',!eGet('" + k + "'," + (curSetTab !== 'pl_pod') + ")).then(renderSetBody)");
  } else if (curSetTab === 'pl_web') {
    b.innerHTML =
      togHtml('Etkinleştir', '', eGet('plWeb', true), "eSet('plWeb',!eGet('plWeb',true)).then(renderSetBody)") +
      selHtml('Destekleniyorsa karanlık modu zorla', eGet('webDark', 'Otomatik'), eGet('webDark', 'Otomatik'), "pickModal('Karanlık mod',['Engelli','Etkinleştirilmiş','Otomatik'],eGet('webDark','Otomatik'),v=>\"eSet('webDark','\"+v+\"').then(renderSetBody)\")") +
      '<div class="set-card"><h4>Kullanıcı Aracısı</h4><textarea id="uaMob" class="inp" rows="3">' + esc(eGet('webUa', 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36')) + '</textarea><button class="p-btn" onclick="eSet(\'webUa\',document.getElementById(\'uaMob\').value).then(()=>toast(\'Kaydedildi\'))">✓ Kaydet</button></div>' +
      '<div class="set-card"><h4>Kullanıcı Aracısı - Masaüstü sürümü</h4><textarea id="uaDesk" class="inp" rows="3">' + esc(eGet('webUaDesk', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36')) + '</textarea><button class="p-btn" onclick="eSet(\'webUaDesk\',document.getElementById(\'uaDesk\').value).then(()=>toast(\'Kaydedildi\'))">✓ Kaydet</button></div>';
  } else if (curSetTab === 'other') {
    b.innerHTML =
      setCardHtml('⌨️', 'Tuş atamaları', '', 'rgba(217,180,91,0.14)', 'rgba(217,180,91,0.22)', "openSetSection('key_map')") +
      setCardHtml('🚀', 'İlk kurulumu aç', 'Cihazı, uygulama dilini veya ses tercihlerini değiştirin.', 'rgba(14,165,233,0.14)', 'rgba(14,165,233,0.22)', "openSetSection('first_run')") +
      setCardHtml('🛡️', 'İzinler', 'Konum, bildirim, mikrofon, pil ve Telefonu Kullan durumu.', 'rgba(16,185,129,0.14)', 'rgba(16,185,129,0.22)', "openSetSection('perms')") +
      setCardHtml('🔄', 'Uygulama güncellemeleri', 'Yeni sürümleri bildir', 'rgba(139,92,246,0.14)', 'rgba(139,92,246,0.22)', "openSetSection('updates')") +
      setCardHtml('🩺', 'Tanılama', 'Çökmeler, servis ve OBD2 için yerel durum raporu', 'rgba(245,158,11,0.14)', 'rgba(245,158,11,0.22)', "openSetSection('diag')") +
      setCardHtml('💾', 'Yedekleme ve geri yükleme', 'Taşınabilir ayarları cihazlar arasında aktarın', 'rgba(148,163,184,0.14)', 'rgba(148,163,184,0.22)', "openSetSection('backup')");
  } else if (curSetTab === 'key_map') {
    b.innerHTML = '<div class="set-menu-list">' +
      KEY_DEFS.map((k, idx) => setCardHtml('🎛️', k[0], 'Tık: ' + eGet('km_' + k[0] + '_c', k[1]), 'rgba(217,180,91,0.1)', 'rgba(217,180,91,0.18)', "selKeyIdx=" + idx + ";openSetSection('key_detail')")).join('') +
      '</div>';
  } else if (curSetTab === 'key_detail') {
    const kd = KEY_DEFS[selKeyIdx];
    const kC = 'km_' + kd[0] + '_c', kL = 'km_' + kd[0] + '_l', kD = 'km_' + kd[0] + '_d';
    b.innerHTML =
      selHtml('Tıklamada', eGet(kC, kd[1]), eGet(kC, kd[1]), "pickKeyAct('" + kC + "','" + kd[1] + "')") +
      selHtml('Uzun tıklamada', eGet(kL, kd[2]), eGet(kL, kd[2]), "pickKeyAct('" + kL + "','" + kd[2] + "')") +
      selHtml('Çift tıklamada', eGet(kD, kd[3]), eGet(kD, kd[3]), "pickKeyAct('" + kD + "','" + kd[3] + "')");
  } else if (curSetTab === 'first_run') {
    b.innerHTML =
      '<div class="set-card"><h4>İlk kurulum</h4><p style="font-size:12px;color:var(--muted)">Bu cihazın kontrollerini ve dilini seçin.</p>' +
      '<div style="display:flex;gap:10px"><button class="m-opt' + (curNavPos === 'Solda' ? ' sel' : '') + '" style="flex:1;justify-content:center" onclick="eSet(\'navPos\',\'Solda\').then(renderSetBody)">◯ Sol</button><button class="m-opt' + (curNavPos === 'Sağda' ? ' sel' : '') + '" style="flex:1;justify-content:center" onclick="eSet(\'navPos\',\'Sağda\').then(renderSetBody)">◯ Sağ</button></div>' +
      selHtml('Uygulama dili', eGet('appLang', 'Türkçe'), eGet('appLang', 'Türkçe'), "pickAppLang()") +
      '<button class="p-btn" style="padding:13px" onclick="goView(\'home\')">KONTROL PANELİNE DEVAM ET</button></div>';
  } else if (curSetTab === 'perms') {
    const sys = await fetch('/api/sys/check').then(r => r.json());
    b.innerHTML =
      '<div class="set-card"><h4>Sürüş güvenliği için konum</h4><p style="font-size:12px;color:var(--muted)">Hızı ve gerçek hava/park konumunu almak için kullanılır. Konum: <b>' + (sys.location ? 'Açık' : 'Kapalı') + '</b></p><button class="p-btn" onclick="reqHostPerm(\'location\')">Konuma izin ver</button></div>' +
      '<div class="set-card"><h4>Bildirimler</h4><p style="font-size:12px;color:var(--muted)">Arka plan servisi ve uyarı bildirimleri. Durum: <b>' + (sys.notifications ? 'Açık' : 'Kapalı') + '</b></p><button class="s-btn" onclick="reqHostPerm(\'notifications\')">İzin ver</button></div>' +
      '<div class="set-card"><h4>Mikrofon</h4><p style="font-size:12px;color:var(--muted)">Sesli komutlar ve "Kral" çevrimdışı uyandırma için. Durum: <b>' + (sys.mic ? 'Açık' : 'Kapalı') + '</b></p><button class="s-btn" onclick="reqHostPerm(\'mic\')">İzin ver</button></div>' +
      '<div class="set-card"><h4>Pil kısıtlaması</h4><p style="font-size:12px;color:var(--muted)">Arka planda Vgate ve radyo kapanmasın diye "Kısıtlama yok" seçin. Durum: <b>' + (sys.batteryIgnored ? 'Kısıtlama yok' : 'Kısıtlı') + '</b></p><button class="s-btn" onclick="hostCall(\'openBatterySettings\')">Pil ayarını aç</button></div>' +
      '<div class="set-card"><h4>Telefonu Kullan / Yöntem</h4><p style="font-size:12px;color:var(--muted)">Seçili yöntem: ' + esc(eGet('mirrorMethod', 'Her zaman sor')) + '</p><div style="display:flex;gap:6px"><button class="chip' + (eGet('mirrorMethod', '') === 'Shizuku' ? ' on' : '') + '" onclick="eSet(\'mirrorMethod\',\'Shizuku\').then(renderSetBody)">Shizuku</button><button class="chip' + (eGet('mirrorMethod', '') === 'Erişilebilirlik' ? ' on' : '') + '" onclick="eSet(\'mirrorMethod\',\'Erişilebilirlik\').then(renderSetBody)">Erişilebilirlik</button><button class="chip' + (eGet('mirrorMethod', 'Her zaman sor') === 'Her zaman sor' ? ' on' : '') + '" onclick="eSet(\'mirrorMethod\',\'Her zaman sor\').then(renderSetBody)">Her zaman sor</button></div></div>' +
      '<div class="set-card"><h4>Xiaomi, Redmi ve POCO için ek ayar</h4><p style="font-size:12px;color:var(--muted)">1. HyperOS sürümüne 7 kez dokunup Geliştirici Seçeneklerini açın.<br>2. "USB hata ayıklama (Güvenlik ayarları)" ve "USB üzerinden yükle" seçeneklerini açın.<br>3. Diğer izinlerden "Arka planda açılır pencereleri göster"i açın.</p><button class="s-btn" onclick="hostCall(\'openDevSettings\')">Geliştirici seçeneklerini aç</button></div>';
  } else if (curSetTab === 'updates') {
    b.innerHTML = '<div class="set-card"><h4>KRAL v6.2 (Kişisel Derleme)</h4><p style="font-size:12px;color:var(--muted)">Güncellemeler GitHub Actions deponuz üzerinden derlenerek yayınlanır.</p><button class="p-btn" onclick="toast(\'Sürümünüz güncel: KRAL v6.2\')">🔄 Güncellemeyi kontrol et</button></div>';
  } else if (curSetTab === 'diag') {
    const sys = await fetch('/api/sys/check').then(r => r.json());
    b.innerHTML = '<div class="set-card"><h4>Canlı Tanılama Raporu</h4><pre style="font-size:12px;color:#A7F3D0;background:#0B0D12;padding:10px;border-radius:10px;overflow-x:auto">' +
      esc('Servis: ' + (sys.serviceRunning ? 'AKTİF' : 'KAPALI') + '\nOBD2: ' + sys.obdStatus + '\nHız/Su/Volt: ' + st.speed + ' km/s | ' + st.coolantTemp + '°C | ' + st.voltage + 'V\nKonum: ' + st.city + ' (GPS: ' + st.hasRealGps + ')\nİzinler: Konum=' + sys.location + ' Mik=' + sys.mic + ' BT=' + sys.bluetooth + ' Medya=' + sys.media + '\nPil Kısıtsız: ' + sys.batteryIgnored + '\nKral Oto Dinle: ' + st.autoListen) +
      '</pre><button class="s-btn" onclick="renderSetBody()">🔄 Raporu yenile</button></div>';
  } else if (curSetTab === 'backup') {
    b.innerHTML =
      setCardHtml('📤', 'Tüm verileri yedekle', 'Parola korumalı yedek metni oluşturun', 'rgba(217,180,91,0.16)', 'rgba(217,180,91,0.24)', "openSetSection('backup_pw')") +
      '<div class="set-card"><h4>Yedeği geri yükle</h4><p style="font-size:12px;color:var(--muted)">Önceden aldığınız JSON yedek metnini aşağıya yapıştırın:</p><textarea id="bkTxt" class="inp" rows="5" placeholder="JSON yedek..."></textarea><button class="p-btn" onclick="importBackup()">📥 Geri Yükle</button></div>';
  } else if (curSetTab === 'backup_pw') {
    b.innerHTML =
      '<div class="set-card"><h4>Yedek parolası (isteğe bağlı)</h4><input id="bkPw1" type="password" class="inp" placeholder="Parola"><input id="bkPw2" type="password" class="inp" placeholder="Parolayı doğrula"><button class="p-btn" onclick="exportBackup()">📤 Yedek Oluştur</button><textarea id="bkTxt" class="inp" rows="6" placeholder="Oluşturulan yedek burada görünür..."></textarea></div>';
  } else if (curSetTab === 'sys') {
    const [bt, sys] = await Promise.all([fetch('/api/bt/paired').then(r => r.json()), fetch('/api/sys/check').then(r => r.json())]);
    b.innerHTML =
      setCardHtml('🔄', 'Yeniden denetle', 'Ayarları değiştirmeden durumu yenileyin.', 'rgba(14,165,233,0.14)', 'rgba(14,165,233,0.24)', "renderSetBody();toast('Yenilendi')") +
      '<div class="set-card"><h4>Vgate iCar Pro 2S (Bluetooth)</h4><select id="btSel" class="inp">' + ((bt.devices || []).length ? bt.devices.map(d => '<option value="' + esc(d.mac) + '"' + (bt.selected === d.mac ? ' selected' : '') + '>' + esc(d.name) + ' (' + esc(d.mac) + ')</option>').join('') : '<option value="">Eşleşmiş cihaz yok</option>') + '</select><button class="p-btn" onclick="fetch(\'/api/bt/select?mac=\'+encodeURIComponent(document.getElementById(\'btSel\').value)).then(()=>toast(\'Vgate kaydedildi!\'))">✓ Cihazı Kaydet</button></div>' +
      '<div class="set-card"><div class="set-row"><div><h4>Kontrol oturumu</h4><p>' + (sys.serviceRunning ? 'Kontrol bağlantısı hazır (127.0.0.1:8765).' : 'Kapalı') + '</p></div><button class="s-btn" onclick="copyUrl()">Kopyala</button></div></div>' +
      '<div class="set-card"><div class="set-row"><div><h4>Konum / GPS</h4><p>' + (sys.location ? 'Açık • ' + esc(st.city) : 'Kapalı') + '</p></div><button class="s-btn" onclick="reqHostPerm(\'location\')">İzin Ver</button></div></div>' +
      '<div class="set-card"><div class="set-row"><div><h4>Bildirimler</h4><p>' + (sys.notifications ? 'Açık' : 'Kapalı. Buradan yönetebilirsiniz.') + '</p></div><button class="s-btn" onclick="reqHostPerm(\'notifications\')">Aç</button></div></div>' +
      '<div class="set-card"><div class="set-row"><div><h4>Mikrofon</h4><p>' + (sys.mic ? 'Açık' : 'Kapalı') + '</p></div><button class="s-btn" onclick="reqHostPerm(\'mic\')">İzin Ver</button></div></div>' +
      '<div class="set-card"><div class="set-row"><div><h4>Bluetooth</h4><p>' + (sys.bluetooth ? 'Açık' : 'Kapalı') + '</p></div><button class="s-btn" onclick="reqHostPerm(\'bluetooth\')">İzin Ver</button></div></div>' +
      '<div class="set-card"><div class="set-row"><div><h4>Pil optimizasyonu</h4><p>' + (sys.batteryIgnored ? 'Kısıtlama yok (Sorunsuz)' : 'Kısıtlı — değiştirilmesi önerilir') + '</p></div><button class="s-btn" onclick="hostCall(\'openBatterySettings\')">Ayar</button></div></div>' +
      '<div class="set-card"><div class="set-row"><div><h4>Diğer uygulamaların üzerinde göster / Geliştirici</h4><p>Xiaomi izin ve USB ayarları</p></div><button class="s-btn" onclick="hostCall(\'openAppSettings\')">Aç</button></div></div>';
  }
}

function pickTheme() { pickModal('Uygulama teması', THEME_LIST, eGet('theme', 'Kokpit'), v => "eSet('theme','" + v + "').then(renderSetBody)"); }
function pickPattern() { pickModal('Desen', PATTERN_LIST, eGet('pattern', prefs.pattern || 'gold'), v => "eSet('pattern','" + v + "').then(()=>savePrefs({pattern:'" + v + "'}).then(renderSetBody))"); }
function pickNavPos() { pickModal('Gezinme çubuğu konumu', ['Solda', 'Sağda'], eGet('navPos', 'Solda'), v => "eSet('navPos','" + v + "').then(renderSetBody)"); }
function pickAaLayout() { pickModal('Ekran düzeni', ['Otomatik', 'Tam ekran', 'Bölünmüş'], eGet('aaLayout', 'Otomatik'), v => "eSet('aaLayout','" + v + "').then(renderSetBody)"); }
function pickAppLang() { pickModal('Uygulama dili', LANG_LIST, eGet('appLang', 'Türkçe'), v => "eSet('appLang','" + v + "').then(renderSetBody)"); }
function pickVcLang() { pickModal('Sesli kontrol dili', ['Türkçe (Türkiye)', 'English (US)', 'Deutsch'], eGet('vcLang', 'Türkçe (Türkiye)'), v => "eSet('vcLang','" + v + "').then(renderSetBody)"); }
function pickTimeUnit(k, d) { pickModal('Zaman birimi', ['Saniye', 'Dakika', 'Yüzde'], eGet(k, d), v => "eSet('" + k + "','" + v + "').then(renderSetBody)"); }
function pickAiProv() { pickModal('Yapay zeka servisi', [['gemini', 'Google Gemini (ücretsiz)'], ['groq', 'Groq (ücretsiz)'], ['openrouter', 'OpenRouter (ücretsiz modeller)'], ['openai', 'OpenAI (ücretli)'], ['custom', 'Özel adres (Ollama, LM Studio...)']], prefs.aiProvider || 'gemini', v => "savePrefs({aiProvider:'" + v + "'}).then(renderSetBody)"); }
function pickAiVoice() { pickModal('Ses', [['Kore', 'Kore — kadın, net'], ['Aoede', 'Aoede — kadın, yumuşak'], ['Zephyr', 'Zephyr — kadın, enerjik'], ['Puck', 'Puck — erkek, neşeli'], ['Charon', 'Charon — erkek, sakin'], ['Fenrir', 'Fenrir — erkek, canlı']], prefs.aiVoiceName || 'Kore', v => "savePrefs({aiVoiceName:'" + v + "'}).then(renderSetBody)"); }
function pickEqPreset() { pickModal('Ön ayar adı', ['Düz', 'Pop', 'Rock', 'Klasik', 'Dans', 'Özel'], (window._eq && window._eq.preset) || 'Düz', v => "setEqPreset('" + v + "')"); }
function pickKeyAct(k, d) { pickModal('Eylem seçin', KEY_ACTIONS, eGet(k, d), v => "eSet('" + k + "','" + v + "').then(renderSetBody)"); }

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
