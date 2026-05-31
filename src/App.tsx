/**
 * FanPulse - Live Sports Experience Enhancement Platform
 * Main Application Component with 3-Panel Responsive Layout
 */

import { useState, useEffect } from 'react';
import { initializeFirebase } from './services/firebaseService';
import { initializeAuth } from './services/authService';
import { useGeminiCommentary } from './hooks/useGeminiCommentary';
import MatchSetupForm from './components/MatchSetupForm';
import ScoreHeader from './components/ScoreHeader';
import MomentumBar from './components/MomentumBar';
import CommentaryTicker from './components/CommentaryTicker';
import MatchFeed from './components/MatchFeed';
import ChatAssistant from './components/ChatAssistant';
import ReactionBar from './components/ReactionBar';
import SentimentGraph from './components/SentimentGraph';
import FanPollCard from './components/FanPollCard';
import VideoLibrary from './components/VideoLibrary';
import StadiumMap from './components/StadiumMap';
import AudioPlayer from './components/AudioPlayer';
import LanguageSelector from './components/LanguageSelector';
import UserProfile from './components/UserProfile';
import PostMatchReport from './components/PostMatchReport';
import type { SentimentDataPoint } from './components/SentimentGraph';

interface MatchData {
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  minute: number;
  sport: string;
  isLive: boolean;
}

