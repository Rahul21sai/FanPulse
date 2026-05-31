/**
 * Google Cloud Text-to-Speech Service for FanPulse
 * Converts AI commentary to audio narration
 */

import { API_ENDPOINTS, SUPPORTED_VOICES } from '../utils/constants';

const API_KEY = import.meta.env.VITE_TTS_API_KEY;

export interface TTSVoice {
  languageCode: string;
  name: string;
  ssmlGender: 'MALE' | 'FEMALE' | 'NEUTRAL';
}

export interface TTSRequest {
  text: string;
  languageCode: string;
  voiceName?: string;
}

export interface TTSResponse {
  audioContent: string; // base64 encoded audio
  audioUrl: string; // blob URL for playback
}

/**
 * Convert text to speech using Google Cloud TTS
 */
export async function synthesizeSpeech(
  text: string,
  languageCode: string = 'en-US'
): Promise<TTSResponse> {
  if (!API_KEY) {
    throw new Error('Google Cloud TTS API key not configured');
  }

  if (!text || text.trim().length === 0) {
    throw new Error('Text cannot be empty');
  }

  // Get appropriate voice for language
  const voice = getVoiceForLanguage(languageCode);

  const requestBody = {
    input: { text: text.substring(0, 5000) }, // TTS limit is 5000 chars
    voice: {
      languageCode: voice.languageCode,
      name: voice.name,
      ssmlGender: voice.ssmlGender,
    },
    audioConfig: {
      audioEncoding: 'MP3',
      speakingRate: 1.0,
      pitch: 0.0,
      volumeGainDb: 0.0,
    },
  };

  try {
    const response = await fetch(
      `${API_ENDPOINTS.TTS}?key=${API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'TTS request failed');
    }

    const data = await response.json();
    const audioContent = data.audioContent;

    // Convert base64 to blob URL for playback
    const audioBlob = base64ToBlob(audioContent, 'audio/mp3');
    const audioUrl = URL.createObjectURL(audioBlob);

    return {
      audioContent,
      audioUrl,
    };
  } catch (error) {
    console.error('TTS synthesis error:', error);
    throw error;
  }
}

/**
 * Get appropriate voice for language code
 */
function getVoiceForLanguage(languageCode: string): TTSVoice {
  const voiceName = SUPPORTED_VOICES[languageCode] || SUPPORTED_VOICES['en'];
  
  // Parse voice name to extract language code
  const langCode = voiceName.split('-').slice(0, 2).join('-');
  
  return {
    languageCode: langCode,
    name: voiceName,
    ssmlGender: 'NEUTRAL',
  };
}

/**
 * Convert base64 audio to Blob
 */
function base64ToBlob(base64: string, mimeType: string): Blob {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);

  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }

  const byteArray = new Uint8Array(byteNumbers);
  return new Blob([byteArray], { type: mimeType });
}

/**
 * Cleanup blob URL to prevent memory leaks
 */
export function revokeTTSAudioUrl(url: string): void {
  if (url && url.startsWith('blob:')) {
    URL.revokeObjectURL(url);
  }
}

/**
 * Generate audio hash for caching
 */
export function generateAudioHash(text: string, languageCode: string): string {
  // Simple hash for cache key
  const combined = `${text}_${languageCode}`;
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  return `tts_${Math.abs(hash)}`;
  }
  return `tts_${Math.abs(hash)}`;
}

/**
 * Check if browser supports audio playback
 */
export function isAudioSupported(): boolean {
  return typeof Audio !== 'undefined';
}

// Made with Bob
