'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag, Globe } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function Navbar() {
  const { t, language, setLanguage, cartCount } = useApp();

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar');
  };

  const navLinks = [
    { href: '/', label: t('navHome') },
    { href: '/menu', label: t('navMenu') },
    { href: '/gallery', label: t('navGallery') },
    { href: '/contact', label: t('navContact') },
  ];

  return (
    <nav className="sticky top-0 z-50 glass border-b border-border h-[64px] flex items-center">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-full">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white font-black italic text-xs">
                CA
              </div>
              <span className="text-lg font-bold text-foreground tracking-tight uppercase hidden sm:block">
                {language === 'ar' ? 'شيف آية' : 'Chef Ayo'}
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8 rtl:space-x-reverse">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-bold text-foreground/80 hover:text-accent transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLanguage}
              className="flex items-center gap-2 rounded-lg hover:bg-secondary h-9 px-3"
            >
              <Globe className="w-4 h-4 text-accent" />
              <span className="text-xs font-black">{language === 'ar' ? 'EN' : 'العربية'}</span>
            </Button>

            <Link href="/cart">
              <Button
                variant="ghost"
                size="icon"
                className="relative rounded-lg hover:bg-secondary h-9 w-9"
              >
                <ShoppingBag className="w-5 h-5 text-foreground" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent text-white text-[10px] font-black w-4 h-4 flex items-center justify-center rounded-full shadow-sm">
                    {cartCount}
                  </span>
                )}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}