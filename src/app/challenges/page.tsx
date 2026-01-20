'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useAppStore } from '@/lib/store';
import type { WeeklyChallenge } from '@/lib/types';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Award, RefreshCw, Target } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

const staticChallenges: Omit<WeeklyChallenge, 'id' | 'isCompleted' | 'progress'>[] = [
    {
        challenge: 'أنفق أقل من 7500 ر.ي على القهوة هذا الأسبوع',
        rewardPoints: 30,
        estimatedSavings: 2500,
        category: 'قهوة',
        target: 7500,
    },
    {
        challenge: 'حافظ على مصاريف الأكل تحت 25000 ر.ي',
        rewardPoints: 50,
        estimatedSavings: 5000,
        category: 'أكل',
        target: 25000,
    },
     {
        challenge: 'أنفق أقل من 10000 ر.ي على المواصلات',
        rewardPoints: 20,
        estimatedSavings: 2000,
        category: 'مواصلات',
        target: 10000,
    },
];


export default function ChallengesPage() {
  const { expenses, challenge, setChallenge, updateChallengeProgress, completeChallenge } = useAppStore();
  const [isLoading, setIsLoading] = useState(!challenge);
  const { toast } = useToast();

  const fetchChallenge = () => {
    setIsLoading(true);
    // get random challenge
    const randomChallenge = staticChallenges[Math.floor(Math.random() * staticChallenges.length)];
    const newChallenge: WeeklyChallenge = {
        id: new Date().toISOString(),
        ...randomChallenge,
        isCompleted: false,
        progress: 0,
    };
    // set timeout to simulate loading
    setTimeout(() => {
        setChallenge(newChallenge);
        updateChallengeProgress();
        setIsLoading(false);
    }, 1000);
  };

  const handleCompleteChallenge = () => {
    if (challenge && !challenge.isCompleted) {
        completeChallenge();
        toast({
            title: '🎉 تهانينا!',
            description: `لقد أكملت التحدي ووفرت ما يقدر بـ ${challenge.estimatedSavings} ر.ي!`,
        })
    }
}

  useEffect(() => {
    if (!challenge) {
      fetchChallenge();
    } else {
      updateChallengeProgress();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expenses, challenge?.id]);

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-6">
        <header>
          <h1 className="text-3xl font-bold text-foreground">تحديك الأسبوعي</h1>
          <p className="text-muted-foreground">يتم إعداد تحدٍ جديد لك...</p>
        </header>
        <Card className="animate-pulse">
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
          <h1 className="text-3xl font-bold text-foreground">تحديك الأسبوعي</h1>
          <p className="text-muted-foreground">أكمله لتربح مكافآت وتوفر أكثر!</p>
        </div>
        <Button variant="ghost" size="icon" onClick={fetchChallenge} disabled={isLoading}>
          <RefreshCw className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`} />
        </Button>
      </header>
      
      {challenge ? (
        <Card className="bg-gradient-to-br from-card to-background shadow-lg animate-fade-in-up">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-2xl font-bold flex items-center gap-2"><Target className="text-primary"/>{challenge.challenge}</CardTitle>
              {challenge.isCompleted && <Badge variant="default" className="bg-green-500 text-white"><Award className="mr-2 h-4 w-4" />مكتمل</Badge>}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Progress value={challenge.progress} className="h-3" />
              <p className="text-sm text-muted-foreground text-center mt-2">{challenge.progress.toFixed(0)}% مكتمل</p>
            </div>
            <div className="flex justify-around text-center pt-4">
              <div>
                <p className="text-2xl font-bold">{challenge.estimatedSavings} ر.ي</p>
                <p className="text-sm text-muted-foreground">توفير تقديري</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{challenge.rewardPoints}</p>
                <p className="text-sm text-muted-foreground">نقاط المكافأة</p>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={handleCompleteChallenge} disabled={challenge.isCompleted || challenge.progress < 100} className="w-full h-12 text-lg">
              {challenge.isCompleted ? 'اكتمل التحدي!' : 'تحديد كمكتمل'}
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <div className="text-center py-10 animate-fade-in-up">
          <p>لا يوجد تحدي نشط. لنقم بإنشاء واحد!</p>
          <Button onClick={fetchChallenge} className="mt-4">إنشاء تحدي</Button>
        </div>
      )}
    </div>
  );
}
