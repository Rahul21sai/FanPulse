import React from 'react';
import { formatMatchTime } from '../utils/sportsUtils';

export interface MatchFeedEvent {
  id: string;
  minute: number;
  event: string;
  type: 'goal' | 'card' | 'substitution' | 'kickoff' | 'halftime' | 'fulltime' | 'other';
  team?: 'home' | 'away';
  timestamp: number;
}

interface MatchFeedProps {
  events: MatchFeedEvent[];
}

const MatchFeed: React.FC<MatchFeedProps> = ({ events }) => {
  const getEventIcon = (type: MatchFeedEvent['type']) => {
    switch (type) {
      case 'goal':
        return '⚽';
      case 'card':
        return '🟨';
      case 'substitution':
        return '🔄';
      case 'kickoff':
        return '🏁';
      case 'halftime':
        return '⏸️';
      case 'fulltime':
        return '🏁';
      default:
        return '📌';
    }
  };

  const getEventColor = (type: MatchFeedEvent['type']) => {
    switch (type) {
      case 'goal':
        return 'bg-green-100 border-green-500 text-green-800';
      case 'card':
        return 'bg-yellow-100 border-yellow-500 text-yellow-800';
      case 'substitution':
        return 'bg-blue-100 border-blue-500 text-blue-800';
      case 'kickoff':
      case 'halftime':
      case 'fulltime':
        return 'bg-purple-100 border-purple-500 text-purple-800';
      default:
        return 'bg-gray-100 border-gray-500 text-gray-800';
    }
  };

  const getTeamBadge = (team?: 'home' | 'away') => {
    if (!team) return null;
    return (
      <span
        className={`text-xs px-2 py-0.5 rounded ${
          team === 'home' ? 'bg-blue-500 text-white' : 'bg-red-500 text-white'
        }`}
      >
        {team === 'home' ? 'HOME' : 'AWAY'}
      </span>
    );
  };

  // Sort events by timestamp (newest first)
  const sortedEvents = [...events].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        <span>📋</span>
        Match Feed
      </h3>

      <div
        className="space-y-3 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
        role="log"
        aria-live="polite"
        aria-label="Match events"
      >
        {sortedEvents.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p className="text-sm">No events yet. Match feed will update live.</p>
          </div>
        ) : (
          sortedEvents.map((event) => (
            <div
              key={event.id}
              className={`border-l-4 rounded-r-lg p-3 transition-all hover:shadow-md ${getEventColor(
                event.type
              )}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-3 flex-1">
                  <span className="text-2xl">{getEventIcon(event.type)}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-sm">{formatMatchTime(event.minute)}</span>
                      {getTeamBadge(event.team)}
                    </div>
                    <p className="text-sm leading-relaxed">{event.event}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-500 whitespace-nowrap">
                  {new Date(event.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      <style>{`
        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
        }

        .scrollbar-thin::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 3px;
        }

        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 3px;
        }

        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: #9ca3af;
        }
      `}</style>
    </div>
  );
};

export default MatchFeed;

// Made with Bob
