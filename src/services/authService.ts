/**
 * Firebase Authentication Service for FanPulse
 * Handles Google sign-in and user profile management
 */

import { initializeApp } from 'firebase/app';
import type { FirebaseApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
} from 'firebase/auth';
import type { Auth, User } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import type { Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let firestore: Firestore | null = null;

export interface FanProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
  favoriteTeam: string;
  favoriteSport: string;
  matchesWatched: number;
  pollsVoted: number;
  joinedAt: string;
  lastActive: string;
}

/**
 * Initialize Firebase Auth
 */
export function initializeAuth(): void {
  if (!firebaseConfig.apiKey) {
    console.warn('Firebase Auth configuration incomplete');
    return;
  }

  try {
    if (!app) {
      app = initializeApp(firebaseConfig);
    }
    auth = getAuth(app);
    firestore = getFirestore(app);
    console.log('Firebase Auth initialized successfully');
  } catch (error) {
    console.error('Firebase Auth initialization error:', error);
  }
}

/**
 * Sign in with Google
 */
export async function signInWithGoogle(): Promise<FanProfile | null> {
  if (!auth) {
    initializeAuth();
  }

  if (!auth) {
    throw new Error('Firebase Auth not initialized');
  }

  try {
    const provider = new GoogleAuthProvider();
    provider.addScope('profile');
    provider.addScope('email');

    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    // Create or update user profile
    const profile = await createOrUpdateProfile(user);
    return profile;
  } catch (error: any) {
    console.error('Google sign-in error:', error);
    
    // Handle specific error cases
    if (error.code === 'auth/popup-closed-by-user') {
      throw new Error('Sign-in cancelled');
    } else if (error.code === 'auth/popup-blocked') {
      throw new Error('Pop-up blocked. Please allow pop-ups for this site.');
    } else {
      throw new Error('Sign-in failed. Please try again.');
    }
  }
}

/**
 * Sign out current user
 */
export async function signOutUser(): Promise<void> {
  if (!auth) {
    return;
  }

  try {
    await signOut(auth);
  } catch (error) {
    console.error('Sign-out error:', error);
    throw new Error('Sign-out failed');
  }
}

/**
 * Get current user
 */
export function getCurrentUser(): User | null {
  if (!auth) {
    return null;
  }
  return auth.currentUser;
}

/**
 * Listen to auth state changes
 */
export function onAuthStateChange(callback: (user: User | null) => void): () => void {
  if (!auth) {
    initializeAuth();
  }

  if (!auth) {
    return () => {};
  }

  return onAuthStateChanged(auth, callback);
}

/**
 * Create or update user profile in Firestore
 */
async function createOrUpdateProfile(user: User): Promise<FanProfile> {
  if (!firestore) {
    throw new Error('Firestore not initialized');
  }

  const userRef = doc(firestore, 'users', user.uid);
  const userDoc = await getDoc(userRef);

  const now = new Date().toISOString();

  if (userDoc.exists()) {
    // Update existing profile
    await updateDoc(userRef, {
      displayName: user.displayName || 'Fan',
      email: user.email || '',
      photoURL: user.photoURL || null,
      lastActive: now,
    });

    return {
      ...userDoc.data(),
      lastActive: now,
    } as FanProfile;
  } else {
    // Create new profile
    const newProfile: FanProfile = {
      uid: user.uid,
      displayName: user.displayName || 'Fan',
      email: user.email || '',
      photoURL: user.photoURL || null,
      favoriteTeam: '',
      favoriteSport: 'Football',
      matchesWatched: 0,
      pollsVoted: 0,
      joinedAt: now,
      lastActive: now,
    };

    await setDoc(userRef, newProfile);
    return newProfile;
  }
}

/**
 * Get user profile from Firestore
 */
export async function getUserProfile(uid: string): Promise<FanProfile | null> {
  if (!firestore) {
    return null;
  }

  try {
    const userRef = doc(firestore, 'users', uid);
    const userDoc = await getDoc(userRef);

    if (userDoc.exists()) {
      return userDoc.data() as FanProfile;
    }
    return null;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
}

/**
 * Update user profile
 */
export async function updateUserProfile(
  uid: string,
  updates: Partial<FanProfile>
): Promise<void> {
  if (!firestore) {
    throw new Error('Firestore not initialized');
  }

  try {
    const userRef = doc(firestore, 'users', uid);
    await updateDoc(userRef, {
      ...updates,
      lastActive: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw new Error('Failed to update profile');
  }
}

/**
 * Increment matches watched count
 */
export async function incrementMatchesWatched(uid: string): Promise<void> {
  if (!firestore) {
    return;
  }

  try {
    const profile = await getUserProfile(uid);
    if (profile) {
      await updateUserProfile(uid, {
        matchesWatched: profile.matchesWatched + 1,
      });
    }
  } catch (error) {
    console.error('Error incrementing matches watched:', error);
  }
}

/**
 * Increment polls voted count
 */
export async function incrementPollsVoted(uid: string): Promise<void> {
  if (!firestore) {
    return;
  }

  try {
    const profile = await getUserProfile(uid);
    if (profile) {
      await updateUserProfile(uid, {
        pollsVoted: profile.pollsVoted + 1,
      });
    }
  } catch (error) {
    console.error('Error incrementing polls voted:', error);
  }
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return getCurrentUser() !== null;
}

/**
 * Get user display name
 */
export function getUserDisplayName(): string {
  const user = getCurrentUser();
  return user?.displayName || 'Guest';
}

/**
 * Get user photo URL
 */
export function getUserPhotoURL(): string | null {
  const user = getCurrentUser();
  return user?.photoURL || null;
}

// Made with Bob
