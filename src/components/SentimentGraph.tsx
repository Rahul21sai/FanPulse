import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export interface SentimentDataPoint {
  minute: number;
  fire: number;
  angry: number;
  shocked: number;
  impressed: number;
  timestamp?: number;
}

interface SentimentGraphProps {
  data: SentimentDataPoint[];
  currentMinute?: number;
}

const SentimentGraph: React.FC<SentimentGraphProps> = ({ data }) => {
  // Process data for display
  const chartData = useMemo(() => {
    if (data.length === 0) {
      // Generate sample data points if no data
      return Array.from({ length: 10 }, (_, i) => ({
        minute: i * 10,
        fire: 0,
        angry: 0,
        shocked: 0,
        impressed: 0,
      }));
    }

    // Sort by minute
    return [...data].sort((a, b) => a.minute - b.minute);
  }, [data]);

  // Calculate total intensity for each minute
  const maxIntensity = useMemo(() => {
    return Math.max(
      ...chartData.map(d => d.fire + d.angry + d.shocked + d.impressed),
      10 // Minimum scale
    );
  }, [chartData]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const total = payload.reduce((sum: number, entry: any) => sum + entry.value, 0);
      
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200">
          <p className="font-bold text-gray-800 mb-2">Minute {label}'</p>
          <div className="space-y-1">
            {payload.map((entry: any) => (
              <div key={entry.name} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-sm capitalize">{entry.name}</span>
                </div>
                <span className="text-sm font-semibold">{entry.value}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 pt-2 border-t border-gray-200">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Total:</span>
              <span className="text-sm font-bold">{total}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="mb-4">
        <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <span>📊</span>
          Crowd Sentiment Over Time
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          Real-time emotional intensity throughout the match
        </p>
      </div>

      <div className="mb-4 flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-orange-500"></div>
          <span className="text-gray-700">🔥 Excited</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <span className="text-gray-700">😤 Angry</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-purple-500"></div>
          <span className="text-gray-700">😱 Shocked</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span className="text-gray-700">👏 Impressed</span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <AreaChart
          data={chartData}
          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorFire" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f97316" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#f97316" stopOpacity={0.1} />
            </linearGradient>
            <linearGradient id="colorAngry" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1} />
            </linearGradient>
            <linearGradient id="colorShocked" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#a855f7" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#a855f7" stopOpacity={0.1} />
            </linearGradient>
            <linearGradient id="colorImpressed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#22c55e" stopOpacity={0.1} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="minute"
            label={{ value: 'Match Minute', position: 'insideBottom', offset: -5 }}
            stroke="#6b7280"
          />
          <YAxis
            label={{ value: 'Reactions', angle: -90, position: 'insideLeft' }}
            stroke="#6b7280"
            domain={[0, maxIntensity]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="fire"
            stackId="1"
            stroke="#f97316"
            fill="url(#colorFire)"
            name="fire"
          />
          <Area
            type="monotone"
            dataKey="angry"
            stackId="1"
            stroke="#ef4444"
            fill="url(#colorAngry)"
            name="angry"
          />
          <Area
            type="monotone"
            dataKey="shocked"
            stackId="1"
            stroke="#a855f7"
            fill="url(#colorShocked)"
            name="shocked"
          />
          <Area
            type="monotone"
            dataKey="impressed"
            stackId="1"
            stroke="#22c55e"
            fill="url(#colorImpressed)"
            name="impressed"
          />
        </AreaChart>
      </ResponsiveContainer>

      {chartData.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p className="text-sm">No sentiment data yet. Reactions will appear as fans engage.</p>
        </div>
      )}
    </div>
  );
};

export default SentimentGraph;

// Made with Bob
