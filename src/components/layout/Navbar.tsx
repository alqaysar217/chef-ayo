'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag, Globe, User } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function Navbar() {
  const { t, language, setLanguage, cartCount } = useApp();

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar');
  };

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/40 h-16 flex items-center">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[10px] bg-primary flex items-center justify-center text-white font-black italic text-sm shadow-sm">
            CA
          </div>
          <div className="flex flex-col -space-y-1">
            <span className="text-sm font-black text-foreground tracking-tighter uppercase">
              {language === 'ar' ? 'شيف آية' : 'Chef Ayo'}
            </span>
            <span className="text-[9px] font-bold text-muted-foreground tracking-widest uppercase">Boutique</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <Link href="/" className="text-xs font-bold uppercase tracking-widest hover:text-primary transition-colors">{t('navHome')}</Link>
          <Link href="/menu" className="text-xs font-bold uppercase tracking-widest hover:text-primary transition-colors">{t('navMenu')}</Link>
          <Link href="/gallery" className="text-xs font-bold uppercase tracking-widest hover:text-primary transition-colors">{t('navGallery')}</Link>
          <Link href="/contact" className="text-xs font-bold uppercase tracking-widest hover:text-primary transition-colors">{t('navContact')}</Link>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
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
              {cartCount > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-primary text-white text-[8px] font-black w-3.5 h-3.5 flex items-center justify-center rounded-full shadow-sm">
                  {cartCount}
                </span>
              )}
            </Button>
          </Link>
          
          <Button variant="ghost" size="icon" className="w-9 h-9 rounded-full md:flex hidden">
            <User className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </nav>
  );
}
