'use client';
import {
  collection,
  doc,
  writeBatch,
  Timestamp,
  serverTimestamp,
  increment,
  runTransaction,
} from 'firebase/firestore';
import type { Firestore } from 'firebase/firestore';
import type { Expense, SavingGoal, UserProfile, Challenge } from './types';
import {
  addDocumentNonBlocking,
  setDocumentNonBlocking,
  updateDocumentNonBlocking,
} from '@/firebase/non-blocking-updates';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

// USER PROFILE
export const createUserProfile = (db: Firestore, userId: string) => {
  const userRef = doc(db, 'users', userId);
  const initialProfile: UserProfile = {
    id: userId,
    level: 'موفر ذكي',
    streak: 0,
    totalSaved: 0,
  };
  setDocumentNonBlocking(userRef, initialProfile, { merge: false });

  // Also create a default saving goal
  const goalRef = doc(collection(db, 'users', userId, 'savingGoals'));
  const initialGoal: Omit<SavingGoal, 'id' | 'userId'> = {
    title: 'رحلة الأحلام',
    targetAmount: 500000,
    currentAmount: 0,
    imageUrl: 'https://picsum.photos/seed/travel-goal/800/400',
  };
  setDocumentNonBlocking(goalRef, initialGoal, { merge: false });
};

export const incrementStreak = (db: Firestore, userId: string) => {
  const userRef = doc(db, 'users', userId);
  updateDocumentNonBlocking(userRef, {
    streak: increment(1),
  });
};

export const resetStreak = (db: Firestore, userId: string) => {
  const userRef = doc(db, 'users', userId);
  updateDocumentNonBlocking(userRef, {
    streak: 0,
  });
};

// EXPENSES
export const addExpense = (
  db: Firestore,
  userId: string,
  expenseData: Omit<Expense, 'id' | 'date' | 'userId'>
) => {
  const expensesColRef = collection(db, 'users', userId, 'expenses');
  addDocumentNonBlocking(expensesColRef, {
    ...expenseData,
    userId: userId,
    date: serverTimestamp(),
  });
  // Reset streak whenever an expense is added
  resetStreak(db, userId);
};

// SAVING GOALS
export const updateSavingGoal = (
  db: Firestore,
  userId: string,
  goalId: string,
  data: Partial<SavingGoal>
) => {
  const goalRef = doc(db, 'users', userId, 'savingGoals', goalId);
  updateDocumentNonBlocking(goalRef, data);
};

export const addFundsToGoal = (
  db: Firestore,
  userId: string,
  goalId: string,
  amount: number
) => {
  const goalRef = doc(db, 'users', userId, 'savingGoals', goalId);
  const userRef = doc(db, 'users', userId);

  runTransaction(db, async (transaction) => {
    const goalDoc = await transaction.get(goalRef);
    if (!goalDoc.exists()) {
      throw 'Goal does not exist!';
    }

    const newCurrentAmount = (goalDoc.data().currentAmount || 0) + amount;
    transaction.update(goalRef, { currentAmount: newCurrentAmount });
    transaction.update(userRef, { totalSaved: increment(amount) });
  }).catch((error) => {
    console.error('Transaction failed: ', error);
    const contextualError = new FirestorePermissionError({
      path: `TRANSACTION on ${userRef.path} and ${goalRef.path}`,
      operation: 'write',
    });
    errorEmitter.emit('permission-error', contextualError);
  });
};

// CHALLENGES
export const createChallenge = (
  db: Firestore,
  userId: string,
  challengeData: Omit<Challenge, 'id' | 'userId' | 'createdAt'>
) => {
  const challengeColRef = collection(db, 'users', userId, 'challenges');
  addDocumentNonBlocking(challengeColRef, {
    ...challengeData,
    userId: userId,
    createdAt: serverTimestamp(),
  });
};

export const completeChallenge = (
  db: Firestore,
  userId: string,
  challengeId: string,
  estimatedSavings: number
) => {
  const challengeRef = doc(db, 'users', userId, 'challenges', challengeId);
  const userRef = doc(db, 'users', userId);

  const batch = writeBatch(db);
  batch.update(challengeRef, { isCompleted: true, progress: 100 });
  batch.update(userRef, { totalSaved: increment(estimatedSavings) });
  batch.commit().catch((error) => {
    console.error('Batch write failed: ', error);
    const contextualError = new FirestorePermissionError({
      path: `BATCH on ${challengeRef.path} and ${userRef.path}`,
      operation: 'write',
    });
    errorEmitter.emit('permission-error', contextualError);
  });
};

export const updateChallengeProgress = (
  db: Firestore,
  userId: string,
  challengeId: string,
  progress: number
) => {
  const challengeRef = doc(db, 'users', userId, 'challenges', challengeId);
  updateDocumentNonBlocking(challengeRef, { progress });
};
