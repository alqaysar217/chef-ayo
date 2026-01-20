'use client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAppStore } from "@/lib/store";
import { format } from "date-fns";
import { useState } from "react";
import { AddExpenseSheet } from "@/components/add-expense-sheet";

export default function Home() {
  const { profile, expenses, incrementStreak } = useAppStore();
  const [isSheetOpen, setSheetOpen] = useState(false);

  const today = format(new Date(), 'yyyy-MM-dd');
  const todaysExpenses = expenses.filter(e => e.date.startsWith(today));
  const todaysSpending = todaysExpenses.reduce((sum, e) => sum + e.amount, 0);
  
  // Placeholder logic for safe spending limit
  const dailyBudget = 50; 
  const safeToSpend = Math.max(0, dailyBudget - todaysSpending);
  const progress = todaysSpending > 0 ? (todaysSpending / dailyBudget) * 100 : 0;

  const handleNoSpend = () => {
    incrementStreak();
    // Maybe show a toast or a small animation here
  };
  
  return (
    <div className="p-4 md:p-6 space-y-6">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold text-foreground">Good Morning!</h1>
        <p className="text-muted-foreground">Here's your financial snapshot for today.</p>
      </header>

      <Card className="bg-primary/10 border-primary/20 shadow-lg animate-fade-in-up">
        <CardHeader>
          <CardDescription className="text-foreground/80">Safe to spend today</CardDescription>
          <CardTitle className="text-5xl font-extrabold text-primary-foreground tracking-tight bg-primary p-2 rounded-lg inline-block">
            ${safeToSpend.toFixed(2)}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={progress} className="h-3" />
          <div className="flex justify-between text-sm text-muted-foreground mt-2">
            <span>Spent: ${todaysSpending.toFixed(2)}</span>
            <span>Remaining: ${safeToSpend.toFixed(2)}</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Button 
          size="lg" 
          className="h-20 text-lg font-semibold bg-white text-primary-foreground shadow-md hover:bg-gray-100 border-2 border-primary/20"
          onClick={() => setSheetOpen(true)}
        >
          I spent money
        </Button>
        <Button 
          size="lg" 
          variant="outline" 
          className="h-20 text-lg font-semibold shadow-md"
          onClick={handleNoSpend}
        >
          I didn’t spend today
        </Button>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Today's Transactions</h2>
        {todaysExpenses.length > 0 ? (
          <Card>
            <CardContent className="p-4 space-y-4">
              {todaysExpenses.map(expense => (
                <div key={expense.id} className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">{expense.category}</p>
                    {expense.description && <p className="text-sm text-muted-foreground">{expense.description}</p>}
                  </div>
                  <p className="font-bold text-lg">${expense.amount.toFixed(2)}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        ) : (
          <p className="text-center text-muted-foreground py-8">No expenses logged today. Keep it up!</p>
        )}
      </div>

      <AddExpenseSheet open={isSheetOpen} onOpenChange={setSheetOpen} />
    </div>
  );
}
