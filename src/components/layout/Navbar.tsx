'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag, Globe, Search, ChevronDown, ChevronUp } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';

export default function Navbar() {
  const { t, language, setLanguage, cartCount, isBottomNavVisible, toggleBottomNav } = useApp();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar');
  };

  // حماية العناصر التي تعتمد على الحالة من أخطاء الـ Hydration
  const safeLanguage = mounted ? language : 'ar';
  const safeCartCount = mounted ? cartCount : 0;
  const safeIsBottomNavVisible = mounted ? isBottomNavVisible : true;

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/40 h-16 flex items-center w-full">
      <div className="w-full px-4 flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="relative w-10 h-10 overflow-hidden rounded-[10px] shadow-sm active:scale-95 transition-transform bg-white">
            <Image
              src="/logo.png?v=2"
              alt={safeLanguage === 'ar' ? 'شيف آية' : 'Chef Ayo'}
              fill
              className="object-contain p-1"
              priority
              unoptimized
            />
          </div>
          <div className="flex flex-col -space-y-1">
            <span className="text-sm font-black text-foreground tracking-tighter uppercase">
              {safeLanguage === 'ar' ? 'شيف آية' : 'Chef Ayo'}
            </span>
            <span className="text-[9px] font-bold text-muted-foreground tracking-widest uppercase">Boutique</span>
          </div>
        </Link>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleLanguage}
            className="w-9 h-9 rounded-full text-foreground/70"
          >
            <Globe className="w-4 h-4" />
          </Button>

          <Link href="/cart">
            <Button
              variant="ghost"
              size="icon"
              className="relative w-9 h-9 rounded-full"
            >
              <ShoppingBag className="w-4 h-4" />
              {safeCartCount > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-primary text-white text-[8px] font-black w-3.5 h-3.5 flex items-center justify-center rounded-full shadow-sm">
                  {safeCartCount}
                </span>
              )}
            </Button>
          </Link>

          {/* Toggle Bottom Nav Button - Placed before Search */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleBottomNav}
            title={safeIsBottomNavVisible ? "إخفاء الشريط السفلي" : "إظهار الشريط السفلي"}
            className="w-9 h-9 rounded-full text-primary active:scale-90 transition-all"
          >
            {safeIsBottomNavVisible ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
          </Button>
          
          <Link href="/menu?focus=true">
            <Button variant="ghost" size="icon" className="w-9 h-9 rounded-full text-foreground/70">
              <Search className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
