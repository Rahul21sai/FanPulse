import React, { useEffect, useState } from 'react';
import { subscribeToPoll, voteOnPoll } from '../services/firebaseService';
import type { Poll } from '../services/firebaseService';
import { calculatePollPercentage } from '../utils/sportsUtils';

interface FanPollCardProps {
  matchId: string;
  pollId: string;
  userId?: string;
}

const FanPollCard: React.FC<FanPollCardProps> = ({ matchId, pollId }) => {
  const [poll, setPoll] = useState<Poll | null>(null);
  const [userVoted, setUserVoted] = useState<string | null>(null);
  const [isVoting, setIsVoting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Subscribe to real-time poll updates
    const unsubscribe = subscribeToPoll(matchId, pollId, (updatedPoll) => {
      setPoll(updatedPoll);
    });

    // Check if user has already voted (from localStorage)
    const votedKey = `poll_${matchId}_${pollId}_voted`;
    const voted = localStorage.getItem(votedKey);
    if (voted) {
      setUserVoted(voted);
    }

    return () => {
      unsubscribe();
    };
  }, [matchId, pollId]);

  const handleVote = async (optionLabel: string) => {
    if (userVoted || isVoting) return;

    setIsVoting(true);
    setError(null);

    try {
      await voteOnPoll(matchId, pollId, optionLabel);
      
      // Store vote in localStorage to prevent double voting
      const votedKey = `poll_${matchId}_${pollId}_voted`;
      localStorage.setItem(votedKey, optionLabel);
      setUserVoted(optionLabel);
    } catch (err) {
      console.error('Error voting:', err);
      setError('Failed to submit vote. Please try again.');
    } finally {
      setIsVoting(false);
    }
  };

  if (!poll) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-3/4"></div>
          <div className="space-y-2">
            <div className="h-12 bg-gray-200 rounded"></div>
            <div className="h-12 bg-gray-200 rounded"></div>
            <div className="h-12 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <fieldset className="bg-white rounded-lg shadow-md p-6">
      <legend className="text-xl font-bold text-gray-800 mb-4">{poll.question}</legend>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded" role="alert">
          {error}
        </div>
      )}

      <div className="space-y-3">
        {poll.options.map((option) => {
          const percentage = calculatePollPercentage(option.votes, poll.totalVotes);
          const isSelected = userVoted === option.label;
          const hasVoted = userVoted !== null;

          return (
            <button
              key={option.label}
              onClick={() => handleVote(option.label)}
              disabled={hasVoted || isVoting}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all relative overflow-hidden ${
                isSelected
                  ? 'border-blue-500 bg-blue-50'
                  : hasVoted
                  ? 'border-gray-200 bg-gray-50 cursor-not-allowed'
                  : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50 cursor-pointer'
              }`}
              aria-label={`Vote for ${option.label}`}
              aria-pressed={isSelected}
            >
              {/* Progress bar background */}
              {hasVoted && (
                <div
                  className="absolute inset-0 bg-blue-100 transition-all duration-1000 ease-out"
                  style={{ width: `${percentage}%` }}
                  aria-hidden="true"
                />
              )}

              {/* Content */}
              <div className="relative z-10 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  {isSelected && <span className="text-blue-600 text-xl">✓</span>}
                  <span className={`font-semibold ${isSelected ? 'text-blue-600' : 'text-gray-800'}`}>
                    {option.label}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {hasVoted && (
                    <span className="text-sm font-bold text-gray-700">{percentage}%</span>
                  )}
                  <span className="text-sm text-gray-600">{option.votes} votes</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex justify-between items-center text-sm text-gray-600">
          <span>Total votes: <strong>{poll.totalVotes}</strong></span>
          {userVoted && (
            <span className="text-green-600 font-semibold flex items-center gap-1">
              <span>✓</span> You voted
            </span>
          )}
        </div>
      </div>

      {isVoting && (
        <div className="mt-4 text-center">
          <div className="inline-flex items-center gap-2 text-blue-600">
            <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm">Submitting vote...</span>
          </div>
        </div>
      )}
    </fieldset>
  );
};

export default FanPollCard;

// Made with Bob
