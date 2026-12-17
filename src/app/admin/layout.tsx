
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Grid, 
  ShoppingBag, 
  Star, 
  BrainCircuit, 
  Menu,
  ChevronLeft,
  LogOut,
  ChefHat,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { href: '/admin', label: 'الرئيسية', icon: LayoutDashboard },
    { href: '/admin/categories', label: 'الأقسام', icon: Grid },
    { href: '/admin/products', label: 'المنتجات', icon: ShoppingBag },
    { href: '/admin/reviews', label: 'الآراء', icon: Star },
    { href: '/admin/ai', label: 'ذكاء الشيف', icon: BrainCircuit },
  ];

  const currentLabel = navItems.find(i => i.href === pathname)?.label || 'لوحة التحكم';

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-tajawal" dir="rtl">
      {/* Mobile-Friendly Header */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-slate-600">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 p-0 border-none">
              <div className="flex flex-col h-full bg-white">
                <SheetHeader className="p-6 border-b border-slate-100 flex flex-row items-center gap-3 bg-primary/5 text-right space-y-0">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-primary shadow-sm">
                    <ChefHat className="w-6 h-6" />
                  </div>
                  <div className="text-right">
                    <SheetTitle className="text-sm font-black text-slate-800 uppercase">إدارة شيف آية</SheetTitle>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Admin Panel</p>
                  </div>
                </SheetHeader>

                <nav className="flex-grow p-4 space-y-1">
                  {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className={cn(
                          "flex items-center justify-between p-3.5 rounded-lg transition-all group",
                          isActive 
                            ? "bg-primary text-white shadow-md shadow-primary/20" 
                            : "text-slate-600 hover:bg-slate-50"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <item.icon className={cn("w-5 h-5", isActive ? "text-white" : "text-slate-400")} />
                          <span className="text-sm font-black">{item.label}</span>
                        </div>
                        <ChevronLeft className={cn("w-4 h-4 opacity-50", !isActive && "hidden")} />
                      </Link>
                    );
                  })}
                </nav>

                <div className="p-4 border-t border-slate-100 mt-auto">
                  <Button variant="ghost" className="w-full justify-start gap-3 text-slate-500 hover:text-destructive hover:bg-destructive/5 font-black">
                    <LogOut className="w-5 h-5" />
                    <span className="text-sm">تسجيل الخروج</span>
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
          <h2 className="text-sm font-black text-slate-700">{currentLabel}</h2>
        </div>
        
        <Link href="/" className="text-[10px] font-black text-primary border border-primary/20 px-3 py-1.5 rounded-md hover:bg-primary/5 transition-colors">
          معاينة
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-4 pb-20">
        <div className="max-w-md mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
