'use client';

import { useAppStore } from '@/lib/store';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Image from 'next/image';
import { useState } from 'react';
import { Edit2, PlusCircle, Save } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';

const ProgressRing = ({ progress }: { progress: number }) => {
  const radius = 90;
  const stroke = 12;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative w-52 h-52 animate-bounce-in">
      <svg
        height="100%"
        width="100%"
        viewBox="0 0 200 200"
        className="transform -rotate-90"
      >
        <circle
          stroke="hsl(var(--muted))"
          cx={radius + stroke}
          cy={radius + stroke}
          r={normalizedRadius}
          strokeWidth={stroke}
          fill="transparent"
        />
        <circle
          stroke="url(#progress-gradient)"
          cx={radius + stroke}
          cy={radius + stroke}
          r={normalizedRadius}
          strokeWidth={stroke}
          fill="transparent"
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.5s ease-out' }}
        />
        <defs>
            <linearGradient id="progress-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="hsl(var(--primary))" />
                <stop offset="100%" stopColor="hsl(var(--accent))" />
            </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold text-primary">{progress.toFixed(0)}%</span>
        <span className="text-muted-foreground">تم تمويله</span>
      </div>
    </div>
  );
};

export default function GoalPage() {
  const { goal, setGoal, addToGoal } = useAppStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: goal.title, targetAmount: goal.targetAmount });
  const [addAmount, setAddAmount] = useState('');

  const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
  
  const handleSaveEdit = () => {
    setGoal({ title: editForm.title, targetAmount: Number(editForm.targetAmount) });
    setIsEditing(false);
  }

  const handleAddFunds = () => {
    const amount = Number(addAmount);
    if (amount > 0) {
      addToGoal(amount);
      setAddAmount('');
    }
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <header className="animate-fade-in-up">
        <h1 className="text-3xl font-bold text-foreground">هدفك للتوفير</h1>
        <p className="text-muted-foreground">حافظ على حماسك وتتبع تقدمك نحو أحلامك.</p>
      </header>

      <Card className="overflow-hidden shadow-lg animate-fade-in-up" style={{animationDelay: '0.1s'}}>
        <div className="relative h-48 w-full">
          <Image src={goal.imageUrl || 'https://picsum.photos/seed/travel-goal/800/400'} alt={goal.title} layout="fill" objectFit="cover" data-ai-hint="travel destination" className="saturate-50"/>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
            <h2 className="text-3xl font-bold text-white">{goal.title}</h2>
          </div>
          <Button size="icon" variant="secondary" className="absolute top-4 right-4 h-10 w-10 rounded-full bg-black/30 text-white hover:bg-black/50" onClick={() => setIsEditing(true)}>
            <Edit2 className="h-5 w-5" />
          </Button>
        </div>
        <CardContent className="pt-8 flex flex-col items-center gap-6">
          <ProgressRing progress={progress} />
          <div className="text-center">
            <p className="text-4xl font-bold text-foreground">{goal.currentAmount.toLocaleString()} ر.ي</p>
            <p className="text-muted-foreground">من أصل {goal.targetAmount.toLocaleString()} ر.ي</p>
          </div>
        </CardContent>
        <CardFooter className="bg-muted/50 p-4 flex-col gap-4">
            <Label htmlFor="add-funds" className="text-center w-full">هل تريد إضافة المزيد لهدفك؟</Label>
            <div className="flex gap-2 w-full">
              <Input id="add-funds" type="number" placeholder="المبلغ" value={addAmount} onChange={(e) => setAddAmount(e.target.value)} className="text-center text-lg h-12"/>
              <Button onClick={handleAddFunds} size="lg" className="h-12">
                <PlusCircle className="mr-2"/>
                إضافة
              </Button>
            </div>
        </CardFooter>
      </Card>
      
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تعديل هدفك</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="goal-title">عنوان الهدف</Label>
              <Input id="goal-title" value={editForm.title} onChange={(e) => setEditForm({...editForm, title: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="goal-amount">المبلغ المستهدف</Label>
              <Input id="goal-amount" type="number" value={editForm.targetAmount} onChange={(e) => setEditForm({...editForm, targetAmount: Number(e.target.value)})} />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
                <Button variant="outline">إلغاء</Button>
            </DialogClose>
            <Button onClick={handleSaveEdit}>
                <Save className="mr-2"/>
                حفظ التغييرات
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
