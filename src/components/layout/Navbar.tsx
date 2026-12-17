'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { 
  ShoppingBag, Search, Menu, Grid, Bot, Heart, 
  Info, Star, Home, Instagram, MessageCircle, X
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";

export default function Navbar() {
  const { t, language, cartCount } = useApp();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // منطق إخفاء البار العلوي عند السكرول
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    setMounted(true);

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // إذا كان التمرير لأسفل وأكثر من 100 بكسل، نخفي البار
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false);
      } else {
        // إذا كان التمرير لأعلى، نظهر البار
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const safeLanguage = mounted ? language : 'ar';
  const safeCartCount = mounted ? cartCount : 0;

  const navLinks = [
    { href: '/', label: t('navHome'), icon: Home },
    { href: '/menu', label: t('navMenu'), icon: Grid },
    { href: '/ai-assistant', label: t('navAI'), icon: Bot },
    { href: '/favorites', label: t('navFavorites'), icon: Heart },
    { href: '/about', label: t('navAbout'), icon: Info },
    { href: '/reviews', label: 'آراء العملاء', icon: Star },
  ];

  const socialLinks = [
    { href: 'https://wa.me/9647767060752', label: 'واتساب', icon: MessageCircle, color: 'text-green-500' },
    { href: 'https://instagram.com/chef_ayo_boutique', label: 'إنستقرام', icon: Instagram, color: 'text-pink-500' },
  ];

  return (
    <nav className={cn(
      "sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/40 h-16 flex items-center w-full transition-transform duration-300",
      // نستخدم mounted لضمان عدم حدوث تعارض Hydration عند أول رندرة
      mounted && !isVisible && !isMenuOpen ? "-translate-y-full" : "translate-y-0"
    )}>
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
            <SheetContent side="right" className="w-[85%] max-w-[320px] p-0 border-none bg-background font-tajawal">
              <div className="flex flex-col h-full">
                {/* Menu Header */}
                <div className="p-6 pb-5 flex items-center justify-between bg-primary/5">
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
                  <SheetClose className="w-8 h-8 flex items-center justify-center rounded-full bg-white shadow-sm border border-border/20 text-muted-foreground active:scale-90 transition-all outline-none">
                    <X className="w-4 h-4" />
                  </SheetClose>
                </div>

                {/* Navigation Links */}
                <div className="flex-grow py-4 px-3 space-y-1 overflow-y-auto no-scrollbar">
                  <div className="px-3 mb-2 pt-2">
                    <p className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.2em]">أقسام البوتيك</p>
                  </div>
                  {navLinks.map((link, idx) => {
                    const isActive = pathname === link.href;
                    return (
                      <Link
                        key={idx}
                        href={link.href}
                        onClick={() => setIsMenuOpen(false)}
                        className={cn(
                          "flex items-center gap-4 p-4 rounded-xl transition-all group active:scale-[0.98]",
                          isActive 
                            ? "bg-primary text-white shadow-lg shadow-primary/20 scale-[1.02]" 
                            : "hover:bg-primary/5 text-foreground/80"
                        )}
                      >
                        <div className={cn(
                          "w-9 h-9 rounded-lg flex items-center justify-center transition-colors",
                          isActive ? "bg-white/20 text-white" : "bg-secondary/30 text-primary group-hover:bg-primary group-hover:text-white"
                        )}>
                          <link.icon className="w-4.5 h-4.5" />
                        </div>
                        <span className={cn(
                          "text-sm font-black transition-colors",
                          isActive ? "text-white" : "group-hover:text-primary"
                        )}>
                          {link.label}
                        </span>
                      </Link>
                    );
                  })}
                </div>

                {/* Bottom Contact Section */}
                <div className="mt-auto border-t border-border/20 p-6 bg-secondary/5 space-y-5">
                  <div className="space-y-4">
                    <p className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest text-center">تواصلي معنا مباشرة</p>
                    <div className="flex items-center justify-center gap-6">
                      {socialLinks.map((social, idx) => (
                        <button
                          key={idx}
                          onClick={() => window.open(social.href, '_blank')}
                          className="flex flex-col items-center gap-1.5 group active:scale-90 transition-all"
                        >
                          <div className={cn(
                            "w-12 h-12 rounded-full flex items-center justify-center bg-white shadow-md border border-border/10 transition-all group-hover:scale-110",
                            social.color
                          )}>
                            <social.icon className="w-6 h-6" />
                          </div>
                          <span className="text-[9px] font-black text-muted-foreground">{social.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="text-center pt-2 opacity-30">
                    <a 
                      href="https://www.instagram.com/mahmoud_codes/" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.3em] hover:text-primary transition-colors block"
                    >
                      تطوير م. محمود حساني
                    </a>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
