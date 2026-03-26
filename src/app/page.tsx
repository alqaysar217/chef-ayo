"use client"

import { Database, Utensils, ShoppingBag, PlusSquare, MapPin, Star, LayoutGrid, AlertCircle, CheckCircle2, Loader2, Sparkles, Coffee, RefreshCcw } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { useEffect, useState } from "react"
import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase"
import { collection, query, limit, doc, setDoc, serverTimestamp, where, orderBy, getDocs } from "firebase/firestore"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Header } from "@/components/layout/header"

export default function Home() {
  const db = useFirestore()
  const { user, userError } = useUser()
  const { toast } = useToast()
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const [seedStatus, setSeedStatus] = useState<'idle' | 'testing' | 'success' | 'error' | 'suspended'>('idle')

  useEffect(() => {
    setMounted(true)
    if (!localStorage.getItem('selected_city')) {
      localStorage.setItem('selected_city', 'المكلا')
    }
    
    // التحقق من تعليق الخدمة
    if (userError?.message?.includes('suspended')) {
      setSeedStatus('suspended')
    }
  }, [userError])

  const seedDatabase = async () => {
    if (!db) return
    setSeedStatus('testing')
    try {
      // محاولة إضافة فئة واحدة للاختبار
      const cats = [
        { id: 'cat_1', name: 'مطاعم', icon: 'Utensils', order: 1 },
        { id: 'cat_2', name: 'سوبر ماركت', icon: 'ShoppingBag', order: 2 },
        { id: 'cat_3', name: 'صيدليات', icon: 'PlusSquare', order: 3 },
        { id: 'cat_4', name: 'مخبوزات', icon: 'Coffee', order: 4 }
      ]
      
      for (const cat of cats) {
        await setDoc(doc(db, "categories", cat.id), { ...cat, active: true, updatedAt: serverTimestamp() }, { merge: true })
      }
      
      await setDoc(doc(db, "cities", "mukalla"), { cityName: "المكلا", supportNumber: "775258830", isActive: true }, { merge: true })
      
      setSeedStatus('success')
      toast({ title: "تم تهيئة البيانات بنجاح" })
    } catch (e: any) {
      if (e.message?.includes('permissions') || e.message?.includes('denied')) {
        setSeedStatus('error')
      } else {
        setSeedStatus('error')
      }
    }
  }

  const categoriesQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "categories"), orderBy("order", "asc"))
  }, [db])
  const { data: categories, isLoading: isCatsLoading } = useCollection(categoriesQuery)

  const storesQuery = useMemoFirebase(() => {
    if (!db) return null
    let q = collection(db, "stores")
    return activeCategory ? query(q, where("categoryIds", "array-contains", activeCategory)) : query(q, limit(10))
  }, [db, activeCategory])
  const { data: stores, isLoading: isStoresLoading } = useCollection(storesQuery)

  if (!mounted) return null

  return (
    <div className="bg-[#F5F7F6] min-h-screen pb-24" dir="rtl">
      <Header />
      
      {/* حالة التنبيه لتعليق الخدمة */}
      {seedStatus === 'suspended' && (
        <div className="mx-5 mt-4 p-4 bg-amber-50 border border-amber-200 rounded-[10px] flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
          <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-[11px] font-black text-amber-900">تنبيه: مفتاح API معلق</p>
            <p className="text-[9px] font-bold text-amber-700 leading-relaxed">
              يبدو أن حصة المشروع في Firebase قد نفدت. يرجى مراجعة إعدادات المشروع. التطبيق يعمل الآن في وضع العرض المحدود.
            </p>
          </div>
        </div>
      )}

      {/* شريط اختبار الاتصال الزمردي */}
      <div className="px-5 mt-4">
        <Card className={cn(
          "border-none shadow-md rounded-[10px] overflow-hidden transition-all duration-500",
          seedStatus === 'success' ? "bg-[#1FAF9A] text-white" : "bg-white"
        )}>
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={cn(
                "h-10 w-10 rounded-xl flex items-center justify-center shadow-inner",
                seedStatus === 'success' ? "bg-white/20" : "bg-primary/5 text-primary"
              )}>
                {seedStatus === 'testing' ? <Loader2 className="h-5 w-5 animate-spin" /> : 
                 seedStatus === 'success' ? <CheckCircle2 className="h-5 w-5" /> : 
                 <Database className="h-5 w-5" />}
              </div>
              <div>
                <p className={cn("text-xs font-black", seedStatus === 'success' ? "text-white" : "text-gray-900")}>
                  {seedStatus === 'idle' ? "قاعدة البيانات جاهزة" : 
                   seedStatus === 'testing' ? "جاري فحص الاتصال..." :
                   seedStatus === 'success' ? "تم الاتصال بنجاح (Emerald)" : 
                   seedStatus === 'suspended' ? "الخدمة معلقة مؤقتاً" : "بانتظار مزامنة القواعد"}
                </p>
                <p className={cn("text-[9px] font-bold opacity-70", seedStatus === 'success' ? "text-white" : "text-gray-400")}>
                  مشروع أبشر: 6651111687
                </p>
              </div>
            </div>
            {seedStatus !== 'success' && seedStatus !== 'suspended' && (
              <Button onClick={seedDatabase} size="sm" className="h-9 px-4 rounded-md bg-primary hover:bg-primary/90 text-[10px] font-black shadow-lg shadow-primary/20">
                بدء التهيئة
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {/* قسم الفئات */}
      <div className="bg-white py-4 mt-6 border-y border-gray-100 shadow-sm overflow-x-auto flex gap-4 px-5 scrollbar-hide">
        <button onClick={() => setActiveCategory(null)} className="flex flex-col items-center gap-1 shrink-0">
          <div className={cn("h-14 w-14 rounded-[12px] flex items-center justify-center border-2 transition-all", activeCategory === null ? "bg-[#1FAF9A] border-[#1FAF9A] text-white shadow-lg shadow-primary/20" : "bg-gray-50 border-transparent text-gray-400")}>
            <LayoutGrid className="h-6 w-6" />
          </div>
          <span className="text-[10px] font-black">الكل</span>
        </button>

        {isCatsLoading ? (
            [1, 2, 3, 4].map(i => <div key={i} className="h-14 w-14 rounded-[12px] bg-gray-100 animate-pulse shrink-0" />)
        ) : categories && categories.length > 0 ? categories.map((cat: any) => (
          <button key={cat.id} onClick={() => setActiveCategory(cat.id)} className="flex flex-col items-center gap-1 shrink-0">
            <div className={cn("h-14 w-14 rounded-[12px] flex items-center justify-center border-2 transition-all", activeCategory === cat.id ? "bg-[#1FAF9A] border-[#1FAF9A] text-white shadow-lg" : "bg-white border-gray-100 text-gray-500")}>
              {cat.icon === 'Utensils' ? <Utensils className="h-6 w-6" /> :
               cat.icon === 'ShoppingBag' ? <ShoppingBag className="h-6 w-6" /> :
               cat.icon === 'PlusSquare' ? <PlusSquare className="h-6 w-6" /> :
               <Coffee className="h-6 w-6" />}
            </div>
            <span className="text-[10px] font-black">{cat.name}</span>
          </button>
        )) : (
          <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-xl">
            <Sparkles className="h-4 w-4 text-primary animate-pulse" />
            <span className="text-[10px] font-bold text-gray-400">بانتظار البيانات..</span>
          </div>
        )}
      </div>

      {/* عرض المتاجر */}
      <div className="px-5 mt-8">
        <div className="flex items-center justify-between mb-5">
            <div className="space-y-0.5">
              <h3 className="font-black text-sm text-gray-800">أفضل المتاجر في منطقتك</h3>
              <p className="text-[9px] font-bold text-gray-400">متاجر تم اختيارها بعناية لك</p>
            </div>
            {isStoresLoading && <Loader2 className="h-4 w-4 animate-spin text-[#1FAF9A]" />}
        </div>
        
        {!stores || stores.length === 0 ? (
           <div className="text-center py-12 bg-white rounded-[15px] border-2 border-dashed border-gray-100 flex flex-col items-center gap-4">
              <div className="h-16 w-16 bg-gray-50 rounded-full flex items-center justify-center">
                <ShoppingBag className="h-8 w-8 text-gray-200" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-black text-gray-400">لا توجد متاجر متاحة حالياً</p>
                <p className="text-[10px] text-gray-300 font-bold px-10 leading-relaxed">تأكد من نجاح اختبار الاتصال بالأعلى لظهور البيانات</p>
              </div>
              <Button onClick={seedDatabase} variant="outline" size="sm" className="h-10 px-6 rounded-xl border-primary/20 text-primary font-black gap-2 hover:bg-primary/5">
                <RefreshCcw className="h-4 w-4" /> محاولة جلب البيانات
              </Button>
           </div>
        ) : (
          <div className="grid gap-4">
            {stores.map((store: any) => (
              <Link key={store.id} href={`/store/${store.id}`}>
                <Card className="border-none shadow-sm rounded-[10px] overflow-hidden bg-white active:scale-[0.98] transition-all group">
                  <CardContent className="p-3 flex items-center gap-4">
                    <div className="relative w-16 h-16 rounded-[8px] bg-gray-50 overflow-hidden shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                      <Image src={store.logoUrl || `https://picsum.photos/seed/${store.id}/200`} alt={store.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between items-center">
                        <h4 className="font-black text-[#1FAF9A] text-sm">{store.name}</h4>
                        <div className="flex items-center gap-1 bg-amber-50 px-1.5 py-0.5 rounded-md">
                          <Star className="h-2.5 w-2.5 text-amber-400 fill-amber-400" />
                          <span className="text-[9px] font-black text-amber-700">{store.averageRating || '4.5'}</span>
                        </div>
                      </div>
                      <p className="text-[10px] text-gray-400 flex items-center gap-1"><MapPin className="h-3 w-3 text-primary/40" /> {store.address || 'المكلا'}</p>
                      <div className="flex items-center gap-2 pt-1">
                        <Badge variant="secondary" className="bg-primary/5 text-primary border-none text-[8px] font-black h-4 px-1.5 rounded-md">توصيل سريع</Badge>
                        <span className="text-[9px] font-bold text-gray-300 mr-auto">30-45 دقيقة</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
