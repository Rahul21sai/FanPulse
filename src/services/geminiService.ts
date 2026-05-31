/**
 * Gemini AI Service for FanPulse
 * Provides 3 modes: Live Commentary, Fan Q&A, and Post-Match Analysis
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { GEMINI_SYSTEM_INSTRUCTION } from '../utils/constants';
import { buildCommentaryPrompt, parseGeminiResponse, sanitizeInput } from '../utils/sportsUtils';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  console.warn('Gemini API key not found. Please set VITE_GEMINI_API_KEY in .env file.');
}

const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;

export interface CommentaryResponse {
  commentary: string;
  tacticalInsight: string;
  momentum: 'home' | 'away' | 'neutral';
  keyMoments: string[];
  prediction: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export interface PostMatchReport {
  summary: string;
  playerRatings: Array<{
    player: string;
    rating: number;
    performance: string;
  }>;
  tacticalBreakdown: string;
  keyMoments: Array<{
    minute: number;
    event: string;
    impact: string;
  }>;
  whatIfScenario: string;
  starPlayer: {
    name: string;
    analysis: string;
  };
}

export interface PostMatchAnalysis {
  matchSummary: string;
  playerRatings: Array<{
    name: string;
    position: string;
    rating: number;
    performance: string;
  }>;
  tacticalBreakdown: string;
  keyMomentsTimeline: Array<{
    minute: string;
    event: string;
    description: string;
  }>;
  starPlayer: string;
  starPlayerAnalysis: string;
  whatIfScenario: string;
  finalVerdict: string;
}

/**
 * MODE A: Live Commentary Generator
 * Generates real-time AI commentary for live matches
 */
export async function generateLiveCommentary(
  homeTeam: string,
  awayTeam: string,
  score: string,
  minute: number,
  sport: string,
  recentEvent?: string
): Promise<CommentaryResponse> {
  if (!genAI) {
    throw new Error('Gemini API not initialized. Please check your API key.');
  }

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: GEMINI_SYSTEM_INSTRUCTION,
    });

    const prompt = buildCommentaryPrompt(
      sanitizeInput(homeTeam),
      sanitizeInput(awayTeam),
      score,
      minute,
      sport,
      recentEvent ? sanitizeInput(recentEvent) : undefined
    );

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    // Extract JSON from response (handle markdown code blocks)
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/\{[\s\S]*\}/);
    const jsonText = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : text;

    return parseGeminiResponse(jsonText);
  } catch (error) {
    console.error('Error generating live commentary:', error);
    throw new Error('Failed to generate live commentary. Please try again.');
  }
}

/**
 * MODE B: Fan Q&A Assistant
 * Multi-turn chat for answering fan questions about the match
 */
export class FanQAAssistant {
  private model: any;
  private chat: any;
  private history: ChatMessage[] = [];

  constructor() {
    if (!genAI) {
      throw new Error('Gemini API not initialized. Please check your API key.');
    }

    this.model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: GEMINI_SYSTEM_INSTRUCTION,
    });

    this.chat = this.model.startChat({
      history: [],
      generationConfig: {
        maxOutputTokens: 500,
        temperature: 0.9,
      },
    });
  }

  async askQuestion(question: string, matchContext?: {
    homeTeam: string;
    awayTeam: string;
    score: string;
    sport: string;
  }): Promise<string> {
    try {
      const sanitizedQuestion = sanitizeInput(question);
      
      let contextualQuestion = sanitizedQuestion;
      if (matchContext) {
        contextualQuestion = `Context: ${matchContext.sport} match between ${matchContext.homeTeam} and ${matchContext.awayTeam}, current score ${matchContext.score}. Question: ${sanitizedQuestion}`;
      }

      const result = await this.chat.sendMessage(contextualQuestion);
      const response = result.response.text();

      // Store in history
      this.history.push(
        { role: 'user', content: sanitizedQuestion },
        { role: 'model', content: response }
      );

      // Keep only last 10 messages
      if (this.history.length > 20) {
        this.history = this.history.slice(-20);
      }

      return response;
    } catch (error) {
      console.error('Error in Q&A:', error);
      throw new Error('Failed to get answer. Please try again.');
    }
  }

  getHistory(): ChatMessage[] {
    return this.history;
  }

  clearHistory(): void {
    this.history = [];
    this.chat = this.model.startChat({
      history: [],
      generationConfig: {
        maxOutputTokens: 500,
        temperature: 0.9,
      },
    });
  }

  /**
   * Generate related question suggestions
   */
  async getRelatedQuestions(currentQuestion: string): Promise<string[]> {
    try {
      const prompt = `Based on this sports question: "${currentQuestion}", suggest 3 related follow-up questions a fan might ask. Return only the questions as a JSON array of strings.`;
      
      const result = await this.model.generateContent(prompt);
      const text = result.response.text();
      
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return [];
    } catch (error) {
      console.error('Error generating related questions:', error);
      return [];
    }
  }
}

