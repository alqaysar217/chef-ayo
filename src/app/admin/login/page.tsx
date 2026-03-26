"use client"

import { useState } from "react"
import { Smartphone, Lock, ShieldCheck, Loader2, ArrowRight, ShoppingBag } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { useAuth, useFirestore, initiateAnonymousSignIn } from "@/firebase"
import { useToast } from "@/hooks/use-toast"
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore"

export default function AdminLoginPage() {
  const [step, setStep] = useState(1)
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)
  
  const router = useRouter()
  const { toast } = useToast()
  const auth = useAuth()
  const db = useFirestore()

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    // محاكاة إرسال الرمز
    setTimeout(() => {
      setStep(2)
      setLoading(false)
      toast({ title: "تم إرسال الرمز", description: "استخدم الرمز 654321 للدخول كمدير" })
    }, 1000)
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (otp !== "654321") {
      toast({ variant: "destructive", title: "الرمز غير صحيح" })
      return
    }

    setLoading(true)
    try {
      // محاكاة تسجيل الدخول (في الإنتاج نستخدم Firebase Phone Auth الحقيقي)
      initiateAnonymousSignIn(auth)
      
      const unsubscribe = auth.onAuthStateChanged(async (user) => {
        if (user) {
          const adminRef = doc(db, "admins", user.uid)
          const adminSnap = await getDoc(adminRef)
          
          if (!adminSnap.exists()) {
            // إضافة مستند تجريبي للمسؤول في المرة الأولى
            await setDoc(adminRef, {
              uid: user.uid,
              phone: phone,
              name: "المسؤول العام",
              role: "super_admin",
              status: "active",
              createdAt: serverTimestamp()
            })
          }
          
          toast({ title: "تم الدخول بنجاح", description: "مرحباً بك في لوحة الإدارة" })
          router.replace("/admin")
          unsubscribe()
        }
      })
    } catch (error) {
      setLoading(false)
      toast({ variant: "destructive", title: "فشل تسجيل الدخول" })
    }
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6 font-body" dir="rtl">
      <div className="w-full max-w-md space-y-10 animate-in fade-in zoom-in duration-700">
        <div className="text-center space-y-6">
          <div className="h-24 w-24 rounded-[32px] bg-primary flex items-center justify-center mx-auto shadow-2xl shadow-primary/30 rotate-3">
            <ShoppingBag className="h-12 w-12 text-white" />
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">أبشر للإدارة</h1>
            <p className="text-gray-400 font-bold">يرجى تسجيل الدخول للوصول إلى لوحة التحكم</p>
          </div>
        </div>

        {step === 1 ? (
          <form onSubmit={handleSendOtp} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest pr-4">رقم الهاتف</label>
              <div className="relative group">
                <Smartphone className="absolute right-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                <Input 
                  type="tel"
                  placeholder="7xxxxxxxx"
                  className="h-16 pr-14 rounded-[20px] bg-gray-50 border-none font-black text-lg focus-visible:ring-primary/20"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </div>
            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-16 rounded-[20px] text-lg font-black bg-primary text-white shadow-xl shadow-primary/20 hover:opacity-90"
            >
              {loading ? <Loader2 className="animate-spin" /> : "إرسال رمز التحقق"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-8">
            <div className="space-y-2">
              <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest text-center block">أدخل الرمز المرسل</label>
              <Input 
                placeholder="000000"
                className="h-20 rounded-[20px] bg-gray-50 border-none text-4xl text-center tracking-[0.5em] font-black w-full focus-visible:ring-primary/20"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength={6}
                required
                autoFocus
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full h-16 rounded-[20px] bg-primary text-white font-black text-lg shadow-xl shadow-primary/20">
              {loading ? <Loader2 className="animate-spin h-6 w-6" /> : "تأكيد الدخول"}
            </Button>
            <button 
              type="button" 
              onClick={() => setStep(1)} 
              className="w-full text-center text-xs font-bold text-gray-400 hover:text-primary transition-colors flex items-center justify-center gap-2"
            >
              <ArrowRight className="h-4 w-4" /> العودة لتغيير الرقم
            </button>
          </form>
        )}

        <div className="pt-10 text-center">
          <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em]">Absher Management Security v2.0</p>
        </div>
      </div>
    </div>
  )
}
