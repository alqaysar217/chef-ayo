'use client';

import { cn } from '@/lib/utils';
import { Home, Shield, BarChart2, Flag, User, Plus } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/insights', label: 'Insights', icon: BarChart2 },
  { href: 'add', label: 'Add', icon: Plus },
  { href: '/challenges', label: 'Challenges', icon: Shield },
  { href: '/profile', label: 'Profile', icon: User },
];

export default function BottomNav({ onAddExpenseClick }: { onAddExpenseClick: () => void }) {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-0 left-0 right-0 h-20 bg-card/80 backdrop-blur-lg border-t shadow-lg z-50">
      <nav className="flex h-full items-center justify-around max-w-lg mx-auto">
        {navItems.map((item) => {
          if (item.href === 'add') {
            return (
              <button
                key={item.href}
                onClick={onAddExpenseClick}
                className="-translate-y-4 flex flex-col items-center justify-center w-16 h-16 bg-accent rounded-full shadow-md transition-transform hover:scale-105 active:scale-95"
                aria-label="Add Expense"
              >
                <item.icon className="w-8 h-8 text-primary-foreground" />
              </button>
            );
          }

          const isActive = pathname === item.href;
          return (
            <Link href={item.href} key={item.href} className="flex-1">
              <div
                className={cn(
                  'flex flex-col items-center gap-1 p-2 text-muted-foreground transition-all',
                  isActive && 'text-primary'
                )}
              >
                <item.icon className="w-6 h-6" />
                <span className="text-xs font-medium">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
