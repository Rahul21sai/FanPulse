/**
 * Firebase Service for FanPulse
 * Handles Realtime Database operations for polls, reactions, and match feed
 */

import { initializeApp } from 'firebase/app';
import type { FirebaseApp } from 'firebase/app';
import {
  getDatabase,
  ref,
  set,
  get,
  onValue,
  increment,
  off,
} from 'firebase/database';
import type { Database } from 'firebase/database';
import { FIREBASE_COLLECTIONS } from '../utils/constants';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
};

let app: FirebaseApp | null = null;
let database: Database | null = null;

/**
 * Initialize Firebase
 */
export function initializeFirebase(): void {
  if (!firebaseConfig.apiKey || !firebaseConfig.databaseURL) {
    console.warn('Firebase configuration incomplete. Some features may not work.');
    return;
  }

  try {
    app = initializeApp(firebaseConfig);
    database = getDatabase(app);
    console.log('Firebase initialized successfully');
  } catch (error) {
    console.error('Error initializing Firebase:', error);
  }
}

/**
 * Check if Firebase is configured
 */
export function isFirebaseConfigured(): boolean {
  return !!database;
}

// ============= POLLS =============

export interface PollOption {
  label: string;
  votes: number;
}

export interface Poll {
  id: string;
  matchId: string;
  question: string;
  options: PollOption[];
  totalVotes: number;
  createdAt: number;
}

/**
 * Create a new poll
 */
export async function createPoll(
  matchId: string,
  question: string,
  options: string[]
): Promise<string> {
  if (!database) throw new Error('Firebase not initialized');

  const pollId = `poll_${Date.now()}`;
  const pollRef = ref(database, `${FIREBASE_COLLECTIONS.POLLS}/${matchId}/${pollId}`);

  const poll: Poll = {
    id: pollId,
    matchId,
    question,
    options: options.map(label => ({ label, votes: 0 })),
    totalVotes: 0,
    createdAt: Date.now(),
  };

  await set(pollRef, poll);
  return pollId;
}

/**
 * Vote on a poll
 */
export async function voteOnPoll(
  matchId: string,
  pollId: string,
  optionLabel: string
): Promise<void> {
  if (!database) throw new Error('Firebase not initialized');

  const pollRef = ref(database, `${FIREBASE_COLLECTIONS.POLLS}/${matchId}/${pollId}`);
  const snapshot = await get(pollRef);

  if (!snapshot.exists()) {
    throw new Error('Poll not found');
  }

  const poll = snapshot.val() as Poll;
  const optionIndex = poll.options.findIndex(opt => opt.label === optionLabel);

  if (optionIndex === -1) {
    throw new Error('Option not found');
  }

  // Update the specific option's votes
  const optionRef = ref(
    database,
    `${FIREBASE_COLLECTIONS.POLLS}/${matchId}/${pollId}/options/${optionIndex}/votes`
  );
  await set(optionRef, increment(1));

  // Update total votes
  const totalRef = ref(
    database,
    `${FIREBASE_COLLECTIONS.POLLS}/${matchId}/${pollId}/totalVotes`
  );
  await set(totalRef, increment(1));
}

/**
 * Subscribe to poll updates
 */
export function subscribeToPoll(
  matchId: string,
  pollId: string,
  callback: (poll: Poll | null) => void
): () => void {
  if (!database) {
    console.warn('Firebase not initialized');
    return () => {};
  }

  const pollRef = ref(database, `${FIREBASE_COLLECTIONS.POLLS}/${matchId}/${pollId}`);

  const unsubscribe = onValue(pollRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val() as Poll);
    } else {
      callback(null);
    }
  });

  return () => off(pollRef, 'value', unsubscribe);
}

/**
 * Get all polls for a match
 */
export async function getMatchPolls(matchId: string): Promise<Poll[]> {
  if (!database) throw new Error('Firebase not initialized');

  const pollsRef = ref(database, `${FIREBASE_COLLECTIONS.POLLS}/${matchId}`);
  const snapshot = await get(pollsRef);

  if (!snapshot.exists()) {
    return [];
  }

  const pollsData = snapshot.val();
  return Object.values(pollsData) as Poll[];
}

// ============= REACTIONS =============

export interface Reactions {
  fire: number;
  angry: number;
  shocked: number;
  impressed: number;
}

/**
 * Add a reaction
 */
export async function addReaction(
  matchId: string,
  reactionType: keyof Reactions
): Promise<void> {
  if (!database) throw new Error('Firebase not initialized');

  const reactionRef = ref(
    database,
    `${FIREBASE_COLLECTIONS.REACTIONS}/${matchId}/${reactionType}`
  );
  await set(reactionRef, increment(1));
}

