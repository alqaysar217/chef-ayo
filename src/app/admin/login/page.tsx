'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth, useUser } from '@/firebase';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Lock, Mail, Loader2, ArrowLeft, LogIn, AlertCircle, KeyRound, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const MAX_ATTEMPTS = 5;
const INITIAL_LOCKOUT_MS = 60000; // 1 minute

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [serviceError, setServiceError] = useState<string | null>(null);
  
  // Security State
  const [attempts, setAttempts] = useState(MAX_ATTEMPTS);
  const [lockoutTime, setLockoutTime] = useState<number | null>(null);
  const [lockoutDuration, setLockoutDuration] = useState(INITIAL_LOCKOUT_MS);
  const [timeLeft, setTimeLeft] = useState(0);

  const auth = useAuth();
  const { user } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  // Load lockout state from local storage
  useEffect(() => {
    const savedLockout = localStorage.getItem('admin_lockout_until');
    const savedDuration = localStorage.getItem('admin_lockout_duration');
    
    if (savedLockout) {
      const expiry = parseInt(savedLockout);
      if (expiry > Date.now()) {
        setLockoutTime(expiry);
      }
    }
    if (savedDuration) {
      setLockoutDuration(parseInt(savedDuration));
    }
  }, []);

  // Timer for lockout
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (lockoutTime) {
      timer = setInterval(() => {
        const remaining = Math.max(0, Math.round((lockoutTime - Date.now()) / 1000));
        setTimeLeft(remaining);
        if (remaining === 0) {
          setLockoutTime(null);
          setAttempts(MAX_ATTEMPTS);
          localStorage.removeItem('admin_lockout_until');
        }
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [lockoutTime]);

  useEffect(() => {
    if (user) {
      router.push('/admin');
    }
  }, [user, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || lockoutTime) return;

    setIsLoading(true);
    setServiceError(null);
    
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Reset security on success
      setAttempts(MAX_ATTEMPTS);
      setLockoutDuration(INITIAL_LOCKOUT_MS);
      localStorage.removeItem('admin_lockout_until');
      localStorage.removeItem('admin_lockout_duration');
      
      toast({
        title: "تم الدخول بنجاح",
        description: "أهلاً بكِ مجدداً في لوحة تحكم البوتيك",
      });
      router.push('/admin');
    } catch (error: any) {
      const nextAttempts = attempts - 1;
      setAttempts(nextAttempts);

      let errorMessage = "البيانات المدخلة غير صحيحة. يرجى التأكد من البريد وكلمة المرور.";
      
      if (error.code === 'auth/permission-denied-on-the-service') {
        errorMessage = "خطأ في صلاحيات الخدمة: يرجى التأكد من تفعيل الهوية في منصة جوجل.";
        setServiceError(errorMessage);
      }

      if (nextAttempts <= 0) {
        const newUntil = Date.now() + lockoutDuration;
        const nextDuration = lockoutDuration * 2; // Exponential backoff
        setLockoutTime(newUntil);
        setLockoutDuration(nextDuration);
        localStorage.setItem('admin_lockout_until', newUntil.toString());
        localStorage.setItem('admin_lockout_duration', nextDuration.toString());
        errorMessage = `تم حظر الدخول مؤقتاً لمدة ${Math.round(lockoutDuration / 60000)} دقيقة بسبب محاولات خاطئة.`;
      }

      toast({
        variant: "destructive",
        title: "فشل تسجيل الدخول",
        description: nextAttempts > 0 ? `${errorMessage} (بقي ${nextAttempts} محاولات)` : errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      toast({
        variant: "destructive",
        title: "تنبيه",
        description: "يرجى كتابة البريد الإلكتروني أولاً لإرسال رابط الاستعادة.",
      });
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      toast({
        title: "تم إرسال الرابط",
        description: "إذا كان البريد مسجلاً لدينا، ستصلكِ رسالة تعليمات تغيير كلمة المرور.",
      });
    } catch (error: any) {
      // We show a generic success message to prevent email enumeration, 
      // but here we handle the case where the user didn't enter a valid email format
      toast({
        title: "طلب استعادة كلمة المرور",
        description: "تم استلام طلبكِ. يرجى مراجعة بريدكِ الإلكتروني.",
      });
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden font-tajawal" dir="rtl">
      {/* Geometric Background Pattern */}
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

        {lockoutTime ? (
          <Alert variant="destructive" className="mb-6 bg-red-50 border-red-200 animate-pulse">
            <ShieldAlert className="h-4 w-4" />
            <AlertTitle className="text-xs font-black">النظام في وضع الحماية</AlertTitle>
            <AlertDescription className="text-[10px] font-bold">
              تم قفل النظام مؤقتاً بسبب محاولات متكررة. يرجى المحاولة بعد {timeLeft} ثانية.
            </AlertDescription>
          </Alert>
        ) : serviceError && (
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
                  disabled={!!lockoutTime}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 px-1">
                    <Lock className="w-3.5 h-3.5 text-primary/60" />
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">كلمة المرور</label>
                  </div>
                  <button 
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-[9px] font-black text-primary hover:underline"
                    disabled={!!lockoutTime}
                  >
                    نسيت كلمة السر؟
                  </button>
                </div>
                <Input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-12 bg-background border-border/40 text-[12px] font-bold focus:ring-primary/20 px-4"
                  required
                  disabled={!!lockoutTime}
                />
              </div>

              <div className="space-y-4">
                <Button 
                  type="submit" 
                  disabled={isLoading || !!lockoutTime}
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
                
                {attempts < MAX_ATTEMPTS && !lockoutTime && (
                  <p className="text-[9px] text-center font-bold text-destructive animate-bounce">
                    تنبيه: متبقي لكِ {attempts} محاولات قبل القفل المؤقت.
                  </p>
                )}
              </div>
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
