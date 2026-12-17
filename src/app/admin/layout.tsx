
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Grid, 
  ShoppingBag, 
  Star, 
  BrainCircuit, 
  ChevronLeft,
  Settings,
  LogOut,
  ChefHat
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { href: '/admin', label: 'الرئيسية', icon: LayoutDashboard },
    { href: '/admin/categories', label: 'الأقسام', icon: Grid },
    { href: '/admin/products', label: 'المنتجات', icon: ShoppingBag },
    { href: '/admin/reviews', label: 'الآراء', icon: Star },
    { href: '/admin/ai', label: 'ذكاء الشيف', icon: BrainCircuit },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 font-tajawal" dir="rtl">
      {/* Admin Sidebar */}
      <aside className="w-64 bg-white border-l border-slate-200 flex flex-col fixed inset-y-0 right-0 z-50">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-sm font-black text-slate-800">إدارة شيف آية</h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Admin Panel</p>
          </div>
        </div>

        <nav className="flex-grow p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center justify-between p-3 rounded-lg transition-all group",
                  isActive 
                    ? "bg-primary text-white shadow-md shadow-primary/20" 
                    : "text-slate-600 hover:bg-slate-50 hover:text-primary"
                )}
              >
                <div className="flex items-center gap-3">
                  <item.icon className={cn("w-5 h-5", isActive ? "text-white" : "text-slate-400 group-hover:text-primary")} />
                  <span className="text-sm font-bold">{item.label}</span>
                </div>
                <ChevronLeft className={cn("w-4 h-4 opacity-50", !isActive && "hidden")} />
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button className="flex items-center gap-3 p-3 w-full text-slate-500 hover:text-destructive transition-colors rounded-lg hover:bg-destructive/5">
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-bold">تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-grow mr-64">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-40">
          <h2 className="text-sm font-black text-slate-700">
            {navItems.find(i => i.href === pathname)?.label || 'لوحة التحكم'}
          </h2>
          <div className="flex items-center gap-4">
             <Link href="/" className="text-[10px] font-black text-primary border border-primary/20 px-3 py-1.5 rounded-md hover:bg-primary/5 transition-colors">
               معاينة التطبيق
             </Link>
             <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 overflow-hidden">
                <img src="/logo.png" alt="Admin" className="w-full h-full object-cover p-1" />
             </div>
          </div>
        </header>

        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
