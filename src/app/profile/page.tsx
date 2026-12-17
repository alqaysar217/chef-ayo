'use client';

import React, { useState, useEffect } from 'react';
import { 
  User, Heart, ShoppingBag, MessageCircle, 
  Instagram, LogOut, ChevronLeft, Shield, 
  HelpCircle, Settings, Wallet, Star,
  Bell, MapPin, Share2
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser, useAuth } from "@/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const { t, language, favorites } = useApp();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/");
  };

  const sections = [
    {
      title: language === 'ar' ? "حسابي" : "My Account",
      items: [
        { icon: Heart, label: t('navFavorites'), description: language === 'ar' ? "قائمة أطباقك المفضلة" : "Your favorite dishes", href: "/favorites", badge: favorites.length },
        { icon: ShoppingBag, label: t('navCart'), description: language === 'ar' ? "مراجعة مشترياتك الحالية" : "Review your current items", href: "/cart" },
      ]
    },
    {
      title: language === 'ar' ? "التواصل والدعم" : "Contact & Support",
      items: [
        { icon: MessageCircle, label: "واتساب الشيف", description: "للطلبات والاستفسارات المباشرة", href: "https://wa.me/9647767060752", isExternal: true },
        { icon: Instagram, label: "إنستقرام", description: "تابعي آخر الإبداعات والوصفات", href: "https://instagram.com/chef__ayo", isExternal: true },
      ]
    }
  ];

  if (!mounted) return null;

  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="font-black text-primary text-xs animate-pulse tracking-widest uppercase">جاري التحميل</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col w-full bg-background pb-12 overflow-x-hidden min-h-screen">
      {/* Background Pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.04] z-0 overflow-hidden">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="profile-pattern" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
              <circle cx="30" cy="30" r="20" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-primary" />
              <path d="M0 0 L60 60" stroke="currentColor" strokeWidth="0.2" fill="none" className="text-accent" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#profile-pattern)" />
        </svg>
      </div>

      <div className="relative z-10 px-5 pt-8 space-y-8">
        {/* User Info Header */}
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="relative group">
            <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl scale-75 group-hover:scale-110 transition-transform duration-700" />
            <Avatar className="h-24 w-24 border-[3px] border-white shadow-2xl relative z-10">
              <AvatarImage src={user?.photoURL || "/logo.png"} />
              <AvatarFallback className="bg-primary text-white text-2xl font-black">
                {user?.displayName?.charAt(0) || 'A'}
              </AvatarFallback>
            </Avatar>
          </div>
          
          <div className="space-y-1">
            <h1 className="text-xl font-black text-foreground">
              {user?.displayName || (language === 'ar' ? 'ضيف شيف آية ✨' : 'Chef Ayo Guest ✨')}
            </h1>
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">
              Boutique Customer
            </p>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-6">
          {sections.map((section, idx) => (
            <div key={idx} className="space-y-3">
              <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] px-2">{section.title}</h3>
              <div className="bg-white/80 backdrop-blur-sm rounded-md border border-primary/5 shadow-sm divide-y divide-primary/5 overflow-hidden">
                {section.items.map((item, i) => (
                  <div key={i} onClick={() => item.isExternal ? window.open(item.href, '_blank') : router.push(item.href)} className="flex items-center justify-between p-4 active:bg-primary/5 transition-colors cursor-pointer group">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-md bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                        <item.icon className="w-5 h-5" />
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-2">
                          <p className="font-black text-xs text-foreground">{item.label}</p>
                          {item.badge !== undefined && item.badge > 0 && (
                            <span className="bg-primary text-white text-[8px] font-black px-1.5 py-0.5 rounded-full">{item.badge}</span>
                          )}
                        </div>
                        <p className="text-[9px] font-bold text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                    <ChevronLeft className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                  </div>
                ))}
              </div>
            </div>
          ))}

          {user && (
            <Button 
              onClick={handleLogout}
              variant="outline"
              className="w-full h-14 rounded-md border-destructive/20 text-destructive font-black text-xs gap-3 hover:bg-destructive/5 transition-all shadow-sm"
            >
              <LogOut className="w-4 h-4" />
              <span>{language === 'ar' ? 'تسجيل الخروج' : 'Logout'}</span>
            </Button>
          )}

          {!user && (
            <div className="text-center py-6">
               <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] opacity-40">
                CHEF AYO Boutique
               </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
