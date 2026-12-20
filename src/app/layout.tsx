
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
  title: {
    default: 'بوتيك شيف آية | أكلات وحلويات منزلية فاخرة',
    template: '%s | شيف آية'
  },
  description: 'اكتشفي عالم الشيف آية للأكلات والحلويات المنزلية في ديالى. جودة عالية، نكهة لا تقاوم، وطلب مباشر عبر واتساب. كل مشكلة والها أكلة تحلها!',
  keywords: ['شيف آية', 'Chef Ayo', 'بوتيك شيف آية', 'أكلات منزلية ديالى', 'حلويات منزلية العراق', 'كيك مناسبات', 'طلب أكل واتساب ديالى'],
  authors: [{ name: 'Chef Ayo Boutique' }],
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0',
  metadataBase: new URL('https://chef-ayo-boutique.vercel.app'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'ar_IQ',
    url: 'https://chef-ayo-boutique.vercel.app',
    siteName: 'Chef Ayo Boutique',
    images: [
      {
        url: '/paner-7.png',
        width: 1200,
        height: 630,
        alt: 'بوتيك شيف آية - أكلات منزلية',
      },
    ],
  },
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
              <main className="flex-grow pb-safe-nav">
                {children}
              </main>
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
