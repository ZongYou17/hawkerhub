const translationService = require("../services/translationService");

// POST /translate  body: { text, targetLang }
// Used by the Feedback page to translate comments on demand, since those
// are dynamic/user-submitted and can't live in the static i18n dictionary.
async function translate(req, res) {
    try {
        const { text, targetLang } = req.body;

        if (!text || typeof text !== "string" || text.trim().length === 0) {
            return res.status(400).json({ success: false, message: "text is required" });
        }
        if (!targetLang || typeof targetLang !== "string") {
            return res.status(400).json({ success: false, message: "targetLang is required" });
        }
        if (text.length > 500) {
            return res.status(400).json({ success: false, message: "text must be 500 characters or fewer" });
        }

        const translatedText = await translationService.translateText(text, targetLang);
        res.status(200).json({ success: true, data: { translatedText } });
    } catch (err) {
        console.error("Translation error:", err);
        res.status(502).json({ success: false, message: "Translation service unavailable, please try again later" });
    }
}

module.exports = { translate };
