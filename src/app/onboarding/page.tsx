'use client';

import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Card, CardContent } from '@/components/ui/card';
import { useAppStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

const onboardingSlides = [
  {
    image: "/onboarding-1.svg",
    title: "Understand your spending",
    description: "Get a clear picture of where your money goes without the hard work.",
    imageHint: "data analysis graph"
  },
  {
    image: "/onboarding-2.svg",
    title: "Build better habits",
    description: "Our smart challenges help you develop positive financial habits, one step at a time.",
    imageHint: "growing plant money"
  },
  {
    image: "/onboarding-3.svg",
    title: "Save without feeling it",
    description: "Effortlessly reach your goals with personalized tips and a coach in your pocket.",
    imageHint: "piggy bank rocket"
  }
];

export default function OnboardingPage() {
  const router = useRouter();
  const completeOnboarding = useAppStore((state) => state.completeOnboarding);

  const handleStart = () => {
    completeOnboarding();
    router.replace('/');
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
                    <Image src={slide.image} alt={slide.title} width={200} height={200} data-ai-hint={slide.imageHint}/>
                    <h2 className="text-2xl font-bold font-headline">{slide.title}</h2>
                    <p className="text-muted-foreground">{slide.description}</p>
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-2"/>
        <CarouselNext className="right-2" />
      </Carousel>

      <div className="mt-8 w-full max-w-sm">
        <Button 
          size="lg" 
          className="w-full h-14 text-lg font-bold bg-accent text-primary-foreground shadow-lg hover:bg-accent/90 transition-all"
          onClick={handleStart}
        >
          Start Saving
        </Button>
      </div>
    </div>
  );
}
