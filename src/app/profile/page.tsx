'use client';

import { useAppStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Flame, Star, TrendingUp } from 'lucide-react';

const StatCard = ({ icon, title, value, color }: { icon: React.ReactNode, title: string, value: string | number, color: string }) => (
  <Card className="flex-1 text-center bg-card">
    <CardContent className="p-4">
      <div className={`mx-auto h-12 w-12 rounded-full flex items-center justify-center mb-2 ${color}`}>
        {icon}
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-muted-foreground">{title}</p>
    </CardContent>
  </Card>
);

export default function ProfilePage() {
  const { profile } = useAppStore();

  return (
    <div className="p-4 md:p-6 space-y-6">
      <Card className="w-full max-w-lg mx-auto shadow-lg">
        <CardContent className="pt-6 flex flex-col items-center text-center">
          <Avatar className="w-24 h-24 mb-4 border-4 border-primary">
            <AvatarImage src="https://picsum.photos/seed/user/200" data-ai-hint="profile avatar"/>
            <AvatarFallback>PW</AvatarFallback>
          </Avatar>
          <h1 className="text-2xl font-bold">Your Profile</h1>
          <Badge variant="outline" className="mt-2 text-base px-4 py-1 border-primary text-primary">{profile.level}</Badge>
        </CardContent>
      </Card>

      <Card className="w-full max-w-lg mx-auto">
        <CardHeader>
          <CardTitle>Your Progress</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-4">
          <StatCard
            icon={<Flame className="w-6 h-6 text-white" />}
            title="No-Spend Streak"
            value={`${profile.streak} Days`}
            color="bg-orange-400"
          />
          <StatCard
            icon={<TrendingUp className="w-6 h-6 text-white" />}
            title="Total Saved"
            value={`$${profile.totalSaved.toFixed(2)}`}
            color="bg-green-500"
          />
        </CardContent>
      </Card>

      <Card className="w-full max-w-lg mx-auto">
        <CardHeader>
          <CardTitle>Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center">Minimal settings for a minimal app. More options coming soon!</p>
        </CardContent>
      </Card>
    </div>
  );
}
