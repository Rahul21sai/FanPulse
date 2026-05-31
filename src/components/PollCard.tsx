import React, { memo } from 'react';

interface PollOption {
  label: string;
  votes: number;
}

interface Poll {
  question: string;
  options: PollOption[];
  totalVotes: number;
}

interface PollCardProps {
  poll: Poll;
  onVote: (option: string) => void;
  userVoted: string | null;
}

const PollCard: React.FC<PollCardProps> = ({ poll, onVote, userVoted }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h3 className="text-lg font-semibold mb-4">{poll.question}</h3>
      <div className="space-y-2">
        {poll.options.map((option) => (
          <button
            key={option.label}
            onClick={() => onVote(option.label)}
            disabled={userVoted !== null}
            className="w-full text-left p-3 rounded border hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex justify-between items-center">
              <span>{option.label}</span>
              <span className="text-sm text-gray-600">{option.votes} votes</span>
            </div>
          </button>
        ))}
      </div>
      <p className="text-sm text-gray-500 mt-4">Total votes: {poll.totalVotes}</p>
    </div>
  );
};

export default memo(PollCard);

// Made with Bob
