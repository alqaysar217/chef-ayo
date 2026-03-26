"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { signInAnonymously, onAuthStateChanged } from "firebase/auth";
import { collection, query, onSnapshot, orderBy } from "firebase/firestore";
import { Wallet, Plus, ArrowUpRight, ArrowDownLeft, TrendingUp, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [balance, setBalance] = useState(0);
  const [expenses, setExpenses] = useState<any[]>([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
      } else {
        signInAnonymously(auth);
      }
    });
    return () => unsub();
  }, []);

  return (
    <main className="container mx-auto p-4 max-w-2xl space-y-6 pb-24">
      {/* الرأس - بطاقة الرصيد */}
      <Card className="glass-card overflow-hidden relative border-none">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Wallet size={120} />
        </div>
        <CardHeader>
          <CardTitle className="text-muted-foreground text-sm font-medium">الرصيد الإجمالي</CardTitle>
          <div className="text-4xl font-bold tracking-tight mt-1">
            {balance.toLocaleString()} <span className="text-lg font-normal text-muted-foreground">ر.ي</span>
          </div>
        </CardHeader>
        <CardContent className="flex gap-4 mt-2">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <ArrowDownLeft className="text-green-500" size={12} /> دخل الشهر
            </span>
            <span className="font-semibold text-green-500">+150,000 ر.ي</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <ArrowUpRight className="text-red-500" size={12} /> مصروف الشهر
            </span>
            <span className="font-semibold text-red-500">-45,000 ر.ي</span>
          </div>
        </CardContent>
      </Card>

      {/* قسم الإجراءات السريعة */}
      <div className="grid grid-cols-2 gap-4">
        <Button className="h-24 flex flex-col gap-2 rounded-2xl bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20">
          <Plus size={24} />
          <span>إضافة مصروف</span>
        </Button>
        <Button variant="outline" className="h-24 flex flex-col gap-2 rounded-2xl glass-card border-primary/20 hover:bg-primary/5">
          <TrendingUp size={24} className="text-primary" />
          <span>تحديد هدف</span>
        </Button>
      </div>

      {/* الأهداف المالية */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold px-1">الأهداف المالية</h2>
        <Card className="glass-card">
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">شراء لابتوب جديد</span>
                <span className="text-muted-foreground">60%</span>
              </div>
              <Progress value={60} className="h-2" />
              <p className="text-xs text-muted-foreground">تم توفير 300,000 من 500,000 ر.ي</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* المعاملات الأخيرة */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h2 className="text-xl font-bold">آخر العمليات</h2>
          <Button variant="ghost" size="sm" className="text-primary gap-1">
            <History size={16} /> الكل
          </Button>
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="glass-card p-4 rounded-2xl flex items-center justify-between group cursor-pointer hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <Plus size={20} />
                </div>
                <div>
                  <h4 className="font-semibold">بقالة وسوبر ماركت</h4>
                  <p className="text-xs text-muted-foreground">اليوم، 10:30 ص</p>
                </div>
              </div>
              <div className="text-left">
                <div className="font-bold text-red-500">-5,500 ر.ي</div>
                <div className="text-[10px] text-muted-foreground">كاش</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
