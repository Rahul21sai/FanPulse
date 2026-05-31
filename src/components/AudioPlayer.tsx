/**
 * AudioPlayer Component for FanPulse
 * Plays TTS commentary audio with waveform animation
 */

import React, { useState, useEffect, useRef } from 'react';
import { synthesizeSpeech, revokeTTSAudioUrl, generateAudioHash, isAudioSupported } from '../services/ttsService';

interface AudioPlayerProps {
  text: string;
  languageCode: string;
  autoPlay?: boolean;
  onPlaybackEnd?: () => void;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({
  text,
  languageCode,
  autoPlay = false,
  onPlaybackEnd,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioHashRef = useRef<string>('');

  // Generate audio when text or language changes
  useEffect(() => {
    if (!text || !isAudioSupported()) return;

    const currentHash = generateAudioHash(text, languageCode);
    
    // Skip if same content
    if (currentHash === audioHashRef.current && audioUrl) {
      return;
    }

    audioHashRef.current = currentHash;
    generateAudio();

    return () => {
      // Cleanup on unmount
      if (audioUrl) {
        revokeTTSAudioUrl(audioUrl);
      }
    };
  }, [text, languageCode]);

  // Auto-play if enabled
  useEffect(() => {
    if (autoPlay && audioUrl && !isPlaying) {
      playAudio();
    }
  }, [audioUrl, autoPlay]);

  const generateAudio = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await synthesizeSpeech(text, languageCode);
      
      // Cleanup old URL
      if (audioUrl) {
        revokeTTSAudioUrl(audioUrl);
      }
      
      setAudioUrl(response.audioUrl);
    } catch (err) {
      console.error('Audio generation error:', err);
      setError('Failed to generate audio commentary');
    } finally {
      setIsLoading(false);
    }
  };

  const playAudio = () => {
    if (audioRef.current && audioUrl) {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      pauseAudio();
    } else {
      playAudio();
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const handleAudioEnd = () => {
    setIsPlaying(false);
    if (onPlaybackEnd) {
      onPlaybackEnd();
    }
  };

  if (!isAudioSupported()) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-sm text-yellow-800">
          Audio playback is not supported in your browser.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
          <span className="text-lg">🎙️</span>
          AI Commentary Audio
        </h3>
        {isLoading && (
          <span className="text-xs text-blue-600 animate-pulse">Generating...</span>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded p-2 mb-3">
          <p className="text-xs text-red-600">{error}</p>
        </div>
      )}

      {/* Audio Element */}
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onEnded={handleAudioEnd}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          aria-label="Commentary audio player"
        />
      )}

      {/* Waveform Animation */}
      <div className="mb-4 h-16 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg flex items-center justify-center gap-1 px-4">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className={`w-1 bg-gradient-to-t from-blue-500 to-purple-500 rounded-full transition-all duration-300 ${
              isPlaying ? 'animate-waveform' : 'h-2'
            }`}
            style={{
              height: isPlaying ? `${Math.random() * 40 + 10}px` : '8px',
              animationDelay: `${i * 0.05}s`,
            }}
            aria-hidden="true"
          />
        ))}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        {/* Play/Pause Button */}
        <button
          onClick={togglePlayPause}
          disabled={isLoading || !audioUrl}
          className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white flex items-center justify-center transition-colors shadow-md"
          aria-label={isPlaying ? 'Pause commentary' : 'Play commentary'}
        >
          {isPlaying ? (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M5 4h3v12H5V4zm7 0h3v12h-3V4z" />
            </svg>
          ) : (
            <svg className="w-5 h-5 ml-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M6 4l10 6-10 6V4z" />
            </svg>
          )}
        </button>

        {/* Mute Button */}
        <button
          onClick={toggleMute}
          disabled={!audioUrl}
          className="flex-shrink-0 w-8 h-8 rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 flex items-center justify-center transition-colors"
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" />
            </svg>
          )}
        </button>

        {/* Volume Slider */}
        <div className="flex-1 flex items-center gap-2">
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={handleVolumeChange}
            disabled={!audioUrl || isMuted}
            className="flex-1 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: `linear-gradient(to right, #3B82F6 0%, #3B82F6 ${volume * 100}%, #E5E7EB ${volume * 100}%, #E5E7EB 100%)`,
            }}
            aria-label="Volume control"
          />
          <span className="text-xs text-gray-500 w-8 text-right">
            {Math.round(volume * 100)}%
          </span>
        </div>
      </div>

      {/* Transcript */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-500 mb-1">Transcript:</p>
        <p className="text-sm text-gray-700 leading-relaxed">{text}</p>
        <p className="text-xs text-gray-400 mt-2 italic">Powered by Google Cloud Text-to-Speech</p>
      </div>
    </div>
  );
};

export default AudioPlayer;

// Made with Bob
