import React, { useState, useRef, useEffect } from 'react';
import { FanQAAssistant } from '../services/geminiService';
import type { ChatMessage } from '../services/geminiService';
import { sanitizeInput } from '../utils/sportsUtils';

interface ChatAssistantProps {
  matchContext?: {
    homeTeam: string;
    awayTeam: string;
    score: string;
    sport: string;
  };
}

const STARTER_QUESTIONS = [
  "What's the tactical approach of both teams?",
  "Who has been the standout player so far?",
  "What are the key moments in this match?",
  "How does this compare to their previous matches?",
];

const ChatAssistant: React.FC<ChatAssistantProps> = ({ matchContext }) => {
  const [assistant] = useState(() => new FanQAAssistant());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [relatedQuestions, setRelatedQuestions] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (question: string) => {
    if (!question.trim() || isLoading) return;

    const sanitizedQuestion = sanitizeInput(question.trim());
    if (!sanitizedQuestion) return;

    // Add user message
    const userMessage: ChatMessage = {
      role: 'user',
      content: sanitizedQuestion,
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);
    setRelatedQuestions([]);

    try {
      // Get answer from Gemini
      const answer = await assistant.askQuestion(sanitizedQuestion, matchContext);
      
      // Add assistant message
      const assistantMessage: ChatMessage = {
        role: 'model',
        content: answer,
      };
      setMessages(prev => [...prev, assistantMessage]);

      // Get related questions
      const related = await assistant.getRelatedQuestions(sanitizedQuestion);
      setRelatedQuestions(related);
    } catch (err) {
      console.error('Error getting answer:', err);
      setError('Failed to get answer. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSubmit(input);
  };

  const handleStarterQuestion = (question: string) => {
    setInput(question);
    inputRef.current?.focus();
  };

  const handleRelatedQuestion = (question: string) => {
    handleSubmit(question);
  };

  const handleClearChat = () => {
    assistant.clearHistory();
    setMessages([]);
    setRelatedQuestions([]);
    setError(null);
  };

  return (
    <div className="bg-white rounded-lg shadow-md flex flex-col h-[600px]">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <span>💬</span>
            Ask the AI Assistant
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Get instant answers about the match
          </p>
        </div>
        {messages.length > 0 && (
          <button
            onClick={handleClearChat}
            className="text-sm text-gray-600 hover:text-red-600 transition-colors"
            aria-label="Clear chat history"
          >
            Clear Chat
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-6xl mb-4">🤖</div>
            <p className="text-gray-600 mb-6">
              Ask me anything about the match!
            </p>
            <div className="space-y-2">
              <p className="text-sm font-semibold text-gray-700 mb-3">
                Try these questions:
              </p>
              {STARTER_QUESTIONS.map((question, index) => (
                <button
                  key={index}
                  onClick={() => handleStarterQuestion(question)}
                  className="block w-full text-left p-3 bg-blue-50 hover:bg-blue-100 rounded-lg text-sm text-blue-700 transition-colors"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-4 ${
                    message.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span className="text-xl">
                      {message.role === 'user' ? '👤' : '🤖'}
                    </span>
                    <div className="flex-1">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {message.content}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-lg p-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🤖</span>
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce animation-delay-200"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce animation-delay-400"></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Related Questions */}
      {relatedQuestions.length > 0 && !isLoading && (
        <div className="px-4 py-2 border-t border-gray-200 bg-gray-50">
          <p className="text-xs font-semibold text-gray-600 mb-2">Related questions:</p>
          <div className="flex flex-wrap gap-2">
            {relatedQuestions.map((question, index) => (
              <button
                key={index}
                onClick={() => handleRelatedQuestion(question)}
                className="text-xs px-3 py-1 bg-white border border-gray-300 rounded-full hover:bg-blue-50 hover:border-blue-400 transition-colors"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="px-4 py-2 bg-red-50 border-t border-red-200">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleFormSubmit} className="p-4 border-t border-gray-200">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about tactics, players, stats..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isLoading}
            aria-label="Ask a question"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-semibold"
            aria-label="Send question"
          >
            {isLoading ? '...' : 'Ask'}
          </button>
        </div>
      </form>

      <style>{`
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
          background: #f1f1f1;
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

export default ChatAssistant;

// Made with Bob
