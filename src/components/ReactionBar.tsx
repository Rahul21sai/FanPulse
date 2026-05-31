import React from 'react';

interface Reactions {
  fire: number;
  angry: number;
  shocked: number;
  impressed: number;
}

interface ReactionBarProps {
  reactions: Reactions;
  onReact: (emoji: keyof Reactions) => void;
}

const ReactionBar: React.FC<ReactionBarProps> = ({ reactions, onReact }) => {
  return (
    <div className="flex gap-4 justify-center p-4 bg-gray-50 rounded-lg">
      <button
        onClick={() => onReact('fire')}
        aria-label="React with excited"
        className="flex flex-col items-center gap-1 hover:scale-110 transition-transform"
      >
        <span className="text-2xl">🔥</span>
        <span className="text-sm">{reactions.fire}</span>
      </button>
      <button
        onClick={() => onReact('angry')}
        aria-label="React with angry"
        className="flex flex-col items-center gap-1 hover:scale-110 transition-transform"
      >
        <span className="text-2xl">😤</span>
        <span className="text-sm">{reactions.angry}</span>
      </button>
      <button
        onClick={() => onReact('shocked')}
        aria-label="React with shocked"
        className="flex flex-col items-center gap-1 hover:scale-110 transition-transform"
      >
        <span className="text-2xl">😱</span>
        <span className="text-sm">{reactions.shocked}</span>
      </button>
      <button
        onClick={() => onReact('impressed')}
        aria-label="React with impressed"
        className="flex flex-col items-center gap-1 hover:scale-110 transition-transform"
      >
        <span className="text-2xl">👏</span>
        <span className="text-sm">{reactions.impressed}</span>
      </button>
    </div>
  );
};

export default ReactionBar;

// Made with Bob
