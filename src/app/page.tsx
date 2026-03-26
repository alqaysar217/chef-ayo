"use client"

import { Database, Utensils, ShoppingBag, PlusSquare, MapPin, Star, LayoutGrid, AlertCircle, CheckCircle2, Loader2, Sparkles, Coffee } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useCollection, useFirestore, useMemoFirebase, useUser } from "@/firebase"
import { collection, query, limit, doc, setDoc, serverTimestamp, where, orderBy } from "firebase/firestore"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Header } from "@/components/layout/header"
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel"
import Autoplay from "embla-carousel-autoplay"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function Home() {
  const router = useRouter()
  const db = useFirestore()
  const { user } = useUser()
  const { toast } = useToast()
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle')

  useEffect(() => {
    setMounted(true)
    const city = localStorage.getItem('selected_city')
    if (!city) router.push("/governorates")
    
    if (db && connectionStatus === 'idle') {
      testAndSeed()
    }
  }, [router, db])

  const testAndSeed = async () => {
    if (!db) return
    setConnectionStatus('testing')
    try {
      // 1. SEED CATEGORIES
      const cats = [
        { id: 'cat_1', name: 'مطاعم', icon: 'Utensils', active: true, order: 1, color: "bg-rose-50", textColor: "text-rose-600" },
        { id: 'cat_2', name: 'سوبر ماركت', icon: 'ShoppingBag', active: true, order: 2, color: "bg-blue-50", textColor: "text-blue-600" },
        { id: 'cat_3', name: 'صيدليات', icon: 'PlusSquare', active: true, order: 3, color: "bg-green-50", textColor: "text-green-600" },
        { id: 'cat_4', name: 'مخبوزات', icon: 'Coffee', active: true, order: 4, color: "bg-amber-50", textColor: "text-amber-600" }
      ]

      for (const cat of cats) {
        await setDoc(doc(db, "categories", cat.id), {
          ...cat,
          updatedAt: serverTimestamp()
        }, { merge: true })
      }

      // 2. SEED CITIES
      await setDoc(doc(db, "cities", "mukalla"), {
        id: "mukalla",
        cityName: "المكلا",
        supportNumber: "775258830",
        isActive: true,
        createdAt: serverTimestamp()
      }, { merge: true })

      // 3. SEED ADS
      await setDoc(doc(db, "ads", "ad_1"), {
        id: "ad_1",
        imageUrl: "https://picsum.photos/seed/welcome_absher/800/400",
        active: true,
        title: "مرحباً بكم في أبشر",
        createdAt: serverTimestamp()
      }, { merge: true })

      setConnectionStatus('success')
      toast({ 
        title: "تمت التهيئة بنجاح", 
        description: "تم زرع البيانات الأساسية في المشروع 6651111687",
        className: "bg-[#1FAF9A] text-white border-none font-black" 
      })
    } catch (e: any) {
      console.warn("Seeding attempt failed:", e.message)
      setConnectionStatus('error')
    }
  }

  const categoriesQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "categories"), orderBy("order", "asc"), limit(20))
  }, [db])
  const { data: categories, isLoading: isCategoriesLoading, error: categoriesError } = useCollection(categoriesQuery)

  const adsQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "ads"), limit(5))
  }, [db])
  const { data: ads } = useCollection(adsQuery)

  const storesQuery = useMemoFirebase(() => {
    if (!db) return null;
    let baseQuery = collection(db, "stores");
    if (activeCategory) {
      return query(baseQuery, where("categoryIds", "array-contains", activeCategory), limit(15));
    }
    return query(baseQuery, limit(15));
  }, [db, activeCategory]);
  const { data: stores, isLoading: isStoresLoading } = useCollection(storesQuery);

  const getCategoryIcon = (cat: any) => {
    const s = "h-6 w-6"
    switch (cat.icon) {
      case 'Utensils': return <Utensils className={s} />
      case 'ShoppingBag': return <ShoppingBag className={s} />
      case 'PlusSquare': return <PlusSquare className={s} />
      case 'Coffee': return <Coffee className={s} />
      default: return <LayoutGrid className={s} />
    }
  }

  if (!mounted) return null;

  return (
    <div className="bg-[#F5F7F6] min-h-screen font-body pb-24" dir="rtl">
      <Header />

      {connectionStatus === 'success' && (
        <div className="px-5 pt-4 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="bg-[#1FAF9A] border border-[#1FAF9A]/20 p-4 rounded-[10px] flex items-center justify-between shadow-lg shadow-[#1FAF9A]/20">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-1.5 rounded-full">
                <CheckCircle2 className="h-5 w-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-[13px] font-black text-white">تمت تهيئة البيانات</span>
                <span className="text-[10px] font-bold text-white/80">المشروع 6651111687 نشط</span>
              </div>
            </div>
            <Sparkles className="h-5 w-5 text-white animate-pulse" />
          </div>
        </div>
      )}

      {(connectionStatus === 'error' || categoriesError) && (
        <div className="px-5 pt-4">
          <Alert variant="destructive" className="rounded-[10px] bg-amber-50 border-amber-100 text-amber-900">
            <AlertCircle className="h-4 w-4 text-amber-600" />
            <AlertTitle className="font-black">بانتظار مزامنة السحابة</AlertTitle>
            <AlertDescription className="text-xs font-bold">
              يرجى الانتظار بضع ثوانٍ حتى يتم تفعيل القواعد الجديدة ثم اضغط تحديث.
            </AlertDescription>
          </Alert>
          <Button 
            onClick={testAndSeed} 
            variant="outline" 
            className="w-full mt-2 rounded-[10px] text-xs font-black border-[#1FAF9A] text-[#1FAF9A]"
          >
            إعادة محاولة الاتصال
          </Button>
        </div>
      )}

      <section className="py-4 bg-white border-b border-gray-100 shadow-sm overflow-hidden">
        <div className="flex gap-5 overflow-x-auto px-6 pb-2 scrollbar-hide">
          <button 
            onClick={() => setActiveCategory(null)}
            className="flex flex-col items-center gap-2 shrink-0"
          >
            <div className={cn(
              "h-16 w-16 rounded-[10px] flex items-center justify-center transition-all shadow-lg border-2",
              activeCategory === null ? "bg-[#1FAF9A] text-white border-[#1FAF9A] shadow-[#1FAF9A]/30" : "bg-secondary/20 text-gray-500 border-transparent"
            )}>
              <span className="text-sm font-black">الكل</span>
            </div>
            <span className={cn("text-[11px] font-bold", activeCategory === null ? "text-[#1FAF9A]" : "text-gray-500")}>الكل</span>
          </button>

          {isCategoriesLoading ? (
            [1, 2, 3, 4].map(i => <div key={i} className="h-16 w-16 rounded-[10px] bg-[#1FAF9A]/5 animate-pulse shrink-0" />)
          ) : (categories || []).map((cat: any) => (
            <button key={cat.id} onClick={() => setActiveCategory(cat.id)} className="flex flex-col items-center gap-2 shrink-0">
              <div className={cn(
                "h-16 w-16 rounded-[10px] flex items-center justify-center transition-all shadow-lg border-2",
                activeCategory === cat.id ? "bg-[#1FAF9A] text-white border-[#1FAF9A]" : "bg-white text-gray-500 border-gray-100",
              )}>
                {getCategoryIcon(cat)}
              </div>
              <span className={cn("text-[11px] font-bold", activeCategory === cat.id ? "text-[#1FAF9A]" : "text-gray-500")}>{cat.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="px-4 py-4">
        <Carousel opts={{ loop: true, direction: 'rtl' }} plugins={[Autoplay({ delay: 5000 })]} className="w-full">
          <CarouselContent>
            {ads && ads.length > 0 ? ads.map((ad: any) => (
              <CarouselItem key={ad.id}>
                <Card className="border-none shadow-sm rounded-[10px] overflow-hidden h-44 relative">
                  <Image src={ad.imageUrl} alt="banner" fill className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent flex items-end p-4">
                    <p className="text-white font-black text-sm">{ad.title}</p>
                  </div>
                </Card>
              </CarouselItem>
            )) : (
              <CarouselItem>
                <div className="h-44 bg-[#1FAF9A]/5 rounded-[10px] flex items-center justify-center text-[#1FAF9A]/20">
                  <Database className="h-10 w-10" />
                </div>
              </CarouselItem>
            )}
          </CarouselContent>
        </Carousel>
      </section>

      <section className="px-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-[#1FAF9A]">المتاجر المتاحة</h3>
          {connectionStatus === 'testing' && <Loader2 className="h-4 w-4 animate-spin text-[#1FAF9A]" />}
        </div>
        {isStoresLoading ? (
          [1, 2].map(i => <div key={i} className="h-32 w-full bg-[#1FAF9A]/5 rounded-[10px] animate-pulse mb-4" />)
        ) : !stores || stores.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-[10px] border border-dashed border-[#1FAF9A]/20">
            <p className="text-xs text-gray-400 mb-4">لا توجد متاجر حالياً</p>
            <Button onClick={testAndSeed} disabled={connectionStatus === 'testing'} variant="outline" className="rounded-[10px] text-xs border-[#1FAF9A] text-[#1FAF9A] font-black">
              تحديث البيانات
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {stores.map((store: any) => (
              <Link key={store.id} href={`/store/${store.id}`}>
                <Card className="border-none shadow-sm rounded-[10px] bg-white overflow-hidden">
                  <CardContent className="p-3 flex items-start gap-4">
                    <div className="relative w-20 h-20 rounded-[10px] bg-secondary/10 shrink-0 overflow-hidden">
                      <Image src={store.logoUrl || `https://picsum.photos/seed/${store.id}/200`} alt={store.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-sm text-[#1FAF9A]">{store.name}</h3>
                      <div className="flex items-center gap-1 text-gray-400 text-[10px]"><MapPin className="h-3 w-3" /> {store.address || 'المكلا'}</div>
                      <div className="flex items-center gap-2 pt-1">
                        <div className="flex items-center gap-1 text-[10px] font-bold text-gray-500"><Star className="h-3 w-3 fill-[#1FAF9A] text-[#1FAF9A]" /> {store.averageRating || 4.5}</div>
                        <Badge className="bg-[#1FAF9A]/10 text-[#1FAF9A] border-none text-[8px] font-black h-4 px-1.5">مفتوح</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      <div className="fixed bottom-24 right-4 z-50">
        <Button size="icon" variant="ghost" onClick={testAndSeed} className="bg-white shadow-xl rounded-full h-12 w-12 border border-[#1FAF9A]/20 text-[#1FAF9A]">
          {connectionStatus === 'testing' ? <Loader2 className="h-6 w-6 animate-spin" /> : <Database className="h-6 w-6" />}
        </Button>
      </div>
    </div>
  )
}
