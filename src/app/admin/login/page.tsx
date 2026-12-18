'use client';

import React, { useState, useEffect } from 'react';
import { useAuth, useUser } from '@/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Lock, Mail, Loader2, ArrowLeft, LogIn, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [serviceError, setServiceError] = useState<string | null>(null);
  const auth = useAuth();
  const { user } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      router.push('/admin');
    }
  }, [user, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsLoading(true);
    setServiceError(null);
    
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({
        title: "تم الدخول بنجاح",
        description: "أهلاً بكِ مجدداً في لوحة تحكم البوتيك",
      });
      router.push('/admin');
    } catch (error: any) {
      console.error("Auth Error Detail:", error.code, error.message);
      
      let errorMessage = "البيانات المدخلة غير صحيحة. يرجى التأكد من البريد وكلمة المرور.";
      
      if (error.code === 'auth/permission-denied-on-the-service') {
        errorMessage = "خطأ في صلاحيات الخدمة: يرجى التأكد من تفعيل (Identity Toolkit API) في Google Cloud Console لمشروعك.";
        setServiceError(errorMessage);
      }

      toast({
        variant: "destructive",
        title: "فشل تسجيل الدخول",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden font-tajawal" dir="rtl">
      {/* Geometric Background Pattern - Same as client side */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.05] z-0 overflow-hidden">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="login-pattern" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M40 0 L80 80 L0 80 Z" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-primary" />
              <circle cx="40" cy="40" r="30" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-accent" />
              <path d="M0 0 L80 80 M80 0 L0 80" stroke="currentColor" strokeWidth="0.2" fill="none" className="text-muted-foreground" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#login-pattern)" />
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-[400px] px-6">
        <div className="flex flex-col items-center mb-8 space-y-4">
          <div className="relative w-20 h-20 bg-white rounded-xl shadow-xl border border-primary/10 overflow-hidden flex items-center justify-center p-2">
            <Image src="/logo.png?v=2" alt="Chef Ayo" width={64} height={64} className="object-contain" unoptimized />
          </div>
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-black text-foreground uppercase tracking-tight">شيف آية</h1>
            <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">لوحة تحكم البوتيك</p>
          </div>
        </div>

        {serviceError && (
          <Alert variant="destructive" className="mb-6 bg-red-50 border-red-200">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle className="text-xs font-black">تنبيه تقني</AlertTitle>
            <AlertDescription className="text-[10px] font-bold">
              {serviceError}
            </AlertDescription>
          </Alert>
        )}

        <Card className="border-none shadow-2xl bg-white/90 backdrop-blur-md ring-1 ring-border/30 overflow-hidden">
          <CardHeader className="pb-2 border-b border-border/20 bg-primary/5">
            <CardTitle className="text-[11px] font-black text-center uppercase tracking-[0.2em] text-primary">
              دخول آمن
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 px-1">
                  <Mail className="w-3.5 h-3.5 text-primary/60" />
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">البريد الإلكتروني</label>
                </div>
                <Input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@chefayo.com"
                  className="h-12 bg-background border-border/40 text-[12px] font-bold focus:ring-primary/20 px-4"
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 px-1">
                  <Lock className="w-3.5 h-3.5 text-primary/60" />
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">كلمة المرور</label>
                </div>
                <Input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-12 bg-background border-border/40 text-[12px] font-bold focus:ring-primary/20 px-4"
                  required
                />
              </div>

              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full h-12 bg-primary hover:bg-accent text-white font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20 transition-all active:scale-[0.98] gap-3"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-5 h-5" />
                    <span>تسجيل الدخول للبوتيك</span>
                  </>
                )}
              </Button>
            </form>

            <div className="mt-8 pt-6 border-t border-border/20 text-center">
              <button 
                onClick={() => router.push('/')}
                className="text-[9px] font-black text-muted-foreground hover:text-primary transition-colors flex items-center justify-center gap-2 mx-auto uppercase tracking-widest"
              >
                <ArrowLeft className="w-3 h-3" />
                العودة للمتجر
              </button>
            </div>
          </CardContent>
        </Card>

        <p className="mt-10 text-center text-[9px] font-black text-muted-foreground/30 uppercase tracking-[0.4em]">
          CHEF AYO Boutique System v1.0
        </p>
      </div>
    </div>
  );
}