function App() {
  const [currentView, setCurrentView] = useState<'setup' | 'dashboard' | 'stadium' | 'report'>('setup');
  const [matchData, setMatchData] = useState<MatchData | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  
  // Use the custom hook for auto-refreshing commentary
  const { commentary } = useGeminiCommentary({
    homeTeam: matchData?.homeTeam || '',
    awayTeam: matchData?.awayTeam || '',
    score: matchData ? `${matchData.homeScore}-${matchData.awayScore}` : '',
    minute: matchData?.minute || 0,
    sport: matchData?.sport || 'Football',
    isLive: matchData?.isLive || false
  });
  const [sentimentData, setSentimentData] = useState<SentimentDataPoint[]>([]);
  const [showPostMatch, setShowPostMatch] = useState(false);

  // Initialize Firebase and Auth on mount
  useEffect(() => {
    initializeFirebase();
    initializeAuth();
  }, []);

  // Update sentiment data when reactions change
  useEffect(() => {
    if (matchData && matchData.isLive) {
      // Simulate sentiment data updates (in real app, this would come from Firebase)
      const interval = setInterval(() => {
        setSentimentData(prev => {
          const newPoint: SentimentDataPoint = {
            minute: matchData.minute,
            fire: Math.floor(Math.random() * 100),
            angry: Math.floor(Math.random() * 50),
            shocked: Math.floor(Math.random() * 70),
            impressed: Math.floor(Math.random() * 80),
          };
          return [...prev.slice(-20), newPoint];
        });
      }, 30000); // Update every 30 seconds

      return () => clearInterval(interval);
    }
  }, [matchData]);

  const handleMatchStart = (data: {
    homeTeam: string;
    awayTeam: string;
    homeScore: number;
    awayScore: number;
    minute: number;
    sport: string;
  }) => {
    setMatchData({
      ...data,
      isLive: true,
    });
    setCurrentView('dashboard');
    setShowPostMatch(false);
  };

  const handleEndMatch = () => {
    if (matchData) {
      setMatchData({ ...matchData, isLive: false });
      setShowPostMatch(true);
    }
  };

  // Commentary updates are handled by useGeminiCommentary hook

  const handleLanguageChange = (lang: string) => {
    setSelectedLanguage(lang);
  };

  // Setup View
  if (currentView === 'setup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        {/* Skip to main content link */}
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-blue-600 focus:text-white focus:px-4 focus:py-2 focus:rounded">
          Skip to main content
        </a>

        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <header className="text-center mb-12">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
              ⚽ FanPulse
            </h1>
            <p className="text-xl text-gray-600">
              Live Sports Experience Enhancement Platform
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Powered by Google AI & Firebase
            </p>
          </header>

          <main id="main-content" className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {/* Language Selector */}
              <div className="md:col-span-1">
                <LanguageSelector
                  selectedLanguage={selectedLanguage}
                  onLanguageChange={handleLanguageChange}
                />
              </div>

              {/* User Profile */}
              <div className="md:col-span-2">
                <UserProfile />
              </div>
            </div>

            {/* Match Setup Form */}
            <MatchSetupForm onMatchStart={handleMatchStart} />
          </main>

          {/* Footer */}
          <footer className="text-center mt-12 text-sm text-gray-500">
            <p>Built for Google / Hack2Skill Hackathon</p>
            <p className="mt-1">Made with Bob 🤖</p>
          </footer>
        </div>
      </div>
    );
  }

  // Stadium View
  if (currentView === 'stadium') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Stadium Finder</h1>
            <button
              onClick={() => setCurrentView('dashboard')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              ← Back to Dashboard
            </button>
          </div>
          <StadiumMap />
        </div>
      </div>
    );
  }

  // Post-Match Report View
  if (showPostMatch && matchData) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <PostMatchReport
            homeTeam={matchData.homeTeam}
            awayTeam={matchData.awayTeam}
            finalScore={`${matchData.homeScore}-${matchData.awayScore}`}
            sport={matchData.sport}
            keyEvents={[
              'Kickoff',
              `Goal by ${matchData.homeTeam} at 23'`,
              `Goal by ${matchData.awayTeam} at 45'`,
              'Halftime',
              `Goal by ${matchData.homeTeam} at 67'`,
              'Full Time',
            ]}
            onClose={() => {
              setShowPostMatch(false);
              setCurrentView('setup');
              setMatchData(null);
            }}
          />
        </div>
      </div>
    );
  }

  // Dashboard View - 3-Panel Layout
  if (!matchData) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                FanPulse
              </h1>
              <span className="text-sm text-gray-500">|</span>
              <span className="text-sm font-medium text-gray-700">
                {matchData.sport}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setCurrentView('stadium')}
                className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                aria-label="View stadium map"
              >
                🏟️ Stadium
              </button>
              
              {matchData.isLive && (
                <button
                  onClick={handleEndMatch}
                  className="px-3 py-1.5 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                  aria-label="End match"
                >
                  End Match
                </button>
              )}

              <button
                onClick={() => {
                  setCurrentView('setup');
                  setMatchData(null);
                }}
                className="px-3 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                aria-label="New match"
              >
                New Match
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main 3-Panel Layout */}
      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT PANEL - Live Match Info */}
          <aside className="lg:col-span-3 space-y-6" aria-label="Match information">
            <ScoreHeader
              homeTeam={matchData.homeTeam}
              awayTeam={matchData.awayTeam}
              homeScore={matchData.homeScore}
              awayScore={matchData.awayScore}
              minute={matchData.minute}
              isLive={matchData.isLive}
            />

            {commentary && (
              <>
                <MomentumBar
                  momentum={commentary.momentum}
                  homeTeam={matchData.homeTeam}
                  awayTeam={matchData.awayTeam}
                />
                <CommentaryTicker
                  commentary={commentary.commentary}
                  tacticalInsight={commentary.tacticalInsight}
                  isLive={matchData.isLive}
                />
              </>
            )}

            {commentary && (
              <AudioPlayer
                text={commentary.commentary}
                languageCode={selectedLanguage}
                autoPlay={false}
              />
            )}

            <MatchFeed
              events={[]}
            />
          </aside>

          {/* CENTER PANEL - Fan Engagement */}
          <section className="lg:col-span-6 space-y-6" aria-label="Fan engagement">
            <ChatAssistant
              matchContext={{
                homeTeam: matchData.homeTeam,
                awayTeam: matchData.awayTeam,
                score: `${matchData.homeScore}-${matchData.awayScore}`,
                sport: matchData.sport,
              }}
            />

            <ReactionBar
              reactions={{ fire: 0, angry: 0, shocked: 0, impressed: 0 }}
              onReact={() => {}}
            />

            {sentimentData.length > 0 && (
              <SentimentGraph
                data={sentimentData}
                currentMinute={matchData.minute}
              />
            )}
          </section>

          {/* RIGHT PANEL - Additional Content */}
          <aside className="lg:col-span-3 space-y-6" aria-label="Additional content">
            <FanPollCard
              pollId="motm"
              matchId={`${matchData.homeTeam}-${matchData.awayTeam}`}
            />

            <VideoLibrary
              team1={matchData.homeTeam}
              team2={matchData.awayTeam}
              sport={matchData.sport}
            />
          </aside>
        </div>
      </main>
    </div>
  );
}

export default App;

// Made with Bob
