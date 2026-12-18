
'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Heart, ShoppingBag, ArrowLeft, ArrowRight, Star, MessageCircle, Tag, Wallet, Plus, Minus, Users, Share2, ChevronRight, ChevronLeft, Loader2 } from 'lucide-react';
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

  // Fetch Banners from Firestore
  const bannersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'banners');
  }, [firestore]);
  const { data: dbBanners, isLoading: bannersLoading } = useCollection(bannersQuery);

  // Fetch Categories from Firestore
  const categoriesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'categories');
  }, [firestore]);
  const { data: dbCategories, isLoading: categoriesLoading } = useCollection(categoriesQuery);

  // Fetch Products to match linked banners
  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'products');
  }, [firestore]);
  const { data: productsData } = useCollection(productsQuery);

  const banners = useMemo(() => {
    if (!dbBanners || dbBanners.length === 0) {
      return [
        { image: '/paner-1.png', linkType: 'none' },
        { image: '/paner-2.png', linkType: 'none' },
        { image: '/paner-3.png', linkType: 'none' },
        { image: '/paner-4.png', linkType: 'none' },
        { image: '/paner-5.png', linkType: 'none' },
        { image: '/paner-6.png', linkType: 'none' },
        { image: '/paner-7.png', linkType: 'none' },
        { image: '/paner-8.png', linkType: 'none' },
        { image: '/paner-9.png', linkType: 'none' },
      ];
    }
    return dbBanners
      .filter(b => b.active && !b.isDeleted)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [dbBanners]);

  const categories = useMemo(() => {
    if (!dbCategories || dbCategories.length === 0) return [];
    return dbCategories
      .filter(c => c.active && !c.isDeleted)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [dbCategories]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const onSelect = useCallback(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
  }, [api]);

  useEffect(() => {
    if (!api) return;
    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap());
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api, onSelect]);

  const featuredProducts = useMemo(() => {
    if (productsData && productsData.length > 0) {
      return productsData.filter(p => p.featured && !p.isDeleted && p.available).slice(0, 4);
    }
    return [];
  }, [productsData]);

  const handleBannerClick = (banner: any) => {
    if (banner.linkType === 'category' && banner.linkId) {
      router.push(`/menu?category=${banner.linkId}`);
    } else if (banner.linkType === 'product' && banner.linkId) {
      const prod = productsData?.find(p => p.id === banner.linkId);
      if (prod) {
        openProduct(prod);
      }
    }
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

  const openProduct = (product: any) => {
    setSelectedProduct(product);
    setModalQty(1);
    setActiveImageIdx(0);
  };

  const handleToggleFavorite = (product: any) => {
    toggleFavorite(product);
    const isNowFavorite = !isFavorite(product.id);
    toast({
      title: isNowFavorite ? (language === 'ar' ? 'تم الحفظ في المفضلة ✨' : 'Saved to favorites ✨') : (language === 'ar' ? 'تمت الإزالة من المفضلة' : 'Removed from favorites'),
      description: isNowFavorite ? (language === 'ar' ? `أصبح ${product.name_ar} ضمن أطباقك المختارة.` : `${product.name_en} is now in your picks.`) : undefined,
    });
  };

  const handleAddToCartModal = () => {
    addToCart({ ...selectedProduct, quantity: modalQty, image: selectedProduct.image || selectedProduct.images?.[0] || '' });
    toast({
      title: language === 'ar' ? 'تمت الإضافة للسلة 🛍️' : 'Added to cart 🛍️',
      description: language === 'ar' ? `تم إضافة ${modalQty} من ${selectedProduct.name_ar} بنجاح.` : `${modalQty} of ${selectedProduct.name_en} added successfully.`,
    });
  };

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
        <section className="px-4 pt-6 space-y-4 relative group">
          {!mounted || bannersLoading ? (
            <div className="w-full aspect-[16/8] rounded-md bg-secondary/10 animate-pulse flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary/40" />
            </div>
          ) : (
            <>
              <Carousel 
                key={banners.length}
                setApi={setApi}
                plugins={[
                  Autoplay({
                    delay: 4000,
                    stopOnInteraction: false,
                  }),
                ]}
                opts={{
                  align: "start",
                  loop: true,
                }}
                className="w-full overflow-hidden rounded-md shadow-lg border border-border/30 bg-secondary/5"
              >
                <CarouselContent className="-ml-0">
                  {banners.map((banner: any, index) => (
                    <CarouselItem key={`banner-${index}`} className="pl-0 basis-full">
                      <div 
                        onClick={() => handleBannerClick(banner)}
                        className={cn(
                          "relative aspect-[16/8] w-full bg-white transition-opacity active:opacity-80 cursor-pointer",
                          banner.linkType === 'none' && "cursor-default active:opacity-100"
                        )}
                      >
                        <img
                          src={banner.image}
                          alt={banner.title || `Chef Ayo Banner ${index + 1}`}
                          className="absolute inset-0 w-full h-full object-cover"
                          loading={index === 0 ? "eager" : "lazy"}
                        />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
              {banners.length > 1 && (
                <div className="flex justify-center items-center gap-1.5 pb-2">
                  {banners.map((_, i) => (
                    <button key={`dot-${i}`} onClick={() => api?.scrollTo(i)} className={cn("h-1 rounded-full transition-all duration-300", current === i ? "w-6 bg-primary" : "w-1.5 bg-primary/20 hover:bg-primary/40")} />
                  ))}
                </div>
              )}
            </>
          )}
        </section>

        <section className="mt-4 px-4">
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="text-lg font-black text-foreground">{t('categoriesTitle')}</h2>
            <Link href="/menu" className="text-[10px] font-black uppercase tracking-widest text-primary hover:text-accent flex items-center gap-1">
              {t('all')} {language === 'ar' ? <ArrowLeft className="w-2.5 h-2.5" /> : <ArrowRight className="w-2.5 h-2.5" />}
            </Link>
          </div>
          <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-2">
            {categoriesLoading ? (
              [1, 2, 3, 4].map(i => (
                <div key={i} className="flex-shrink-0 flex flex-col items-center gap-2">
                  <div className="w-16 h-16 rounded-full bg-secondary/20 animate-pulse" />
                  <div className="w-10 h-2 bg-secondary/20 rounded animate-pulse" />
                </div>
              ))
            ) : categories.length === 0 ? (
              <p className="text-[10px] font-bold text-muted-foreground opacity-50 py-4 w-full text-center">لا توجد أقسام حالياً</p>
            ) : (
              categories.map((cat) => (
                <Link key={cat.id} href={`/menu?category=${cat.id}`} className="flex-shrink-0 group text-center">
                  <div className="flex flex-col items-center gap-2">
                    <div className="relative w-16 h-16 active:scale-95 transition-all">
                      {cat.image ? (
                        <img src={cat.image} alt={cat.name_ar} className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground/20 bg-secondary/10 rounded-md">
                          <ShoppingBag className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-tighter text-foreground/80">
                      {language === 'ar' ? cat.name_ar : cat.name_en}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>

        <section className="mt-4 px-4 py-4">
          <div className="flex flex-col items-center text-center mb-6 space-y-0.5">
            <h2 className="text-xl font-black text-foreground">{t('featuredTitle')}</h2>
            <p className="text-muted-foreground text-[10px] font-medium max-w-[200px]">{language === 'ar' ? 'مجموعة مختارة بعناية من أفضل ما نقدمه لكم' : 'A handpicked selection of our finest creations.'}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {featuredProducts.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onClick={() => openProduct(product)}
                isFav={isFavorite(product.id)}
                onFavToggle={(e) => {
                  e.stopPropagation();
                  handleToggleFavorite(product);
                }}
              />
            ))}
          </div>
        </section>
      </div>

      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        <DialogContent className="max-w-[95vw] md:max-w-2xl rounded-md p-0 overflow-hidden border-none bg-background max-h-[92vh] flex flex-col" dir="rtl">
          {selectedProduct && (
            <div className="flex flex-col overflow-y-auto">
              <div className="relative w-full">
                <div className="relative aspect-square w-full bg-secondary/10">
                  <img src={selectedProduct.image || selectedProduct.images?.[0]} alt={selectedProduct.name_en} className="w-full h-full object-cover transition-opacity duration-300" />
                  <div className="absolute top-4 left-4 flex flex-col gap-2 z-20">
                    <button 
                      onClick={() => handleToggleFavorite(selectedProduct)}
                      className={cn(
                        "h-8 w-8 rounded-full backdrop-blur-md flex items-center justify-center shadow-md transition-all",
                        isFavorite(selectedProduct.id) ? "bg-primary text-white" : "bg-white/90 text-primary"
                      )}
                    >
                      <Heart className={cn("w-3.5 h-3.5", isFavorite(selectedProduct.id) && "fill-current")} />
                    </button>
                    <button className="h-8 w-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-primary shadow-md hover:bg-primary hover:text-white transition-all"><Share2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
                {selectedProduct.images?.length > 1 && (
                  <div className="flex items-center gap-3 p-4 overflow-x-auto no-scrollbar bg-white/50 backdrop-blur-sm">
                    {selectedProduct.images.map((img: string, i: number) => (
                      <button key={i} onClick={() => setActiveImageIdx(i)} className={cn("relative w-14 h-14 rounded-md overflow-hidden flex-shrink-0 transition-all border-2", activeImageIdx === i ? "border-primary scale-110 shadow-lg" : "border-transparent opacity-60 hover:opacity-100")}><img src={img} alt="" className="w-full h-full object-cover" /></button>
                    ))}
                  </div>
                )}
              </div>
              <div className="p-5 md:p-8 space-y-6">
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-2 text-right">
                    <span className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-1.5 bg-primary/10 w-fit px-3 py-1 rounded-md">
                      <Tag className="w-3 h-3" />
                      {categories.find(c => c.id === selectedProduct.categoryId)?.name_ar || 'بدون قسم'}
                    </span>
                    <DialogTitle className="text-lg md:text-2xl font-black text-foreground leading-tight">{language === 'ar' ? selectedProduct.name_ar : selectedProduct.name_en}</DialogTitle>
                  </div>
                  <div className="text-left">
                    <p className="text-lg md:text-xl font-black text-primary mb-1">{selectedProduct.priceOnRequest ? t('priceOnRequest') : `${selectedProduct.price.toLocaleString()} ${t('currency')}`}</p>
                    <div className="flex items-center justify-start gap-2 text-muted-foreground">
                      <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md"><Star className="w-3 h-3 fill-amber-400 text-amber-400" /><span className="text-[10px] font-black text-amber-700">{selectedProduct.rating}</span></div>
                    </div>
                  </div>
                </div>
                <div className="space-y-3 text-right">
                  <h4 className="text-[11px] font-black uppercase tracking-widest text-muted-foreground border-b border-border/40 pb-2">وصف الوجبة</h4>
                  <DialogDescription className="text-xs md:text-sm font-medium text-muted-foreground leading-relaxed text-right">{language === 'ar' ? selectedProduct.description_ar : selectedProduct.description_en}</DialogDescription>
                </div>
                <div className="bg-secondary/5 p-3 rounded-md border border-border/20 shadow-sm space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center bg-white p-0.5 rounded-md border border-border/40 shadow-sm shrink-0">
                      <button onClick={() => setModalQty(Math.max(1, modalQty - 1))} className="w-8 h-8 rounded-md bg-secondary/10 flex items-center justify-center text-primary active:scale-90 transition-all"><Minus className="w-3 h-3" /></button>
                      <span className="text-xs font-black min-w-[32px] text-center">{modalQty}</span>
                      <button onClick={() => setModalQty(modalQty + 1)} className="w-8 h-8 rounded-md bg-primary text-white flex items-center justify-center shadow-md active:scale-90 transition-all"><Plus className="w-3 h-3" /></button>
                    </div>
                    <Button 
                      onClick={handleAddToCartModal} 
                      variant="outline" 
                      className="flex-1 h-9 rounded-md border-primary border-2 text-primary font-black gap-1.5 px-2 text-[11px] min-w-0"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span className="truncate">إضافة للسلة</span>
                    </Button>
                  </div>
                  <Button onClick={() => handleOrderWhatsApp(selectedProduct, modalQty)} className="w-full h-11 rounded-md bg-[#25D366] hover:bg-[#1fb355] text-white font-black gap-2 text-xs shadow-md">
                    <MessageCircle className="w-4 h-4" />
                    <span>اطلب الآن عبر واتساب</span>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ProductCard({ product, onClick, isFav, onFavToggle }: { product: any, onClick: () => void, isFav: boolean, onFavToggle: (e: any) => void }) {
  const { t, language, addToCart } = useApp();
  const { toast } = useToast();
  const firestore = useFirestore();

  // Fetch Category name for badge
  const catRef = useMemoFirebase(() => {
    if (!firestore || !product.categoryId) return null;
    return doc(firestore, 'categories', product.categoryId);
  }, [firestore, product.categoryId]);
  const { data: category } = useDoc(catRef);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({ ...product, quantity: 1, image: product.image || product.images?.[0] || '' });
    toast({
      title: language === 'ar' ? 'تمت الإضافة! 🛍️' : 'Added! 🛍️',
      description: language === 'ar' ? `تم إضافة ${product.name_ar} إلى سلتك.` : `${product.name_en} added to cart.`,
    });
  };

  return (
    <div 
      onClick={onClick}
      className="app-card rounded-md overflow-hidden flex flex-col h-full border-none ring-1 ring-border/30 cursor-pointer active:scale-95 transition-all bg-white"
    >
      <div className="relative aspect-[4/3] overflow-hidden m-1.5 rounded-sm bg-secondary/10">
        {product.image ? (
          <img
            src={product.image}
            alt={language === 'ar' ? product.name_ar : product.name_en}
            className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
          />
        ) : product.images && product.images.length > 0 ? (
          <img
            src={product.images[0]}
            alt={language === 'ar' ? product.name_ar : product.name_en}
            className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingBag className="w-6 h-6 text-muted-foreground opacity-20" />
          </div>
        )}
        
        <button 
          onClick={onFavToggle}
          className={cn(
            "absolute top-1.5 right-1.5 h-6 w-6 rounded-full backdrop-blur-sm flex items-center justify-center shadow-sm active:scale-90 transition-all",
            isFav ? "bg-primary text-white" : "bg-white/90 text-primary"
          )}
        >
          <Heart className={cn("w-3 h-3", isFav && "fill-current")} />
        </button>
      </div>
      
      <div className="px-3 pt-0.5 pb-3 flex flex-col flex-grow text-right">
        <div className="flex items-center justify-end gap-1 mb-0.5">
          <span className="text-[8px] font-black uppercase tracking-widest text-primary/70">
            {language === 'ar' ? category?.name_ar : category?.name_en}
          </span>
          <Tag className="w-2 h-2 text-primary/70" />
        </div>
        <h3 className="text-[11px] font-black text-foreground leading-tight line-clamp-1">
          {language === 'ar' ? product.name_ar : product.name_en}
        </h3>
        <div className="mt-auto pt-2 flex items-center justify-between gap-1">
          <Button 
            onClick={handleAddToCart}
            className="h-7 rounded-md bg-primary text-white shadow-sm active:scale-90 transition-all hover:bg-accent text-[9px] font-black px-2 flex gap-1 shrink-0"
          >
            <ShoppingBag className="h-3 w-3" />
            <span>{language === 'ar' ? 'إضافة' : 'Add'}</span>
          </Button>
          <div className="flex items-center gap-1 min-w-0">
            <span className="text-[9px] font-black text-foreground truncate">
              {product.priceOnRequest ? t('priceOnRequest') : `${product.price.toLocaleString()} ${t('currency')}`}
            </span>
            <Wallet className="w-2.5 h-2.5 text-primary shrink-0" />
          </div>
        </div>
      </div>
    </div>
  );
}
