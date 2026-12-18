'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { 
  Star, Quote, MessageCircle, Heart, 
  ThumbsUp, Users, Award, Loader2, User
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

export default function ReviewsPage() {
  const { t, language } = useApp();
  const firestore = useFirestore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // جلب الآراء الحقيقية من Firestore
  const reviewsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'reviews');
  }, [firestore]);
  
  const { data: allReviews, isLoading } = useCollection(reviewsQuery);

  // تصفية الآراء: المنشورة فقط وغير المحذوفة، ومرتبة حسب الحقل order
  const reviews = useMemo(() => {
    if (!allReviews) return [];
    return allReviews
      .filter(r => r.approved && !r.isDeleted)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [allReviews]);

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
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border/30 h-16 flex items-center justify-center px-4">
        <h1 className="text-lg font-black flex items-center gap-2 text-foreground">
          <ThumbsUp className="w-5 h-5 text-primary" />
          <span>ماذا قالوا عنا؟</span>
        </h1>
      </header>

      <div className="px-5 py-6 space-y-8 relative z-10">
        {/* Hero Section */}
        <div className="text-center space-y-3 pb-2">
          <h2 className="text-2xl font-black text-primary leading-tight">حكايات حب في كل لقمة..</h2>
          <p className="text-xs font-medium text-muted-foreground max-w-[280px] mx-auto leading-relaxed">
            نسعد جداً بآرائكم فهي المحرك الأساسي لشغفنا في تقديم الأفضل دائماً.
          </p>
        </div>

        {/* Reviews List */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 opacity-40">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-[10px] font-black uppercase tracking-widest">جاري تحميل الآراء</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="py-20 text-center opacity-30 flex flex-col items-center gap-4">
              <Heart className="w-12 h-12 text-primary" />
              <p className="text-[12px] font-black uppercase tracking-[0.2em]">لا توجد آراء منشورة حالياً</p>
            </div>
          ) : (
            reviews.map((review) => (
              <div key={review.id} className="bg-white rounded-xl p-6 shadow-xl shadow-primary/5 border border-primary/5 relative group transition-all hover:border-primary/20">
                <div className="absolute top-4 left-6 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Quote className="w-12 h-12 text-primary" />
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-secondary/30 overflow-hidden flex items-center justify-center font-black text-primary text-sm shadow-inner">
                        {review.image ? (
                          <img src={review.image} alt={review.userName} className="w-full h-full object-cover" />
                        ) : (
                          review.userName?.charAt(0) || 'A'
                        )}
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-foreground">{review.userName}</h3>
                        <p className="text-[10px] font-bold text-muted-foreground opacity-60">
                          {review.createdAt ? new Date(review.createdAt).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }) : 'حديثاً'}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={cn(
                            "w-3 h-3", 
                            i < (review.rating || 5) ? "fill-amber-400 text-amber-400" : "text-secondary"
                          )} 
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-[13px] font-medium text-muted-foreground leading-relaxed italic relative z-10 leading-[1.8]">
                    "{review.comment}"
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Call to Action */}
        <div className="bg-primary p-8 rounded-xl text-center space-y-5 shadow-2xl shadow-primary/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10 space-y-2">
            <h3 className="text-xl font-black text-white">شاركينا تجربتك!</h3>
            <p className="text-[10px] font-bold text-white/80 uppercase tracking-widest">رأيك يهمنا ويساعدنا على التطور</p>
          </div>
          <Button 
            onClick={() => window.open('https://wa.me/9647767060752', '_blank')}
            className="w-full h-14 rounded-md bg-white text-primary hover:bg-secondary text-sm font-black gap-3 shadow-lg active:scale-95 transition-all relative z-10"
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