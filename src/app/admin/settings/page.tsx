'use client';

import React, { useState } from 'react';
import { useAuth, useUser } from '@/firebase';
import { 
  updatePassword, 
  reauthenticateWithCredential, 
  EmailAuthProvider,
  User
} from 'firebase/auth';
import { 
  Settings, 
  Lock, 
  ShieldCheck, 
  KeyRound, 
  CheckCircle2, 
  AlertTriangle,
  Loader2,
  Mail,
  User as UserIcon
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export default function AdminSettings() {
  const auth = useAuth();
  const { user } = useUser();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.email) return;

    if (passwords.new !== passwords.confirm) {
      toast({
        variant: 'destructive',
        title: 'خطأ في التأكيد',
        description: 'كلمة المرور الجديدة وتأكيدها غير متطابقين.'
      });
      return;
    }

    if (passwords.new.length < 6) {
      toast({
        variant: 'destructive',
        title: 'كلمة مرور ضعيفة',
        description: 'يجب أن تتكون كلمة المرور الجديدة من 6 خانات على الأقل.'
      });
      return;
    }

    setIsLoading(true);
    try {
      // 1. Re-authenticate user for security before changing password
      const credential = EmailAuthProvider.credential(user.email, passwords.current);
      await reauthenticateWithCredential(user as User, credential);

      // 2. Update password
      await updatePassword(user as User, passwords.new);

      toast({
        title: 'تم تغيير كلمة المرور',
        description: 'لقد قمتِ بتحديث كلمة مرور الحساب بنجاح.'
      });
      setPasswords({ current: '', new: '', confirm: '' });
    } catch (error: any) {
      let msg = "حدث خطأ أثناء تحديث كلمة المرور.";
      if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        msg = "كلمة المرور الحالية غير صحيحة.";
      }
      toast({
        variant: 'destructive',
        title: 'فشل التحديث',
        description: msg
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative z-10" dir="rtl">
      {/* Background Pattern Section - Internal Pattern */}
      <div className="flex items-center gap-3 border-b border-border/10 pb-6">
        <div className="w-12 h-12 bg-primary/10 rounded-md flex items-center justify-center text-primary shadow-sm border border-primary/5">
          <Settings className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">إعدادات الحساب</h1>
          <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] mt-1 opacity-70">إدارة الأمان والبيانات الشخصية</p>
        </div>
      </div>

      <Card className="border-none shadow-sm bg-white/80 backdrop-blur-sm overflow-hidden ring-1 ring-border/20 rounded-xl">
        <CardContent className="p-6 flex items-center gap-5">
           <div className="w-14 h-14 rounded-full bg-secondary/30 flex items-center justify-center text-primary border border-border/40">
             <UserIcon className="w-7 h-7" />
           </div>
           <div className="space-y-1 text-right">
             <h3 className="text-sm font-black text-foreground">{user?.displayName || 'مدير البوتيك'}</h3>
             <div className="flex items-center justify-start gap-1.5 text-muted-foreground">
               <Mail className="w-3 h-3" />
               <span className="text-[10px] font-bold">{user?.email}</span>
             </div>
           </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-md bg-white/90 backdrop-blur-md ring-1 ring-border/30 overflow-hidden rounded-xl">
        <CardHeader className="pb-2 border-b border-border/20 bg-primary/5">
          <CardTitle className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center justify-start gap-2">
            <ShieldCheck className="w-4 h-4" />
            تغيير كلمة المرور
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8">
          <form onSubmit={handleChangePassword} className="space-y-6">
            <div className="space-y-2 text-right">
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">كلمة المرور الحالية</label>
              <div className="relative">
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
                <Input 
                  type="password"
                  value={passwords.current}
                  onChange={e => setPasswords({...passwords, current: e.target.value})}
                  className="h-12 pr-10 text-[12px] font-bold bg-background border-border/40 text-right"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2 text-right">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">كلمة المرور الجديدة</label>
                <div className="relative">
                  <KeyRound className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
                  <Input 
                    type="password"
                    value={passwords.new}
                    onChange={e => setPasswords({...passwords, new: e.target.value})}
                    className="h-12 pr-10 text-[12px] font-bold bg-background border-border/40 text-right"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2 text-right">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">تأكيد كلمة المرور</label>
                <div className="relative">
                  <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
                  <Input 
                    type="password"
                    value={passwords.confirm}
                    onChange={e => setPasswords({...passwords, confirm: e.target.value})}
                    className="h-12 pr-10 text-[12px] font-bold bg-background border-border/40 text-right"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="bg-amber-50/50 border border-amber-200/50 p-4 rounded-md flex gap-4 text-right">
               <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
               <p className="text-[10px] font-bold text-amber-800 leading-relaxed">
                 للحفاظ على أمان حسابكِ، سيطلب النظام التحقق من كلمة المرور الحالية قبل السماح بتعيين كلمة مرور جديدة.
               </p>
            </div>

            <Button 
              type="submit" 
              disabled={isLoading}
              className="w-full h-14 bg-primary hover:bg-accent text-white font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20 transition-all active:scale-[0.98] gap-3"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <KeyRound className="w-5 h-5" />
                  <span>تحديث كلمة المرور الآن</span>
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-center text-[9px] font-black text-muted-foreground/30 uppercase tracking-[0.4em] pt-8">
        CHEF AYO Boutique System v1.0
      </p>
    </div>
  );
}
