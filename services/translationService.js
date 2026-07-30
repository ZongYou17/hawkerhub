// Jeffy: third-party API integration - MyMemory Translation API
// (https://mymemory.translated.net), a free, keyless translation service.
// This is invoked from the BACK-END (per assignment requirement), not
// called directly from the browser, so API usage stays server-side and
// could have caching/rate-limiting added later without touching the frontend.
//
// This exists specifically to cover what the static i18n dictionary can't:
// dynamic, database-sourced content (feedback comments, in this case) that
// can't be pre-translated by hand since it doesn't exist until a user writes it.

const LANG_CODE_MAP = {
    en: 'en',
    zh: 'zh-CN',
    ms: 'ms',
    es: 'es',
};

async function translateText(text, targetLang) {
    const mappedLang = LANG_CODE_MAP[targetLang];
    if (!mappedLang) {
        throw new Error(`Unsupported target language: ${targetLang}`);
    }
    if (mappedLang === 'en') {
        // Nothing to do - source content is already English
        return text;
    }

    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${mappedLang}`;

    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Translation API responded with ${response.status}`);
    }

    const data = await response.json();
    const translated = data?.responseData?.translatedText;

    if (!translated) {
        throw new Error('Translation API returned no result');
    }

    return translated;
}

module.exports = { translateText };