/**
 * MODE C: Post-Match Analysis
 * Generates comprehensive match report after the game ends
 */
export async function generatePostMatchReport(
  homeTeam: string,
  awayTeam: string,
  finalScore: string,
  sport: string,
  keyEvents: Array<{ minute: number; event: string }>,
  players: string[]
): Promise<PostMatchReport> {
  if (!genAI) {
    throw new Error('Gemini API not initialized. Please check your API key.');
  }

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: GEMINI_SYSTEM_INSTRUCTION,
    });

    const eventsText = keyEvents
      .map(e => `${e.minute}': ${e.event}`)
      .join(', ');

    const prompt = `Generate a comprehensive post-match analysis for this ${sport} match:
${homeTeam} vs ${awayTeam}
Final Score: ${finalScore}
Key Events: ${eventsText}
Players: ${players.join(', ')}

Provide a detailed analysis in JSON format with:
{
  "summary": "Overall match summary (2-3 sentences)",
  "playerRatings": [
    {
      "player": "Player Name",
      "rating": 8.5,
      "performance": "Brief performance description"
    }
  ],
  "tacticalBreakdown": "Tactical analysis of both teams",
  "keyMoments": [
    {
      "minute": 23,
      "event": "Event description",
      "impact": "How it affected the match"
    }
  ],
  "whatIfScenario": "What if analysis of a key moment",
  "starPlayer": {
    "name": "Player Name",
    "analysis": "Why they were the star"
  }
}

Rate players from 1-10. Include at least 4 players.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Extract JSON from response
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/\{[\s\S]*\}/);
    const jsonText = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : text;

    return JSON.parse(jsonText);
  } catch (error) {
    console.error('Error generating post-match report:', error);
    throw new Error('Failed to generate post-match report. Please try again.');
  }
}

/**
 * Generate Post-Match Analysis (simplified version for PostMatchReport component)
 */
export async function generatePostMatchAnalysis(
  homeTeam: string,
  awayTeam: string,
  finalScore: string,
  sport: string,
  keyEvents: string[]
): Promise<PostMatchAnalysis> {
  if (!genAI) {
    throw new Error('Gemini API not initialized. Please check your API key.');
  }

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: GEMINI_SYSTEM_INSTRUCTION,
    });

    const eventsText = keyEvents.join(', ');

    const prompt = `Generate a comprehensive post-match analysis for this ${sport} match:
${homeTeam} vs ${awayTeam}
Final Score: ${finalScore}
Key Events: ${eventsText}

Provide a detailed analysis in JSON format with:
{
  "matchSummary": "Overall match summary (3-4 sentences)",
  "playerRatings": [
    {
      "name": "Player Name",
      "position": "Position",
      "rating": 8.5,
      "performance": "Brief performance description"
    }
  ],
  "tacticalBreakdown": "Tactical analysis of both teams (2-3 sentences)",
  "keyMomentsTimeline": [
    {
      "minute": "23'",
      "event": "Event title",
      "description": "Detailed description of what happened"
    }
  ],
  "starPlayer": "Star Player Name",
  "starPlayerAnalysis": "Why they were the star player (2-3 sentences)",
  "whatIfScenario": "What-if analysis of a key moment",
  "finalVerdict": "Final verdict on the match (2-3 sentences)"
}

Include at least 4 player ratings and 3 key moments.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Extract JSON from response
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/\{[\s\S]*\}/);
    const jsonText = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : text;

    return JSON.parse(jsonText);
  } catch (error) {
    console.error('Error generating post-match analysis:', error);
    throw new Error('Failed to generate post-match analysis. Please try again.');
  }
}

/**
 * Helper function to check if API is configured
 */
export function isGeminiConfigured(): boolean {
  return !!API_KEY && !!genAI;
}

// Made with Bob
