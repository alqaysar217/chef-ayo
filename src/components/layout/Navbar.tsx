'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { 
  ShoppingBag, Search, Menu, Grid, Bot, Heart, 
  Info, Star, X, Instagram, MessageCircle, Home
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
  
  useEffect(() => {
    setMounted(true);
  }, []);

  // الحماية من تعارض Hydration: لا نعرض البار العلوي في صفحات الإدارة
  const isAdminPage = pathname?.startsWith('/admin');

  // إذا لم يكتمل تحميل المكون على المتصفح أو كنا في صفحة إدارة، نعرض حاوية فارغة مستقرة
  if (!mounted || isAdminPage) return null;

  const safeLanguage = language || 'ar';
  const safeCartCount = cartCount || 0;

  const navLinks = [
    { href: '/', label: t('navHome'), icon: Home },
    { href: '/menu', label: t('navMenu'), icon: Grid },
    { href: '/ai-assistant', label: t('navAI'), icon: Bot },
    { href: '/favorites', label: t('navFavorites'), icon: Heart },
    { href: '/about', label: t('navAbout'), icon: Info },
    { href: '/reviews', label: 'آراء العملاء', icon: Star },
  ];

  const whatsappNumber = '9647767060752';
  const instagramUser = 'chef__ayo';

  return (
    <>
      <nav className="fixed top-0 left-1/2 -translate-x-1/2 z-50 bg-background/95 backdrop-blur-md border-b border-border/40 h-16 flex items-center w-full max-w-[450px] shadow-sm">
        <div className="w-full px-4 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="relative w-10 h-10 overflow-hidden rounded-md shadow-sm active:scale-95 transition-transform bg-white shrink-0">
              <Link href="/">
                <Image
                  src="/logo.png?v=2"
                  alt={safeLanguage === 'ar' ? 'شيف آية' : 'Chef Ayo'}
                  fill
                  className="object-contain p-1"
                  priority
                  unoptimized
                />
              </Link>
            </div>
            <div className="flex flex-col -space-y-1">
              <Link href="/" className="text-sm font-black text-foreground tracking-tighter uppercase hover:text-primary transition-colors">
                {safeLanguage === 'ar' ? 'شيف آية' : 'Chef Ayo'}
              </Link>
              <span className="text-[9px] font-bold text-muted-foreground tracking-widest uppercase">
                Boutique
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Link href="/menu?focus=true">
              <Button variant="ghost" size="icon" className="w-9 h-9 rounded-md text-foreground/70">
                <Search className="w-4 h-4" />
              </Button>
            </Link>
            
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
                  <div className="p-6 pb-5 flex items-center justify-between bg-primary/5">
                    <div className="flex items-center gap-3">
                      <div className="relative w-12 h-12 overflow-hidden rounded-md shadow-md bg-white">
                        <Image src="/logo.png?v=2" alt="Chef Ayo" fill className="object-contain p-1.5" unoptimized />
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

                  <div className="flex-grow py-4 px-3 space-y-1 overflow-y-auto no-scrollbar">
                    {navLinks.map((link, idx) => {
                      const isActive = pathname === link.href;
                      return (
                        <Link
                          key={idx}
                          href={link.href}
                          onClick={() => setIsMenuOpen(false)}
                          className={cn(
                            "flex items-center gap-4 p-4 rounded-md transition-all group active:scale-[0.98]",
                            isActive ? "bg-primary text-white shadow-lg shadow-primary/20 scale-[1.02]" : "hover:bg-primary/5 text-foreground/80"
                          )}
                        >
                          <div className={cn("w-9 h-9 rounded-md flex items-center justify-center transition-colors", isActive ? "bg-white/20 text-white" : "bg-secondary/30 text-primary group-hover:bg-primary group-hover:text-white")}>
                            <link.icon className="w-4.5 h-4.5" />
                          </div>
                          <span className={cn("text-sm font-black transition-colors", isActive ? "text-white" : "group-hover:text-primary")}>{link.label}</span>
                        </Link>
                      );
                    })}
                  </div>

                  <div className="mt-auto border-t border-border/20 p-6 bg-secondary/5 space-y-5">
                    <div className="space-y-4">
                      <p className="text-[11px] font-black text-primary uppercase tracking-widest px-1 text-center">
                        التواصل مع الشيف
                      </p>
                      <div className="flex gap-2.5">
                        <a 
                          href={`https://wa.me/${whatsappNumber}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex-1 h-14 rounded-md border-2 border-primary/20 bg-white flex items-center justify-center gap-2 text-primary font-black text-xs shadow-sm active:scale-95 transition-all hover:bg-primary/5"
                        >
                          <MessageCircle className="w-4.5 h-4.5" />
                          <span>واتساب</span>
                        </a>
                        <a 
                          href={`https://www.instagram.com/${instagramUser}/`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex-1 h-14 rounded-md border-2 border-accent/20 bg-white flex items-center justify-center gap-2 text-accent font-black text-xs shadow-sm active:scale-95 transition-all hover:bg-accent/5"
                        >
                          <Instagram className="w-4.5 h-4.5" />
                          <span>إنستقرام</span>
                        </a>
                      </div>
                    </div>
                    <div className="text-center pt-2 border-t border-border/10">
                      <a 
                        href="https://www.instagram.com/mahmoud_codes/" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-[9px] font-black text-muted-foreground/30 uppercase tracking-[0.2em] hover:text-primary transition-colors"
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
      {/* سبيسر لمنع المحتوى من الاختفاء تحت البار الثابت، لا يظهر في صفحات الإدارة */}
      <div className="h-16" />
    </>
  );
}
