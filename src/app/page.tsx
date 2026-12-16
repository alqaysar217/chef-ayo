
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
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

export default function HomePage() {
  const { t, language, addToCart } = useApp();
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [modalQty, setModalQty] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [mounted, setMounted] = useState(false);

  // مصفوفة الصور الـ 9 الموجودة في مجلد public
  const banners = [
    '/paner-1.png',
    '/paner-2.png',
    '/paner-3.png',
    '/paner-4.png',
    '/paner-5.png',
    '/paner-6.png',
    '/paner-7.png',
    '/paner-8.png',
    '/paner-9.png',
  ];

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

  const categories = [
    { id: 'desserts', name: t('desserts'), image: '/dept-2.png' },
    { id: 'main', name: t('mainDishes'), image: '/dept-7.png' },
    { id: 'appetizers', name: t('appetizers'), image: '/dept-4.png' },
    { id: 'salads', name: t('salads'), image: '/dept-3.png' },
    { id: 'bakery', name: t('bakery'), image: '/dept-6.png' },
  ];

  const featuredProducts = [
    {
      id: 'p1',
      name_ar: 'دونات ملونة',
      name_en: 'Colorful Decorated Donuts',
      description_ar: 'دونات بتغطيات وردية وبيضاء وبنفسجية، مزينة بحبيبات ملونة ومغلفة بشكل أنيق.',
      description_en: 'Beautifully decorated donuts with pastel pink, white, and purple coatings.',
      price: 5000,
      priceOnRequest: false,
      images: ['/dept-1.png', '/dept-2.png', '/dept-5.png'],
      rating: 4.8,
      reviews: [
        { name: 'فاطمة الزهراء', comment: 'الطعم خيالي والتغليف يجنن، شكراً شيف آية!' },
        { name: 'زينب علي', comment: 'أفضل دونات جربتها في بغداد، خفيفة جداً.' }
      ],
      category: t('desserts')
    },
    {
      id: 'p2',
      name_ar: 'ميكس ورق عنب ومحشي بصل',
      name_en: 'Stuffed Grape Leaves & Onion Mix',
      description_ar: 'تشكيلة من ورق العنب المحشي والبصل المحشي، مقدمة بطريقة شهية وأنيقة.',
      description_en: 'A delicious combination of stuffed grape leaves and stuffed onions.',
      price: 15000,
      priceOnRequest: false,
      images: ['/dept-2.png', '/dept-7.png', '/dept-1.png'],
      rating: 4.9,
      reviews: [
        { name: 'مريم جاسم', comment: 'ورق العنب حامض ونفس اللي أحبه بالضبط.' }
      ],
      category: t('mainDishes')
    },
    {
      id: 'p3',
      name_ar: 'سلطة خضراء بالرمان والليمون',
      name_en: 'Fresh Pomegranate & Herb Salad',
      description_ar: 'سلطة خضراء طازجة بالأعشاب والخضروات مع حبات الرمان والليمون.',
      description_en: 'A refreshing blend of fresh herbs and vegetables.',
      price: 7500,
      priceOnRequest: false,
      images: ['/dept-3.png', '/dept-4.png'],
      rating: 4.7,
      reviews: [
        { name: 'سارة خالد', comment: 'منعشة جداً والرمان يضيف نكهة رهيبة.' }
      ],
      category: t('salads')
    },
    {
      id: 'p4',
      name_ar: 'لفائف محشية مخبوزة',
      name_en: 'Baked Stuffed Rolls',
      description_ar: 'لفائف ذهبية محشية ومخبوزة، تقدم في صينية مناسبة للمشاركة.',
      description_en: 'Golden baked stuffed rolls, beautifully arranged.',
      price: 12000,
      priceOnRequest: false,
      images: ['/dept-4.png', '/dept-6.png'],
      rating: 4.6,
      reviews: [
        { name: 'نور الهدى', comment: 'مناسبة جداً للعزائم والتقديم مرتب.' }
      ],
      category: t('appetizers')
    }
  ];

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

  return (
    <div className="flex flex-col w-full pb-10">
      {/* Banner Section */}
      <section className="px-4 pt-6 space-y-4 relative group">
        {!mounted ? (
          <div className="w-full aspect-[16/8] rounded-xl bg-secondary/10 animate-pulse flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary/40" />
          </div>
        ) : (
          <>
            <Carousel 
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
              className="w-full overflow-hidden rounded-xl shadow-lg border border-border/30 bg-secondary/5"
            >
              <CarouselContent className="-ml-0">
                {banners.map((src, index) => (
                  <CarouselItem key={`banner-${index}`} className="pl-0 basis-full">
                    <div className="relative aspect-[16/8] w-full bg-white">
                      <img
                        src={src}
                        alt={`Chef Ayo Banner ${index + 1}`}
                        className="absolute inset-0 w-full h-full object-cover"
                        loading={index === 0 ? "eager" : "lazy"}
                      />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              
              {/* Navigation Controls */}
              <div className="hidden md:block">
                <button 
                  onClick={() => api?.scrollPrev()} 
                  className="absolute left-6 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-primary shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-10"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button 
                  onClick={() => api?.scrollNext()} 
                  className="absolute right-6 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-primary shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-10"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </div>
            </Carousel>

            {/* Pagination Indicators */}
            <div className="flex justify-center items-center gap-1.5 pb-2">
              {banners.map((_, i) => (
                <button
                  key={`dot-${i}`}
                  onClick={() => api?.scrollTo(i)}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    current === i 
                      ? "w-6 bg-primary" 
                      : "w-1.5 bg-primary/20 hover:bg-primary/40"
                  )}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </section>

      {/* Categories */}
      <section className="mt-4 px-4">
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-lg font-black text-foreground">{t('categoriesTitle')}</h2>
          <Link href="/menu" className="text-[10px] font-black uppercase tracking-widest text-primary hover:text-accent flex items-center gap-1">
            {t('all')} {language === 'ar' ? <ArrowLeft className="w-2.5 h-2.5" /> : <ArrowRight className="w-2.5 h-2.5" />}
          </Link>
        </div>

        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-2">
          {categories.map((cat) => (
            <Link key={cat.id} href={`/menu?category=${cat.id}`} className="flex-shrink-0 group text-center">
              <div className="flex flex-col items-center gap-2">
                <div className="relative w-16 h-16 active:scale-95 transition-all">
                  {cat.image ? (
                    <img 
                      src={cat.image} 
                      alt={cat.name} 
                      className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground/20">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                  )}
                </div>
                <span className="text-[10px] font-black uppercase tracking-tighter text-foreground/80">
                  {cat.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mt-4 px-4 py-4">
        <div className="flex flex-col items-center text-center mb-6 space-y-0.5">
          <h2 className="text-xl font-black text-foreground">{t('featuredTitle')}</h2>
          <p className="text-muted-foreground text-[10px] font-medium max-w-[200px]">
            {language === 'ar' ? 'مجموعة مختارة بعناية من أفضل ما نقدمه لكم' : 'A handpicked selection of our finest creations.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} onClick={() => openProduct(product)} />
          ))}
        </div>
      </section>

      {/* Product Detail Dialog */}
      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        <DialogContent className="max-w-[95vw] md:max-w-2xl rounded-xl p-0 overflow-hidden border-none bg-background max-h-[92vh] flex flex-col">
          {selectedProduct && (
            <div className="flex flex-col overflow-y-auto">
              <div className="relative w-full">
                <div className="relative aspect-square w-full bg-secondary/10">
                  <img
                    src={selectedProduct.images[activeImageIdx]}
                    alt={selectedProduct.name_en}
                    className="w-full h-full object-cover transition-opacity duration-300"
                  />
                  
                  <div className="absolute top-4 left-4 flex flex-col gap-2 z-20">
                    <button className="h-9 w-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-primary shadow-md hover:bg-primary hover:text-white transition-all">
                      <Heart className="w-4 h-4" />
                    </button>
                    <button className="h-9 w-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-primary shadow-md hover:bg-primary hover:text-white transition-all">
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {selectedProduct.images.length > 1 && (
                  <div className="flex items-center gap-3 p-4 overflow-x-auto no-scrollbar bg-white/50 backdrop-blur-sm">
                    {selectedProduct.images.map((img: string, i: number) => (
                      <button 
                        key={i} 
                        onClick={() => setActiveImageIdx(i)}
                        className={cn(
                          "relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 transition-all border-2",
                          activeImageIdx === i ? "border-primary scale-110 shadow-lg" : "border-transparent opacity-60 hover:opacity-100"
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
                  <div className="space-y-2">
                    <span className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-1.5 bg-primary/10 w-fit px-3 py-1 rounded-full">
                      <Tag className="w-3 h-3" />
                      {selectedProduct.category}
                    </span>
                    <DialogTitle className="text-xl md:text-3xl font-black text-foreground leading-tight">
                      {language === 'ar' ? selectedProduct.name_ar : selectedProduct.name_en}
                    </DialogTitle>
                  </div>
                  <div className="text-right">
                    <p className="text-xl md:text-2xl font-black text-primary mb-1">
                      {selectedProduct.priceOnRequest ? t('priceOnRequest') : `${selectedProduct.price.toLocaleString()} ${t('currency')}`}
                    </p>
                    <div className="flex items-center justify-end gap-2 text-muted-foreground">
                      <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span className="text-[10px] font-black text-amber-700">{selectedProduct.rating}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        <span className="text-[10px] font-bold">({selectedProduct.reviews.length} مراجعة)</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-[11px] font-black uppercase tracking-widest text-muted-foreground border-b border-border/40 pb-2">وصف الوجبة</h4>
                  <DialogDescription className="text-sm md:text-base font-medium text-muted-foreground leading-relaxed">
                    {language === 'ar' ? selectedProduct.description_ar : selectedProduct.description_en}
                  </DialogDescription>
                </div>

                <div className="bg-secondary/5 p-3 rounded-xl border border-border/20 shadow-sm">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center bg-white p-0.5 rounded-lg border border-border/40 shadow-sm shrink-0">
                      <button 
                        onClick={() => setModalQty(Math.max(1, modalQty - 1))}
                        className="w-9 h-9 rounded-md bg-secondary/10 flex items-center justify-center text-primary active:scale-90 transition-all"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-sm font-black min-w-[32px] text-center">{modalQty}</span>
                      <button 
                        onClick={() => setModalQty(modalQty + 1)}
                        className="w-9 h-9 rounded-md bg-primary text-white flex items-center justify-center shadow-md active:scale-90 transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <Button 
                      onClick={() => {
                        addToCart({ ...selectedProduct, quantity: modalQty, image: selectedProduct.images?.[0] || '' });
                        setSelectedProduct(null);
                      }}
                      variant="outline"
                      className="flex-1 h-10 rounded-lg border-primary border-2 text-primary font-black gap-1.5 px-2 text-[11px] min-w-0"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span className="truncate">إضافة للسلة</span>
                    </Button>

                    <Button 
                      onClick={() => handleOrderWhatsApp(selectedProduct, modalQty)}
                      className="flex-1 h-10 rounded-lg bg-[#25D366] hover:bg-[#1fb355] text-white font-black gap-1.5 px-2 text-[11px] shadow-md min-w-0"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span className="truncate">طلب واتساب</span>
                    </Button>
                  </div>
                </div>

                <div className="space-y-6 pt-2">
                  <h4 className="text-[11px] font-black uppercase tracking-widest text-muted-foreground border-b border-border/40 pb-2">ماذا يقول عملاؤنا</h4>
                  <div className="grid gap-4">
                    {selectedProduct.reviews.map((rev: any, i: number) => (
                      <div key={i} className="bg-white p-4 rounded-xl space-y-3 shadow-sm border border-border/10">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-secondary/30 flex items-center justify-center border border-border/30">
                            <Users className="w-4 h-4 text-primary/60" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs font-black text-foreground">{rev.name}</span>
                            <div className="flex gap-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star key={s} className="w-2 w-2 fill-amber-400 text-amber-400" />
                              ))}
                            </div>
                          </div>
                        </div>
                        <p className="text-[11px] md:text-xs font-medium text-muted-foreground italic leading-relaxed pr-3 border-r-2 border-primary/20 py-0.5">
                          "{rev.comment}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ProductCard({ product, onClick }: { product: any, onClick: () => void }) {
  const { t, language, addToCart } = useApp();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({ ...product, quantity: 1, image: product.images?.[0] || '' });
  };

  return (
    <div 
      onClick={onClick}
      className="app-card rounded-xl overflow-hidden flex flex-col h-full border-none ring-1 ring-border/30 cursor-pointer active:scale-95 transition-all bg-white"
    >
      <div className="relative aspect-[4/3] overflow-hidden m-2 rounded-lg bg-secondary/10">
        {product.images && product.images.length > 0 ? (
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
          onClick={(e) => { e.stopPropagation(); }}
          className="absolute top-2 right-2 h-7 w-7 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-primary shadow-sm active:scale-90 transition-all"
        >
          <Heart className="w-3.5 h-3.5" />
        </button>
      </div>
      
      <div className="px-3 pt-0.5 pb-3 flex flex-col flex-grow">
        <div className="flex items-center gap-1 mb-0.5">
          <Tag className="w-2 h-2 text-primary/70" />
          <span className="text-[8px] font-black uppercase tracking-widest text-primary/70">{product.category}</span>
        </div>
        <h3 className="text-xs font-black text-foreground leading-tight line-clamp-1">
          {language === 'ar' ? product.name_ar : product.name_en}
        </h3>
        <div className="mt-auto pt-2.5 flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              <Wallet className="w-2.5 h-2.5 text-primary" />
              <span className="text-[11px] font-black text-foreground">
                {product.priceOnRequest ? t('priceOnRequest') : `${product.price.toLocaleString()} ${t('currency')}`}
              </span>
            </div>
          </div>
          <Button 
            onClick={handleAddToCart}
            className="h-8 rounded-lg bg-primary text-white shadow-md active:scale-90 transition-all hover:bg-accent text-[10px] font-black px-3 flex gap-1.5"
          >
            <ShoppingBag className="w-3 h-3" />
            <span>{language === 'ar' ? 'إضافة' : 'Add'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
