'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag, Search, Menu, Grid, Bot, Heart, Info, Star } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function Navbar() {
  const { t, language, cartCount } = useApp();
  const [mounted, setMounted] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const safeLanguage = mounted ? language : 'ar';
  const safeCartCount = mounted ? cartCount : 0;

  const navLinks = [
    { href: '/menu', label: t('navMenu'), icon: Grid },
    { href: '/ai-assistant', label: t('navAI'), icon: Bot },
    { href: '/favorites', label: t('navFavorites'), icon: Heart },
    { href: '/about', label: t('navAbout'), icon: Info },
    { href: '#', label: 'آراء العملاء', icon: Star },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/40 h-16 flex items-center w-full">
      <div className="w-full px-4 flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="relative w-10 h-10 overflow-hidden rounded-md shadow-sm active:scale-95 transition-transform bg-white">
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

        {/* Actions - Ordered: Search, Cart, Menu */}
        <div className="flex items-center gap-1">
          {/* Search Icon */}
          <Link href="/menu?focus=true">
            <Button variant="ghost" size="icon" className="w-9 h-9 rounded-md text-foreground/70">
              <Search className="w-4 h-4" />
            </Button>
          </Link>
          
          {/* Cart Icon */}
          <Link href="/cart">
            <Button
              variant="ghost"
              size="icon"
              className="relative w-9 h-9 rounded-md text-foreground/70"
            >
              <ShoppingBag className="w-4 h-4" />
              {safeCartCount > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-primary text-white text-[8px] font-black w-3.5 h-3.5 flex items-center justify-center rounded-full shadow-sm">
                  {safeCartCount}
                </span>
              )}
            </Button>
          </Link>

          {/* Side Menu Trigger */}
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="w-9 h-9 rounded-md text-foreground/70"
              >
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] p-0 border-none bg-background font-tajawal">
              <div className="flex flex-col h-full">
                <SheetHeader className="p-6 border-b border-border/20 bg-primary/5">
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 overflow-hidden rounded-md shadow-md bg-white">
                      <Image
                        src="/logo.png?v=2"
                        alt="Chef Ayo"
                        fill
                        className="object-contain p-1.5"
                        unoptimized
                      />
                    </div>
                    <div className="text-right">
                      <SheetTitle className="text-lg font-black text-primary leading-none">شيف آية</SheetTitle>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Boutique</p>
                    </div>
                  </div>
                </SheetHeader>

                <div className="flex-grow py-6 px-4 space-y-1 overflow-y-auto">
                  {navLinks.map((link, idx) => (
                    <Link
                      key={idx}
                      href={link.href}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-4 p-4 rounded-md hover:bg-primary/5 transition-all group active:scale-[0.98]"
                    >
                      <div className="w-9 h-9 rounded-md bg-secondary/20 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                        <link.icon className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-black text-foreground/80 group-hover:text-primary transition-colors">
                        {link.label}
                      </span>
                    </Link>
                  ))}
                </div>

                <div className="p-6 border-t border-border/20 text-center">
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em]">
                    Handmade with Love
                  </p>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
