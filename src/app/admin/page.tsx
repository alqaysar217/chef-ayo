
'use client';

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  ShoppingBag, 
  Star, 
  TrendingUp, 
  Clock,
  ChevronLeft
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

export default function AdminDashboard() {
  const [currentDate, setCurrentDate] = useState<string>("");
  const firestore = useFirestore();

  useEffect(() => {
    // Arabic names with English numerals
    setCurrentDate(new Date().toLocaleDateString('ar-EG-u-nu-latn', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }));
  }, []);

  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'products');
  }, [firestore]);
  const { data: products } = useCollection(productsQuery);

  const reviewsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'reviews');
  }, [firestore]);
  const { data: reviews } = useCollection(reviewsQuery);

  const stats = [
    { label: 'إجمالي المنتجات', value: (products?.length || 0).toString(), icon: ShoppingBag, color: 'text-primary bg-primary/5' },
    { label: 'آراء العملاء', value: (reviews?.length || 0).toString(), icon: Star, color: 'text-accent bg-accent/5' },
    { label: 'نسبة النمو', value: '12%', icon: TrendingUp, color: 'text-primary bg-primary/5' },
    { label: 'المستخدمين النشطين', value: '24', icon: Users, color: 'text-emerald-600 bg-emerald-50' },
  ];

  return (
    <div className="space-y-6 relative min-h-[80vh]">
      <div className="space-y-1.5 text-right">
        <h1 className="text-xl font-black text-foreground">أهلاً بكِ في الإدارة</h1>
        <div className="flex items-center justify-start gap-2 text-muted-foreground bg-white/50 backdrop-blur-sm w-fit px-3 py-1 rounded-md border border-border/20 shadow-sm">
          <Clock className="w-3.5 h-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-wider">
            {currentDate || "جاري التحميل..."}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {stats.map((stat, i) => (
          <Card key={i} className="border-none shadow-sm bg-white/80 backdrop-blur-sm overflow-hidden ring-1 ring-border/30">
            <CardContent className="p-4 space-y-3">
              <div className={cn("w-10 h-10 rounded-md flex items-center justify-center", stat.color)}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <p className="text-muted-foreground text-[9px] font-black uppercase tracking-widest">{stat.label}</p>
                <h3 className="text-lg font-black text-foreground">{stat.value}</h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-none shadow-md bg-white/90 backdrop-blur-sm ring-1 ring-border/30">
        <CardHeader className="pb-2 border-b border-border/20">
          <CardTitle className="text-[10px] font-black uppercase text-primary tracking-widest">إجراءات سريعة</CardTitle>
        </CardHeader>
        <CardContent className="p-3 space-y-2">
          {[
            { label: 'إضافة منتج جديد', href: '/admin/products', color: 'text-primary bg-primary/5' },
            { label: 'تحديث المنيو', href: '/admin/categories', color: 'text-accent bg-accent/5' },
            { label: 'مراجعة التقييمات', href: '/admin/reviews', color: 'text-primary bg-primary/5' },
            { label: 'تعديل ردود الذكاء', href: '/admin/ai', color: 'text-accent bg-accent/5' },
          ].map((action, i) => (
            <Link key={i} href={action.href}>
              <div className={cn("flex items-center justify-between p-4 rounded-md active:scale-[0.98] transition-all border border-transparent hover:border-primary/20 shadow-sm", action.color)}>
                <span className="text-[11px] font-black">{action.label}</span>
                <ChevronLeft className="w-4 h-4 opacity-40" />
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
