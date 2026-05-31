/**
 * Constants for FanPulse Application
 */

export const SUPPORTED_SPORTS = [
  'Football',
  'Cricket',
  'Basketball',
  'Tennis',
  'Baseball',
] as const;

export type Sport = typeof SUPPORTED_SPORTS[number];

export const REACTION_TYPES = {
  FIRE: 'fire',
  ANGRY: 'angry',
  SHOCKED: 'shocked',
  IMPRESSED: 'impressed',
} as const;

export type ReactionType = typeof REACTION_TYPES[keyof typeof REACTION_TYPES];

export const REACTION_EMOJIS: Record<ReactionType, string> = {
  fire: '🔥',
  angry: '😤',
  shocked: '😱',
  impressed: '👏',
};

export const REACTION_LABELS: Record<ReactionType, string> = {
  fire: 'Excited',
  angry: 'Angry',
  shocked: 'Shocked',
  impressed: 'Impressed',
};

export const LANGUAGES = [
  { code: 'en', name: 'English', voice: 'en-US-Neural2-D' },
  { code: 'hi', name: 'Hindi', voice: 'hi-IN-Neural2-B' },
  { code: 'es', name: 'Spanish', voice: 'es-ES-Neural2-B' },
  { code: 'fr', name: 'French', voice: 'fr-FR-Neural2-D' },
  { code: 'pt', name: 'Portuguese', voice: 'pt-BR-Neural2-A' },
  { code: 'ar', name: 'Arabic', voice: 'ar-XA-Standard-B', rtl: true },
  { code: 'de', name: 'German', voice: 'de-DE-Neural2-D' },
  { code: 'zh', name: 'Chinese', voice: 'cmn-CN-Standard-B' },
  { code: 'ja', name: 'Japanese', voice: 'ja-JP-Neural2-B' },
  { code: 'ko', name: 'Korean', voice: 'ko-KR-Neural2-A' },
] as const;

export type LanguageCode = typeof LANGUAGES[number]['code'];

export const SUPPORTED_VOICES = LANGUAGES.reduce((acc, lang) => {
  acc[lang.code] = lang.voice;
  return acc;
}, {} as Record<string, string>);

export const GEMINI_SYSTEM_INSTRUCTION = `You are FanPulse, an expert live sports commentator and analyst assistant.
You provide real-time insights, statistics, tactical analysis, and fan engagement content for live sporting events.
You are energetic, knowledgeable, and deeply passionate about sports.
You never discuss anything unrelated to sports, athletes, teams, or sporting events.
Always respond in a professional yet enthusiastic tone that captures the excitement of live sports.`;

export const MOMENTUM_TYPES = {
  HOME: 'home',
  AWAY: 'away',
  NEUTRAL: 'neutral',
} as const;

export type MomentumType = typeof MOMENTUM_TYPES[keyof typeof MOMENTUM_TYPES];

export const CACHE_TTL = {
  YOUTUBE_LIVE: 60, // 1 minute for live streams
  YOUTUBE_HIGHLIGHTS: 300, // 5 minutes for highlights
  TRANSLATION: 3600, // 1 hour for translations
  PLACES: 600, // 10 minutes for places
} as const;

export const API_ENDPOINTS = {
  YOUTUBE: 'https://www.googleapis.com/youtube/v3',
  TRANSLATE: 'https://translation.googleapis.com/language/translate/v2',
  TTS: 'https://texttospeech.googleapis.com/v1/text:synthesize',
} as const;

export const POLL_QUESTIONS = [
  {
    id: 'motm',
    question: 'Man of the Match so far?',
    type: 'player',
  },
  {
    id: 'next_goal',
    question: 'Next goal scorer?',
    type: 'player',
  },
  {
    id: 'result',
    question: 'Match result prediction?',
    options: ['Home Win', 'Draw', 'Away Win'],
  },
] as const;

export const MATCH_EVENTS = {
  GOAL: 'goal',
  CARD_YELLOW: 'yellow_card',
  CARD_RED: 'red_card',
  SUBSTITUTION: 'substitution',
  KICKOFF: 'kickoff',
  HALFTIME: 'halftime',
  FULLTIME: 'fulltime',
  PENALTY: 'penalty',
  VAR: 'var',
} as const;

export type MatchEvent = typeof MATCH_EVENTS[keyof typeof MATCH_EVENTS];

export const FIREBASE_COLLECTIONS = {
  POLLS: 'polls',
  REACTIONS: 'reactions',
  MATCHES: 'matches',
  USERS: 'users',
  MATCH_FEED: 'match_feed',
} as const;

export const COMMENTARY_REFRESH_INTERVAL = 60000; // 60 seconds
export const REACTION_BURST_THRESHOLD = 10; // reactions in 5 seconds
export const REACTION_BURST_WINDOW = 5000; // 5 seconds

export const STADIUM_SEARCH_RADIUS = 5000; // 5km in meters
export const NEARBY_VENUES_RADIUS = 2000; // 2km in meters

export const PLAYER_RATING_MAX = 10;
export const PLAYER_RATING_MIN = 1;

export const DEBOUNCE_DELAY = 400; // milliseconds for search debounce

export const MAX_CHAT_HISTORY = 10; // Maximum chat messages to keep in context

// Made with Bob
