
'use client';

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  ShoppingBag, 
  Star, 
  TrendingUp, 
  ArrowUpRight, 
  Clock,
  ChevronLeft
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function AdminDashboard() {
  const [currentDate, setCurrentDate] = useState<string>("");

  useEffect(() => {
    setCurrentDate(new Date().toLocaleDateString('ar-EG', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }));
  }, []);

  const stats = [
    { label: 'إجمالي المنتجات', value: '7', icon: ShoppingBag, color: 'bg-blue-500', trend: '+2 هذا الشهر' },
    { label: 'آراء العملاء', value: '124', icon: Star, color: 'bg-amber-500', trend: '4.9 متوسط التقييم' },
    { label: 'الطلبات الجديدة', value: '18', icon: Users, color: 'bg-emerald-500', trend: '+5 اليوم' },
    { label: 'النمو', value: '12%', icon: TrendingUp, color: 'bg-rose-500', trend: 'زيادة مستمرة' },
  ];

  return (
    <div className="space-y-8">
      {/* Header Info */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800">مرحباً شيف آية! ✨</h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">إليك ملخص ما يحدث في البوتيك الخاص بكِ اليوم.</p>
        </div>
        <div className="flex items-center gap-3">
           <div className="bg-white px-4 py-2 rounded-lg border border-slate-200 flex items-center gap-2">
             <Clock className="w-4 h-4 text-slate-400" />
             <span className="text-[11px] font-black text-slate-600">
               {currentDate || "جاري التحميل..."}
             </span>
           </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="border-none shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center text-white", stat.color)}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className="flex items-center text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                  <ArrowUpRight className="w-3 h-3 mr-1" />
                  {stat.trend}
                </div>
              </div>
              <p className="text-slate-500 text-xs font-bold mb-1">{stat.label}</p>
              <h3 className="text-2xl font-black text-slate-800">{stat.value}</h3>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="lg:col-span-1 space-y-6">
           <Card className="border-none shadow-sm">
             <CardHeader>
               <CardTitle className="text-sm font-black">إجراءات سريعة</CardTitle>
             </CardHeader>
             <CardContent className="p-4 pt-0 space-y-2">
               {[
                 { label: 'إضافة منتج جديد', href: '/admin/products', color: 'text-blue-600 bg-blue-50' },
                 { label: 'تحديث المنيو', href: '/admin/categories', color: 'text-purple-600 bg-purple-50' },
                 { label: 'مراجعة التقييمات', href: '/admin/reviews', color: 'text-amber-600 bg-amber-50' },
                 { label: 'تعديل ردود الذكاء', href: '/admin/ai', color: 'text-rose-600 bg-rose-50' },
               ].map((action, i) => (
                 <Link key={i} href={action.href}>
                   <div className={cn("flex items-center justify-between p-3 rounded-lg hover:brightness-95 transition-all mb-2", action.color)}>
                     <span className="text-[11px] font-black">{action.label}</span>
                     <ChevronLeft className="w-4 h-4 opacity-50" />
                   </div>
                 </Link>
               ))}
             </CardContent>
           </Card>
        </div>

        {/* Real-time Insights (Placeholder) */}
        <div className="lg:col-span-2">
           <Card className="border-none shadow-sm h-full">
             <CardHeader className="flex flex-row items-center justify-between border-b border-slate-50 pb-4">
               <CardTitle className="text-sm font-black">نشاط السلة مؤخراً</CardTitle>
               <span className="text-[10px] font-bold text-slate-400">تحديث مباشر</span>
             </CardHeader>
             <CardContent className="p-8 flex flex-col items-center justify-center h-[200px] opacity-40">
                <ShoppingBag className="w-12 h-12 text-slate-300 mb-4" />
                <p className="text-xs font-bold text-slate-500">لا يوجد نشاط جديد حالياً</p>
             </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
