'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  Grid, 
  ShoppingBag, 
  Star, 
  BrainCircuit, 
  Menu,
  ChevronLeft,
  LogOut,
  X,
  Eye,
  Loader2,
  Trash2,
  Image as ImageIcon,
  HelpCircle,
  Settings
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { useUser, useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !isUserLoading && !user && pathname !== '/admin/login') {
      router.push('/admin/login');
    }
  }, [user, isUserLoading, mounted, pathname, router]);

  if (!mounted || isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background" dir="rtl">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">Checking Access</p>
        </div>
      </div>
    );
  }

  // لصفحة تسجيل الدخول، لا نعرض القائمة الجانبية أو الهيدر الإداري
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/admin/login');
  };

  const navItems = [
    { href: '/admin', label: 'الرئيسية', icon: LayoutDashboard },
    { href: '/admin/categories', label: 'الأقسام', icon: Grid },
    { href: '/admin/products', label: 'المنتجات', icon: ShoppingBag },
    { href: '/admin/banners', label: 'البنرات المتحركة', icon: ImageIcon },
    { href: '/admin/reviews', label: 'الآراء', icon: Star },
    { href: '/admin/faq', label: 'الأسئلة الشائعة', icon: HelpCircle },
    { href: '/admin/ai', label: 'ذكاء الشيف', icon: BrainCircuit },
    { href: '/admin/trash', label: 'المحذوفات', icon: Trash2 },
    { href: '/admin/settings', label: 'الإعدادات', icon: Settings },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background font-tajawal relative" dir="rtl">
      {/* Geometric Background Pattern for the whole layout */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.05] z-0 overflow-hidden">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="admin-pattern" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M40 0 L80 80 L0 80 Z" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-primary" />
              <circle cx="40" cy="40" r="30" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-accent" />
              <path d="M0 0 L80 80 M80 0 L0 80" stroke="currentColor" strokeWidth="0.2" fill="none" className="text-muted-foreground" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#admin-pattern)" />
        </svg>
      </div>

      <header className="h-16 bg-white/90 backdrop-blur-md border-b border-border/40 flex items-center justify-between px-4 fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[450px] z-50 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="relative w-9 h-9 overflow-hidden rounded-md bg-white border border-border shadow-sm">
            <Link href="/admin">
              <Image
                src="/logo.png?v=2"
                alt="Chef Ayo"
                fill
                className="object-contain p-1.5"
                unoptimized
              />
            </Link>
          </div>
          <div className="flex flex-col -space-y-1 text-right">
            <h1 className="text-sm font-black text-foreground uppercase tracking-tighter">شيف آية</h1>
            <span className="text-[8px] font-bold text-primary uppercase tracking-widest">تحكم الإدارة</span>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <Link href="/" className="w-9 h-9 flex items-center justify-center rounded-md text-primary border border-primary/20 hover:bg-primary/5 transition-all ml-1">
            <Eye className="w-4 h-4" />
          </Link>

          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-foreground/70 w-10 h-10">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 p-0 border-none bg-background font-tajawal">
              <div className="flex flex-col h-full">
                <div className="p-6 border-b border-border/20 flex items-center justify-between bg-primary/5">
                  <div className="flex items-center gap-3">
                    <div className="relative w-10 h-10 bg-white rounded-lg flex items-center justify-center text-primary shadow-sm border border-primary/10 overflow-hidden">
                      <Image src="/logo.png?v=2" alt="Chef Ayo" width={32} height={32} className="object-contain p-1" unoptimized />
                    </div>
                    <div className="text-right">
                      <SheetTitle className="text-sm font-black text-foreground uppercase">لوحة التحكم</SheetTitle>
                      <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">المشرف العام</p>
                    </div>
                  </div>
                  <SheetClose className="w-8 h-8 flex items-center justify-center rounded-full bg-white shadow-sm border border-border/20 text-muted-foreground active:scale-90 transition-all outline-none">
                    <X className="w-4 h-4" />
                  </SheetClose>
                </div>

                <nav className="flex-grow p-4 space-y-1">
                  {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className={cn(
                          "flex items-center justify-between p-3.5 rounded-md transition-all group",
                          isActive 
                            ? "bg-primary text-white shadow-lg shadow-primary/20" 
                            : "text-foreground/70 hover:bg-primary/5"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <item.icon className={cn("w-5 h-5", isActive ? "text-white" : "text-primary/60")} />
                          <span className="text-sm font-black">{item.label}</span>
                        </div>
                        <ChevronLeft className={cn("w-4 h-4 opacity-50", !isActive && "hidden")} />
                      </Link>
                    );
                  })}
                </nav>

                <div className="p-4 border-t border-border/20 mt-auto bg-secondary/10">
                  <Button 
                    variant="ghost" 
                    onClick={handleLogout}
                    className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive hover:bg-destructive/5 font-black"
                  >
                    <LogOut className="w-5 h-5" />
                    <span className="text-sm">تسجيل الخروج</span>
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      {/* Content Spacer to compensate for fixed header */}
      <div className="h-16" />

      <main className="flex-grow p-5 pb-20 relative z-10">
        <div className="max-w-[600px] mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
