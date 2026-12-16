
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ShoppingBag, Grid, Image as GalleryIcon, MessageSquare } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';

export default function BottomNav() {
  const { t, cartCount } = useApp();
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: t('navHome'), icon: Home },
    { href: '/menu', label: t('navMenu'), icon: Grid },
    { href: '/gallery', label: t('navGallery'), icon: GalleryIcon },
    { href: '/cart', label: t('navCart'), icon: ShoppingBag, badge: cartCount },
    { href: '/contact', label: t('navContact'), icon: MessageSquare },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-t border-border px-4 py-2 sm:py-3 pb-safe">
      <div className="flex justify-between items-center max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center space-y-1 min-w-[60px] transition-all",
                isActive ? "text-accent scale-105" : "text-foreground/50"
              )}
            >
              <div className="relative">
                <Icon className={cn("w-6 h-6", isActive && "fill-accent/10")} />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-2 -right-2 bg-accent text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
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