/**
 * Subscribe to reactions
 */
export function subscribeToReactions(
  matchId: string,
  callback: (reactions: Reactions) => void
): () => void {
  if (!database) {
    console.warn('Firebase not initialized');
    return () => {};
  }

  const reactionsRef = ref(database, `${FIREBASE_COLLECTIONS.REACTIONS}/${matchId}`);

  const unsubscribe = onValue(reactionsRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val();
      callback({
        fire: data.fire || 0,
        angry: data.angry || 0,
        shocked: data.shocked || 0,
        impressed: data.impressed || 0,
      });
    } else {
      callback({ fire: 0, angry: 0, shocked: 0, impressed: 0 });
    }
  });

  return () => off(reactionsRef, 'value', unsubscribe);
}

/**
 * Get current reactions
 */
export async function getReactions(matchId: string): Promise<Reactions> {
  if (!database) throw new Error('Firebase not initialized');

  const reactionsRef = ref(database, `${FIREBASE_COLLECTIONS.REACTIONS}/${matchId}`);
  const snapshot = await get(reactionsRef);

  if (!snapshot.exists()) {
    return { fire: 0, angry: 0, shocked: 0, impressed: 0 };
  }

  const data = snapshot.val();
  return {
    fire: data.fire || 0,
    angry: data.angry || 0,
    shocked: data.shocked || 0,
    impressed: data.impressed || 0,
  };
}

// ============= MATCH FEED =============

export interface MatchFeedEvent {
  id: string;
  matchId: string;
  minute: number;
  event: string;
  type: 'goal' | 'card' | 'substitution' | 'kickoff' | 'halftime' | 'fulltime' | 'other';
  team?: 'home' | 'away';
  timestamp: number;
}

/**
 * Add match event
 */
export async function addMatchEvent(event: Omit<MatchFeedEvent, 'id'>): Promise<string> {
  if (!database) throw new Error('Firebase not initialized');

  const eventId = `event_${Date.now()}`;
  const eventRef = ref(
    database,
    `${FIREBASE_COLLECTIONS.MATCH_FEED}/${event.matchId}/${eventId}`
  );

  const fullEvent: MatchFeedEvent = {
    ...event,
    id: eventId,
  };

  await set(eventRef, fullEvent);
  return eventId;
}

/**
 * Subscribe to match feed
 */
export function subscribeToMatchFeed(
  matchId: string,
  callback: (events: MatchFeedEvent[]) => void
): () => void {
  if (!database) {
    console.warn('Firebase not initialized');
    return () => {};
  }

  const feedRef = ref(database, `${FIREBASE_COLLECTIONS.MATCH_FEED}/${matchId}`);

  const unsubscribe = onValue(feedRef, (snapshot) => {
    if (snapshot.exists()) {
      const eventsData = snapshot.val();
      const events = Object.values(eventsData) as MatchFeedEvent[];
      callback(events);
    } else {
      callback([]);
    }
  });

  return () => off(feedRef, 'value', unsubscribe);
}

/**
 * Get match feed events
 */
export async function getMatchFeed(matchId: string): Promise<MatchFeedEvent[]> {
  if (!database) throw new Error('Firebase not initialized');

  const feedRef = ref(database, `${FIREBASE_COLLECTIONS.MATCH_FEED}/${matchId}`);
  const snapshot = await get(feedRef);

  if (!snapshot.exists()) {
    return [];
  }

  const eventsData = snapshot.val();
  return Object.values(eventsData) as MatchFeedEvent[];
}

// ============= VIEWER COUNT =============

/**
 * Increment viewer count
 */
export async function incrementViewerCount(matchId: string): Promise<void> {
  if (!database) throw new Error('Firebase not initialized');

  const viewerRef = ref(database, `${FIREBASE_COLLECTIONS.MATCHES}/${matchId}/viewerCount`);
  await set(viewerRef, increment(1));
}

/**
 * Subscribe to viewer count
 */
export function subscribeToViewerCount(
  matchId: string,
  callback: (count: number) => void
): () => void {
  if (!database) {
    console.warn('Firebase not initialized');
    return () => {};
  }

  const viewerRef = ref(database, `${FIREBASE_COLLECTIONS.MATCHES}/${matchId}/viewerCount`);

  const unsubscribe = onValue(viewerRef, (snapshot) => {
    callback(snapshot.exists() ? snapshot.val() : 0);
  });

  return () => off(viewerRef, 'value', unsubscribe);
}

// Made with Bob
