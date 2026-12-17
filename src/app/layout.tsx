import type { Metadata } from 'next';
import './globals.css';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { AppProvider } from '@/context/AppContext';
import Navbar from '@/components/layout/Navbar';
import { Toaster } from '@/components/ui/toaster';
import { FloatingActions } from '@/components/layout/FloatingActions';
import { FloatingCart } from '@/components/layout/floating-cart';
import BottomNav from '@/components/layout/BottomNav';

export const metadata: Metadata = {
  title: 'CHEF AYO | Homemade Food & Desserts',
  description: 'Homemade meals and desserts, carefully prepared with love to make every occasion special.',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;900&family=Poppins:wght@400;500;600;700;900&display=swap" rel="stylesheet" />
      </head>
      <body 
        className="antialiased selection:bg-primary/20 font-tajawal font-medium"
        suppressHydrationWarning
      >
        <FirebaseClientProvider>
          <AppProvider>
            <div className="mobile-container flex flex-col min-h-screen relative overflow-x-hidden">
              <Navbar />
              <main className="flex-grow pb-safe-nav pt-16">
                {children}
              </main>
              {/* Note: Order matters for hydration. Fixed/Absolute items placed last avoid indexing issues */}
              <FloatingActions />
              <BottomNav />
              <FloatingCart />
              <Toaster />
            </div>
          </AppProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
