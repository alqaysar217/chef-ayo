'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { 
  Star, Quote, MessageCircle, Heart, 
  ArrowRight, ArrowLeft, ThumbsUp, Users, Award
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

export default function ReviewsPage() {
  const { t, language } = useApp();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const reviews = [
    {
      id: 1,
      name: 'فاطمة الزهراء',
      rating: 5,
      comment: 'الطعم خيالي والتغليف يجنن، شكراً شيف آية على هذا الإبداع! الدونات كانت هشة جداً.',
      date: 'منذ يومين'
    },
    {
      id: 2,
      name: 'زينب علي',
      rating: 5,
      comment: 'أفضل دونات جربتها في بغداد، خفيفة جداً والسكر فيها موزون. التوصيل كان سريع جداً.',
      date: 'منذ 5 أيام'
    },
    {
      id: 3,
      name: 'مريم جاسم',
      rating: 5,
      comment: 'ورق عنب حامض ونفس اللي أحبه بالضبط. التقديم كان راقي جداً ويبيض الوجه أمام الضيوف.',
      date: 'منذ أسبوع'
    },
    {
      id: 4,
      name: 'سارة خالد',
      rating: 4,
      comment: 'السلطة منعشة جداً والرمان يضيف نكهة رهيبة. تجربة رائعة وسأكرر الطلب بالتأكيد.',
      date: 'منذ أسبوعين'
    },
    {
      id: 5,
      name: 'نور الهدى',
      rating: 5,
      comment: 'اللفائف المحشية طعمها لا يوصف، والحرارة وصلتني ممتازة. شكراً على النظافة والترتيب.',
      date: 'منذ شهر'
    }
  ];

  const stats = [
    { label: 'تقييم عام', value: '4.9', icon: Star, color: 'text-amber-400' },
    { label: 'عميلة سعيدة', value: '+500', icon: Heart, color: 'text-rose-500' },
    { label: 'نسبة الرضا', value: '100%', icon: Award, color: 'text-emerald-500' },
  ];

  if (!mounted) return null;

  return (
    <div className="relative flex flex-col w-full bg-background pb-12 overflow-x-hidden min-h-screen">
      {/* Background Pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.05] z-0 overflow-hidden">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="reviews-pattern" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M40 0 L80 80 L0 80 Z" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-primary" />
              <circle cx="40" cy="40" r="30" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-accent" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#reviews-pattern)" />
        </svg>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border/30 h-16 flex items-center px-4">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => router.back()} 
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-secondary/30 transition-all active:scale-90 text-foreground/70"
          >
            {language === 'ar' ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
          </button>
          <h1 className="text-xl font-black flex items-center gap-2">
            ماذا قالوا عنا؟
            <ThumbsUp className="w-4 h-4 text-primary" />
          </h1>
        </div>
      </header>

      <div className="px-5 py-6 space-y-8 relative z-10">
        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          {stats.map((stat, i) => (
            <div key={i} className="bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-primary/10 shadow-sm text-center space-y-1">
              <div className="flex justify-center mb-1">
                <stat.icon className={cn("w-5 h-5", stat.color)} />
              </div>
              <p className="text-lg font-black text-foreground">{stat.value}</p>
              <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Hero Section */}
        <div className="text-center space-y-3 pb-2">
          <h2 className="text-2xl font-black text-primary leading-tight">حكايات حب في كل لقمة..</h2>
          <p className="text-xs font-medium text-muted-foreground max-w-[280px] mx-auto leading-relaxed">
            نسعد جداً بآرائكم فهي المحرك الأساسي لشغفنا في تقديم الأفضل دائماً.
          </p>
        </div>

        {/* Reviews List */}
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="bg-white rounded-2xl p-6 shadow-xl shadow-primary/5 border border-primary/5 relative group transition-all hover:border-primary/20">
              <div className="absolute top-4 left-6 opacity-5 group-hover:opacity-10 transition-opacity">
                <Quote className="w-12 h-12 text-primary" />
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-secondary/30 flex items-center justify-center font-black text-primary text-sm shadow-inner">
                      {review.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-foreground">{review.name}</h3>
                      <p className="text-[10px] font-bold text-muted-foreground opacity-60">{review.date}</p>
                    </div>
                  </div>
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        className={cn(
                          "w-3 h-3", 
                          i < review.rating ? "fill-amber-400 text-amber-400" : "text-secondary"
                        )} 
                      />
                    ))}
                  </div>
                </div>

                <p className="text-[13px] font-medium text-muted-foreground leading-relaxed italic relative z-10">
                  "{review.comment}"
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Call to Action */}
        <div className="bg-primary p-8 rounded-3xl text-center space-y-5 shadow-2xl shadow-primary/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10 space-y-2">
            <h3 className="text-xl font-black text-white">شاركينا تجربتك!</h3>
            <p className="text-[10px] font-bold text-white/80 uppercase tracking-widest">رأيك يهمنا ويساعدنا على التطور</p>
          </div>
          <Button 
            onClick={() => window.open('https://wa.me/9647767060752', '_blank')}
            className="w-full h-14 rounded-xl bg-white text-primary hover:bg-secondary text-sm font-black gap-3 shadow-lg active:scale-95 transition-all relative z-10"
          >
            <MessageCircle className="w-5 h-5" />
            ارسلِ رأيك عبر واتساب
          </Button>
        </div>

        {/* Signature Footer */}
        <div className="text-center py-10 opacity-30">
          <div className="flex justify-center gap-2 mb-3">
            <Heart className="w-3 h-3 fill-primary text-primary" />
            <Users className="h-3 w-3 text-primary" />
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.4em]">Chef Ayo Boutique</p>
        </div>
      </div>
    </div>
  );
}
