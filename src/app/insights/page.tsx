'use client';

import { analyzeSpendingHabits } from '@/ai/flows/spending-habits-analysis';
import { useAppStore } from '@/lib/store';
import { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { AlertCircle, Lightbulb } from 'lucide-react';

export default function InsightsPage() {
  const { expenses } = useAppStore();
  const [insights, setInsights] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (expenses.length > 0) {
      const fetchInsights = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const spendingData = JSON.stringify(expenses.map(({ category, amount }) => ({ category, amount })));
          const result = await analyzeSpendingHabits({ spendingData });
          setInsights(result.insights);
        } catch (e) {
          console.error("Failed to fetch insights", e);
          setError("لا يمكن تحليل عادات الإنفاق في الوقت الحالي.");
        } finally {
          setIsLoading(false);
        }
      };
      fetchInsights();
    }
  }, [expenses]);
  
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
      <header>
        <h1 className="text-3xl font-bold text-foreground">إحصائيات إنفاقك</h1>
        <p className="text-muted-foreground">اكتشف الأنماط في عادات الإنفاق لديك.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>أعلى فئات الإنفاق</CardTitle>
          <CardDescription>هنا تذهب معظم أموالك.</CardDescription>
        </CardHeader>
        <CardContent>
          {expenses.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData} layout="vertical">
                <XAxis
                  type="number"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value} ر.ي`}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  width={80}
                />
                <Tooltip cursor={{fill: 'hsl(var(--muted))'}} contentStyle={{backgroundColor: 'hsl(var(--background))'}} formatter={(value) => `${value} ر.ي`} />
                <Bar dataKey="total" fill="var(--color-chart-1)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-muted-foreground py-10">لا توجد بيانات كافية لعرض الرسم البياني. ابدأ بإضافة المصاريف!</p>
          )}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-6 h-6 text-primary"/>
            إحصاءات ذكية
          </CardTitle>
          <CardDescription>نصائح مخصصة من بيانات الإنفاق الخاصة بك.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>جاري تحليل إنفاقك...</p>
          ) : error ? (
            <div className="text-destructive flex items-center gap-2"><AlertCircle /> {error}</div>
          ) : insights.length > 0 ? (
            <ul className="space-y-3">
              {insights.map((insight, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="text-primary mt-1">✓</span>
                  <p>{insight}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-muted-foreground py-10">أضف المزيد من المصاريف للحصول على إحصاءات ذكية.</p>
          )}
        </CardContent>
      </Card>

    </div>
  );
}
