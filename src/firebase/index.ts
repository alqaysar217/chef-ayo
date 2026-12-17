'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { initializeFirestore, Firestore, getFirestore } from 'firebase/firestore';

// Variables to cache the instances
let firebaseApp: FirebaseApp | null = null;
let firestore: Firestore | null = null;
let auth: Auth | null = null;

/**
 * Initializes Firebase services in a stable, singleton manner.
 * Ensures that Firestore is initialized with the correct settings only once.
 */
export function initializeFirebase() {
  // Ensure this only runs on the client
  if (typeof window === 'undefined') {
    return {
      firebaseApp: null as any,
      auth: null as any,
      firestore: null as any,
    };
  }

  if (!getApps().length) {
    firebaseApp = initializeApp(firebaseConfig);
  } else {
    firebaseApp = getApp();
  }

  // Only initialize Firestore if it hasn't been initialized yet
  if (!firestore) {
    try {
      // First, try to get the existing Firestore instance to avoid re-initialization errors
      // getFirestore() will return the default instance if it's already been initialized
      firestore = getFirestore(firebaseApp);
    } catch (e) {
      // If it hasn't been initialized at all, initialize it with required settings
      try {
        firestore = initializeFirestore(firebaseApp, {
          experimentalForceLongPolling: true,
        });
      } catch (innerError) {
        // Ultimate fallback to prevent application crash
        firestore = getFirestore(firebaseApp);
      }
    }
  }

  if (!auth) {
    auth = getAuth(firebaseApp);
  }

  return {
    firebaseApp,
    auth,
    firestore,
  };
}

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
