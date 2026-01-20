'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useAppStore } from '@/lib/store';
import { generatePersonalizedChallenge } from '@/ai/flows/personalized-savings-challenge';
import type { WeeklyChallenge } from '@/lib/types';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Award, RefreshCw } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function ChallengesPage() {
  const { profile, expenses, challenge, setChallenge } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);

  const fetchChallenge = async () => {
    setIsLoading(true);
    try {
      const spendingData = JSON.stringify(expenses.slice(-20)); // Last 20 expenses
      const result = await generatePersonalizedChallenge({
        spendingData,
        userLevel: profile.level,
        streakDays: profile.streak,
        totalSavedAmount: profile.totalSaved,
      });

      const newChallenge: WeeklyChallenge = {
        id: new Date().toISOString(),
        ...result,
        isCompleted: false,
        progress: 0,
      };
      setChallenge(newChallenge);
    } catch (error) {
      console.error("Failed to generate challenge", error);
      // set a default challenge as fallback
      setChallenge({
        id: 'fallback-1',
        challenge: 'Spend less than $50 on food this week.',
        rewardPoints: 20,
        estimatedSavings: 10,
        insight: 'Reducing food spending is a great way to save.',
        isCompleted: false,
        progress: 0,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!challenge) {
      fetchChallenge();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [challenge]);

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-6">
        <header>
          <h1 className="text-3xl font-bold text-foreground">Your Weekly Challenge</h1>
          <p className="text-muted-foreground">A new challenge is being crafted for you...</p>
        </header>
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-20 w-full" />
          </CardContent>
          <CardFooter>
            <Skeleton className="h-10 w-24" />
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <header className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Your Weekly Challenge</h1>
          <p className="text-muted-foreground">Complete it to earn rewards and save more!</p>
        </div>
        <Button variant="ghost" size="icon" onClick={fetchChallenge}>
          <RefreshCw className="h-5 w-5" />
        </Button>
      </header>
      
      {challenge ? (
        <Card className="bg-gradient-to-br from-accent/20 to-background shadow-lg transition-all duration-500 animate-fade-in-up">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-2xl font-bold">{challenge.challenge}</CardTitle>
              {challenge.isCompleted && <Badge variant="default" className="bg-primary"><Award className="mr-2 h-4 w-4" />Completed</Badge>}
            </div>
            <CardDescription>{challenge.insight}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Progress value={challenge.progress} className="h-3" />
              <p className="text-sm text-muted-foreground text-center mt-2">{challenge.progress}% Complete</p>
            </div>
            <div className="flex justify-around text-center">
              <div>
                <p className="text-2xl font-bold">${challenge.estimatedSavings}</p>
                <p className="text-sm text-muted-foreground">Est. Savings</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{challenge.rewardPoints}</p>
                <p className="text-sm text-muted-foreground">Reward Points</p>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button disabled={challenge.isCompleted} className="w-full">
              {challenge.isCompleted ? 'Challenge Complete!' : 'Mark as Complete'}
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <div className="text-center py-10">
          <p>No active challenge. Let's create one!</p>
          <Button onClick={fetchChallenge} className="mt-4">Generate Challenge</Button>
        </div>
      )}
    </div>
  );
}
