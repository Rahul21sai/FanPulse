import React, { useEffect, useState } from 'react';
import { searchMatchVideos } from '../services/youtubeService';
import type { YouTubeVideo } from '../services/youtubeService';
import VideoCard from './VideoCard';

interface VideoLibraryProps {
  team1: string;
  team2: string;
  sport: string;
}

const VideoLibrary: React.FC<VideoLibraryProps> = ({ team1, team2, sport }) => {
  const [liveStreams, setLiveStreams] = useState<YouTubeVideo[]>([]);
  const [highlights, setHighlights] = useState<YouTubeVideo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'live' | 'highlights'>('live');

  useEffect(() => {
    loadVideos();
  }, [team1, team2, sport]);

  const loadVideos = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { liveStreams: live, highlights: hl } = await searchMatchVideos(
        team1,
        team2,
        sport
      );
      setLiveStreams(live);
      setHighlights(hl);
    } catch (err) {
      console.error('Error loading videos:', err);
      setError('Failed to load videos. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const currentVideos = activeTab === 'live' ? liveStreams : highlights;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-4">
          <span>📺</span>
          Video Library
        </h3>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('live')}
            className={`px-4 py-2 font-semibold transition-colors relative ${
              activeTab === 'live'
                ? 'text-red-600 border-b-2 border-red-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <span className="flex items-center gap-2">
              {activeTab === 'live' && <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>}
              Live Streams
              {liveStreams.length > 0 && (
                <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full">
                  {liveStreams.length}
                </span>
              )}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('highlights')}
            className={`px-4 py-2 font-semibold transition-colors ${
              activeTab === 'highlights'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <span className="flex items-center gap-2">
              Highlights
              {highlights.length > 0 && (
                <span className="bg-blue-100 text-blue-600 text-xs px-2 py-0.5 rounded-full">
                  {highlights.length}
                </span>
              )}
            </span>
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-200 h-48 rounded-lg mb-3"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={loadVideos}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Videos Grid */}
      {!isLoading && !error && (
        <>
          {currentVideos.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">
                {activeTab === 'live' ? '📡' : '🎬'}
              </div>
              <p className="text-gray-600 mb-2">
                {activeTab === 'live'
                  ? 'No live streams found'
                  : 'No highlights available'}
              </p>
              <p className="text-sm text-gray-500">
                Try searching for different teams or check back later
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {currentVideos.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          )}

          {/* Refresh Button */}
          {currentVideos.length > 0 && (
            <div className="mt-6 text-center">
              <button
                onClick={loadVideos}
                className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 mx-auto"
              >
                <span>🔄</span>
                Refresh Videos
              </button>
            </div>
          )}
        </>
      )}

      {/* Info Banner */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>💡 Tip:</strong> Live streams update in real-time. Highlights show the most
          popular videos from recent matches.
        </p>
      </div>
    </div>
  );
};

export default VideoLibrary;

// Made with Bob
