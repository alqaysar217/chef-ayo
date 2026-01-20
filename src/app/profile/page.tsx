'use client';

import { useAppStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Flame, TrendingUp, Gem } from 'lucide-react';
import React from 'react';

const StatCard = ({ icon, title, value, color, description, animationDelay }: { icon: React.ReactNode, title: string, value: string | number, color: string, description: string, animationDelay: string }) => (
  <Card className="flex-1 text-center bg-card shadow-sm hover:shadow-lg transition-shadow animate-fade-in-up" style={{animationDelay}}>
    <CardContent className="p-6 flex flex-col items-center gap-2">
      <div className={`mx-auto h-16 w-16 rounded-full flex items-center justify-center mb-2 bg-gradient-to-br ${color}`}>
        {icon}
      </div>
      <p className="text-3xl font-bold">{value}</p>
      <p className="text-lg font-semibold">{title}</p>
      <p className="text-sm text-muted-foreground">{description}</p>
    </CardContent>
  </Card>
);

export default function ProfilePage() {
  const { profile } = useAppStore();

  return (
    <div className="p-4 md:p-6 space-y-6">
      <header className="animate-fade-in-up">
        <h1 className="text-3xl font-bold text-foreground">ملفك الشخصي</h1>
        <p className="text-muted-foreground">تابع إنجازاتك وتقدمك في التوفير.</p>
      </header>

      <Card className="w-full max-w-lg mx-auto shadow-xl bg-gradient-to-br from-primary/80 to-primary animate-fade-in-up" style={{animationDelay: '0.1s'}}>
        <CardContent className="pt-6 flex flex-col items-center text-center text-primary-foreground">
          <Avatar className="w-28 h-28 mb-4 border-4 border-white/50">
            <AvatarImage src="https://picsum.photos/seed/user-avatar/200" data-ai-hint="profile avatar"/>
            <AvatarFallback>PW</AvatarFallback>
          </Avatar>
          <h2 className="text-2xl font-bold">مرحباً بك!</h2>
          <Badge variant="secondary" className="mt-2 text-base px-4 py-1">
            <Gem className="w-4 h-4 ml-2"/>
            {profile.level}
          </Badge>
        </CardContent>
      </Card>

      <div className="w-full max-w-lg mx-auto">
        <div className="flex flex-col sm:flex-row gap-4">
          <StatCard
            icon={<Flame className="w-8 h-8 text-white" />}
            title="أيام التحدي"
            value={`${profile.streak}`}
            description="أيام متتالية بدون إنفاق"
            color="from-orange-400 to-amber-500"
            animationDelay="0.2s"
          />
          <StatCard
            icon={<TrendingUp className="w-8 h-8 text-white" />}
            title="إجمالي التوفير"
            value={`${profile.totalSaved.toLocaleString()}`}
            description="ريال يمني"
            color="from-green-500 to-emerald-600"
            animationDelay="0.3s"
          />
        </div>
      </div>

      <Card className="w-full max-w-lg mx-auto animate-fade-in-up" style={{animationDelay: '0.4s'}}>
        <CardHeader>
          <CardTitle>الإعدادات</CardTitle>
          <CardDescription>المزيد من الخيارات قريباً!</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center p-8">لا توجد إعدادات متاحة حالياً.</p>
        </CardContent>
      </Card>
    </div>
  );
}
