import React, { useState } from 'react';
import { searchStadiums, getCurrentLocation } from '../services/mapsService';
import type { Stadium } from '../services/mapsService';

const StadiumMap: React.FC = () => {
  const [city, setCity] = useState('');
  const [stadiums, setStadiums] = useState<Stadium[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const results = await searchStadiums(city);
      setStadiums(results);
      if (results.length === 0) {
        setError('No stadiums found in this city');
      }
    } catch (err) {
      setError('Failed to search stadiums');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNearMe = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const location = await getCurrentLocation();
      if (location) {
        // Search stadiums near current location
        setCity('Near Me');
        const results = await searchStadiums('stadium near me');
        setStadiums(results);
      } else {
        setError('Could not get your location');
      }
    } catch (err) {
      setError('Failed to get location');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        <span>🏟️</span>
        Stadium Finder
      </h3>

      <form onSubmit={handleSearch} className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Enter city name..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300"
          >
            Search
          </button>
          <button
            type="button"
            onClick={handleNearMe}
            disabled={isLoading}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300"
          >
            📍 Near Me
          </button>
        </div>
      </form>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-8">
          <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-2 text-gray-600">Searching...</p>
        </div>
      ) : stadiums.length > 0 ? (
        <div className="space-y-3">
          {stadiums.map((stadium) => (
            <div
              key={stadium.id}
              className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
            >
              <h4 className="font-bold text-gray-800">{stadium.name}</h4>
              <p className="text-sm text-gray-600 mt-1">{stadium.address}</p>
              {stadium.rating && (
                <div className="mt-2 flex items-center gap-1">
                  <span className="text-yellow-500">⭐</span>
                  <span className="text-sm font-semibold">{stadium.rating}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500">
          <div className="text-6xl mb-4">🗺️</div>
          <p>Search for stadiums in any city</p>
        </div>
      )}
    </div>
  );
};

export default StadiumMap;

// Made with Bob
