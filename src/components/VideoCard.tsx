import React, { memo } from 'react';

interface Video {
  id: string;
  title: string;
  channelTitle: string;
  thumbnail: string;
  viewCount: number;
  isLive: boolean;
}

interface VideoCardProps {
  video: Video;
}

const VideoCard: React.FC<VideoCardProps> = ({ video }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="relative">
        <img
          src={video.thumbnail}
          alt={video.title}
          className="w-full h-48 object-cover"
          loading="lazy"
        />
        {video.isLive && (
          <span className="absolute top-2 right-2 bg-red-600 text-white px-2 py-1 text-xs font-bold rounded">
            🔴 LIVE
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-lg mb-2 line-clamp-2">{video.title}</h3>
        <p className="text-sm text-gray-600 mb-2">{video.channelTitle}</p>
        <p className="text-xs text-gray-500 mb-3">{video.viewCount.toLocaleString()} views</p>
        <a
          href={`https://www.youtube.com/watch?v=${video.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors text-sm"
        >
          Watch on YouTube
        </a>
      </div>
    </div>
  );
};

export default memo(VideoCard);

// Made with Bob
