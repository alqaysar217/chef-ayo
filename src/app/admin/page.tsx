'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShoppingBag, 
  Star, 
  Grid,
  ImageIcon,
  Clock,
  ChevronLeft,
  LayoutDashboard,
  Plus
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
    // تنسيق التاريخ بالعربي
    setCurrentDate(new Date().toLocaleDateString('ar-EG-u-nu-latn', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }));
  }, []);

  // جلب البيانات الحقيقية للإحصائيات
  const productsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'products') : null, [firestore]);
  const { data: allProducts } = useCollection(productsQuery);
  const activeProductsCount = useMemo(() => allProducts?.filter(p => !p.isDeleted && p.available).length || 0, [allProducts]);

  const categoriesQuery = useMemoFirebase(() => firestore ? collection(firestore, 'categories') : null, [firestore]);
  const { data: allCategories } = useCollection(categoriesQuery);
  const activeCategoriesCount = useMemo(() => allCategories?.filter(c => !c.isDeleted && c.active).length || 0, [allCategories]);

  const reviewsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'reviews') : null, [firestore]);
  const { data: allReviews } = useCollection(reviewsQuery);
  const approvedReviewsCount = useMemo(() => allReviews?.filter(r => !r.isDeleted && r.approved).length || 0, [allReviews]);

  const bannersQuery = useMemoFirebase(() => firestore ? collection(firestore, 'banners') : null, [firestore]);
  const { data: allBanners } = useCollection(bannersQuery);
  const activeBannersCount = useMemo(() => allBanners?.filter(b => !b.isDeleted && b.active).length || 0, [allBanners]);

  const stats = [
    { label: 'المنتجات', value: activeProductsCount, icon: ShoppingBag, color: 'text-primary bg-primary/10' },
    { label: 'الأقسام', value: activeCategoriesCount, icon: Grid, color: 'text-primary bg-primary/10' },
    { label: 'الآراء', value: approvedReviewsCount, icon: Star, color: 'text-primary bg-primary/10' },
    { label: 'البنرات', value: activeBannersCount, icon: ImageIcon, color: 'text-primary bg-primary/10' },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-700 relative min-h-[85vh] pb-16" dir="rtl">
      {/* قسم الهيدر */}
      <div className="flex flex-col gap-4 border-b border-primary/10 pb-6">
        <div className="space-y-1 text-right">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-sm border border-primary/5">
              <LayoutDashboard className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-foreground tracking-tight">نظرة عامة</h1>
              <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] opacity-60">لوحة تحكم بوتيك شيف آية</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-start gap-2.5 text-muted-foreground bg-white/60 backdrop-blur-sm px-4 py-2 rounded-xl border border-border/40 shadow-sm self-start">
          <Clock className="w-4 h-4 text-primary/70" />
          <span className="text-xs font-black text-foreground/80">
            {currentDate || "جاري التحميل..."}
          </span>
        </div>
      </div>

      {/* شبكة الإحصائيات - بطاقتان في الصف مع حجم أكبر */}
      <div className="grid grid-cols-2 gap-4">
        {stats.map((stat, i) => (
          <Card key={i} className="border-none shadow-md bg-white/95 backdrop-blur-sm overflow-hidden ring-1 ring-border/30 group active:scale-95 transition-all">
            <CardContent className="p-5 flex flex-col gap-3">
              <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 duration-500 shadow-sm", stat.color)}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div className="min-w-0 text-right space-y-0.5">
                <p className="text-muted-foreground text-[10px] font-black uppercase tracking-tighter opacity-80 truncate">{stat.label}</p>
                <h3 className="text-3xl font-black text-foreground tracking-tighter leading-none">{stat.value}</h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* الإجراءات السريعة - أزرار أوضح وأكبر */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-[11px] font-black uppercase text-primary tracking-[0.3em] flex items-center gap-2">
            <Plus className="w-4 h-4" />
            إدارة سريعة للمحتوى
          </h2>
        </div>
        
        <div className="grid grid-cols-1 gap-3.5">
          {[
            { label: 'إضافة منتج جديد للمنيو', href: '/admin/products' },
            { label: 'تحديث أقسام الأطباق', href: '/admin/categories' },
            { label: 'مراجعة آراء العميلات', href: '/admin/reviews' },
            { label: 'تزويد المساعد بمعلومات', href: '/admin/ai' },
          ].map((action, i) => (
            <Link key={i} href={action.href} className="block group">
              <div className="flex items-center justify-between h-16 px-6 rounded-2xl active:scale-[0.98] transition-all border border-primary/10 shadow-sm bg-white hover:bg-primary/[0.03] text-primary relative overflow-hidden">
                {/* Background Accent on Hover */}
                <div className="absolute inset-0 bg-primary/5 translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-out -z-10" />
                
                <span className="text-sm font-black tracking-tight">{action.label}</span>
                <div className="w-8 h-8 rounded-full bg-primary/5 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                  <ChevronLeft className="w-4 h-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* تذييل الصفحة */}
      <div className="pt-8 text-center opacity-40">
        <p className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.5em]">
          CHEF AYO Boutique System v1.0
        </p>
      </div>
    </div>
  );
}
