'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Grid, Bot, Heart, Info } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';

export default function BottomNav() {
  const { t, favorites, isBottomNavVisible, setBottomNavVisible } = useApp();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Automatically hide bottom nav on AI Assistant page
    if (pathname === '/ai-assistant') {
      setBottomNavVisible(false);
    } else {
      setBottomNavVisible(true);
    }
  }, [pathname, setBottomNavVisible]);

  // ننتظر التحميل على المتصفح لمنع أخطاء الـ Hydration الناتجة عن اختلاف البيانات بين السيرفر والعميل
  if (!mounted || !isBottomNavVisible) return null;

  const navItems = [
    { href: '/', label: t('navHome'), icon: Home },
    { href: '/menu', label: t('navMenu'), icon: Grid },
    { href: '/ai-assistant', label: t('navAI'), icon: Bot },
    { href: '/favorites', label: t('navFavorites'), icon: Heart, badge: favorites.length },
    { href: '/about', label: t('navAbout'), icon: Info },
  ];

  return (
    <div className="fixed bottom-0 z-50 bg-background/95 backdrop-blur-md border-t border-border/40 px-4 py-3 pb-safe shadow-[0_-1px_4px_rgba(0,0,0,0.02)] h-[72px] w-full max-w-[450px] left-1/2 -translate-x-1/2 md:max-w-[450px] transition-all duration-300 animate-in slide-in-from-bottom-full">
      <div className="flex justify-between items-center h-full">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center flex-1 transition-all h-full gap-1.5",
                isActive ? "text-primary" : "text-muted-foreground/60"
              )}
            >
              <div className="relative">
                <Icon className={cn(
                  "w-[20px] h-[20px]", 
                  isActive && "stroke-[2.5px]",
                  item.href === '/ai-assistant' && "animate-pulse"
                )} />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-primary text-white text-[8px] font-black w-3.5 h-3.5 flex items-center justify-center rounded-full ring-2 ring-background">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-bold tracking-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
