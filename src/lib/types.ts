import { Timestamp } from "firebase/firestore";

export type ExpenseCategory = 'أكل' | 'مواصلات' | 'قهوة' | 'ترفيه' | 'بقالة' | 'خدمات' | 'إيجار' | 'راتب' | 'تسوق' | 'فواتير' | 'أخرى';

export interface Expense {
  id: string;
  userId: string;
  amount: number;
  category: ExpenseCategory;
  description?: string;
  date: Timestamp;
}

export interface SavingGoal {
  id: string;
  userId: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  imageUrl?: string;
}

export interface UserProfile {
  id: string;
  level: string;
  streak: number;
  totalSaved: number;
}

export interface Challenge {
  id: string;
  userId: string;
  challenge: string;
  rewardPoints: number;
  estimatedSavings: number;
  isCompleted: boolean;
  progress: number;
  category?: ExpenseCategory;
  target?: number;
  createdAt: Timestamp;
}
