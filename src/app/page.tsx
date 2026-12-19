
'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { ArrowLeft, ArrowRight, ShoppingBag, Loader2 } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { cn } from '@/lib/utils';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { ProductCard } from '@/components/product/product-card';
import { ProductDetailsModal } from '@/components/product/product-details-modal';
import Image from 'next/image';

export default function HomePage() {
  const { t, language, isFavorite, toggleFavorite } = useApp();
  const firestore = useFirestore();
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [mounted, setMounted] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');

  const autoplayPlugin = useRef(
    Autoplay({
      delay: 4000,
      stopOnInteraction: false,
      stopOnMouseEnter: false,
    })
  );

  const bannersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'banners');
  }, [firestore]);
  const { data: dbBanners, isLoading: bannersLoading } = useCollection(bannersQuery);

  const categoriesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'categories');
  }, [firestore]);
  const { data: dbCategories, isLoading: categoriesLoading } = useCollection(categoriesQuery);

  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'products');
  }, [firestore]);
  const { data: productsData, isLoading: productsLoading } = useCollection(productsQuery);

  const reviewsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'reviews');
  }, [firestore]);
  const { data: allReviews } = useCollection(reviewsQuery);

  const banners = useMemo(() => {
    const validBanners = dbBanners?.filter(b => b.active !== false && !b.isDeleted && b.image) || [];
    return validBanners.sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [dbBanners]);

  const categories = useMemo(() => {
    if (!dbCategories) return [];
    return dbCategories
      .filter(c => c.active !== false && !c.isDeleted)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [dbCategories]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!api) return;
    const plugin = autoplayPlugin.current;
    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap());

    const handleSelect = () => setCurrent(api.selectedScrollSnap());
    const handlePointerUp = () => { if (banners.length > 1) plugin.play(); };
    const handleReInit = () => {
      setCount(api.scrollSnapList().length);
      setCurrent(api.selectedScrollSnap());
      if (banners.length > 1) plugin.play();
    };

    api.on('select', handleSelect);
    api.on('reInit', handleReInit);
    api.on('pointerUp', handlePointerUp);

    if (banners.length > 1) plugin.play();

    return () => {
      api.off('select', handleSelect);
      api.off('reInit', handleReInit);
      api.off('pointerUp', handlePointerUp);
    };
  }, [api, banners.length]);

  const displayProducts = useMemo(() => {
    if (!productsData) return [];
    return productsData
      .filter(p => {
        if (p.isDeleted || !p.available) return false;
        if (activeCategory === 'all') return true;
        return p.categoryId === activeCategory;
      })
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [productsData, activeCategory]);

  const openProduct = (product: any) => {
    const cat = categories.find(c => c.id === product.categoryId);
    const catName = cat ? (language === 'ar' ? cat.name_ar : cat.name_en) : (language === 'ar' ? 'بدون قسم' : 'Uncategorized');
    
    const rawImages = [
      product.image,
      ...(Array.isArray(product.images) ? product.images : []),
      ...(Array.isArray(product.gallery) ? product.gallery : []),
    ].filter((img: any) => typeof img === 'string' && img.trim().length > 0);
    const uniqueImages = Array.from(new Set(rawImages));

    setSelectedProduct({ ...product, category_name: catName, images: uniqueImages });
  };

  const productReviews = useMemo(() => {
    if (!selectedProduct || !allReviews) return [];
    return allReviews.filter(r => r.productId === selectedProduct.id && r.approved && !r.isDeleted);
  }, [selectedProduct, allReviews]);

  if (!mounted) return null;

  return (
    <div className="relative flex flex-col w-full pb-10 bg-background overflow-x-hidden min-h-screen">
      <div className="absolute inset-0 pointer-events-none opacity-[0.06] z-0 overflow-hidden">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="thin-line-pattern-home" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M40 0 L80 80 L0 80 Z" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-primary" />
              <circle cx="40" cy="40" r="30" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-accent" />
              <path d="M0 0 L80 80 M80 0 L0 80" stroke="currentColor" strokeWidth="0.2" fill="none" className="text-muted-foreground" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#thin-line-pattern-home)" />
        </svg>
      </div>

      <div className="relative z-10 w-full">
        {/* Banner Section */}
        <section className="px-4 pt-6 min-h-[180px] relative">
          {bannersLoading ? (
            <div className="w-full aspect-[16/8] rounded-md bg-white/40 animate-pulse flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary/40" />
            </div>
          ) : banners.length > 0 ? (
            <div className="space-y-3">
              <Carousel 
                key={`banner-carousel-home-${banners.map(b => b.id).join('-')}-${language}`}
                setApi={setApi}
                plugins={[autoplayPlugin.current]}
                opts={{ 
                  align: "start", 
                  loop: banners.length > 1,
                  direction: language === 'ar' ? 'rtl' : 'ltr'
                }}
                className="w-full overflow-hidden rounded-md shadow-lg border border-border/30"
              >
                <CarouselContent className="-ml-0">
                  {banners.map((banner: any) => (
                    <CarouselItem key={banner.id} className="pl-0 basis-full flex-shrink-0">
                      <div 
                        onClick={() => {
                          if (banner.linkType === 'category' && banner.linkId) {
                            setActiveCategory(banner.linkId);
                          } else if (banner.linkType === 'product' && banner.linkId) {
                            const prod = productsData?.find(p => p.id === banner.linkId);
                            if (prod) openProduct(prod);
                          }
                        }} 
                        className={cn(
                          "relative w-full aspect-[16/8] transition-opacity active:opacity-90 cursor-pointer overflow-hidden", 
                          banner.linkType === 'none' && "cursor-default active:opacity-100"
                        )}
                      >
                        <Image 
                          src={banner.image} 
                          alt={banner.title || "Chef Ayo Banner"} 
                          fill
                          priority
                          unoptimized
                          className="object-cover w-full h-full"
                          loading="eager"
                          decoding="async"
                        />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
              {banners.length > 1 && (
                <div className="flex justify-center items-center gap-1.5 pb-1">
                  {banners.map((_, i) => (
                    <button 
                      key={`dot-${i}`} 
                      onClick={() => api?.scrollTo(i)} 
                      className={cn("h-1 rounded-full transition-all duration-300", current === i ? "w-6 bg-primary" : "w-1.5 bg-primary/20")} 
                    />
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </section>

        {/* Categories Section */}
        <section className="mt-0 px-4">
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="text-lg font-black text-foreground">{t('categoriesTitle')}</h2>
            <button 
              onClick={() => setActiveCategory('all')}
              className={cn(
                "text-[10px] font-black uppercase tracking-widest flex items-center gap-1 transition-colors",
                activeCategory === 'all' ? "text-primary" : "text-muted-foreground hover:text-primary"
              )}
            >
              {t('all')} {language === 'ar' ? <ArrowLeft className="w-2.5 h-2.5" /> : <ArrowRight className="w-2.5 h-2.5" />}
            </button>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 pt-1 px-1">
            {categoriesLoading ? (
              [1, 2, 3, 4, 5].map(i => (
                <div key={i} className="flex-shrink-0 flex flex-col items-center gap-2 px-0.5">
                  <div className="w-14 h-14 rounded-full bg-white/20 animate-pulse border border-primary/5" />
                  <div className="w-10 h-2 bg-secondary/20 rounded animate-pulse" />
                </div>
              ))
            ) : categories.length === 0 ? (
              <p className="text-[10px] font-bold text-muted-foreground opacity-50 py-4 w-full text-center">لا توجد أقسام حالياً</p>
            ) : (
              categories.map((cat) => (
                <button 
                  key={cat.id} 
                  onClick={() => setActiveCategory(cat.id)}
                  className="flex-shrink-0 group text-center outline-none"
                >
                  <div className="flex flex-col items-center gap-2 px-0.5">
                    <div className={cn(
                      "relative w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300",
                      activeCategory === cat.id ? "scale-95 shadow-lg ring-2 ring-primary ring-offset-2" : "active:scale-90"
                    )}>
                      {cat.image ? (
                        <Image src={cat.image} alt={cat.name_ar} width={40} height={40} className="object-contain" unoptimized />
                      ) : (
                        <ShoppingBag className="w-5 h-5 text-primary/30" />
                      )}
                    </div>
                    <span className={cn(
                      "text-[10px] font-black uppercase tracking-tighter transition-colors max-w-[64px] truncate",
                      activeCategory === cat.id ? "text-primary" : "text-foreground/80"
                    )}>
                      {language === 'ar' ? cat.name_ar : cat.name_en}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </section>

        {/* Dynamic Products Grid */}
        <section className="mt-0 px-4 py-4 min-h-[400px]">
          <div className="flex flex-col items-center text-center mb-5 space-y-0.5">
            <h2 className="text-xl font-black text-foreground">
              {activeCategory === 'all' 
                ? (language === 'ar' ? 'أشهى الأطباق' : 'Our Delicious Dishes')
                : (language === 'ar' ? `قائمة ${categories.find(c => c.id === activeCategory)?.name_ar}` : `${categories.find(c => c.id === activeCategory)?.name_en} Menu`)
              }
            </h2>
            <p className="text-muted-foreground text-[10px] font-medium max-w-[200px]">
              {language === 'ar' ? 'محضرة بكل حب وشغف لتناسب ذوقكِ الرفيع' : 'Prepared with love and passion to suit your fine taste.'}
            </p>
          </div>

          {productsLoading ? (
            <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary/40" /></div>
          ) : displayProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 animate-in fade-in duration-500">
              {displayProducts.map((product) => {
                const cat = categories.find(c => c.id === product.categoryId);
                const catName = cat ? (language === 'ar' ? cat.name_ar : cat.name_en) : '';
                return (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    onClick={() => openProduct(product)}
                    isFav={isFavorite(product.id)}
                    onFavToggle={(e) => {
                      e.stopPropagation();
                      toggleFavorite(product);
                    }}
                    categoryName={catName}
                  />
                );
              })}
            </div>
          ) : (
            <div className="py-20 text-center opacity-30 flex flex-col items-center gap-4">
              <ShoppingBag className="w-12 h-12 text-primary/30" />
              <p className="text-[10px] font-black uppercase tracking-widest">{language === 'ar' ? 'لا توجد أطباق في هذا القسم حالياً' : 'No dishes in this category yet'}</p>
            </div>
          )}
        </section>
      </div>

      <ProductDetailsModal 
        product={selectedProduct}
        isOpen={!!selectedProduct}
        onOpenChange={(open) => !open && setSelectedProduct(null)}
        productReviews={productReviews}
      />
    </div>
  );
}
