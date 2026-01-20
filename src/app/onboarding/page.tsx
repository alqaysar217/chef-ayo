'use client';

import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Card, CardContent } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { Wallet, BarChart2, Target, MoveRight } from 'lucide-react';
import { useFirebase } from '@/firebase';
import { createUserProfile } from '@/lib/firebase';

const onboardingSlides = [
  {
    icon: Wallet,
    title: 'افهم أين تذهب أموالك',
    description: 'احصل على صورة واضحة لمصاريفك بدون أي مجهود.',
  },
  {
    icon: BarChart2,
    title: 'ابنِ عادات مالية أفضل',
    description:
      'تحدياتنا الذكية تساعدك على تطوير عادات مالية إيجابية، خطوة بخطوة.',
  },
  {
    icon: Target,
    title: 'وفّر بدون أن تشعر',
    description: 'حقق أهدافك بسهولة مع نصائح مخصصة ومدرب مالي في جيبك.',
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { firestore, user } = useFirebase();

  const handleStart = () => {
    if (user && firestore) {
      createUserProfile(firestore, user.uid);
      router.replace('/');
    }
  };

  return (
    <div className="flex flex-col h-screen justify-center items-center p-4 bg-gradient-to-br from-background to-primary/10">
      <Carousel className="w-full max-w-sm">
        <CarouselContent>
          {onboardingSlides.map((slide, index) => (
            <CarouselItem key={index}>
              <div className="p-1">
                <Card className="bg-card/80 backdrop-blur-sm border-none shadow-xl">
                  <CardContent className="flex flex-col aspect-square items-center justify-center p-6 text-center space-y-4">
                    <div className="w-24 h-24 bg-primary/10 text-primary rounded-full flex items-center justify-center animate-bounce-in">
                      <slide.icon className="w-12 h-12" />
                    </div>
                    <h3 className="text-2xl font-bold font-headline">
                      {slide.title}
                    </h3>
                    <p className="text-muted-foreground">{slide.description}</p>
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-2 bg-card/80" />
        <CarouselNext className="right-2 bg-card/80" />
      </Carousel>

      <div className="mt-8 w-full max-w-sm">
        <Button
          size="lg"
          className="w-full h-14 text-lg font-bold bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg hover:shadow-primary/50 transition-all hover:scale-105"
          onClick={handleStart}
          disabled={!user || !firestore}
        >
          ابدأ التوفير
          <MoveRight className="mr-4 animate-pulse" />
        </Button>
      </div>
    </div>
  );
}
