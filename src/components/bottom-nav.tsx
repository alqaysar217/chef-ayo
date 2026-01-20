'use client';

import { cn } from '@/lib/utils';
import { Home, Shield, BarChart2, User, Plus, Target } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: 'الرئيسية', icon: Home },
  { href: '/insights', label: 'إحصائيات', icon: BarChart2 },
  { href: 'add', label: 'إضافة', icon: Plus },
  { href: '/challenges', label: 'التحديات', icon: Shield },
  { href: '/profile', label: 'ملفي', icon: User },
];

export default function BottomNav({ onAddExpenseClick }: { onAddExpenseClick: () => void }) {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-0 left-0 right-0 h-20 bg-card/80 backdrop-blur-lg border-t shadow-lg z-50 md:max-w-md md:mx-auto md:rounded-t-2xl">
      <nav className="flex h-full items-center justify-around max-w-lg mx-auto">
        {navItems.map((item) => {
          if (item.href === 'add') {
            return (
              <button
                key={item.href}
                onClick={onAddExpenseClick}
                className="-translate-y-6 flex flex-col items-center justify-center w-16 h-16 bg-primary text-primary-foreground rounded-full shadow-lg transition-transform hover:scale-110 active:scale-95"
                aria-label="إضافة مصروف"
              >
                <item.icon className="w-8 h-8" />
              </button>
            );
          }
          
          // A special case for goal page to highlight the challenges tab
          const isChallengesActive = pathname === item.href || (item.href === '/challenges' && pathname === '/goal');
          const isActive = item.href === '/' ? pathname === item.href : pathname.startsWith(item.href);


          return (
            <Link href={item.href} key={item.href} className="flex-1">
              <div
                className={cn(
                  'flex flex-col items-center gap-1 p-2 text-muted-foreground transition-all',
                  isActive && 'text-primary font-bold'
                )}
              >
                <div className="relative">
                  <item.icon className={cn("w-6 h-6 transition-transform", isActive && "scale-110")} />
                  {isActive && <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full"></span>}
                </div>

                <span className="text-xs font-medium">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
