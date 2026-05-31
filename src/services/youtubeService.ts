/**
 * YouTube Data API Service for FanPulse
 * Handles live stream and highlight video searches
 */

import { API_ENDPOINTS, CACHE_TTL } from '../utils/constants';
import { cacheGet, cacheSet, detectLiveStream, truncateTitle } from '../utils/sportsUtils';

const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

export interface YouTubeVideo {
  id: string;
  title: string;
  channelTitle: string;
  thumbnail: string;
  viewCount: number;
  isLive: boolean;
  publishedAt: string;
  description: string;
}

/**
 * Search for live sports streams
 */
export async function searchLiveStreams(
  team1: string,
  team2: string,
  sport: string
): Promise<YouTubeVideo[]> {
  if (!API_KEY) {
    console.warn('YouTube API key not configured');
    return [];
  }

  const cacheKey = `yt_live_${team1}_${team2}_${sport}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  try {
    const query = `${team1} vs ${team2} ${sport} live`;
    const url = new URL(`${API_ENDPOINTS.YOUTUBE}/search`);
    url.searchParams.append('part', 'snippet');
    url.searchParams.append('q', query);
    url.searchParams.append('type', 'video');
    url.searchParams.append('eventType', 'live');
    url.searchParams.append('maxResults', '6');
    url.searchParams.append('key', API_KEY);

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`YouTube API error: ${response.status}`);
    }

    const data = await response.json();
    const videos = await Promise.all(
      data.items.map(async (item: any) => {
        const videoId = item.id.videoId;
        const stats = await getVideoStatistics(videoId);
        
        return {
          id: videoId,
          title: truncateTitle(item.snippet.title),
          channelTitle: item.snippet.channelTitle,
          thumbnail: item.snippet.thumbnails.medium.url,
          viewCount: stats.viewCount,
          isLive: detectLiveStream({
            title: item.snippet.title,
            liveBroadcastContent: item.snippet.liveBroadcastContent,
          }),
          publishedAt: item.snippet.publishedAt,
          description: item.snippet.description,
        };
      })
    );

    cacheSet(cacheKey, videos, CACHE_TTL.YOUTUBE_LIVE);
    return videos;
  } catch (error) {
    console.error('Error searching live streams:', error);
    return [];
  }
}

/**
 * Search for highlight videos
 */
export async function searchHighlights(
  team: string,
  sport: string,
  year?: number
): Promise<YouTubeVideo[]> {
  if (!API_KEY) {
    console.warn('YouTube API key not configured');
    return [];
  }

  const yearStr = year || new Date().getFullYear();
  const cacheKey = `yt_highlights_${team}_${sport}_${yearStr}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  try {
    const query = `${team} ${sport} highlights ${yearStr}`;
    const url = new URL(`${API_ENDPOINTS.YOUTUBE}/search`);
    url.searchParams.append('part', 'snippet');
    url.searchParams.append('q', query);
    url.searchParams.append('type', 'video');
    url.searchParams.append('order', 'viewCount');
    url.searchParams.append('maxResults', '6');
    url.searchParams.append('key', API_KEY);

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`YouTube API error: ${response.status}`);
    }

    const data = await response.json();
    const videos = await Promise.all(
      data.items.map(async (item: any) => {
        const videoId = item.id.videoId;
        const stats = await getVideoStatistics(videoId);
        
        return {
          id: videoId,
          title: truncateTitle(item.snippet.title),
          channelTitle: item.snippet.channelTitle,
          thumbnail: item.snippet.thumbnails.medium.url,
          viewCount: stats.viewCount,
          isLive: false,
          publishedAt: item.snippet.publishedAt,
          description: item.snippet.description,
        };
      })
    );

    cacheSet(cacheKey, videos, CACHE_TTL.YOUTUBE_HIGHLIGHTS);
    return videos;
  } catch (error) {
    console.error('Error searching highlights:', error);
    return [];
  }
}

/**
 * Get video statistics
 */
async function getVideoStatistics(videoId: string): Promise<{
  viewCount: number;
  likeCount: number;
  commentCount: number;
}> {
  if (!API_KEY) {
    return { viewCount: 0, likeCount: 0, commentCount: 0 };
  }

  try {
    const url = new URL(`${API_ENDPOINTS.YOUTUBE}/videos`);
    url.searchParams.append('part', 'statistics');
    url.searchParams.append('id', videoId);
    url.searchParams.append('key', API_KEY);

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`YouTube API error: ${response.status}`);
    }

    const data = await response.json();
    if (data.items && data.items.length > 0) {
      const stats = data.items[0].statistics;
      return {
        viewCount: parseInt(stats.viewCount || '0'),
        likeCount: parseInt(stats.likeCount || '0'),
        commentCount: parseInt(stats.commentCount || '0'),
      };
    }

    return { viewCount: 0, likeCount: 0, commentCount: 0 };
  } catch (error) {
    console.error('Error getting video statistics:', error);
    return { viewCount: 0, likeCount: 0, commentCount: 0 };
  }
}

/**
 * Search for match-related videos (combined live + highlights)
 */
export async function searchMatchVideos(
  team1: string,
  team2: string,
  sport: string
): Promise<{
  liveStreams: YouTubeVideo[];
  highlights: YouTubeVideo[];
}> {
  const [liveStreams, highlights] = await Promise.all([
    searchLiveStreams(team1, team2, sport),
    searchHighlights(team1, sport),
  ]);

  return { liveStreams, highlights };
}

/**
 * Check if YouTube API is configured
 */
export function isYouTubeConfigured(): boolean {
  return !!API_KEY;
}

// Made with Bob
