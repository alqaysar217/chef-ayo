'use client';

import { useAppStore } from '@/lib/store';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Image from 'next/image';
import { useState } from 'react';
import { Edit2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

const ProgressRing = ({ progress }: { progress: number }) => {
  const radius = 90;
  const stroke = 12;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative w-52 h-52">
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
          stroke="hsl(var(--primary))"
          cx={radius + stroke}
          cy={radius + stroke}
          r={normalizedRadius}
          strokeWidth={stroke}
          fill="transparent"
          strokeDasharray={`${circumference} ${circumference}`}
          style={{ strokeDashoffset }}
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold">{progress.toFixed(0)}%</span>
        <span className="text-muted-foreground">Funded</span>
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
      <header>
        <h1 className="text-3xl font-bold text-foreground">Your Saving Goal</h1>
        <p className="text-muted-foreground">Stay motivated and track your progress towards your dreams.</p>
      </header>

      <Card className="overflow-hidden shadow-lg">
        <div className="relative h-48 w-full">
          <Image src={goal.imageUrl || 'https://picsum.photos/seed/10/600/400'} alt={goal.title} layout="fill" objectFit="cover" data-ai-hint="travel vacation"/>
          <div className="absolute inset-0 bg-black/40 flex items-end p-4">
            <h2 className="text-2xl font-bold text-white">{goal.title}</h2>
          </div>
          <Button size="icon" variant="secondary" className="absolute top-2 right-2 h-8 w-8" onClick={() => setIsEditing(true)}>
            <Edit2 className="h-4 w-4" />
          </Button>
        </div>
        <CardContent className="pt-6 flex flex-col items-center gap-6">
          <ProgressRing progress={progress} />
          <div className="text-center">
            <p className="text-3xl font-bold">${goal.currentAmount.toFixed(2)}</p>
            <p className="text-muted-foreground">of ${goal.targetAmount.toFixed(2)}</p>
          </div>
          <div className="w-full space-y-2">
            <Label htmlFor="add-funds">Add Funds to Goal</Label>
            <div className="flex gap-2">
              <Input id="add-funds" type="number" placeholder="Amount" value={addAmount} onChange={(e) => setAddAmount(e.target.value)} />
              <Button onClick={handleAddFunds}>Add</Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Your Goal</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="goal-title">Goal Title</Label>
              <Input id="goal-title" value={editForm.title} onChange={(e) => setEditForm({...editForm, title: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="goal-amount">Target Amount</Label>
              <Input id="goal-amount" type="number" value={editForm.targetAmount} onChange={(e) => setEditForm({...editForm, targetAmount: Number(e.target.value)})} />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSaveEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
