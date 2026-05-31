import React, { useEffect, useRef } from 'react';

interface CommentaryTickerProps {
  commentary: string;
  tacticalInsight: string;
  isLive?: boolean;
}

const CommentaryTicker: React.FC<CommentaryTickerProps> = ({
  commentary,
  tacticalInsight,
  isLive = true,
}) => {
  const tickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to bottom when new commentary arrives
    if (tickerRef.current) {
      tickerRef.current.scrollTop = tickerRef.current.scrollHeight;
    }
  }, [commentary, tacticalInsight]);

  return (
    <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg shadow-lg p-6 text-white">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <span className="text-2xl">🎙️</span>
          Live Commentary
        </h3>
        {isLive && (
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            <span className="text-sm font-semibold">LIVE</span>
          </div>
        )}
      </div>

      <div
        ref={tickerRef}
        className="space-y-4 max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-white/30 scrollbar-track-transparent"
        role="log"
        aria-live="polite"
        aria-label="Live commentary"
      >
        {/* Main Commentary */}
        {commentary && (
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 animate-fadeIn">
            <div className="flex items-start gap-3">
              <span className="text-2xl">💬</span>
              <div className="flex-1">
                <p className="text-sm font-medium text-white/80 mb-1">Commentary</p>
                <p className="text-base leading-relaxed">{commentary}</p>
              </div>
            </div>
          </div>
        )}

        {/* Tactical Insight */}
        {tacticalInsight && (
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 animate-fadeIn animation-delay-200">
            <div className="flex items-start gap-3">
              <span className="text-2xl">🎯</span>
              <div className="flex-1">
                <p className="text-sm font-medium text-white/80 mb-1">Tactical Insight</p>
                <p className="text-base leading-relaxed">{tacticalInsight}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {!commentary && !tacticalInsight && (
        <div className="text-center py-8 text-white/60">
          <p className="text-sm">Waiting for live commentary...</p>
          <div className="mt-4 flex justify-center gap-2">
            <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce animation-delay-200"></div>
            <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce animation-delay-400"></div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out forwards;
        }

        .animation-delay-200 {
          animation-delay: 0.2s;
        }

        .animation-delay-400 {
          animation-delay: 0.4s;
        }

        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
        }

        .scrollbar-thin::-webkit-scrollbar-track {
          background: transparent;
        }

        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.3);
          border-radius: 3px;
        }

        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.5);
        }
      `}</style>
    </div>
  );
};

export default CommentaryTicker;

// Made with Bob
