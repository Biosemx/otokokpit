// KRAL Evrensel Sekme ve Kart Geçiş Motoru
function switchTab(tabIndex) {
    console.log("KRAL Sekme Değiştiriliyor:", tabIndex);
    
    // Tüm ana sekmeleri/katmanları bul
    const tabs = document.querySelectorAll('.tab-content, .screen-view, [data-tab-content]');
    tabs.forEach((el, idx) => {
        if (idx === tabIndex || el.getAttribute('data-tab-id') === String(tabIndex)) {
            el.style.display = 'block';
            el.classList.add('active');
        } else {
            el.style.display = 'none';
            el.classList.remove('active');
        }
    });

    // Alt dock veya navigasyon aktiflik göstergesi
    const navItems = document.querySelectorAll('.nav-btn, .dock-btn');
    navItems.forEach((btn, idx) => {
        if (idx === tabIndex) btn.classList.add('active');
        else btn.classList.remove('active');
    });

    // Sekmeye özel veri tazeleme
    if (tabIndex === 1 && window.refreshObd) window.refreshObd();
    if (tabIndex === 2 && window.loadRadioStations) window.loadRadioStations();
    if (tabIndex === 4 && window.renderSettings) window.renderSettings();
}

// Kartların ve butonların tıklama olaylarını DOM yüklendiğinde garantiye al
document.addEventListener("DOMContentLoaded", function() {
    // 1. Getz Kartı (OBD Telemetri - Sekme 1)
    const btnGetz = document.getElementById("card-getz") || document.querySelector('[data-action="getz"]');
    if (btnGetz) {
        btnGetz.onclick = function(e) { e.preventDefault(); switchTab(1); };
    }

    // 2. Radyo Kartı (Sekme 2)
    const btnRadio = document.getElementById("card-radio") || document.querySelector('[data-action="radio"]');
    if (btnRadio) {
        btnRadio.onclick = function(e) { e.preventDefault(); switchTab(2); };
    }

    // 3. Ayarlar Butonu / Kartı (Sekme 4)
    const btnSettings = document.getElementById("btn-settings") || document.getElementById("card-settings") || document.querySelector('[data-action="settings"]');
    if (btnSettings) {
        btnSettings.onclick = function(e) { 
            e.preventDefault(); 
            if (typeof openSettingsScreen === "function") openSettingsScreen();
            else switchTab(4); 
        };
    }
});

// Fiziksel geri tuşuna basıldığında ana ekrana dönme köprüsü
window.handlePhysicalBack = function() {
    const activeTab = document.querySelector('.tab-content.active, .screen-view.active');
    if (activeTab && activeTab.getAttribute('data-tab-id') !== "0") {
        switchTab(0); // Ana kokpite dön
    }
};
