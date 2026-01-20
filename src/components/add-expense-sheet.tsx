'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { CATEGORIES } from '@/lib/constants';
import type { Expense, ExpenseCategory } from '@/lib/types';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Save } from 'lucide-react';

const predefinedAmounts = [500, 1000, 2000, 5000];

interface AddExpenseSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onAddExpense: (expense: Omit<Expense, 'id' | 'date' | 'userId'>) => void;
}

export function AddExpenseSheet({ open, onOpenChange, onAddExpense }: AddExpenseSheetProps) {
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | null>(null);
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSave = async () => {
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      toast({ title: 'مبلغ غير صالح', description: 'الرجاء إدخال مبلغ صحيح.', variant: 'destructive' });
      return;
    }

    if (!selectedCategory) {
      toast({ title: 'الفئة مطلوبة', description: 'الرجاء اختيار فئة للمصروف.', variant: 'destructive' });
      return;
    }
    
    setIsSubmitting(true);
    
    onAddExpense({ amount: numericAmount, category: selectedCategory, description });
    toast({ title: 'تمت إضافة المصروف!', description: `تمت إضافة ${numericAmount} ر.ي إلى ${selectedCategory}.` });
    
    // Short delay to allow user to see feedback, then close.
    setTimeout(() => {
        resetForm();
        onOpenChange(false);
        setIsSubmitting(false);
    }, 300);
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
      <SheetContent side="bottom" className="rounded-t-lg">
        <SheetHeader>
          <SheetTitle>صرفت فلوس</SheetTitle>
          <SheetDescription>أضف مصروفاً جديداً بسرعة. لا حاجة للوحة المفاتيح للأساسيات.</SheetDescription>
        </SheetHeader>
        <div className="py-4 space-y-6">
          {/* Amount */}
          <div className="space-y-2">
            <label className="text-sm font-medium">المبلغ</label>
            <Input 
              type="number" 
              placeholder="0 ر.ي" 
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="text-3xl h-16 font-bold text-center"
            />
            <div className="grid grid-cols-4 gap-2">
              {predefinedAmounts.map((val) => (
                <Button key={val} variant="outline" size="lg" className="h-12" onClick={() => setAmount(String(val))}>
                  {val.toLocaleString()}
                </Button>
              ))}
            </div>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <label className="text-sm font-medium">الفئة</label>
            <div className="grid grid-cols-5 gap-2">
              {CATEGORIES.map(({ name, icon: Icon }) => (
                <Button 
                  key={name} 
                  variant="outline" 
                  className={cn("h-20 w-full flex-col gap-1 text-xs", selectedCategory === name && "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2")}
                  onClick={() => setSelectedCategory(name)}
                >
                  <Icon className="w-6 h-6" />
                  <span>{name}</span>
                </Button>
              ))}
            </div>
          </div>
          
          {/* Optional Description */}
           <div className="space-y-2">
            <label className="text-sm font-medium">الوصف (اختياري)</label>
             <Input 
              placeholder="مثلاً، غداء مع الفريق" 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>
        <SheetFooter>
          <Button 
            className="w-full h-14 text-lg" 
            onClick={handleSave} 
            disabled={isSubmitting}
          >
            <Save className="mr-2"/>
            {isSubmitting ? 'جاري الحفظ...' : 'حفظ المصروف'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
