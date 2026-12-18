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
  ArrowUpRight,
  Plus
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
    <div className="space-y-6 animate-in fade-in duration-700 relative min-h-[80vh] pb-10" dir="rtl">
      {/* قسم الهيدر */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-primary/5 pb-4">
        <div className="space-y-1 text-right">
          <div className="flex items-center gap-2 mb-0.5">
            <div className="w-7 h-7 rounded-md bg-primary/10 flex items-center justify-center text-primary">
              <LayoutDashboard className="w-3.5 h-3.5" />
            </div>
            <h1 className="text-xl font-black text-foreground tracking-tight">نظرة عامة</h1>
          </div>
          <p className="text-muted-foreground text-[9px] font-black uppercase tracking-widest opacity-60">لوحة تحكم بوتيك شيف آية</p>
        </div>

        <div className="flex items-center justify-start gap-2 text-muted-foreground bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-border/30 shadow-sm self-start">
          <Clock className="w-3.5 h-3.5 text-primary/60" />
          <span className="text-[10px] font-bold text-foreground">
            {currentDate || "جاري التحميل..."}
          </span>
        </div>
      </div>

      {/* شبكة الإحصائيات - مصغرة جداً (بطاقتان في الصف) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {stats.map((stat, i) => (
          <Card key={i} className="border-none shadow-sm bg-white/95 backdrop-blur-sm overflow-hidden ring-1 ring-border/20 group">
            <CardContent className="p-2.5 flex items-center gap-2.5">
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 duration-500", stat.color)}>
                <stat.icon className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-grow text-right space-y-0">
                <p className="text-muted-foreground text-[8px] font-black uppercase tracking-tighter opacity-70 truncate">{stat.label}</p>
                <h3 className="text-lg font-black text-foreground tracking-tighter leading-none">{stat.value}</h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* الإجراءات السريعة والروابط */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-none shadow-md bg-white/95 backdrop-blur-sm ring-1 ring-border/20 overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-border/10 bg-primary/[0.02]">
            <CardTitle className="text-[10px] font-black uppercase text-primary tracking-[0.2em] flex items-center gap-2">
              <Plus className="w-3 h-3" />
              إدارة سريعة للمحتوى
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="flex flex-col gap-3">
              {[
                { label: 'إضافة منتج جديد للمنيو', href: '/admin/products' },
                { label: 'تحديث أقسام الأطباق', href: '/admin/categories' },
                { label: 'مراجعة آراء العميلات', href: '/admin/reviews' },
                { label: 'تزويد المساعد بمعلومات', href: '/admin/ai' },
              ].map((action, i) => (
                <Link key={i} href={action.href} className="block">
                  <div className="flex items-center justify-between p-3.5 rounded-lg active:scale-[0.98] transition-all border border-primary/5 shadow-sm group cursor-pointer bg-primary/[0.03] hover:bg-primary/[0.06] text-primary">
                    <span className="text-[11px] font-black">{action.label}</span>
                    <ChevronLeft className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 transition-opacity" />
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md bg-white/95 backdrop-blur-sm ring-1 ring-border/20 overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-border/10 bg-primary/[0.02]">
            <CardTitle className="text-[10px] font-black uppercase text-foreground/70 tracking-[0.2em] flex items-center gap-2">
              <ArrowUpRight className="w-3 h-3" />
              روابط الوصول المباشر
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 flex flex-col justify-center h-full min-h-[180px] text-center space-y-4">
             <div className="w-12 h-12 bg-primary/5 rounded-full flex items-center justify-center mx-auto border border-primary/10 shadow-inner">
               <ShoppingBag className="w-5 h-5 text-primary/40" />
             </div>
             <p className="text-[10px] font-bold text-muted-foreground leading-relaxed px-2">
               يمكنكِ دائماً معاينة كيف يظهر المتجر للعميلات من خلال زر العين في الأعلى.
             </p>
             <Link href="/" target="_blank" className="block">
               <Button variant="outline" className="w-full sm:w-auto h-11 border-primary/20 text-primary font-black text-[11px] gap-2 px-8 rounded-full hover:bg-primary/5 shadow-sm transition-all">
                 فتح المتجر للعملاء
                 <ArrowUpRight className="w-3 h-3" />
               </Button>
             </Link>
          </CardContent>
        </Card>
      </div>

      {/* تذييل الصفحة */}
      <div className="pt-4 text-center">
        <p className="text-[8px] font-black text-muted-foreground/30 uppercase tracking-[0.4em]">
          نظام إدارة شيف آية v1.0
        </p>
      </div>
    </div>
  );
}
