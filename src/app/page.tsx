'use client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAppStore } from "@/lib/store";
import { format } from "date-fns";
import { useState } from "react";
import { AddExpenseSheet } from "@/components/add-expense-sheet";
import { CheckCircle, PlusCircle, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Home() {
  const { profile, expenses, incrementStreak } = useAppStore();
  const [isSheetOpen, setSheetOpen] = useState(false);

  const today = format(new Date(), 'yyyy-MM-dd');
  const todaysExpenses = expenses.filter(e => e.date.startsWith(today));
  const todaysSpending = todaysExpenses.reduce((sum, e) => sum + e.amount, 0);
  
  const dailyBudget = 5000; 
  const safeToSpend = Math.max(0, dailyBudget - todaysSpending);
  const progress = dailyBudget > 0 ? (todaysSpending / dailyBudget) * 100 : 0;

  const handleNoSpend = () => {
    incrementStreak();
  };
  
  return (
    <div className="p-4 md:p-6 space-y-6">
      <header className="space-y-1 animate-fade-in-up">
        <h1 className="text-3xl font-bold text-foreground">صباح الخير!</h1>
        <p className="text-muted-foreground">هنا ملخصك المالي لهذا اليوم.</p>
      </header>

      <Card className="bg-gradient-to-br from-primary to-blue-700 text-primary-foreground shadow-lg animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <CardHeader>
          <CardDescription className="text-primary-foreground/80">المبلغ المتاح للإنفاق اليوم</CardDescription>
          <CardTitle className="text-5xl font-extrabold tracking-tight">
            {safeToSpend.toLocaleString()} ر.ي
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={progress} className="h-2 bg-white/30" indicatorClassName="bg-white" />
          <div className="flex justify-between text-sm text-primary-foreground/90 mt-2">
            <span>
              <TrendingDown className="inline w-4 h-4 ml-1"/>
              أنفقت: {todaysSpending.toLocaleString()} ر.ي
            </span>
            <span>
              <TrendingUp className="inline w-4 h-4 ml-1"/>
              المتبقي: {safeToSpend.toLocaleString()} ر.ي
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        <Button 
          size="lg" 
          className="h-24 text-lg font-semibold flex-col gap-2 bg-card text-card-foreground shadow-md hover:bg-accent hover:text-accent-foreground border"
          onClick={() => setSheetOpen(true)}
        >
          <PlusCircle />
          صرفت فلوس
        </Button>
        <Button 
          size="lg" 
          variant="outline" 
          className="h-24 text-lg font-semibold flex-col gap-2 bg-card shadow-md"
          onClick={handleNoSpend}
        >
          <CheckCircle />
          لم أنفق شيئاً
        </Button>
      </div>

      <div className="space-y-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
        <h2 className="text-xl font-semibold">معاملات اليوم</h2>
        {todaysExpenses.length > 0 ? (
          <Card>
            <CardContent className="p-2 sm:p-4">
              <ul className="space-y-2">
                {todaysExpenses.map((expense, index) => (
                  <li key={expense.id} className="flex justify-between items-center p-2 rounded-lg hover:bg-accent animate-fade-in-up" style={{ animationDelay: `${index * 0.05}s`}}>
                    <div>
                      <p className="font-medium">{expense.category}</p>
                      {expense.description && <p className="text-sm text-muted-foreground">{expense.description}</p>}
                    </div>
                    <p className="font-bold text-lg">{expense.amount.toLocaleString()} ر.ي</p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ) : (
          <div className="text-center text-muted-foreground py-12">
             <p>لم تسجل أي مصاريف اليوم. استمر!</p>
          </div>
        )}
      </div>

      <AddExpenseSheet open={isSheetOpen} onOpenChange={setSheetOpen} />
    </div>
  );
}
