import React, { useState } from 'react';
import { SUPPORTED_SPORTS } from '../utils/constants';
import { validateMatchInput, validateScore } from '../utils/sportsUtils';

export interface MatchData {
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  minute: number;
  sport: string;
  recentEvent?: string;
}

interface MatchSetupFormProps {
  onSubmit?: (matchData: MatchData) => void;
  onMatchStart?: (matchData: MatchData) => void;
}

const MatchSetupForm: React.FC<MatchSetupFormProps> = ({ onSubmit, onMatchStart }) => {
  const [formData, setFormData] = useState<MatchData>({
    homeTeam: '',
    awayTeam: '',
    homeScore: 0,
    awayScore: 0,
    minute: 0,
    sport: 'Football',
    recentEvent: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    
    // Convert to number for score and minute fields
    const processedValue = ['homeScore', 'awayScore', 'minute'].includes(name)
      ? parseInt(value) || 0
      : value;

    setFormData(prev => ({
      ...prev,
      [name]: processedValue,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field);
  };

  const validateField = (field: string): boolean => {
    const newErrors: Record<string, string> = {};

    switch (field) {
      case 'homeTeam':
        if (!formData.homeTeam.trim()) {
          newErrors.homeTeam = 'Home team name is required';
        } else if (formData.homeTeam.trim() === formData.awayTeam.trim()) {
          newErrors.homeTeam = 'Home and away teams must be different';
        }
        break;

      case 'awayTeam':
        if (!formData.awayTeam.trim()) {
          newErrors.awayTeam = 'Away team name is required';
        } else if (formData.homeTeam.trim() === formData.awayTeam.trim()) {
          newErrors.awayTeam = 'Home and away teams must be different';
        }
        break;

      case 'homeScore':
      case 'awayScore':
        if (!validateScore(formData.homeScore, formData.awayScore)) {
          newErrors[field] = 'Score must be a non-negative integer';
        }
        break;

      case 'minute':
        if (formData.minute < 0) {
          newErrors.minute = 'Match minute cannot be negative';
        }
        break;
    }

    setErrors(prev => ({ ...prev, ...newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Validate team names
    if (!validateMatchInput(formData.homeTeam, formData.awayTeam, formData.sport)) {
      if (!formData.homeTeam.trim()) {
        newErrors.homeTeam = 'Home team name is required';
      }
      if (!formData.awayTeam.trim()) {
        newErrors.awayTeam = 'Away team name is required';
      }
      if (formData.homeTeam.trim() === formData.awayTeam.trim()) {
        newErrors.homeTeam = 'Home and away teams must be different';
        newErrors.awayTeam = 'Home and away teams must be different';
      }
    }

    // Validate scores
    if (!validateScore(formData.homeScore, formData.awayScore)) {
      newErrors.homeScore = 'Invalid score';
      newErrors.awayScore = 'Invalid score';
    }

    // Validate minute
    if (formData.minute < 0) {
      newErrors.minute = 'Match minute cannot be negative';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({
      homeTeam: true,
      awayTeam: true,
      homeScore: true,
      awayScore: true,
      minute: true,
      sport: true,
    });

    if (validateForm()) {
      if (onSubmit) {
        onSubmit(formData);
      }
      if (onMatchStart) {
        onMatchStart(formData);
      }
    }
  };

  const getInputClassName = (fieldName: string) => {
    const baseClass = 'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors';
    if (touched[fieldName] && errors[fieldName]) {
      return `${baseClass} border-red-500 bg-red-50`;
    }
    return `${baseClass} border-gray-300`;
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-6 space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800">Match Setup</h2>
        <p className="text-gray-600 mt-2">Enter match details to start live tracking</p>
      </div>

      {/* Sport Selection */}
      <div>
        <label htmlFor="sport" className="block text-sm font-semibold text-gray-700 mb-2">
          Sport *
        </label>
        <select
          id="sport"
          name="sport"
          value={formData.sport}
          onChange={handleChange}
          className={getInputClassName('sport')}
          required
        >
          {SUPPORTED_SPORTS.map(sport => (
            <option key={sport} value={sport}>
              {sport}
            </option>
          ))}
        </select>
      </div>

      {/* Team Names */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="homeTeam" className="block text-sm font-semibold text-gray-700 mb-2">
            Home Team *
          </label>
          <input
            type="text"
            id="homeTeam"
            name="homeTeam"
            value={formData.homeTeam}
            onChange={handleChange}
            onBlur={() => handleBlur('homeTeam')}
            className={getInputClassName('homeTeam')}
            placeholder="e.g., Real Madrid"
            required
            aria-invalid={touched.homeTeam && !!errors.homeTeam}
            aria-describedby={errors.homeTeam ? 'homeTeam-error' : undefined}
          />
          {touched.homeTeam && errors.homeTeam && (
            <p id="homeTeam-error" className="mt-1 text-sm text-red-600" role="alert">
              {errors.homeTeam}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="awayTeam" className="block text-sm font-semibold text-gray-700 mb-2">
            Away Team *
          </label>
          <input
            type="text"
            id="awayTeam"
            name="awayTeam"
            value={formData.awayTeam}
            onChange={handleChange}
            onBlur={() => handleBlur('awayTeam')}
            className={getInputClassName('awayTeam')}
            placeholder="e.g., Barcelona"
            required
            aria-invalid={touched.awayTeam && !!errors.awayTeam}
            aria-describedby={errors.awayTeam ? 'awayTeam-error' : undefined}
          />
          {touched.awayTeam && errors.awayTeam && (
            <p id="awayTeam-error" className="mt-1 text-sm text-red-600" role="alert">
              {errors.awayTeam}
            </p>
          )}
        </div>
      </div>

      {/* Scores */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="homeScore" className="block text-sm font-semibold text-gray-700 mb-2">
            Home Score *
          </label>
          <input
            type="number"
            id="homeScore"
            name="homeScore"
            value={formData.homeScore}
            onChange={handleChange}
            onBlur={() => handleBlur('homeScore')}
            className={getInputClassName('homeScore')}
            min="0"
            required
            aria-invalid={touched.homeScore && !!errors.homeScore}
          />
          {touched.homeScore && errors.homeScore && (
            <p className="mt-1 text-sm text-red-600" role="alert">
              {errors.homeScore}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="awayScore" className="block text-sm font-semibold text-gray-700 mb-2">
            Away Score *
          </label>
          <input
            type="number"
            id="awayScore"
            name="awayScore"
            value={formData.awayScore}
            onChange={handleChange}
            onBlur={() => handleBlur('awayScore')}
            className={getInputClassName('awayScore')}
            min="0"
            required
            aria-invalid={touched.awayScore && !!errors.awayScore}
          />
          {touched.awayScore && errors.awayScore && (
            <p className="mt-1 text-sm text-red-600" role="alert">
              {errors.awayScore}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="minute" className="block text-sm font-semibold text-gray-700 mb-2">
            Match Minute *
          </label>
          <input
            type="number"
            id="minute"
            name="minute"
            value={formData.minute}
            onChange={handleChange}
            onBlur={() => handleBlur('minute')}
            className={getInputClassName('minute')}
            min="0"
            required
            aria-invalid={touched.minute && !!errors.minute}
          />
          {touched.minute && errors.minute && (
            <p className="mt-1 text-sm text-red-600" role="alert">
              {errors.minute}
            </p>
          )}
        </div>
      </div>

      {/* Recent Event (Optional) */}
      <div>
        <label htmlFor="recentEvent" className="block text-sm font-semibold text-gray-700 mb-2">
          Recent Event (Optional)
        </label>
        <textarea
          id="recentEvent"
          name="recentEvent"
          value={formData.recentEvent}
          onChange={handleChange}
          className={getInputClassName('recentEvent')}
          placeholder="e.g., Goal by Messi, Red card, Penalty saved..."
          rows={2}
        />
        <p className="mt-1 text-xs text-gray-500">
          Describe any recent significant event in the match
        </p>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        Start Live Dashboard
      </button>

      <p className="text-xs text-gray-500 text-center">
        * Required fields
      </p>
    </form>
  );
};

export default MatchSetupForm;

// Made with Bob
