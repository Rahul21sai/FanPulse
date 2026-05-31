/**
 * Sports Utility Functions for FanPulse
 * All pure functions for validation, formatting, and data processing
 */

const SUPPORTED_SPORTS = ['Football', 'Cricket', 'Basketball', 'Tennis', 'Baseball'];

/**
 * Validates match input parameters
 */
export function validateMatchInput(homeTeam: string, awayTeam: string, sport: string): boolean {
  if (!homeTeam || !awayTeam || homeTeam.trim() === '' || awayTeam.trim() === '') {
    return false;
  }
  if (homeTeam.trim() === awayTeam.trim()) {
    return false;
  }
  if (!SUPPORTED_SPORTS.includes(sport)) {
    return false;
  }
  return true;
}

/**
 * Validates score values
 */
export function validateScore(homeScore: number, awayScore: number): boolean {
  if (homeScore < 0 || awayScore < 0) {
    return false;
  }
  if (!Number.isInteger(homeScore) || !Number.isInteger(awayScore)) {
    return false;
  }
  return true;
}

/**
 * Builds commentary prompt for Gemini API
 */
export function buildCommentaryPrompt(
  homeTeam: string,
  awayTeam: string,
  score: string,
  minute: number,
  sport: string,
  recentEvent?: string
): string {
  const eventText = recentEvent ? ` Recent event: ${recentEvent}.` : '';
  return `You are providing live sports commentary for a ${sport} match between ${homeTeam} and ${awayTeam}. 
Current score: ${score}. Match minute: ${minute}.${eventText}
Provide energetic commentary, tactical insight, momentum analysis, key moments, and prediction.
Return your response as JSON with this exact structure:
{
  "commentary": "string",
  "tacticalInsight": "string",
  "momentum": "home" | "away" | "neutral",
  "keyMoments": ["string"],
  "prediction": "string"
}`;
}

/**
 * Parses Gemini API response
 */
export function parseGeminiResponse(response: string): {
  commentary: string;
  tacticalInsight: string;
  momentum: 'home' | 'away' | 'neutral';
  keyMoments: string[];
  prediction: string;
} {
  try {
    const parsed = JSON.parse(response);
    return {
      commentary: parsed.commentary || '',
      tacticalInsight: parsed.tacticalInsight || '',
      momentum: parsed.momentum || 'neutral',
      keyMoments: parsed.keyMoments || [],
      prediction: parsed.prediction || '',
    };
  } catch (error) {
    throw new Error('Invalid JSON response from Gemini API');
  }
}

/**
 * Calculates momentum score for visualization
 */
export function calculateMomentumScore(momentum: 'home' | 'away' | 'neutral'): number {
  switch (momentum) {
    case 'home':
      return 1;
    case 'away':
      return -1;
    case 'neutral':
      return 0;
    default:
      return 0;
  }
}

/**
 * Formats match time for display
 */
export function formatMatchTime(minutes: number): string {
  return `${minutes}'`;
}

/**
 * Formats view count for display (1M, 1.5K, etc.)
 */
export function formatViewCount(count: number): string {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1).replace('.0', '')}M`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace('.0', '')}K`;
  }
  return count.toString();
}

/**
 * Truncates title to specified length
 */
export function truncateTitle(title: string, maxLength: number = 60): string {
  if (title.length <= maxLength) {
    return title;
  }
  return title.substring(0, maxLength - 3) + '...';
}

/**
 * Sanitizes user input to prevent XSS
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]*>/g, '')
    .trim();
}

/**
 * Cache get with TTL check
 */
export function cacheGet(key: string): any | null {
  try {
    const item = sessionStorage.getItem(key);
    if (!item) return null;
    
    const parsed = JSON.parse(item);
    const now = Date.now();
    
    if (parsed.expiry && now > parsed.expiry) {
      sessionStorage.removeItem(key);
      return null;
    }
    
    return parsed.value;
  } catch {
    return null;
  }
}

/**
 * Cache set with TTL (in seconds)
 */
export function cacheSet(key: string, value: any, ttlSeconds: number): void {
  try {
    const item = {
      value,
      expiry: Date.now() + ttlSeconds * 1000,
    };
    sessionStorage.setItem(key, JSON.stringify(item));
  } catch (error) {
    console.warn('Failed to set cache:', error);
  }
}

/**
 * Calculates poll percentage
 */
export function calculatePollPercentage(votes: number, totalVotes: number): number {
  if (totalVotes === 0) return 0;
  return Math.round((votes / totalVotes) * 1000) / 10;
}

/**
 * Detects if a video is a live stream
 */
export function detectLiveStream(video: {
  title: string;
  liveBroadcastContent?: string;
}): boolean {
  const hasLiveInTitle = /\blive\b/i.test(video.title);
  const isLiveBroadcast = video.liveBroadcastContent === 'live';
  return hasLiveInTitle || isLiveBroadcast;
}

/**
 * Filters venues that are open and have good ratings
 */
export function filterOpenVenues(
  venues: Array<{ name: string; isOpen: boolean; rating: number }>
): Array<{ name: string; isOpen: boolean; rating: number }> {
  return venues.filter((venue) => venue.isOpen && venue.rating >= 4.0);
}

// Made with Bob
