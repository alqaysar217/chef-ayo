'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { 
  Instagram, MessageCircle, MapPin, 
  Heart, Truck, 
  ShoppingBag, Utensils, CheckCircle2,
  BookOpen
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function AboutPage() {
  const { t, language } = useApp();
  const router = useRouter();

  const whatsappNumber = '9647767060752';
  const instagramUser = 'chef_ayo_boutique';

  return (
    <div className="relative flex flex-col w-full bg-background pb-12 overflow-x-hidden min-h-screen">
      {/* Thin Line Geometric Background Pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.07] z-0 overflow-hidden">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="thin-line-pattern" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
              {/* Thin Triangles */}
              <path d="M40 0 L80 80 L0 80 Z" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-primary" />
              <path d="M20 20 L60 20 L40 60 Z" stroke="currentColor" strokeWidth="0.4" fill="none" className="text-primary" />
              
              {/* Thin Circles */}
              <circle cx="40" cy="40" r="30" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-accent" />
              <circle cx="40" cy="40" r="10" stroke="currentColor" strokeWidth="0.3" fill="none" className="text-accent" />
              
              {/* Intersecting Thin Lines */}
              <path d="M0 0 L80 80 M80 0 L0 80" stroke="currentColor" strokeWidth="0.2" fill="none" className="text-muted-foreground" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#thin-line-pattern)" />
        </svg>
      </div>

      {/* Hero Section */}
      <section className="relative h-64 w-full overflow-hidden z-10">
        <Image 
          src="/paner-7.png" 
          alt="Chef Ayo Boutique"
          fill
          className="object-cover brightness-[0.5]"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-black/20" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
          <div className="w-20 h-20 rounded-md bg-white border border-white/30 flex items-center justify-center mb-4 animate-in zoom-in duration-700 shadow-xl overflow-hidden">
            <Image 
              src="/logo.png?v=2" 
              alt="Chef Ayo Logo" 
              width={70} 
              height={70} 
              className="object-contain p-2"
              unoptimized
            />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tighter mb-1 drop-shadow-lg">
            {t('brandName')}
          </h1>
          <p className="text-[10px] font-black text-primary-foreground/90 uppercase tracking-[0.2em] flex items-center gap-2">
            {t('slogan')}
          </p>
        </div>
      </section>

      <div className="px-5 -mt-8 relative z-10 space-y-6">
        {/* Intro Card - Updated with Stripes and Icon */}
        <div className="relative bg-white/95 backdrop-blur-sm rounded-md shadow-xl shadow-primary/5 border border-primary/10 p-5 space-y-3 overflow-hidden">
          {/* Striped Background Pattern */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
               style={{ backgroundImage: 'linear-gradient(45deg, currentColor 25%, transparent 25%, transparent 50%, currentColor 50%, currentColor 75%, transparent 75%, transparent)' , backgroundSize: '12px 12px'}} 
          />
          
          <div className="relative z-10 flex items-center gap-3 border-b border-border/20 pb-2.5">
            <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center text-primary">
              <BookOpen className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-black text-foreground uppercase tracking-tight">قصتنا وشغفنا</h2>
          </div>
          <p className="relative z-10 text-[13px] font-medium text-muted-foreground leading-[1.8] text-justify">
            {t('aboutContent')}
          </p>
        </div>

        {/* Quick Info Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="relative bg-white/95 backdrop-blur-sm rounded-md p-3 border border-primary/10 shadow-sm flex items-center gap-3 active:scale-[0.98] transition-all overflow-hidden group">
            {/* Striped Background Pattern */}
            <div className="absolute inset-0 opacity-[0.04] pointer-events-none" 
                 style={{ backgroundImage: 'linear-gradient(45deg, currentColor 25%, transparent 25%, transparent 50%, currentColor 50%, currentColor 75%, transparent 75%, transparent)' , backgroundSize: '8px 8px'}} 
            />
            
            <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary shrink-0 overflow-hidden relative z-10">
              <img src="/Location.gif" alt="Location" className="w-8 h-8 object-contain" />
            </div>
            <div className="min-w-0 relative z-10">
              <div className="flex items-center gap-1 mb-0.5">
                <MapPin className="w-2.5 h-2.5 text-primary/70" />
                <p className="text-[8px] font-black text-primary/60 uppercase tracking-widest">المقر</p>
              </div>
              <p className="text-[11px] font-black text-foreground truncate">العراق - ديالى</p>
            </div>
          </div>
          
          <div className="relative bg-white/95 backdrop-blur-sm rounded-md p-3 border border-primary/10 shadow-sm flex items-center gap-3 active:scale-[0.98] transition-all overflow-hidden group">
            {/* Striped Background Pattern */}
            <div className="absolute inset-0 opacity-[0.04] pointer-events-none" 
                 style={{ backgroundImage: 'linear-gradient(45deg, currentColor 25%, transparent 25%, transparent 50%, currentColor 50%, currentColor 75%, transparent 75%, transparent)' , backgroundSize: '8px 8px'}} 
            />
            
            <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary shrink-0 overflow-hidden relative z-10">
              <img src="/Delivery.gif" alt="Delivery" className="w-8 h-8 object-contain" />
            </div>
            <div className="min-w-0 relative z-10">
              <div className="flex items-center gap-1 mb-0.5">
                <Truck className="w-2.5 h-2.5 text-primary/70" />
                <p className="text-[8px] font-black text-primary/60 uppercase tracking-widest">التوصيل</p>
              </div>
              <p className="text-[11px] font-black text-foreground truncate">ديالى حصراً</p>
            </div>
          </div>
        </div>

        {/* Ordering Steps */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-black uppercase tracking-widest text-foreground">دليل الطلب</h3>
            <ShoppingBag className="w-4 h-4 text-primary/40" />
          </div>
          <div className="space-y-3">
            {[
              { id: '01', text: 'اختاري أطباقك المفضلة من المنيو وأضيفيها للسلة.', icon: Utensils },
              { id: '02', text: 'أكملي بيانات الاسم والعنوان بدقة في السلة.', icon: CheckCircle2 },
              { id: '03', text: 'أرسلي طلبك ليتم توجيهك للواتساب وتأكيد الحجز.', icon: MessageCircle }
            ].map((step, idx) => (
              <div key={idx} className="bg-white/90 backdrop-blur-sm rounded-md border border-border/30 p-4 flex items-start gap-4 hover:border-primary/30 transition-colors shadow-sm">
                <span className="text-lg font-black text-primary/10 italic leading-none">{step.id}</span>
                <p className="text-[12px] font-bold text-foreground/80 leading-snug pt-1">{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Social Links */}
        <section className="space-y-3 pt-2">
          <h3 className="text-xs font-black uppercase tracking-widest text-foreground px-1">اتصلي بنا</h3>
          <div className="flex flex-col gap-3">
            <Button 
              onClick={() => window.open(`https://wa.me/${whatsappNumber}`, '_blank')}
              className="w-full h-14 rounded-md bg-[#25D366] hover:bg-[#1fb355] text-white font-black text-sm gap-3 shadow-lg active:scale-95 transition-all"
            >
              <MessageCircle className="w-5 h-5" />
              <span>واتساب (الطلبات والاستفسارات)</span>
            </Button>
            <Button 
              onClick={() => window.open(`https://instagram.com/${instagramUser}`, '_blank')}
              variant="outline"
              className="w-full h-14 rounded-md border-accent/30 text-accent font-black text-sm gap-3 bg-white hover:bg-accent/5 active:scale-95 transition-all shadow-sm"
            >
              <Instagram className="w-5 h-5" />
              <span>تابعينا على إنستقرام</span>
            </Button>
          </div>
        </section>

        {/* Signature Footer & Developer Credit */}
        <div className="text-center py-10 space-y-4">
          <div className="opacity-30">
            <div className="flex justify-center gap-2 mb-3">
              <Heart className="w-3 h-3 fill-primary text-primary" />
              <Utensils className="h-3 w-3 text-primary" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.4em]">{t('brandName')} Boutique</p>
          </div>
          
          {/* Developer Credit - Integrated into content */}
          <div className="pt-2 opacity-20 hover:opacity-50 transition-opacity">
            <a 
              href="https://www.instagram.com/mahmoud_codes/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.3em] hover:text-primary transition-colors"
            >
              تطوير م. محمود حساني
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
