"use client"

import { Database, Utensils, ShoppingBag, PlusSquare, MapPin, Star, LayoutGrid, AlertCircle } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useCollection, useFirestore, useMemoFirebase, useUser } from "@/firebase"
import { collection, query, limit, doc, setDoc, serverTimestamp, where } from "firebase/firestore"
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
  const [isSeeding, setIsSeeding] = useState(false)

  useEffect(() => {
    setMounted(true)
    const city = localStorage.getItem('selected_city')
    if (!city) router.push("/governorates")
  }, [router])

  const categoriesQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "categories"), limit(20))
  }, [db])
  const { data: categories, isLoading: isCategoriesLoading, error: categoriesError } = useCollection(categoriesQuery)

  const adsQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "ads"), limit(5))
  }, [db])
  const { data: ads, error: adsError } = useCollection(adsQuery)

  const storesQuery = useMemoFirebase(() => {
    if (!db) return null;
    let baseQuery = collection(db, "stores");
    if (activeCategory) {
      return query(baseQuery, where("categoryIds", "array-contains", activeCategory), limit(15));
    }
    return query(baseQuery, limit(15));
  }, [db, activeCategory]);
  const { data: stores, isLoading: isStoresLoading } = useCollection(storesQuery);

  const hasPermissionError = categoriesError || adsError

  const seedData = async () => {
    if (!db) return
    setIsSeeding(true)
    try {
      // إضافة فئة مطاعم
      await setDoc(doc(db, "categories", "restaurants"), {
        id: "restaurants",
        name: "مطاعم",
        icon: "Utensils",
        active: true,
        order: 1,
        color: "bg-rose-50",
        textColor: "text-rose-600"
      }, { merge: true })

      // إضافة فئة سوبر ماركت
      await setDoc(doc(db, "categories", "supermarket"), {
        id: "supermarket",
        name: "سوبر ماركت",
        icon: "ShoppingBag",
        active: true,
        order: 2,
        color: "bg-emerald-50",
        textColor: "text-emerald-600"
      }, { merge: true })

      // إضافة إعلان ترحيبي
      await setDoc(doc(db, "ads", "welcome"), {
        imageUrl: "https://picsum.photos/seed/absher800/800/400",
        active: true,
        title: "مرحباً بك في أبشر",
        createdAt: serverTimestamp()
      }, { merge: true })

      toast({ title: "تم اختبار الاتصال", description: "تمت إضافة البيانات الأساسية بنجاح" })
    } catch (e: any) {
      console.error(e)
      toast({ title: "خطأ في الاتصال", description: e.message, variant: "destructive" })
    } finally {
      setIsSeeding(false)
    }
  }

  const getCategoryIcon = (cat: any) => {
    const s = "h-6 w-6"
    if (cat.id === 'restaurants') return <Utensils className={s} />
    if (cat.id === 'supermarket') return <ShoppingBag className={s} />
    if (cat.id === 'pharmacy') return <PlusSquare className={s} />
    return <LayoutGrid className={s} />
  }

  if (!mounted) return null;

  return (
    <div className="bg-[#F5F7F6] min-h-screen font-body pb-24" dir="rtl">
      <Header />

      {hasPermissionError && (
        <div className="px-5 pt-4">
          <Alert variant="destructive" className="rounded-[10px] bg-red-50 border-red-100">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle className="font-black">مشكلة في الصلاحيات</AlertTitle>
            <AlertDescription className="text-xs font-bold">
              يبدو أن هناك مشكلة في الاتصال بقاعدة البيانات. يرجى محاولة تهيئة البيانات أو التأكد من استقرار الشبكة.
            </AlertDescription>
          </Alert>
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
              activeCategory === null ? "bg-primary text-white border-primary shadow-primary/30" : "bg-secondary/20 text-gray-500 border-transparent"
            )}>
              <span className="text-sm font-black">الكل</span>
            </div>
            <span className={cn("text-[11px] font-bold", activeCategory === null ? "text-primary" : "text-gray-500")}>الكل</span>
          </button>

          {isCategoriesLoading ? (
            [1, 2, 3].map(i => <div key={i} className="h-16 w-16 rounded-[10px] bg-primary/5 animate-pulse shrink-0" />)
          ) : categories?.length === 0 ? (
            <Button onClick={seedData} disabled={isSeeding} variant="outline" className="h-16 w-32 rounded-[10px] border-dashed border-primary text-primary font-black text-xs">
              {isSeeding ? "جاري الاختبار..." : "تهيئة البيانات"}
            </Button>
          ) : (categories || []).sort((a, b) => (a.order || 99) - (b.order || 99)).map((cat: any) => (
            <button key={cat.id} onClick={() => setActiveCategory(cat.id)} className="flex flex-col items-center gap-2 shrink-0">
              <div className={cn(
                "h-16 w-16 rounded-[10px] flex items-center justify-center transition-all shadow-lg border-2",
                activeCategory === cat.id ? "bg-primary text-white border-primary" : "bg-white text-gray-500 border-gray-100",
              )}>
                {getCategoryIcon(cat)}
              </div>
              <span className={cn("text-[11px] font-bold", activeCategory === cat.id ? "text-primary" : "text-gray-500")}>{cat.name}</span>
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
                </Card>
              </CarouselItem>
            )) : (
              <CarouselItem><div className="h-44 bg-primary/5 rounded-[10px] flex items-center justify-center text-primary/20"><Database className="h-10 w-10" /></div></CarouselItem>
            )}
          </CarouselContent>
        </Carousel>
      </section>

      <section className="px-5">
        <h3 className="font-bold text-primary mb-4">المتاجر المتاحة</h3>
        {isStoresLoading ? (
          [1, 2].map(i => <div key={i} className="h-32 w-full bg-primary/5 rounded-[10px] animate-pulse mb-4" />)
        ) : stores?.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-[10px] border border-dashed border-primary/20">
            <p className="text-xs text-gray-400 mb-4">لا توجد متاجر حالياً</p>
            <Button onClick={seedData} disabled={isSeeding} variant="outline" className="rounded-[10px] text-xs border-primary text-primary font-black">
              إضافة بيانات تجريبية
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {stores?.map((store: any) => (
              <Link key={store.id} href={`/store/${store.id}`}>
                <Card className="border-none shadow-sm rounded-[10px] bg-white overflow-hidden">
                  <CardContent className="p-3 flex items-start gap-4">
                    <div className="relative w-20 h-20 rounded-[10px] bg-secondary/10 shrink-0 overflow-hidden">
                      <Image src={store.logoUrl || `https://picsum.photos/seed/${store.id}/200`} alt={store.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-sm text-primary">{store.name}</h3>
                      <div className="flex items-center gap-1 text-gray-400 text-[10px]"><MapPin className="h-3 w-3" /> {store.address || 'المكلا'}</div>
                      <div className="flex items-center gap-2 pt-1">
                        <div className="flex items-center gap-1 text-[10px] font-bold text-gray-500"><Star className="h-3 w-3 fill-primary text-primary" /> {store.averageRating || 4.5}</div>
                        <Badge className="bg-primary/10 text-primary border-none text-[8px] font-black h-4 px-1.5">مفتوح</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      <div className="fixed bottom-24 right-4 z-50 opacity-20 hover:opacity-100 transition-opacity">
        <Button size="icon" variant="ghost" onClick={seedData} disabled={isSeeding} className="bg-white shadow-md rounded-full h-10 w-10 border border-primary/20 text-primary">
          <Database className="h-5 w-5" />
        </Button>
      </div>
    </div>
  )
}