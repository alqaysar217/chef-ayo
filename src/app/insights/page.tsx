'use client';

import { useAppStore } from '@/lib/store';
import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { PackageOpen } from 'lucide-react';

export default function InsightsPage() {
  const { expenses } = useAppStore();
  
  const chartData = useMemo(() => {
    const categoryTotals = expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(categoryTotals)
      .map(([name, total]) => ({ name, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [expenses]);

  return (
    <div className="p-4 md:p-6 space-y-6">
      <header className="animate-fade-in-up">
        <h1 className="text-3xl font-bold text-foreground">إحصائيات إنفاقك</h1>
        <p className="text-muted-foreground">اكتشف الأنماط في عادات الإنفاق لديك.</p>
      </header>

      <Card className="shadow-lg animate-fade-in-up" style={{animationDelay: '0.1s'}}>
        <CardHeader>
          <CardTitle>أعلى فئات الإنفاق</CardTitle>
          <CardDescription>هنا تذهب معظم أموالك.</CardDescription>
        </CardHeader>
        <CardContent>
          {expenses.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 0, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  type="number"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${Number(value).toLocaleString()}`}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  width={80}
                  dx={-5}
                />
                <Tooltip 
                    cursor={{fill: 'hsl(var(--accent))'}} 
                    contentStyle={{
                        backgroundColor: 'hsl(var(--background))', 
                        borderRadius: 'var(--radius)',
                        border: '1px solid hsl(var(--border))'
                    }} 
                    formatter={(value) => `${Number(value).toLocaleString()} ر.ي`} 
                    labelStyle={{fontWeight: 'bold'}}
                />
                <Bar dataKey="total" fill="hsl(var(--primary))" radius={[0, 8, 8, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center text-muted-foreground py-16 flex flex-col items-center gap-4">
              <PackageOpen className="w-16 h-16 text-muted-foreground/50"/>
              <p>لا توجد بيانات كافية لعرض الرسم البياني. <br/> ابدأ بإضافة المصاريف!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
