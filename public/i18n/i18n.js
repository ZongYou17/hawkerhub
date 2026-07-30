// Jeffy: applies TRANSLATIONS (see translations.js, must load before this
// file) to any element with a data-i18n="section.key" attribute.
// Persists the chosen language in localStorage so it carries across pages.
const LANG_KEY = 'hawkerLang';
const LANG_LABELS = { en: 'English', zh: '中文', ms: 'Bahasa Melayu', es: 'Español' };

function getCurrentLang() {
    return localStorage.getItem(LANG_KEY) || 'en';
}

function setCurrentLang(lang) {
    localStorage.setItem(LANG_KEY, lang);
    applyTranslations();
}

function lookupTranslation(lang, key) {
    const parts = key.split('.');
    let node = TRANSLATIONS[lang];
    for (const part of parts) {
        if (!node) return null;
        node = node[part];
    }
    return typeof node === 'string' ? node : null;
}

function applyTranslations() {
    const lang = getCurrentLang();
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        const translated = lookupTranslation(lang, key) || lookupTranslation('en', key);
        if (translated) {
            el.textContent = translated;
        }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        const translated = lookupTranslation(lang, key) || lookupTranslation('en', key);
        if (translated) {
            el.setAttribute('placeholder', translated);
        }
    });

    const switcher = document.getElementById('lang-switcher');
    if (switcher) switcher.value = lang;
}

function renderLangSwitcher(containerEl) {
    if (!containerEl || document.getElementById('lang-switcher')) return;

    const select = document.createElement('select');
    select.id = 'lang-switcher';
    select.className = 'lang-switcher';
    select.title = 'Language';

    Object.keys(LANG_LABELS).forEach(code => {
        const option = document.createElement('option');
        option.value = code;
        option.textContent = LANG_LABELS[code];
        select.appendChild(option);
    });

    select.value = getCurrentLang();
    select.addEventListener('change', (e) => setCurrentLang(e.target.value));

    containerEl.appendChild(select);
}

document.addEventListener('DOMContentLoaded', function () {
    // Auto-inject a switcher into the first <header> or <nav> found, unless
    // the page already has a #lang-switcher-slot to place it in deliberately
    const slot = document.getElementById('lang-switcher-slot') || document.querySelector('header, nav');
    renderLangSwitcher(slot);
    applyTranslations();
});
