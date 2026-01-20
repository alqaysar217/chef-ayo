export type ExpenseCategory = 'Food' | 'Transport' | 'Coffee' | 'Fun' | 'Groceries' | 'Utilities' | 'Rent' | 'Salary' | 'Shopping' | 'Entertainment' | 'Bills' | 'Others';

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
  insight: string;
  isCompleted: boolean;
  progress: number;
}
