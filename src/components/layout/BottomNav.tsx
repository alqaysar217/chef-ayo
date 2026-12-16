'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ShoppingBag, Grid, Image as GalleryIcon, MessageSquare } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';

export default function BottomNav() {
  const { t, cartCount, language } = useApp();
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: t('navHome'), icon: Home },
    { href: '/menu', label: t('navMenu'), icon: Grid },
    { href: '/gallery', label: t('navGallery'), icon: GalleryIcon },
    { href: '/cart', label: t('navCart'), icon: ShoppingBag, badge: cartCount },
    { href: '/contact', label: t('navContact'), icon: MessageSquare },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-border px-4 py-2 pb-safe shadow-[0_-2px_10px_rgba(0,0,0,0.03)] h-[68px]">
      <div className="flex justify-between items-center max-w-md mx-auto h-full">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center flex-1 transition-all h-full",
                isActive ? "text-accent" : "text-muted-foreground"
              )}
            >
              <div className="relative">
                <Icon className={cn("w-[22px] h-[22px]", isActive && "stroke-[2.5px]")} />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-accent text-white text-[9px] font-black w-3.5 h-3.5 flex items-center justify-center rounded-full ring-2 ring-white">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-bold mt-1 tracking-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}