'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import BottomNav from './bottom-nav';
import { AddExpenseSheet } from './add-expense-sheet';
import { useFirebase, useMemoFirebase } from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { doc, getDoc } from 'firebase/firestore';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { auth, user, isUserLoading, firestore } = useFirebase();
  const [hasProfile, setHasProfile] = useState(false);
  const [isSheetOpen, setSheetOpen] = useState(false);
  const [profileChecked, setProfileChecked] = useState(false);

  useEffect(() => {
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [isUserLoading, user, auth]);

  useEffect(() => {
    const checkProfile = async () => {
      if (user && firestore) {
        const userDocRef = doc(firestore, 'users', user.uid);
        const docSnap = await getDoc(userDocRef);
        setHasProfile(docSnap.exists());
        setProfileChecked(true);
      } else if (!isUserLoading) {
        setProfileChecked(true);
      }
    };
    checkProfile();
  }, [user, isUserLoading, firestore]);
  
  useEffect(() => {
    if (isUserLoading || !profileChecked) {
      return; 
    }

    const isAppPage = ![
      '/onboarding',
    ].includes(pathname);

    if (!hasProfile && isAppPage) {
      router.replace('/onboarding');
    }
  }, [isUserLoading, profileChecked, hasProfile, pathname, router]);

  if (isUserLoading || !profileChecked) {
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
    <div className="relative min-h-screen bg-background">
      <main className="pb-24">{children}</main>
      {showNav && <BottomNav onAddExpenseClick={() => setSheetOpen(true)} />}
      {/* This sheet is now globally available but needs a handler function passed to it */}
      {/* This is a temporary solution. Better to pass handler from pages */}
       <AddExpenseSheet open={isSheetOpen} onOpenChange={setSheetOpen} onAddExpense={() => {}} />
    </div>
  );
}
