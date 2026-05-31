/**
 * UserProfile Component for FanPulse
 * Displays user profile with Firebase Google sign-in
 */

import React, { useState, useEffect } from 'react';
import {
  signInWithGoogle,
  signOutUser,
  getUserProfile,
  updateUserProfile,
  onAuthStateChange,
} from '../services/authService';
import type { FanProfile } from '../services/authService';
import { SUPPORTED_SPORTS } from '../utils/constants';

interface UserProfileProps {
  onProfileUpdate?: (profile: FanProfile | null) => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ onProfileUpdate }) => {
  const [profile, setProfile] = useState<FanProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    favoriteTeam: '',
    favoriteSport: 'Football',
  });

  useEffect(() => {
    // Listen to auth state changes
    const unsubscribe = onAuthStateChange(async (user) => {
      if (user) {
        const userProfile = await getUserProfile(user.uid);
        setProfile(userProfile);
        if (onProfileUpdate) {
          onProfileUpdate(userProfile);
        }
      } else {
        setProfile(null);
        if (onProfileUpdate) {
          onProfileUpdate(null);
        }
      }
    });

    return () => unsubscribe();
  }, [onProfileUpdate]);

  const handleSignIn = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const userProfile = await signInWithGoogle();
      setProfile(userProfile);
      if (onProfileUpdate) {
        onProfileUpdate(userProfile);
      }
    } catch (err: any) {
      setError(err.message || 'Sign-in failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      setProfile(null);
      setIsEditing(false);
      if (onProfileUpdate) {
        onProfileUpdate(null);
      }
    } catch (err: any) {
      setError(err.message || 'Sign-out failed');
    }
  };

  const handleEditToggle = () => {
    if (profile) {
      setEditForm({
        favoriteTeam: profile.favoriteTeam,
        favoriteSport: profile.favoriteSport,
      });
      setIsEditing(!isEditing);
    }
  };

  const handleSaveProfile = async () => {
    if (!profile) return;

    setIsLoading(true);
    setError(null);

    try {
      await updateUserProfile(profile.uid, editForm);
      const updatedProfile = await getUserProfile(profile.uid);
      setProfile(updatedProfile);
      setIsEditing(false);
      if (onProfileUpdate) {
        onProfileUpdate(updatedProfile);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  // Guest mode (not signed in)
  if (!profile) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
          </div>
          
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Welcome to FanPulse!
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Sign in to personalize your experience, vote in polls, and track your favorite teams.
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <button
            onClick={handleSignIn}
            disabled={isLoading}
            className="w-full bg-white hover:bg-gray-50 text-gray-700 font-medium py-2.5 px-4 border border-gray-300 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Sign in with Google"
          >
            {isLoading ? (
              <span className="text-sm">Signing in...</span>
            ) : (
              <>
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span className="text-sm">Sign in with Google</span>
              </>
            )}
          </button>

          <p className="text-xs text-gray-500 mt-4">
            🎭 Guest mode: You can view content but cannot vote or comment
          </p>
        </div>
      </div>
    );
  }

  // Signed in - show profile
  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {profile.photoURL ? (
            <img
              src={profile.photoURL}
              alt={profile.displayName}
              className="w-12 h-12 rounded-full border-2 border-blue-500"
            />
          ) : (
            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
              {profile.displayName.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {profile.displayName}
            </h3>
            <p className="text-sm text-gray-500">{profile.email}</p>
          </div>
        </div>

        <button
          onClick={handleSignOut}
          className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
          aria-label="Sign out"
        >
          Sign Out
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {isEditing ? (
        <div className="space-y-4">
          <div>
            <label htmlFor="favorite-team" className="block text-sm font-medium text-gray-700 mb-1">
              Favorite Team
            </label>
            <input
              id="favorite-team"
              type="text"
              value={editForm.favoriteTeam}
              onChange={(e) => setEditForm({ ...editForm, favoriteTeam: e.target.value })}
              placeholder="e.g., Real Madrid, Mumbai Indians"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="favorite-sport" className="block text-sm font-medium text-gray-700 mb-1">
              Favorite Sport
            </label>
            <select
              id="favorite-sport"
              value={editForm.favoriteSport}
              onChange={(e) => setEditForm({ ...editForm, favoriteSport: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {SUPPORTED_SPORTS.map((sport) => (
                <option key={sport} value={sport}>
                  {sport}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleSaveProfile}
              disabled={isLoading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : 'Save'}
            </button>
            <button
              onClick={handleEditToggle}
              disabled={isLoading}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-4 py-3 border-t border-gray-200">
            <div>
              <p className="text-xs text-gray-500">Favorite Team</p>
              <p className="text-sm font-medium text-gray-900">
                {profile.favoriteTeam || 'Not set'}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Favorite Sport</p>
              <p className="text-sm font-medium text-gray-900">{profile.favoriteSport}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 py-3 border-t border-gray-200">
            <div>
              <p className="text-xs text-gray-500">Matches Watched</p>
              <p className="text-lg font-bold text-blue-600">{profile.matchesWatched}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Polls Voted</p>
              <p className="text-lg font-bold text-purple-600">{profile.pollsVoted}</p>
            </div>
          </div>

          <button
            onClick={handleEditToggle}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-lg transition-colors mt-3"
          >
            Edit Profile
          </button>

          <p className="text-xs text-gray-500 text-center pt-2">
            Member since {new Date(profile.joinedAt).toLocaleDateString()}
          </p>
        </div>
      )}
    </div>
  );
};

export default UserProfile;

// Made with Bob
