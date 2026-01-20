import type { ExpenseCategory } from './types';
import { Utensils, Bus, Coffee, Film, ShoppingCart, Lightbulb, Home, CreditCard, Receipt, Ellipsis } from 'lucide-react';

export const CATEGORIES: { name: ExpenseCategory; icon: React.FC<React.SVGProps<SVGSVGElement>> }[] = [
    { name: 'أكل', icon: Utensils },
    { name: 'مواصلات', icon: Bus },
    { name: 'قهوة', icon: Coffee },
    { name: 'ترفيه', icon: Film },
    { name: 'بقالة', icon: ShoppingCart },
    { name: 'خدمات', icon: Lightbulb },
    { name: 'إيجار', icon: Home },
    { name: 'تسوق', icon: CreditCard },
    { name: 'فواتير', icon: Receipt },
    { name: 'أخرى', icon: Ellipsis },
];
