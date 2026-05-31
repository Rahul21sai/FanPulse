/**
 * Google Translate API Service for FanPulse
 * Provides multilingual support for commentary and UI text
 */

import { API_ENDPOINTS, CACHE_TTL, LANGUAGES } from '../utils/constants';
import { cacheGet, cacheSet } from '../utils/sportsUtils';

const API_KEY = import.meta.env.VITE_TRANSLATE_API_KEY;

export interface TranslationResult {
  translatedText: string;
  detectedSourceLanguage?: string;
}

/**
 * Translate text to target language
 */
export async function translateText(
  text: string,
  targetLanguage: string,
  sourceLanguage: string = 'en'
): Promise<string> {
  if (!API_KEY) {
    console.warn('Google Translate API key not configured');
    return text; // Return original text if no API key
  }

  if (!text || text.trim().length === 0) {
    return text;
  }

  // If target is same as source, no translation needed
  if (targetLanguage === sourceLanguage) {
    return text;
  }

  // Check cache first
  const cacheKey = generateTranslationCacheKey(text, targetLanguage, sourceLanguage);
  const cached = cacheGet(cacheKey);
  if (cached) {
    return cached as string;
  }

  try {
    const response = await fetch(
      `${API_ENDPOINTS.TRANSLATE}?key=${API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          q: text,
          target: targetLanguage,
          source: sourceLanguage,
          format: 'text',
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Translation failed');
    }

    const data = await response.json();
    const translatedText = data.data.translations[0].translatedText;

    // Cache the translation
    cacheSet(cacheKey, translatedText, CACHE_TTL.TRANSLATION);

    return translatedText;
  } catch (error) {
    console.error('Translation error:', error);
    return text; // Return original text on error
  }
}

/**
 * Translate multiple texts in batch
 */
export async function translateBatch(
  texts: string[],
  targetLanguage: string,
  sourceLanguage: string = 'en'
): Promise<string[]> {
  if (!API_KEY) {
    return texts;
  }

  if (targetLanguage === sourceLanguage) {
    return texts;
  }

  try {
    const response = await fetch(
      `${API_ENDPOINTS.TRANSLATE}?key=${API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          q: texts,
          target: targetLanguage,
          source: sourceLanguage,
          format: 'text',
        }),
      }
    );

    if (!response.ok) {
      throw new Error('Batch translation failed');
    }

    const data = await response.json();
    return data.data.translations.map((t: any) => t.translatedText);
  } catch (error) {
    console.error('Batch translation error:', error);
    return texts;
  }
}

/**
 * Detect language of text
 */
export async function detectLanguage(text: string): Promise<string> {
  if (!API_KEY) {
    return 'en';
  }

  try {
    const response = await fetch(
      `${API_ENDPOINTS.TRANSLATE}/detect?key=${API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          q: text,
        }),
      }
    );

    if (!response.ok) {
      throw new Error('Language detection failed');
    }

    const data = await response.json();
    return data.data.detections[0][0].language;
  } catch (error) {
    console.error('Language detection error:', error);
    return 'en';
  }
}

/**
 * Get language name from code
 */
export function getLanguageName(code: string): string {
  const language = LANGUAGES.find(lang => lang.code === code);
  return language ? language.name : code.toUpperCase();
}

/**
 * Check if language is RTL (Right-to-Left)
 */
export function isRTLLanguage(code: string): boolean {
  const language = LANGUAGES.find(lang => lang.code === code);
  return (language as any)?.rtl === true;
}

/**
 * Get supported languages list
 */
export function getSupportedLanguages() {
  return LANGUAGES.map(lang => ({
    code: lang.code,
    name: lang.name,
    rtl: (lang as any).rtl || false,
  }));
}

/**
 * Generate cache key for translation
 */
function generateTranslationCacheKey(
  text: string,
  targetLang: string,
  sourceLang: string
): string {
  // Create a simple hash of the text
  let hash = 0;
  const combined = `${text}_${sourceLang}_${targetLang}`;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return `trans_${Math.abs(hash)}`;
}

/**
 * Format text for translation (remove extra spaces, trim)
 */
export function formatTextForTranslation(text: string): string {
  return text
    .trim()
    .replace(/\s+/g, ' ') // Replace multiple spaces with single space
    .replace(/\n+/g, '\n'); // Replace multiple newlines with single newline
}

/**
 * Check if translation is available
 */
export function isTranslationAvailable(): boolean {
  return !!API_KEY;
}

// Made with Bob
