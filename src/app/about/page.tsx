'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { 
  Instagram, MessageCircle, MapPin, ShoppingBag, 
  ArrowRight, ArrowLeft, Heart, Sparkles, Utensils, 
  ChefHat, PackageCheck, Truck
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function AboutPage() {
  const { t, language } = useApp();
  const router = useRouter();

  const whatsappNumber = '9647767060752';
  const instagramUser = 'chef_ayo_boutique';

  return (
    <div className="flex flex-col w-full bg-background pb-10">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border/30 flex items-center gap-3 bg-white/50 backdrop-blur-md sticky top-0 z-10">
        <button 
          onClick={() => router.back()} 
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-secondary/30 transition-all active:scale-90 text-foreground/70"
        >
          {language === 'ar' ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
        </button>
        <h1 className="text-sm font-black text-foreground uppercase tracking-tight">
          {t('navAbout')}
        </h1>
      </div>

      <div className="px-4 pt-6 space-y-6">
        {/* Intro Section */}
        <section className="relative overflow-hidden rounded-xl bg-white border border-border/40 p-5 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <ChefHat className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-lg font-black text-foreground leading-tight">{t('brandName')}</h2>
              <p className="text-[10px] font-bold text-primary uppercase tracking-widest">{t('slogan')}</p>
            </div>
          </div>
          <p className="text-xs font-medium text-muted-foreground leading-relaxed">
            {t('aboutContent')}
          </p>
        </section>

        {/* Location & Service Section */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-xl bg-secondary/10 border border-border/20 space-y-2">
            <div className="w-8 h-8 rounded-md bg-white flex items-center justify-center text-primary shadow-sm">
              <MapPin className="w-4 h-4" />
            </div>
            <h3 className="text-[10px] font-black uppercase tracking-tight">الموقع</h3>
            <p className="text-[11px] font-bold text-foreground">العراق - ديالى</p>
          </div>
          <div className="p-4 rounded-xl bg-secondary/10 border border-border/20 space-y-2">
            <div className="w-8 h-8 rounded-md bg-white flex items-center justify-center text-primary shadow-sm">
              <Truck className="w-4 h-4" />
            </div>
            <h3 className="text-[10px] font-black uppercase tracking-tight">التوصيل</h3>
            <p className="text-[11px] font-bold text-foreground">داخل ديالى فقط</p>
          </div>
        </div>

        {/* How to Order */}
        <section className="space-y-3">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">كيفية الطلب</h3>
          <div className="bg-white rounded-xl border border-border/40 divide-y divide-border/20 shadow-sm overflow-hidden">
            <div className="p-4 flex items-start gap-3">
              <div className="w-6 h-6 rounded bg-primary/10 flex items-center justify-center text-primary text-[10px] font-black shrink-0">1</div>
              <p className="text-[11px] font-bold text-foreground leading-tight pt-1">اختاري أطباقك المفضلة من القائمة وأضيفيها للسلة.</p>
            </div>
            <div className="p-4 flex items-start gap-3">
              <div className="w-6 h-6 rounded bg-primary/10 flex items-center justify-center text-primary text-[10px] font-black shrink-0">2</div>
              <p className="text-[11px] font-bold text-foreground leading-tight pt-1">أكملي بيانات الاسم والعنوان في صفحة السلة.</p>
            </div>
            <div className="p-4 flex items-start gap-3">
              <div className="w-6 h-6 rounded bg-primary/10 flex items-center justify-center text-primary text-[10px] font-black shrink-0">3</div>
              <p className="text-[11px] font-bold text-foreground leading-tight pt-1">اضغطي "إرسال الطلب" ليتم توجيهك للواتساب مباشرة.</p>
            </div>
          </div>
        </section>

        {/* Contact Links */}
        <section className="space-y-3 pt-2">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">قنوات التواصل</h3>
          <div className="flex flex-col gap-3">
            <Button 
              onClick={() => window.open(`https://wa.me/${whatsappNumber}`, '_blank')}
              className="w-full h-12 rounded-lg bg-[#25D366] hover:bg-[#20ba5a] text-white font-black text-xs gap-2 shadow-sm active:scale-95"
            >
              <MessageCircle className="w-4 h-4" />
              <span>واتساب (للطلبات والاستفسارات)</span>
            </Button>
            <Button 
              onClick={() => window.open(`https://instagram.com/${instagramUser}`, '_blank')}
              variant="outline"
              className="w-full h-12 rounded-lg border-accent text-accent font-black text-xs gap-2 active:scale-95"
            >
              <Instagram className="w-4 h-4" />
              <span>تابعينا على إنستقرام</span>
            </Button>
          </div>
        </section>

        <div className="text-center py-6 opacity-30">
          <div className="flex justify-center gap-1.5 mb-2">
            <Heart className="w-3 h-3 fill-primary text-primary" />
            <Sparkles className="w-3 h-3 fill-primary text-primary" />
          </div>
          <p className="text-[9px] font-black uppercase tracking-[0.2em]">{t('brandName')} Boutique</p>
        </div>
      </div>
    </div>
  );
}
