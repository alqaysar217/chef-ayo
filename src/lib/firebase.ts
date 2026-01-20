'use client';
import { collection, doc, setDoc, addDoc, updateDoc, writeBatch, Timestamp, serverTimestamp, increment, runTransaction } from "firebase/firestore";
import type { Firestore } from "firebase/firestore";
import type { Expense, SavingGoal, UserProfile, Challenge } from "./types";

// USER PROFILE
export const createUserProfile = async (db: Firestore, userId: string) => {
    const userRef = doc(db, 'users', userId);
    const initialProfile: Omit<UserProfile, 'id'> = {
        level: 'موفر ذكي',
        streak: 0,
        totalSaved: 0,
    };
    await setDoc(userRef, initialProfile);

    // Also create a default saving goal
    const goalRef = doc(collection(db, 'users', userId, 'savingGoals'));
    const initialGoal: Omit<SavingGoal, 'id' | 'userId'> = {
        title: 'رحلة الأحلام',
        targetAmount: 500000,
        currentAmount: 0,
        imageUrl: 'https://picsum.photos/seed/travel-goal/800/400'
    };
    await setDoc(goalRef, initialGoal);
};

export const incrementStreak = async (db: Firestore, userId: string) => {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
        streak: increment(1)
    });
};

export const resetStreak = async (db: Firestore, userId: string) => {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
        streak: 0
    });
}

// EXPENSES
export const addExpense = async (db: Firestore, userId: string, expenseData: Omit<Expense, 'id' | 'date' | 'userId'>) => {
    const expensesColRef = collection(db, 'users', userId, 'expenses');
    await addDoc(expensesColRef, {
        ...expenseData,
        userId: userId,
        date: serverTimestamp()
    });
    // Reset streak whenever an expense is added
    await resetStreak(db, userId);
};

// SAVING GOALS
export const updateSavingGoal = async (db: Firestore, userId: string, goalId: string, data: Partial<SavingGoal>) => {
    const goalRef = doc(db, 'users', userId, 'savingGoals', goalId);
    await updateDoc(goalRef, data);
};

export const addFundsToGoal = async (db: Firestore, userId: string, goalId: string, amount: number) => {
    const goalRef = doc(db, 'users', userId, 'savingGoals', goalId);
    const userRef = doc(db, 'users', userId);

    await runTransaction(db, async (transaction) => {
        const goalDoc = await transaction.get(goalRef);
        if (!goalDoc.exists()) {
            throw "Goal does not exist!";
        }
        
        const newCurrentAmount = (goalDoc.data().currentAmount || 0) + amount;
        transaction.update(goalRef, { currentAmount: newCurrentAmount });
        transaction.update(userRef, { totalSaved: increment(amount) });
    });
};

// CHALLENGES
export const createChallenge = async (db: Firestore, userId: string, challengeData: Omit<Challenge, 'id' | 'userId' | 'createdAt'>) => {
    const challengeColRef = collection(db, 'users', userId, 'challenges');
    await addDoc(challengeColRef, {
        ...challengeData,
        userId: userId,
        createdAt: serverTimestamp()
    });
};

export const completeChallenge = async (db: Firestore, userId: string, challengeId: string, estimatedSavings: number) => {
    const challengeRef = doc(db, 'users', userId, 'challenges', challengeId);
    const userRef = doc(db, 'users', userId);

    const batch = writeBatch(db);
    batch.update(challengeRef, { isCompleted: true, progress: 100 });
    batch.update(userRef, { totalSaved: increment(estimatedSavings) });
    await batch.commit();
}

export const updateChallengeProgress = async (db: Firestore, userId: string, challengeId: string, progress: number) => {
    const challengeRef = doc(db, 'users', userId, 'challenges', challengeId);
    await updateDoc(challengeRef, { progress });
}