'use client';

import React, { useState, useEffect } from 'react';
import { useAuth, useUser } from '@/firebase';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Lock, Mail, Loader2, ArrowLeft, LogIn, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const MAX_ATTEMPTS = 5;
const INITIAL_LOCKOUT_MS = 60000; // دقيقة واحدة

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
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

  // Timer for lockout countdown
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
    
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Reset security state on success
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
      
      if (nextAttempts <= 0) {
        const newUntil = Date.now() + lockoutDuration;
        const nextDuration = lockoutDuration * 2; // مضاعفة وقت الحظر للمرة القادمة
        setLockoutTime(newUntil);
        setLockoutDuration(nextDuration);
        localStorage.setItem('admin_lockout_until', newUntil.toString());
        localStorage.setItem('admin_lockout_duration', nextDuration.toString());
        errorMessage = `تم حظر الدخول مؤقتاً لحماية الحساب.`;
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
      auth.languageCode = 'ar'; // فرض اللغة العربية في الرسائل المرسلة
      await sendPasswordResetEmail(auth, email);
      toast({
        title: "طلب استعادة كلمة المرور",
        description: "تم إرسال رابط الاستعادة لبريدكِ المسجل بنجاح.",
      });
    } catch (error: any) {
      // دائماً نظهر رسالة نجاح للخصوصية حتى لا يعرف المهاجم هل البريد مسجل أم لا
      toast({
        title: "طلب استعادة كلمة المرور",
        description: "إذا كان البريد مسجلاً لدينا، ستصلكِ رسالة التعليمات الآن.",
      });
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden font-tajawal px-6" dir="rtl">
      {/* Background Pattern */}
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

      <div className="relative z-10 w-full max-w-[420px] animate-in fade-in zoom-in duration-500">
        <Card className="border-none shadow-2xl bg-white/95 backdrop-blur-md ring-1 ring-border/30 overflow-hidden rounded-xl">
          <CardContent className="p-0">
            {/* Integrated Header */}
            <div className="flex flex-col items-center py-10 space-y-4 bg-primary/5 border-b border-border/20">
              <div className="relative w-20 h-20 bg-white rounded-xl shadow-xl border border-primary/10 overflow-hidden flex items-center justify-center p-2">
                <Image src="/logo.png?v=2" alt="Chef Ayo" width={64} height={64} className="object-contain" unoptimized />
              </div>
              <div className="text-center space-y-1">
                <h1 className="text-2xl font-black text-foreground uppercase tracking-tight">شيف آية</h1>
                <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">لوحة تحكم البوتيك</p>
              </div>
            </div>

            <div className="p-8 space-y-6">
              {lockoutTime ? (
                <Alert variant="destructive" className="bg-red-50 border-red-200 animate-pulse">
                  <ShieldAlert className="h-4 w-4" />
                  <AlertTitle className="text-xs font-black">النظام في وضع الحماية</AlertTitle>
                  <AlertDescription className="text-[10px] font-bold">
                    تم قفل الدخول مؤقتاً بسبب محاولات متكررة خاطئة. يرجى الانتظار {timeLeft} ثانية قبل المحاولة مجدداً.
                  </AlertDescription>
                </Alert>
              ) : (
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
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 px-1">
                        <Lock className="w-3.5 h-3.5 text-primary/60" />
                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">كلمة المرور</label>
                      </div>
                      <button 
                        type="button"
                        onClick={handleForgotPassword}
                        className="text-[9px] font-black text-primary hover:underline"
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
                    />
                  </div>

                  <div className="space-y-4">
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
                    
                    {attempts < MAX_ATTEMPTS && (
                      <p className="text-[9px] text-center font-bold text-destructive animate-bounce">
                        تنبيه: متبقي لكِ {attempts} محاولات قبل القفل المؤقت.
                      </p>
                    )}
                  </div>
                </form>
              )}

              <div className="pt-6 border-t border-border/20 text-center">
                <button 
                  onClick={() => router.push('/')}
                  className="text-[9px] font-black text-muted-foreground hover:text-primary transition-colors flex items-center justify-center gap-2 mx-auto uppercase tracking-widest"
                >
                  <ArrowLeft className="w-3 h-3" />
                  العودة للمتجر
                </button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <p className="absolute bottom-6 text-[9px] font-black text-muted-foreground/30 uppercase tracking-[0.4em]">
        CHEF AYO Boutique System v1.0
      </p>
    </div>
  );
}
