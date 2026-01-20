'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { CATEGORIES } from '@/lib/constants';
import { useAppStore } from '@/lib/store';
import type { ExpenseCategory } from '@/lib/types';
import { categorizeExpense } from '@/ai/flows/categorize-expense';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const predefinedAmounts = [5, 10, 20, 50];

export function AddExpenseSheet({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | null>(null);
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const addExpense = useAppStore((state) => state.addExpense);
  const expenses = useAppStore((state) => state.expenses);
  const { toast } = useToast();

  const handleSave = async () => {
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      toast({ title: 'Invalid Amount', description: 'Please enter a valid amount.', variant: 'destructive' });
      return;
    }

    if (!selectedCategory && !description) {
      toast({ title: 'Category Required', description: 'Please select a category or add a description.', variant: 'destructive' });
      return;
    }
    
    setIsSubmitting(true);
    
    let finalCategory = selectedCategory;

    if (!finalCategory && description) {
      try {
        const pastHistory = expenses.slice(-10).map(e => `${e.description || e.category}: $${e.amount}`).join(', ');
        const result = await categorizeExpense({ description, amount: numericAmount, pastHistory });
        finalCategory = result.category as ExpenseCategory;
      } catch (error) {
        console.error("AI categorization failed:", error);
        finalCategory = 'Others'; // Fallback category
      }
    }
    
    if (finalCategory) {
      addExpense({ amount: numericAmount, category: finalCategory, description });
      toast({ title: 'Expense Added!', description: `Added $${numericAmount} to ${finalCategory}.` });
      resetForm();
      onOpenChange(false);
    }
    setIsSubmitting(false);
  };
  
  const resetForm = () => {
    setAmount('');
    setSelectedCategory(null);
    setDescription('');
  };

  return (
    <Sheet open={open} onOpenChange={(isOpen) => {
      onOpenChange(isOpen);
      if (!isOpen) resetForm();
    }}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>I spent money</SheetTitle>
          <SheetDescription>Quickly add a new expense. No keyboard needed for the basics.</SheetDescription>
        </SheetHeader>
        <div className="py-4 space-y-6">
          {/* Amount */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Amount</label>
            <Input 
              type="number" 
              placeholder="$0.00" 
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="text-2xl h-14 font-bold text-center"
            />
            <div className="grid grid-cols-4 gap-2">
              {predefinedAmounts.map((val) => (
                <Button key={val} variant="outline" onClick={() => setAmount(String(val))}>
                  ${val}
                </Button>
              ))}
            </div>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Category</label>
            <div className="grid grid-cols-4 gap-2">
              {CATEGORIES.map(({ name, icon: Icon }) => (
                <Button 
                  key={name} 
                  variant="outline" 
                  size="icon" 
                  className={cn("h-16 w-full flex-col gap-1", selectedCategory === name && "bg-accent text-accent-foreground ring-2 ring-primary")}
                  onClick={() => setSelectedCategory(name)}
                >
                  <Icon className="w-6 h-6" />
                  <span className="text-xs">{name}</span>
                </Button>
              ))}
            </div>
          </div>
          
          {/* Optional Description */}
           <div className="space-y-2">
            <label className="text-sm font-medium">Description (Optional)</label>
             <Input 
              placeholder="e.g., Lunch with team" 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
             <p className="text-xs text-muted-foreground">If you skip category, we'll use AI to categorize this for you.</p>
          </div>
        </div>
        <SheetFooter>
          <Button 
            className="w-full h-12 text-lg" 
            onClick={handleSave} 
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : 'Save Expense'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
