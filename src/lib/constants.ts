import type { ExpenseCategory } from './types';
import { Utensils, Bus, Coffee, FerrisWheel } from 'lucide-react';

export const CATEGORIES: { name: ExpenseCategory; icon: React.FC<React.SVGProps<SVGSVGElement>> }[] = [
    { name: 'Food', icon: Utensils },
    { name: 'Transport', icon: Bus },
    { name: 'Coffee', icon: Coffee },
    { name: 'Fun', icon: FerrisWheel },
];
