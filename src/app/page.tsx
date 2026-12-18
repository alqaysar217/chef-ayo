'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Heart, ShoppingBag, ArrowLeft, ArrowRight, Star, MessageCircle, Tag, Wallet, Plus, Minus, Loader2, Share2, Quote, User, X } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { cn } from '@/lib/utils';
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';

export default function HomePage() {
  const { t, language, addToCart, toggleFavorite, isFavorite } = useApp();
  const { toast } = useToast();
  const firestore = useFirestore();
  const router = useRouter();
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [modalQty, setModalQty] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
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
    return productsData.filter(p => {
      if (p.isDeleted || !p.available) return false;
      if (activeCategory === 'all') return true;
      return p.categoryId === activeCategory;
    });
  }, [productsData, activeCategory]);

  const productReviews = useMemo(() => {
    if (!selectedProduct || !allReviews) return [];
    return allReviews.filter(r => r.productId === selectedProduct.id && r.approved && !r.isDeleted);
  }, [selectedProduct, allReviews]);

  const handleBannerClick = (banner: any) => {
    if (banner.linkType === 'category' && banner.linkId) {
      setActiveCategory(banner.linkId);
      window.scrollTo({ top: 400, behavior: 'smooth' });
    } else if (banner.linkType === 'product' && banner.linkId) {
      const prod = productsData?.find(p => p.id === banner.linkId);
      if (prod) openProduct(prod);
    }
  };

  const openProduct = (product: any) => {
    const catName = categories.find(c => c.id === product.categoryId)?.name_ar || 'بدون قسم';
    const rawImages = [
      product.image,
      ...(Array.isArray(product.images) ? product.images : []),
      ...(Array.isArray(product.gallery) ? product.gallery : []),
    ].filter((img: any) => typeof img === 'string' && img.trim().length > 0);
    const uniqueImages = Array.from(new Set(rawImages));
    setSelectedProduct({ ...product, category_name: catName, images: uniqueImages });
    setModalQty(1);
    setActiveImageIdx(0);
  };

  const handleOrderWhatsApp = (product: any, qty: number) => {
    const whatsappNumber = '9647767060752';
    const name = language === 'ar' ? product.name_ar : product.name_en;
    const price = product.priceOnRequest ? t('priceOnRequest') : `${product.price.toLocaleString()} ${t('currency')}`;
    const total = product.priceOnRequest ? '' : `\n*الإجمالي:* ${(product.price * qty).toLocaleString()} ${t('currency')}`;
    const message = `*طلب مباشر من شيف آية*\n\n*المنتج:* ${name}\n*السعر:* ${price}\n*الكمية:* ${qty}${total}`;
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${whatsappNumber}?text=${encodedMessage}`, '_blank');
  };

  const handleToggleFavorite = (product: any) => {
    toggleFavorite(product);
    const isNowFav = !isFavorite(product.id);
    toast({ title: isNowFav ? (language === 'ar' ? 'تم الحفظ في المفضلة ✨' : 'Saved to favorites ✨') : (language === 'ar' ? 'تمت الإزالة من المفضلة' : 'Removed from favorites') });
  };

  const handleAddToCartModal = () => {
    addToCart({ ...selectedProduct, quantity: modalQty, image: selectedProduct.images[0] || '' });
    toast({ title: language === 'ar' ? 'تمت الإضافة للسلة 🛍️' : 'Added to cart 🛍️' });
  };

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
                key={`banner-carousel-v7-${banners.map(b => b.id).join('-')}-${language}`}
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
                        onClick={() => handleBannerClick(banner)} 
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
        <section className="mt-4 px-4">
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
          <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-2">
            {categoriesLoading ? (
              [1, 2, 3, 4].map(i => (
                <div key={i} className="flex-shrink-0 flex flex-col items-center gap-2">
                  <div className="w-16 h-16 rounded-full bg-white/20 animate-pulse border border-primary/5" />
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
                  <div className="flex flex-col items-center gap-2">
                    <div className={cn(
                      "relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300",
                      activeCategory === cat.id ? "scale-110 shadow-lg ring-2 ring-primary ring-offset-2" : "active:scale-95"
                    )}>
                      {cat.image ? (
                        <Image src={cat.image} alt={cat.name_ar} width={50} height={50} className="object-contain" unoptimized />
                      ) : (
                        <ShoppingBag className="w-6 h-6 text-primary/30" />
                      )}
                    </div>
                    <span className={cn(
                      "text-[10px] font-black uppercase tracking-tighter transition-colors",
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
        <section className="mt-4 px-4 py-4 min-h-[400px]">
          <div className="flex flex-col items-center text-center mb-6 space-y-0.5">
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
                const catName = categories.find(c => c.id === product.categoryId)?.name_ar || '';
                return (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    onClick={() => openProduct(product)}
                    isFav={isFavorite(product.id)}
                    onFavToggle={(e) => {
                      e.stopPropagation();
                      handleToggleFavorite(product);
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

      {/* Product Detail Modal synced with MenuPage style */}
      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        <DialogContent className="max-w-[95vw] md:max-w-2xl rounded-md p-0 overflow-hidden border-none bg-background max-h-[92vh] flex flex-col outline-none [&>button:last-of-type]:hidden" dir="rtl">
          {selectedProduct && (
            <div className="flex flex-col overflow-y-auto no-scrollbar">
              <div className="relative w-full">
                <div className="relative aspect-square w-full bg-secondary/10 flex items-center justify-center">
                  <img 
                    src={selectedProduct.images?.[activeImageIdx] || selectedProduct.image || ''} 
                    alt={selectedProduct.name_en} 
                    className="w-full h-full object-cover transition-opacity duration-300" 
                  />

                  <DialogClose asChild>
                    <button
                      type="button"
                      aria-label={language === 'ar' ? 'إغلاق' : 'Close'}
                      className="absolute top-4 right-4 z-20 h-8 w-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-foreground hover:text-primary shadow-sm active:scale-90 transition-all border border-border/20"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </DialogClose>

                  <div className="absolute top-4 left-4 flex items-center gap-2 z-20">
                    <button 
                      type="button"
                      onClick={() => handleToggleFavorite(selectedProduct)} 
                      className={cn(
                        "h-8 w-8 rounded-full backdrop-blur-md flex items-center justify-center shadow-sm active:scale-90 transition-all border border-border/20", 
                        isFavorite(selectedProduct.id) ? "bg-primary text-white" : "bg-white/90 text-primary"
                      )}
                    >
                      <Heart className={cn("w-3.5 h-3.5", isFavorite(selectedProduct.id) && "fill-current")} />
                    </button>
                    <button type="button" className="h-8 w-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-primary shadow-sm active:scale-90 transition-all border border-border/20">
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {selectedProduct.images?.length > 1 && (
                  <div className="flex items-center gap-2 p-3 overflow-x-auto no-scrollbar bg-white/50 backdrop-blur-sm">
                    {selectedProduct.images.map((img: string, i: number) => (
                      <button 
                        key={i} 
                        type="button"
                        onClick={() => setActiveImageIdx(i)} 
                        className={cn(
                          "relative w-14 h-14 rounded-md overflow-hidden flex-shrink-0 transition-all border-2", 
                          activeImageIdx === i ? "border-primary scale-105 shadow-md" : "border-transparent opacity-60 hover:opacity-100"
                        )}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="p-5 md:p-8 space-y-6">
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1.5 text-right">
                    <span className="text-[9px] font-black text-primary uppercase tracking-widest flex items-center justify-end gap-1 bg-primary/5 w-fit ml-auto px-2 py-0.5 rounded-md">
                      <Tag className="w-2.5 h-2.5" />
                      {selectedProduct.category_name}
                    </span>
                    <DialogTitle className="text-lg md:text-2xl font-black text-foreground leading-tight">
                      {language === 'ar' ? selectedProduct.name_ar : selectedProduct.name_en}
                    </DialogTitle>
                  </div>
                  <div className="text-right">
                    <p className="text-lg md:text-xl font-black text-primary mb-1">
                      {selectedProduct.priceOnRequest ? t('priceOnRequest') : `${selectedProduct.price.toLocaleString()} ${t('currency')}`}
                    </p>
                    <div className="flex items-center justify-end gap-2 text-muted-foreground">
                      <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md">
                        <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                        <span className="text-[9px] font-black text-amber-700">{selectedProduct.rating ?? 5}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-right">
                  <h4 className="text-[9px] font-black uppercase tracking-widest text-muted-foreground border-b border-border/20 pb-1.5">وصف الوجبة</h4>
                  <DialogDescription className="text-xs md:text-sm font-medium text-muted-foreground leading-relaxed text-right">
                    {language === 'ar' ? selectedProduct.description_ar : selectedProduct.description_en}
                  </DialogDescription>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center bg-white p-0.5 rounded-md border border-border/40 shadow-sm shrink-0">
                      <button type="button" onClick={() => setModalQty(Math.max(1, modalQty - 1))} className="w-8 h-8 rounded-md bg-secondary/10 flex items-center justify-center text-primary active:scale-90 transition-all">
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-black min-w-[28px] text-center">{modalQty}</span>
                      <button type="button" onClick={() => setModalQty(modalQty + 1)} className="w-8 h-8 rounded-md bg-primary text-white flex items-center justify-center shadow-md active:scale-90 transition-all">
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <Button type="button" onClick={handleAddToCartModal} variant="outline" className="flex-1 h-9 rounded-md border-primary border-2 text-primary font-black gap-1 px-2 text-[10px] min-w-0">
                      <ShoppingBag className="w-3 h-3" />
                      <span className="truncate">إضافة للسلة</span>
                    </Button>
                  </div>
                  <Button type="button" onClick={() => handleOrderWhatsApp(selectedProduct, modalQty)} className="w-full h-11 rounded-md bg-[#25D366] hover:bg-[#1fb355] text-white font-black gap-2 text-xs shadow-md">
                    <MessageCircle className="w-4 h-4" />
                    <span>اطلب الآن عبر واتساب</span>
                  </Button>
                </div>

                {productReviews.length > 0 && (
                  <div className="pt-4 border-t border-border/20 space-y-4 text-right">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center justify-end gap-2">
                      آراء العميلات عن هذا المنتج
                      <Quote className="w-3 h-3" />
                    </h4>
                    <div className="space-y-3">
                      {productReviews.map((review: any) => {
                        const reviewerName = review.userName || review.name || 'عميلة';
                        return (
                          <div key={review.id} className="bg-secondary/5 p-3 rounded-lg border border-border/10 space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex gap-0.5">
                                {[...Array(5)].map((_, i) => (
                                  <Star key={i} className={cn("w-2 h-2", i < (review.rating || 5) ? "fill-amber-400 text-amber-400" : "text-border")} />
                                ))}
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-black text-foreground">{reviewerName}</span>
                                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-black text-primary">
                                  {reviewerName.charAt(0)}
                                </div>
                              </div>
                            </div>
                            <p className="text-[10px] font-bold text-muted-foreground leading-relaxed">"{review.comment}"</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ProductCard({ product, onClick, isFav, onFavToggle, categoryName }: { product: any, onClick: () => void, isFav: boolean, onFavToggle: (e: any) => void, categoryName?: string }) {
  const { t, language, addToCart } = useApp();
  const { toast } = useToast();

  const coverImage = product.image || product.images?.[0] || product.gallery?.[0] || '';

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({ ...product, quantity: 1, image: coverImage });
    toast({
      title: (
        <span className="inline-flex items-center gap-1.5">
          <ShoppingBag className="w-3.5 h-3.5 text-primary" />
          <span>{language === 'ar' ? 'تمت الإضافة' : 'Added'}</span>
        </span>
      ),
    });
  };

  return (
    <div 
      onClick={onClick} 
      className="app-card rounded-md overflow-hidden flex flex-col h-full border-none ring-1 ring-border/30 cursor-pointer active:scale-95 transition-all bg-white"
    >
      <div className="relative aspect-[4/3] overflow-hidden m-1.5 rounded-sm flex items-center justify-center bg-transparent">
        {coverImage ? (
          <img 
            src={coverImage} 
            alt={language === 'ar' ? product.name_ar : product.name_en} 
            className="w-full h-full object-contain transition-transform duration-700 hover:scale-110" 
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground/20">
            <ShoppingBag className="w-6 h-6" />
          </div>
        )}
        <button 
          type="button"
          onClick={onFavToggle} 
          aria-label={language === 'ar' ? 'المفضلة' : 'Favorite'}
          className={cn(
            "absolute top-1.5 right-1.5 h-6 w-6 rounded-full backdrop-blur-sm flex items-center justify-center shadow-sm active:scale-90 transition-all border border-border/10", 
            isFav ? "bg-primary text-white" : "bg-white/90 text-primary"
          )}
        >
          <Heart className={cn("w-3 h-3", isFav && "fill-current")} />
        </button>
      </div>
      <div className="px-3 pt-0.5 pb-3 flex flex-col flex-grow">
        <div className="flex items-center gap-1 mb-0.5">
          <Tag className="w-2 h-2 text-primary/70" />
          <span className="text-[8px] font-black uppercase tracking-widest text-primary/70">{categoryName}</span>
        </div>
        <h3 className="text-[11px] font-black text-foreground leading-tight line-clamp-1 mb-1">
          {language === 'ar' ? product.name_ar : product.name_en}
        </h3>
        <div className="mt-auto pt-2 flex items-center justify-between gap-1">
          <div className="flex items-center gap-1 min-w-0">
            <Wallet className="w-2.5 h-2.5 text-primary shrink-0" />
            <span className="text-[9px] font-black text-foreground truncate">
              {product.priceOnRequest ? t('priceOnRequest') : `${product.price.toLocaleString()} ${t('currency')}`}
            </span>
          </div>
          <Button 
            type="button"
            onClick={handleAddToCart} 
            className="h-7 rounded-md bg-primary text-white shadow-sm active:scale-90 transition-all hover:bg-accent text-[9px] font-black px-2 flex gap-1 shrink-0"
          >
            <ShoppingBag className="h-3 w-3" />
            <span>{language === 'ar' ? 'إضافة' : 'Add'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}