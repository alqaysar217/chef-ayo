'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Expense, SavingGoal, UserProfile, WeeklyChallenge } from './types';

interface AppState {
  _hydrated: boolean;
  onboardingComplete: boolean;
  expenses: Expense[];
  profile: UserProfile;
  goal: SavingGoal;
  challenge: WeeklyChallenge | null;
  
  setHydrated: (value: boolean) => void;
  completeOnboarding: () => void;
  addExpense: (expense: Omit<Expense, 'id' | 'date'>) => void;
  incrementStreak: () => void;
  resetStreak: () => void;
  setGoal: (goal: Partial<SavingGoal>) => void;
  addToGoal: (amount: number) => void;
  setChallenge: (challenge: WeeklyChallenge) => void;
  updateChallengeProgress: () => void;
  completeChallenge: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      _hydrated: false,
      onboardingComplete: false,
      expenses: [],
      profile: {
        level: 'موفر ذكي',
        streak: 0,
        totalSaved: 0,
      },
      goal: {
        title: 'رحلة الأحلام',
        targetAmount: 500000,
        currentAmount: 75000,
        imageUrl: 'https://picsum.photos/seed/travel-goal/800/400'
      },
      challenge: null,
      
      setHydrated: (value) => set({ _hydrated: value }),
      completeOnboarding: () => set({ onboardingComplete: true }),
      addExpense: (expense) => {
        const newExpense: Expense = {
          ...expense,
          id: new Date().toISOString() + Math.random(),
          date: new Date().toISOString(),
        };
        set((state) => ({ expenses: [newExpense, ...state.expenses] }));
        if (newExpense.amount > 0) {
            get().resetStreak();
        }
        get().updateChallengeProgress();
      },
      incrementStreak: () => {
        set((state) => ({
          profile: { ...state.profile, streak: state.profile.streak + 1 },
        }));
      },
      resetStreak: () => {
        set((state) => ({
          profile: { ...state.profile, streak: 0 },
        }));
      },
      setGoal: (goal) => {
        set((state) => ({ goal: { ...state.goal, ...goal } }));
      },
      addToGoal: (amount) => {
        set((state) => ({
          goal: { ...state.goal, currentAmount: state.goal.currentAmount + amount },
          profile: { ...state.profile, totalSaved: state.profile.totalSaved + amount }
        }));
      },
      setChallenge: (challenge) => set({ challenge }),
      updateChallengeProgress: () => {
        set((state) => {
            if (!state.challenge || state.challenge.isCompleted || !state.challenge.category || !state.challenge.target) return {};
            
            const today = new Date();
            const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
            startOfWeek.setHours(0,0,0,0);
    
            const relevantExpenses = state.expenses.filter(e => 
                e.category === state.challenge?.category && new Date(e.date) >= startOfWeek
            );
            const totalSpent = relevantExpenses.reduce((sum, e) => sum + e.amount, 0);
    
            let progress = 0;
            // This logic is for "spend less than X" challenges
            if (totalSpent <= state.challenge.target) {
              // User is within budget. Progress is 100%.
              progress = 100;
            } else {
              // User has exceeded budget. Progress is 0.
              progress = 0;
            }
            // A more granular progress could be ((target - spent) / target) * 100
            // but for "complete if under" it's simpler. Let's make it granular.
            progress = ((state.challenge.target - totalSpent) / state.challenge.target) * 100;


            return {
                challenge: {
                  ...state.challenge,
                  progress: Math.min(100, Math.max(0, progress)),
                },
            };
        });
      },
      completeChallenge: () => {
        set((state) => {
          if (!state.challenge || state.challenge.isCompleted) return {};
          const newTotalSaved = state.profile.totalSaved + state.challenge.estimatedSavings;
          return {
            challenge: { ...state.challenge, isCompleted: true, progress: 100 },
            profile: { ...state.profile, totalSaved: newTotalSaved }
          };
        });
      },
    }),
    {
      name: 'pennywise-storage-ar',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
