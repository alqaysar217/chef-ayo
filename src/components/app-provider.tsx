'use client';

import { useAppStore } from '@/lib/store';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import BottomNav from './bottom-nav';
import { AddExpenseSheet } from './add-expense-sheet';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { onboardingComplete, _hydrated } = useAppStore((state) => ({
    onboardingComplete: state.onboardingComplete,
    _hydrated: state._hydrated,
  }));
  const [isSheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    if (!_hydrated) {
      return;
    }

    const isAppPage = [
      '/',
      '/challenges',
      '/insights',
      '/goal',
      '/profile',
    ].includes(pathname);

    if (!onboardingComplete && isAppPage) {
      router.replace('/onboarding');
    }
  }, [_hydrated, onboardingComplete, pathname, router]);

  if (!_hydrated) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="w-20 h-20 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }
  
  const showNav = ![
    '/onboarding',
  ].includes(pathname);


  return (
    <div className="relative min-h-screen">
      <main className="pb-24">{children}</main>
      {showNav && <BottomNav onAddExpenseClick={() => setSheetOpen(true)} />}
      <AddExpenseSheet open={isSheetOpen} onOpenChange={setSheetOpen} />
    </div>
  );
}
