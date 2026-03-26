
"use client"

import { Search, MapPin, Star, Heart, Database, Utensils, ShoppingBasket, Pill, Coffee, Laptop, Flame, Flower2, ShoppingBag, Gift, Sparkles, Leaf, Beef, Navigation, LogIn, LayoutGrid, PlusSquare } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { useEffect, useState, useMemo } from "react"
import { useCollection, useFirestore, useMemoFirebase, useUser, useDoc } from "@/firebase"
import { collection, query, limit, doc, setDoc, arrayUnion, arrayRemove, where, serverTimestamp } from "firebase/firestore"
import { cn } from "@/lib/utils"
import { errorEmitter } from "@/firebase/error-emitter"
import { FirestorePermissionError } from "@/firebase/errors"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Header } from "@/components/layout/header"
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel"
import Autoplay from "embla-carousel-autoplay"

export default function Home() {
  const router = useRouter()
  const db = useFirestore()
  const { user, isUserLoading } = useUser()
  const { toast } = useToast()
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [activeFilter, setActiveFilter] = useState<string>('all')
  const [mounted, setMounted] = useState(false)
  const [isSeeding, setIsSeeding] = useState(false)

  useEffect(() => {
    setMounted(true)
    const city = localStorage.getItem('selected_city')
    if (!city) {
      router.push("/governorates")
    }
  }, [router])

  const userRef = useMemoFirebase(() => {
    if (!db || !user) return null
    return doc(db, "users", user.uid)
  }, [db, user])
  const { data: userData } = useDoc(userRef)

  const categoriesQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "categories"), limit(20))
  }, [db])
  const { data: categories, isLoading: isCategoriesLoading } = useCollection(categoriesQuery)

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

  const seedData = async () => {
    if (!db) return
    setIsSeeding(true)
    try {
      // 1. Seed Cities
      await setDoc(doc(db, "cities", "mukalla"), {
        cityName: "المكلا",
        supportNumber: "775258830",
        isActive: true,
        createdAt: serverTimestamp()
      })

      // 2. Seed Categories
      const categoriesToSeed = [
        { id: "restaurants", name: "مطاعم", icon: "Utensils", active: true, order: 1, color: "bg-rose-50", textColor: "text-rose-600" },
        { id: "supermarket", name: "سوبر ماركت", icon: "ShoppingBag", active: true, order: 2, color: "bg-green-50", textColor: "text-green-600" },
        { id: "pharmacy", name: "صيدلية", icon: "PlusSquare", active: true, order: 3, color: "bg-blue-50", textColor: "text-blue-600" }
      ]
      for (const cat of categoriesToSeed) {
        await setDoc(doc(db, "categories", cat.id), cat)
      }

      // 3. Seed Ads
      await setDoc(doc(db, "ads", "welcome"), {
        imageUrl: "https://picsum.photos/seed/absher800/800/400",
        active: true,
        title: "مرحباً بك في أبشر",
        createdAt: serverTimestamp()
      })

      // 4. Update Current Admin if exists
      if (user && user.phoneNumber === "+967775258830") {
        await setDoc(doc(db, "users", user.uid), {
          type: "admin",
          name: "المسؤول العام",
          isActive: true,
          status: "active"
        }, { merge: true })
      }

      toast({ title: "تمت تهيئة البيانات بنجاح", description: "التطبيق جاهز الآن للاستخدام" })
    } catch (e) {
      console.error(e)
      toast({ title: "خطأ في التهيئة", variant: "destructive" })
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
    <div className="bg-[#F5F7F6] min-h-screen font-body transition-all duration-300" dir="rtl">
      <Header />

      <section className="py-4 bg-white border-b border-gray-100 shadow-sm overflow-hidden">
        <div className="flex gap-5 overflow-x-auto px-6 pb-2 scrollbar-hide" dir="rtl">
          <button 
            onClick={() => setActiveCategory(null)}
            className="flex flex-col items-center gap-2 shrink-0 group"
          >
            <div className={cn(
              "h-16 w-16 rounded-[20px] flex items-center justify-center transition-all duration-300 shadow-lg border-2",
              activeCategory === null ? "bg-primary text-white border-primary scale-105 shadow-primary/30" : "bg-secondary/20 text-gray-500 border-transparent"
            )}>
              <span className="text-sm font-black">الكل</span>
            </div>
            <span className={cn("text-[11px] font-bold", activeCategory === null ? "text-primary" : "text-gray-500")}>الكل</span>
          </button>

          {isCategoriesLoading ? (
            [1, 2, 3].map(i => (
              <div key={i} className="flex flex-col items-center gap-2 shrink-0">
                <div className="h-16 w-16 rounded-[20px] bg-primary/5 animate-pulse" />
                <div className="h-2 w-10 bg-primary/5 rounded animate-pulse" />
              </div>
            ))
          ) : categories?.length === 0 ? (
            <Button onClick={seedData} disabled={isSeeding} variant="outline" className="h-16 w-32 rounded-[20px] border-dashed border-primary text-primary font-black text-xs">
              {isSeeding ? "جاري التهيئة..." : "إضافة البيانات الأولية"}
            </Button>
          ) : (categories || []).sort((a, b) => (a.order || 99) - (b.order || 99)).map((cat: any) => (
            <button 
              key={cat.id} 
              onClick={() => setActiveCategory(cat.id === activeCategory ? null : cat.id)}
              className="flex flex-col items-center gap-2 shrink-0 group active:scale-95 transition-all"
            >
              <div className={cn(
                "h-16 w-16 rounded-[20px] flex items-center justify-center transition-all duration-300 shadow-lg border-2",
                activeCategory === cat.id ? "bg-primary text-white border-primary scale-105" : "bg-white text-gray-500 border-gray-100 shadow-gray-100",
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
                <Link href={ad.storeId ? `/store/${ad.storeId}` : '#'}>
                  <Card className="border-none shadow-sm rounded-[10px] overflow-hidden relative h-44 transition-all active:scale-[0.98]">
                    <Image src={ad.imageUrl} alt="banner" fill className="object-cover" />
                  </Card>
                </Link>
              </CarouselItem>
            )) : (
              <CarouselItem>
                <div className="h-44 bg-primary/5 rounded-[10px] animate-pulse flex items-center justify-center text-primary/20">
                  <Database className="h-10 w-10" />
                </div>
              </CarouselItem>
            )}
          </CarouselContent>
        </Carousel>
      </section>

      <section className="px-5 pb-24">
        <h3 className="font-bold text-primary mb-4">المتاجر المتاحة</h3>
        {isStoresLoading ? (
          [1, 2].map(i => <div key={i} className="h-32 w-full bg-primary/5 rounded-[10px] animate-pulse mb-4" />)
        ) : stores?.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-[10px] border border-dashed border-primary/20">
            <p className="text-xs text-gray-400 mb-4">لا توجد متاجر في منطقتك حالياً</p>
            <Button onClick={seedData} disabled={isSeeding} variant="outline" className="rounded-[10px] text-xs border-primary text-primary font-black">
              {isSeeding ? "جاري البناء..." : "تجهيز تطبيق أبشر"}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {stores?.map((store: any) => (
              <Link key={store.id} href={`/store/${store.id}`}>
                <Card className="border-none shadow-sm rounded-[10px] overflow-hidden bg-white active:scale-[0.98] transition-all">
                  <CardContent className="p-3 flex items-start gap-4">
                    <div className="relative w-20 h-20 shadow-sm overflow-hidden rounded-[10px] bg-secondary/10 shrink-0">
                      <Image src={store.logoUrl || `https://picsum.photos/seed/${store.id}/200`} alt={store.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <h3 className="font-bold text-sm text-primary">{store.name}</h3>
                      <div className="flex items-center gap-1 text-gray-400">
                        <MapPin className="h-3 w-3" />
                        <span className="text-[10px] font-medium">{store.address || 'المكلا'}</span>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-primary text-primary" />
                          <span className="text-[10px] font-bold text-gray-500">{store.averageRating || 4.5}</span>
                        </div>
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

      {/* Seeding Trigger for Developers */}
      <div className="fixed bottom-24 right-4 z-50 opacity-20 hover:opacity-100 transition-opacity">
        <Button size="icon" variant="ghost" onClick={seedData} disabled={isSeeding} className="bg-white shadow-md rounded-full h-10 w-10 border border-primary/20 text-primary">
          <Database className="h-5 w-5" />
        </Button>
      </div>
    </div>
  )
}
