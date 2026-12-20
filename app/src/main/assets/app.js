// ==========================================================
// KRAL OTOKOKPİT ÇEKİRDEK UYGULAMA MOTORU
// ==========================================================

// 1. URL İstemci Modunu Kontrol Et (Telefon vs. Android Auto)
(function initClientMode() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("client") === "phone") {
        document.body.classList.add("client-phone");
    }
})();

// 2. Sekme Değiştirme Fonksiyonu
function switchTab(tabIndex) {
    const screens = document.querySelectorAll('.screen-view');
    screens.forEach(screen => {
        if (screen.getAttribute('data-tab-id') === String(tabIndex)) {
            screen.classList.add('active');
        } else {
            screen.classList.remove('active');
        }
    });

    if (tabIndex === 1) {
        setGaugeSlide(0); // Kadran açıldığında 1. sayfadan başla
    }
}

// 3. Kadran İki Sayfalı Slider ve Dokunmatik Sola/Sağa Swipe Motoru
let currentGaugeSlide = 0; // 0: MolaDrive, 1: Analog Spor Kadran
let touchStartX = 0;
let touchStartY = 0;

function setGaugeSlide(slideIdx) {
    currentGaugeSlide = slideIdx === 1 ? 1 : 0;
    const track = document.getElementById('gauge-slider-track');
    const dot0 = document.getElementById('g-dot-0');
    const dot1 = document.getElementById('g-dot-1');

    if (track) {
        track.style.transform = `translateX(-${currentGaugeSlide * 50}%)`;
    }

    if (dot0 && dot1) {
        if (currentGaugeSlide === 0) {
            dot0.classList.add('active');
            dot1.classList.remove('active');
        } else {
            dot0.classList.remove('active');
            dot1.classList.add('active');
        }
    }
}

function initGaugeSwipeEngine() {
    const container = document.getElementById('gauge-slider-container');
    if (!container) return;

    container.addEventListener('touchstart', function(e) {
        touchStartX = e.changedTouches[0].clientX;
        touchStartY = e.changedTouches[0].clientY;
    }, { passive: true });

    container.addEventListener('touchend', function(e) {
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;

        const diffX = touchStartX - touchEndX;
        const diffY = touchStartY - touchEndY;

        // Yatay kaydırma dikeyden belirginse ve en az 35px çekildiyse
        if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 35) {
            if (diffX > 0) {
                // Sola çekildi -> 2. Sayfa: Spor Kadran
                setGaugeSlide(1);
            } else {
                // Sağa çekildi -> 1. Sayfa: MolaDrive
                setGaugeSlide(0);
            }
        }
    }, { passive: true });
}

// 4. Canlı Hız ve İbre Güncelleme Motoru (Tüm Kadranları Senkronize Eder)
function updateSpeedValues(speedKmh) {
    const speed = Math.max(0, Math.min(260, Number(speedKmh) || 0));
    const rounded = Math.round(speed);

    // MolaDrive Sayı
    const molaNum = document.getElementById('mola-speed-number');
    if (molaNum) molaNum.textContent = rounded;

    // Üst Köşe Spor Kadran İbresi (Android Auto)
    const cornerNeedle = document.getElementById('corner-needle-group');
    const cornerText = document.getElementById('corner-speed-text');
    if (cornerText) cornerText.textContent = rounded;
    if (cornerNeedle) {
        const cornerAngle = -130 + (speed / 260) * 260;
        cornerNeedle.style.transform = `rotate(${cornerAngle}deg)`;
    }

    // 2. Sayfa 0-260 Tam Spor Kadran İbresi
    const fullNeedle = document.getElementById('full-needle-group');
    const fullText = document.getElementById('full-sports-speed-num');
    if (fullText) fullText.textContent = rounded;
    if (fullNeedle) {
        const fullAngle = -130 + (speed / 260) * 260;
        fullNeedle.style.transform = `rotate(${fullAngle}deg)`;
    }
}

// 5. Yerel BridgeService Veri Sorgulama Döngüsü (Telemetri & Medya)
function startStatusPolling() {
    setInterval(async () => {
        try {
            const res = await fetch('http://127.0.0.1:8765/api/status');
            if (!res.ok) return;
            const data = await res.json();

            // Hız ve Kadran
            if (data.speed !== undefined) updateSpeedValues(data.speed);

            // Hava Durumu ve Şehir
            if (data.temp) document.getElementById('weather-temp').textContent = `${data.temp}°C`;
            if (data.city) document.getElementById('weather-city').textContent = data.city;

            // Medya Başlığı
            const titleEl = document.getElementById('media-title');
            const subEl = document.getElementById('media-sub');
            const gTitle = document.getElementById('gauge-media-title');
            const gSub = document.getElementById('gauge-media-sub');

            const mName = data.radioName || data.mediaTitle || 'Medya seçilmedi';
            const mSub = data.mediaSub || 'Canlı yayın veya müzik';

            if (titleEl) titleEl.textContent = mName;
            if (subEl) subEl.textContent = mSub;
            if (gTitle) gTitle.textContent = mName;
            if (gSub) gSub.textContent = mSub;

            // Asistan Durumu
            const aiStatus = document.getElementById('gauge-ai-status');
            if (aiStatus && data.voiceReply) aiStatus.textContent = data.voiceReply;

            // Motor Durumu
            const engineBadge = document.getElementById('gauge-engine-badge');
            if (engineBadge) {
                if (data.rpm > 300) {
                    engineBadge.textContent = `${data.rpm} RPM`;
                    engineBadge.className = 'badge-engine badge-on';
                } else {
                    engineBadge.textContent = 'Motor Kapalı';
                    engineBadge.className = 'badge-engine badge-off';
                }
            }

            // Getz OBD Sensörleri
            if (data.map) document.getElementById('gauge-map-val').textContent = `${data.map} bar`;
            if (data.rail) document.getElementById('gauge-rail-val').textContent = `${data.rail} bar`;
            if (data.coolant) document.getElementById('gauge-coolant-val').textContent = `${data.coolant} °C`;

        } catch (_) {}
    }, 500);
}

// Medya Komutu Gönder
function sendMediaCmd(action) {
    fetch(`http://127.0.0.1:8765/api/media?cmd=${action}`).catch(() => {});
}

// Yolculuk İstatistiklerini Sıfırla
function resetTripStats() {
    document.getElementById('trip-time').textContent = '0 dk';
    document.getElementById('trip-distance').textContent = '0.00 km';
    document.getElementById('trip-avg-speed').textContent = '0 km/s';
}

// Canlı Saat
function updateLiveClock() {
    const now = new Date();
    const str = now.toTimeString().substring(0, 5);
    const clockEl = document.getElementById('gauge-live-clock');
    if (clockEl) clockEl.textContent = str;
}

// Fiziksel Geri Tuşu Köprüsü
window.handlePhysicalBack = function() {
    const activeScreen = document.querySelector('.screen-view.active');
    if (activeScreen && activeScreen.getAttribute('data-tab-id') !== "0") {
        switchTab(0);
    }
};

// Başlatıcı
document.addEventListener('DOMContentLoaded', () => {
    initGaugeSwipeEngine();
    startStatusPolling();
    setInterval(updateLiveClock, 1000);
    updateLiveClock();
});
