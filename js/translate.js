// CaterEase — Translation Helper
// Uses free MyMemory API for English→Hindi translation
// Falls back gracefully if offline

/**
 * Translate text from English to Hindi.
 * @param {string} text - English text to translate
 * @returns {Promise<string>} - Hindi translation or original text on failure
 */
export async function translateToHindi(text) {
  if (!text || !text.trim()) return '';
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|hi`;
    const res = await fetch(url);
    if (!res.ok) return text;
    const data = await res.json();
    if (data.responseStatus === 200 && data.responseData?.translatedText) {
      return data.responseData.translatedText;
    }
    return text;
  } catch (e) {
    // Offline or API error — return original
    return text;
  }
}
