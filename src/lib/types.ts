export type ExpenseCategory = 'أكل' | 'مواصلات' | 'قهوة' | 'ترفيه' | 'بقالة' | 'خدمات' | 'إيجار' | 'راتب' | 'تسوق' | 'فواتير' | 'أخرى';

export interface Expense {
  id: string;
  amount: number;
  category: ExpenseCategory;
  description?: string;
  date: string; // ISO 8601 string
}

export interface SavingGoal {
  title: string;
  targetAmount: number;
  currentAmount: number;
  imageUrl?: string;
}

export interface UserProfile {
  level: string;
  streak: number;
  totalSaved: number;
}

export interface WeeklyChallenge {
  id: string;
  challenge: string;
  rewardPoints: number;
  estimatedSavings: number;
  isCompleted: boolean;
  progress: number;
  category?: ExpenseCategory;
  target?: number; 
}
