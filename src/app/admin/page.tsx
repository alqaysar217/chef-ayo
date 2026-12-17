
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
    { label: 'إجمالي المنتجات', value: '7', icon: ShoppingBag, color: 'text-blue-600 bg-blue-50' },
    { label: 'آراء العملاء', value: '124', icon: Star, color: 'text-amber-600 bg-amber-50' },
    { label: 'الطلبات الجديدة', value: '18', icon: Users, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'النمو', value: '12%', icon: TrendingUp, color: 'text-rose-600 bg-rose-50' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="space-y-1">
        <h1 className="text-xl font-black text-slate-800">مرحباً شيف آية</h1>
        <div className="flex items-center gap-2 text-slate-500">
          <Clock className="w-3.5 h-3.5" />
          <span className="text-[10px] font-bold uppercase tracking-wider">
            {currentDate || "جاري التحميل"}
          </span>
        </div>
      </div>

      {/* Stats Grid - Fixed for mobile */}
      <div className="grid grid-cols-2 gap-3">
        {stats.map((stat, i) => (
          <Card key={i} className="border-none shadow-sm overflow-hidden">
            <CardContent className="p-4 space-y-3">
              <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", stat.color)}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <p className="text-slate-500 text-[10px] font-black uppercase">{stat.label}</p>
                <h3 className="text-lg font-black text-slate-800">{stat.value}</h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card className="border-none shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-black uppercase text-slate-400 tracking-widest">إجراءات سريعة</CardTitle>
        </CardHeader>
        <CardContent className="p-3 space-y-2">
          {[
            { label: 'إضافة منتج جديد', href: '/admin/products', color: 'text-blue-600 bg-blue-50' },
            { label: 'تحديث المنيو', href: '/admin/categories', color: 'text-purple-600 bg-purple-50' },
            { label: 'مراجعة التقييمات', href: '/admin/reviews', color: 'text-amber-600 bg-amber-50' },
            { label: 'تعديل ردود الذكاء', href: '/admin/ai', color: 'text-rose-600 bg-rose-50' },
          ].map((action, i) => (
            <Link key={i} href={action.href}>
              <div className={cn("flex items-center justify-between p-3.5 rounded-lg active:scale-[0.98] transition-all", action.color)}>
                <span className="text-xs font-black">{action.label}</span>
                <ChevronLeft className="w-4 h-4 opacity-40" />
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>

      {/* Recent Activity Placeholder */}
      <Card className="border-none shadow-sm bg-slate-100/50 border-dashed border-2 border-slate-200">
        <CardContent className="p-10 flex flex-col items-center justify-center opacity-40">
          <ShoppingBag className="w-10 h-10 text-slate-300 mb-2" />
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">لا يوجد نشاط جديد حالياً</p>
        </CardContent>
      </Card>
    </div>
  );
}
