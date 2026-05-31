import React from 'react';

interface ScoreHeaderProps {
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  minute: number;
  isLive?: boolean;
}

const ScoreHeader: React.FC<ScoreHeaderProps> = ({
  homeTeam,
  awayTeam,
  homeScore,
  awayScore,
  minute,
  isLive: _isLive = true,
}) => {
  return (
    <div
      className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-lg shadow-lg"
      aria-label={`Live score: ${homeTeam} ${homeScore}, ${awayTeam} ${awayScore}, minute ${minute}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1 text-center">
          <h2 className="text-2xl font-bold">{homeTeam}</h2>
        </div>
        <div className="flex flex-col items-center px-8">
          <div className="flex items-center gap-4 text-4xl font-bold">
            <span>{homeScore}</span>
            <span className="text-2xl">-</span>
            <span>{awayScore}</span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            <span className="text-sm">{minute}'</span>
          </div>
        </div>
        <div className="flex-1 text-center">
          <h2 className="text-2xl font-bold">{awayTeam}</h2>
        </div>
      </div>
    </div>
  );
};

export default ScoreHeader;

// Made with Bob
