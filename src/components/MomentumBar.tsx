import React from 'react';
import { calculateMomentumScore } from '../utils/sportsUtils';
import type { MomentumType } from '../utils/constants';

interface MomentumBarProps {
  momentum: MomentumType;
  homeTeam: string;
  awayTeam: string;
}

const MomentumBar: React.FC<MomentumBarProps> = ({ momentum, homeTeam, awayTeam }) => {
  const score = calculateMomentumScore(momentum);
  
  // Calculate percentage for visual representation (0-100)
  // -1 (away) = 0%, 0 (neutral) = 50%, 1 (home) = 100%
  const percentage = ((score + 1) / 2) * 100;

  const getMomentumColor = () => {
    if (momentum === 'home') return 'bg-blue-600';
    if (momentum === 'away') return 'bg-red-600';
    return 'bg-gray-400';
  };

  const getMomentumLabel = () => {
    if (momentum === 'home') return `${homeTeam} has momentum`;
    if (momentum === 'away') return `${awayTeam} has momentum`;
    return 'Balanced momentum';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-semibold text-gray-700">{homeTeam}</span>
        <span className="text-xs font-medium text-gray-600">{getMomentumLabel()}</span>
        <span className="text-sm font-semibold text-gray-700">{awayTeam}</span>
      </div>
      
      <div className="relative h-8 bg-gray-200 rounded-full overflow-hidden">
        {/* Momentum indicator */}
        <div
          className={`absolute top-0 left-0 h-full transition-all duration-1000 ease-out ${getMomentumColor()}`}
          style={{ width: `${percentage}%` }}
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Match momentum: ${getMomentumLabel()}`}
        />
        
        {/* Center line */}
        <div className="absolute top-0 left-1/2 w-0.5 h-full bg-gray-400 transform -translate-x-1/2" />
        
        {/* Momentum arrow */}
        {momentum !== 'neutral' && (
          <div
            className="absolute top-1/2 transform -translate-y-1/2 transition-all duration-1000"
            style={{ left: `${percentage}%`, marginLeft: '-12px' }}
          >
            <div className={`w-6 h-6 rounded-full ${getMomentumColor()} flex items-center justify-center shadow-lg`}>
              <span className="text-white text-xs font-bold">
                {momentum === 'home' ? '→' : '←'}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between mt-2 text-xs text-gray-500">
        <span>← Away</span>
        <span>Home →</span>
      </div>
    </div>
  );
};

export default MomentumBar;

// Made with Bob
