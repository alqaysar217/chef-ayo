
"use client"

import { useState, useEffect } from "react"
import { Smartphone, MessageSquare, X, LogIn, Sparkles, ShieldCheck, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { useAuth, useFirestore, initiateAnonymousSignIn } from "@/firebase"
import { useToast } from "@/hooks/use-toast"
import { doc, setDoc, serverTimestamp } from "firebase/firestore"
import Link from "next/link"
import Image from "next/image"
import { cn } from "@/lib/utils"

const YemenFlag = () => (
  <svg viewBox="0 0 6 4" className="h-3 w-4 rounded-[2px] shadow-sm shrink-0">
    <rect width="6" height="4" fill="#fff"/>
    <rect width="6" height="1.33" fill="#CE1126"/>
    <rect y="2.67" width="6" height="1.33" fill="#000"/>
  </svg>
)

export default function LoginPage() {
  const [step, setStep] = useState(1)
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)
  
  const router = useRouter()
  const { toast } = useToast()
  const auth = useAuth()
  const db = useFirestore()

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      const pendingPhone = localStorage.getItem('absher_pending_phone');
      const pendingOtp = localStorage.getItem('absher_pending_otp');
      
      if (user && pendingPhone) {
        const userRef = doc(db, "users", user.uid);
        const isAdmin = pendingPhone === "775258830" && pendingOtp === "654321";
        
        await setDoc(userRef, {
          phone: pendingPhone,
          name: isAdmin ? "المسؤول العام" : "مستخدم أبشر",
          type: isAdmin ? "admin" : "customer",
          isActive: true,
          status: "active",
          updatedAt: serverTimestamp(),
          createdAt: serverTimestamp()
        }, { merge: true });
        
        localStorage.removeItem('absher_pending_phone');
        localStorage.removeItem('absher_pending_otp');
      }
    });
    return () => unsubscribe();
  }, [auth, db]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (phone === "775258830") {
      setLoading(true)
      setTimeout(() => {
        setStep(2)
        setLoading(false)
        toast({ 
          title: "تم إرسال الرمز", 
          description: "استخدم 123456 للدخول العادي أو 654321 لدخول الإدارة" 
        })
      }, 800)
    } else {
      toast({ title: "رقم تجريبي", description: "يرجى استخدام الرقم 775258830 للتجربة" })
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const isAdmin = phone === "775258830" && otp === "654321"
    const isUser = phone === "775258830" && otp === "123456"

    if (isAdmin || isUser) {
      setLoading(true)
      try {
        localStorage.setItem('absher_pending_phone', phone);
        localStorage.setItem('absher_pending_otp', otp);
        initiateAnonymousSignIn(auth)
        
        setTimeout(() => {
          setLoading(false)
          if (isAdmin) {
            toast({ title: "تم دخول المسؤول", description: "أهلاً بك في لوحة التحكم" })
            router.push("/admin")
          } else {
            toast({ title: "تم الدخول", description: "مرحباً بك في أبشر" })
            router.push("/")
          }
        }, 1000)
      } catch (error) {
        setLoading(false)
        toast({ variant: "destructive", title: "فشل تسجيل الدخول" })
      }
    } else {
      toast({ 
        variant: "destructive", 
        title: "رمز غير صحيح", 
        description: "الرموز المتاحة: 123456 (مستخدم) / 654321 (مدير)" 
      })
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-background font-body" dir="rtl">
      <div className="flex-1 flex flex-col px-8 pt-20 pb-10">
        {step === 1 ? (
          <div className="space-y-10 animate-in fade-in duration-700">
            <div className="flex flex-col items-center text-center space-y-6">
              <div className="relative w-24 h-24 rounded-[20px] bg-primary/10 flex items-center justify-center shadow-inner">
                <LogIn className="h-12 w-12 text-primary" />
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl font-black text-foreground tracking-tight">تسجيل الدخول</h1>
                <p className="text-muted-foreground text-sm font-medium">أهلاً بك في تطبيق أبشر المطور</p>
              </div>
            </div>

            <form onSubmit={handleSendOtp} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[11px] font-black text-muted-foreground uppercase tracking-widest pr-2">رقم الهاتف</label>
                <div className="relative group">
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-muted-foreground border-l pl-3 h-5">
                    <YemenFlag />
                    <span className="text-xs font-black" dir="ltr">+967</span>
                  </div>
                  <Input 
                    type="tel"
                    placeholder="775258830"
                    className="h-14 pr-28 rounded-[10px] bg-secondary/50 border-border font-black text-lg focus-visible:ring-primary/20 text-right"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                    required
                  />
                </div>
              </div>
              <Button 
                type="submit" 
                disabled={loading || phone.length < 9}
                className="w-full h-14 rounded-[10px] text-base font-black bg-primary text-white shadow-lg shadow-primary/20 hover:opacity-90"
              >
                {loading ? <Loader2 className="animate-spin" /> : "إرسال الرمز"}
              </Button>
            </form>
          </div>
        ) : (
          <div className="space-y-10 animate-in slide-in-from-bottom-4 duration-500">
            <div className="text-center space-y-5">
              <div className="h-20 w-20 bg-primary/10 rounded-[20px] flex items-center justify-center mx-auto">
                <ShieldCheck className="h-10 w-10 text-primary" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-2xl font-black text-foreground">التحقق من الهوية</h1>
                <p className="text-muted-foreground text-sm">أدخل الرمز المرسل لهاتفك</p>
              </div>
            </div>

            <form onSubmit={handleVerifyOtp} className="space-y-8">
              <Input 
                placeholder="000000"
                className="h-16 rounded-[10px] bg-secondary/50 border-none text-3xl text-center tracking-[0.3em] font-black w-full focus-visible:ring-primary/20"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                maxLength={6}
                required
                autoFocus
              />
              <Button type="submit" disabled={loading || otp.length < 6} className="w-full h-14 rounded-[10px] bg-primary text-white font-black text-lg shadow-lg">
                {loading ? <Loader2 className="animate-spin" /> : "تأكيد الدخول"}
              </Button>
              <button type="button" onClick={() => setStep(1)} className="w-full text-center text-xs font-bold text-primary hover:underline">تغيير الرقم</button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
