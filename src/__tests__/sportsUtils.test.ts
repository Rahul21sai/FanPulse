import { describe, it, expect } from 'vitest'
import {
  validateMatchInput,
  validateScore,
  buildCommentaryPrompt,
  parseGeminiResponse,
  calculateMomentumScore,
  formatMatchTime,
  formatViewCount,
  sanitizeInput,
  cacheGet,
  cacheSet,
  calculatePollPercentage,
  detectLiveStream,
  filterOpenVenues
} from '../utils/sportsUtils'

describe('Match Input Validation', () => {
  it('rejects empty team names', () => {
    expect(validateMatchInput('', 'Barcelona', 'Football')).toBe(false)
  })
  it('rejects same team for both home and away', () => {
    expect(validateMatchInput('Real Madrid', 'Real Madrid', 'Football')).toBe(false)
  })
  it('accepts valid match input', () => {
    expect(validateMatchInput('Real Madrid', 'Barcelona', 'Football')).toBe(true)
  })
  it('rejects unsupported sport', () => {
    expect(validateMatchInput('Team A', 'Team B', 'Underwater Hockey')).toBe(false)
  })
})

describe('Score Validation', () => {
  it('rejects negative scores', () => {
    expect(validateScore(-1, 2)).toBe(false)
  })
  it('rejects non-integer scores', () => {
    expect(validateScore(1.5, 2)).toBe(false)
  })
  it('accepts valid scores', () => {
    expect(validateScore(2, 1)).toBe(true)
    expect(validateScore(0, 0)).toBe(true)
  })
})

describe('Commentary Prompt Builder', () => {
  it('includes both team names', () => {
    const p = buildCommentaryPrompt('Real Madrid', 'Barcelona', '2-1', 67, 'Football')
    expect(p).toContain('Real Madrid')
    expect(p).toContain('Barcelona')
  })
  it('includes current score', () => {
    const p = buildCommentaryPrompt('Real Madrid', 'Barcelona', '2-1', 67, 'Football')
    expect(p).toContain('2-1')
  })
  it('includes match minute', () => {
    const p = buildCommentaryPrompt('Real Madrid', 'Barcelona', '2-1', 67, 'Football')
    expect(p).toContain('67')
  })
  it('requests JSON format in prompt', () => {
    const p = buildCommentaryPrompt('Team A', 'Team B', '0-0', 1, 'Cricket')
    expect(p.toLowerCase()).toContain('json')
  })
})

describe('Gemini Response Parser', () => {
  it('parses valid commentary response', () => {
    const mock = JSON.stringify({
      commentary: 'What a match!',
      tacticalInsight: 'High press working',
      momentum: 'home',
      keyMoments: ['Goal at 23min'],
      prediction: 'Home win likely'
    })
    const result = parseGeminiResponse(mock)
    expect(result.commentary).toBe('What a match!')
    expect(result.momentum).toBe('home')
  })
  it('throws on invalid JSON', () => {
    expect(() => parseGeminiResponse('not json')).toThrow()
  })
  it('defaults momentum to neutral if missing', () => {
    const mock = JSON.stringify({ commentary: 'Hello', keyMoments: [], prediction: '' })
    const result = parseGeminiResponse(mock)
    expect(result.momentum).toBe('neutral')
  })
})

describe('Momentum Score', () => {
  it('returns positive value for home momentum', () => {
    expect(calculateMomentumScore('home')).toBeGreaterThan(0)
  })
  it('returns negative value for away momentum', () => {
    expect(calculateMomentumScore('away')).toBeLessThan(0)
  })
  it('returns zero for neutral', () => {
    expect(calculateMomentumScore('neutral')).toBe(0)
  })
})

describe('Time Formatting', () => {
  it('formats seconds to mm:ss', () => {
    expect(formatMatchTime(90)).toBe("90'")
  })
  it('handles halftime', () => {
    expect(formatMatchTime(45)).toBe("45'")
  })
})

describe('View Count Formatting', () => {
  it('formats 1000000 as 1M', () => {
    expect(formatViewCount(1000000)).toBe('1M')
  })
  it('formats 1500 as 1.5K', () => {
    expect(formatViewCount(1500)).toBe('1.5K')
  })
  it('returns number as string if under 1000', () => {
    expect(formatViewCount(999)).toBe('999')
  })
})

describe('Input Sanitization', () => {
  it('strips script tags', () => {
    expect(sanitizeInput('goal! <script>alert(1)</script>')).not.toContain('<script>')
  })
  it('preserves clean sports text', () => {
    expect(sanitizeInput('Who scored the goal?')).toBe('Who scored the goal?')
  })
})

describe('Poll Percentage', () => {
  it('calculates correct percentage', () => {
    expect(calculatePollPercentage(30, 100)).toBe(30)
  })
  it('returns 0 for zero total votes', () => {
    expect(calculatePollPercentage(5, 0)).toBe(0)
  })
  it('rounds to 1 decimal place', () => {
    expect(calculatePollPercentage(1, 3)).toBe(33.3)
  })
})

describe('Cache Utilities', () => {
  it('returns null for missing key', () => {
    expect(cacheGet('missing_key_xyz')).toBeNull()
  })
  it('stores and retrieves value within TTL', () => {
    cacheSet('test_sports_key', { match: 'live' }, 10)
    expect(cacheGet('test_sports_key')).toEqual({ match: 'live' })
  })
})

describe('Live Stream Detection', () => {
  it('flags video with LIVE in title as live', () => {
    expect(detectLiveStream({ title: 'Real Madrid LIVE Stream', liveBroadcastContent: 'live' })).toBe(true)
  })
  it('returns false for non-live video', () => {
    expect(detectLiveStream({ title: 'Match Highlights 2024', liveBroadcastContent: 'none' })).toBe(false)
  })
})

describe('Venue Filter', () => {
  const venues = [
    { name: 'Sports Bar', isOpen: true, rating: 4.5 },
    { name: 'Closed Pub', isOpen: false, rating: 4.2 },
    { name: 'Low Rated', isOpen: true, rating: 3.1 },
  ]
  it('filters out closed venues', () => {
    const result = filterOpenVenues(venues)
    expect(result.every(v => v.isOpen)).toBe(true)
  })
  it('filters out venues below 4.0 rating', () => {
    const result = filterOpenVenues(venues)
    expect(result.every(v => v.rating >= 4.0)).toBe(true)
  })
})

// Made with Bob
