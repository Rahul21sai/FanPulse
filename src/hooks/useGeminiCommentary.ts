/**
 * Custom Hook for Gemini Commentary with Auto-Refresh
 * Implements efficient polling with cleanup
 */

import { useState, useEffect, useRef } from 'react';
import { generateLiveCommentary } from '../services/geminiService';
import type { CommentaryResponse } from '../services/geminiService';

interface UseGeminiCommentaryProps {
  homeTeam: string;
  awayTeam: string;
  score: string;
  minute: number;
  sport: string;
  recentEvent?: string;
  isLive: boolean;
  refreshInterval?: number; // in milliseconds
}

export function useGeminiCommentary({
  homeTeam,
  awayTeam,
  score,
  minute,
  sport,
  recentEvent,
  isLive,
  refreshInterval = 60000, // 60 seconds default
}: UseGeminiCommentaryProps) {
  const [commentary, setCommentary] = useState<CommentaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const intervalRef = useRef<number | null>(null);

  const fetchCommentary = async () => {
    // Cancel previous request if still pending
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    setIsLoading(true);
    setError(null);

    try {
      const result = await generateLiveCommentary(
        homeTeam,
        awayTeam,
        score,
        minute,
        sport,
        recentEvent
      );
      
      setCommentary(result);
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Commentary fetch error:', err);
        setError('Failed to generate commentary');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    if (isLive) {
      fetchCommentary();
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [homeTeam, awayTeam, sport]); // Only re-fetch on team/sport change

  // Auto-refresh interval
  useEffect(() => {
    if (isLive && refreshInterval > 0) {
      intervalRef.current = setInterval(() => {
        fetchCommentary();
      }, refreshInterval);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [isLive, refreshInterval, score, minute, recentEvent]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    commentary,
    isLoading,
    error,
    refetch: fetchCommentary,
  };
}

// Made with Bob
