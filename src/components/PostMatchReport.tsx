/**
 * PostMatchReport Component for FanPulse
 * Displays comprehensive post-match analysis using Gemini AI (Mode C)
 */

import React, { useState } from 'react';
import { generatePostMatchAnalysis } from '../services/geminiService';
import type { PostMatchAnalysis } from '../services/geminiService';

interface PostMatchReportProps {
  homeTeam: string;
  awayTeam: string;
  finalScore: string;
  sport: string;
  keyEvents: string[];
  onClose?: () => void;
}

const PostMatchReport: React.FC<PostMatchReportProps> = ({
  homeTeam,
  awayTeam,
  finalScore,
  sport,
  keyEvents,
  onClose,
}) => {
  const [analysis, setAnalysis] = useState<PostMatchAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateReport = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await generatePostMatchAnalysis(
        homeTeam,
        awayTeam,
        finalScore,
        sport,
        keyEvents
      );
      setAnalysis(result);
    } catch (err) {
      console.error('Post-match analysis error:', err);
      setError('Failed to generate match report. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColor = (score: string): string => {
    const [home, away] = score.split('-').map(Number);
    if (home > away) return 'text-green-600';
    if (away > home) return 'text-red-600';
    return 'text-gray-600';
  };

  const getRatingColor = (rating: number): string => {
    if (rating >= 8) return 'bg-green-500';
    if (rating >= 6) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  if (!analysis) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8 border border-gray-200 max-w-4xl mx-auto">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto mb-6 flex items-center justify-center">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Match Report
          </h2>
          <p className="text-lg text-gray-600 mb-6">
            {homeTeam} vs {awayTeam}
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <button
            onClick={handleGenerateReport}
            disabled={isLoading}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-8 rounded-lg shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Generating AI Analysis...
              </span>
            ) : (
              'Generate Full Match Report'
            )}
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="mt-4 text-gray-600 hover:text-gray-900 text-sm"
            >
              Close
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-lg">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Match Report</h2>
          {onClose && (
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors"
              aria-label="Close report"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
        <div className="flex items-center justify-between">
          <div className="text-center flex-1">
            <p className="text-lg font-semibold">{homeTeam}</p>
          </div>
          <div className={`text-3xl font-bold mx-6 ${getScoreColor(finalScore)}`}>
            {finalScore}
          </div>
          <div className="text-center flex-1">
            <p className="text-lg font-semibold">{awayTeam}</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Match Summary */}
        <section>
          <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
            <span className="text-2xl">📋</span>
            Match Summary
          </h3>
          <p className="text-gray-700 leading-relaxed">{analysis.matchSummary}</p>
        </section>

        {/* Player Ratings */}
        <section>
          <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
            <span className="text-2xl">⭐</span>
            Player Ratings
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analysis.playerRatings.map((player, index) => (
              <div
                key={index}
                className="bg-gray-50 rounded-lg p-4 border border-gray-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-gray-900">{player.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">{player.position}</span>
                    <div className={`${getRatingColor(player.rating)} text-white text-sm font-bold px-2 py-1 rounded`}>
                      {player.rating.toFixed(1)}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-600">{player.performance}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Tactical Breakdown */}
        <section>
          <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
            <span className="text-2xl">🎯</span>
            Tactical Breakdown
          </h3>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-gray-700 leading-relaxed">{analysis.tacticalBreakdown}</p>
          </div>
        </section>

        {/* Key Moments Timeline */}
        <section>
          <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
            <span className="text-2xl">⚡</span>
            Key Moments
          </h3>
          <div className="space-y-3">
            {analysis.keyMomentsTimeline.map((moment, index) => (
              <div
                key={index}
                className="flex items-start gap-3 bg-gray-50 rounded-lg p-3 border-l-4 border-purple-500"
              >
                <div className="flex-shrink-0 w-16 text-center">
                  <span className="text-sm font-bold text-purple-600">{moment.minute}'</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900 mb-1">{moment.event}</p>
                  <p className="text-sm text-gray-600">{moment.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Star Player */}
        <section>
          <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
            <span className="text-2xl">🌟</span>
            Star Player
          </h3>
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-400 rounded-lg p-4">
            <p className="text-lg font-bold text-gray-900 mb-2">{analysis.starPlayer}</p>
            <p className="text-gray-700">{analysis.starPlayerAnalysis}</p>
          </div>
        </section>

        {/* What-If Scenario */}
        <section>
          <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
            <span className="text-2xl">🤔</span>
            What-If Scenario
          </h3>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <p className="text-gray-700 leading-relaxed italic">{analysis.whatIfScenario}</p>
          </div>
        </section>

        {/* Final Verdict */}
        <section>
          <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
            <span className="text-2xl">⚖️</span>
            Final Verdict
          </h3>
          <div className="bg-gray-900 text-white rounded-lg p-4">
            <p className="leading-relaxed">{analysis.finalVerdict}</p>
          </div>
        </section>

        {/* Footer */}
        <div className="pt-4 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-500">
            Analysis powered by Google Gemini AI • Generated on {new Date().toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default PostMatchReport;

// Made with Bob
