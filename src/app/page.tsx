'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Heart, ShoppingBag, ArrowLeft, ArrowRight, Star, MessageCircle, Tag, Wallet, Plus, Minus, Users, Share2 } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi
} from "@/components/ui/carousel";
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

    const interval = setInterval(() => {
      api.scrollNext();
    }, 4000);

    return () => {
      clearInterval(interval);
      api.off("select", onSelect);
    };
  }, [api, onSelect]);

  const banners = [
    '/paner-1.png?v=2',
    '/paner-2.png?v=2',
    '/paner-3.png?v=2',
    '/paner-4.png?v=2',
    '/paner-5.png?v=2',
    '/paner-6.png?v=2',
    '/paner-7.png?v=2',
    '/paner-8.png?v=2',
    '/paner-9.png?v=2',
  ];

  const categories = [
    { id: 'desserts', name: t('desserts'), image: '/dept-2.png?v=2' },
    { id: 'main', name: t('mainDishes'), image: '/dept-7.png?v=2' },
    { id: 'appetizers', name: t('appetizers'), image: '/dept-4.png?v=2' },
    { id: 'salads', name: t('salads'), image: '/dept-3.png?v=2' },
    { id: 'bakery', name: t('bakery'), image: '/dept-6.png?v=2' },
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
      images: ['/dept-1.png?v=2', '/dept-2.png?v=2', '/dept-5.png?v=2'],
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
      images: ['/dept-2.png?v=2', '/dept-7.png?v=2', '/dept-1.png?v=2'],
      rating: 4.9,
      reviews: [
        { name: 'مريم جاسم', comment: 'ورق العنب حامض ونفس اللي أحبه بالضبط.' },
        { name: 'هدى كريم', comment: 'البصل المحشي لا يعلى عليه، فعلاً طعم منزلي.' }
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
      images: ['/dept-3.png?v=2', '/dept-4.png?v=2'],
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
      images: ['/dept-4.png?v=2', '/dept-6.png?v=2'],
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
      {/* Animated Hero Carousel */}
      <section className="px-4 pt-6 space-y-4">
        <Carousel 
          setApi={setApi}
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full"
        >
          <CarouselContent>
            {banners.map((src, index) => (
              <CarouselItem key={index}>
                <div className="relative h-[200px] w-full rounded-[15px] overflow-hidden shadow-lg bg-secondary/10 border border-border/30">
                  <Image
                    src={src}
                    alt={`Chef Ayo Banner ${index + 1}`}
                    fill
                    className="object-cover"
                    priority={index === 0}
                    unoptimized
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>

        <div className="flex justify-center items-center gap-1.5 pb-2">
          {Array.from({ length: count }).map((_, i) => (
            <button
              key={i}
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
      </section>

      {/* Boutique Categories */}
      <section className="mt-4 px-4">
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-lg font-black text-foreground">{t('categoriesTitle')}</h2>
          <Link href="/menu" className="text-[10px] font-black uppercase tracking-widest text-primary hover:text-accent flex items-center gap-1">
            {t('all')} {language === 'ar' ? <ArrowLeft className="w-2.5 h-2.5" /> : <ArrowRight className="w-2.5 h-2.5" />}
          </Link>
        </div>

        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-2">
          {categories.map((cat) => (
            <Link key={cat.id} href={`/menu?category=${cat.id}`} className="flex-shrink-0 group">
              <div className="flex flex-col items-center gap-2">
                <div className="relative w-16 h-16 active:scale-95 transition-all">
                  {cat.image ? (
                    <Image 
                      src={cat.image} 
                      alt={cat.name} 
                      fill 
                      className="object-contain group-hover:scale-110 transition-transform duration-500" 
                      unoptimized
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

      {/* Curated Favorites Section */}
      <section className="mt-4 px-4 py-4 bg-white/50">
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

      {/* Social Promo */}
      <section className="mt-8 px-4 mb-4">
        <div className="bg-[#403332] text-white rounded-[15px] p-6 space-y-4 shadow-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/20 text-primary border border-primary/30 rounded-full text-[9px] font-black uppercase">
            <Star className="w-3 h-3 fill-current" /> {language === 'ar' ? 'جديدنا' : 'Latest'}
          </div>
          <h2 className="text-2xl font-black leading-tight">
            {language === 'ar' ? 'احتفالاتكم تكتمل معنا' : 'Your Celebrations Are Better With Us'}
          </h2>
          <div className="flex flex-col gap-3">
            <Link href="https://wa.me/9647767060752" target="_blank" className="w-full">
              <Button className="w-full h-11 rounded-[10px] bg-primary text-white font-black text-xs uppercase tracking-widest shadow-lg">
                {language === 'ar' ? 'تواصلي معنا' : 'Contact Us'}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Product Detail Modal */}
      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        <DialogContent className="max-w-[95vw] md:max-w-2xl rounded-[30px] p-0 overflow-hidden border-none bg-background max-h-[92vh] flex flex-col">
          {selectedProduct && (
            <div className="flex flex-col overflow-y-auto">
              {/* Product Gallery Layout */}
              <div className="relative w-full">
                <div className="relative aspect-square w-full bg-secondary/10">
                  <Image
                    src={selectedProduct.images[activeImageIdx]}
                    alt={selectedProduct.name_en}
                    fill
                    className="object-cover transition-opacity duration-300"
                    unoptimized
                  />
                  
                  {/* Floating Action Buttons */}
                  <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-20">
                    <div className="bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-md">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span className="text-xs font-black text-foreground">{selectedProduct.rating}</span>
                    </div>
                    <div className="flex gap-2">
                      <button className="h-9 w-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-primary shadow-md hover:bg-primary hover:text-white transition-all">
                        <Heart className="w-4 h-4" />
                      </button>
                      <button className="h-9 w-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-primary shadow-md hover:bg-primary hover:text-white transition-all">
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Thumbnails Row */}
                {selectedProduct.images.length > 1 && (
                  <div className="flex items-center gap-3 p-4 overflow-x-auto no-scrollbar bg-white/50 backdrop-blur-sm">
                    {selectedProduct.images.map((img: string, i: number) => (
                      <button 
                        key={i} 
                        onClick={() => setActiveImageIdx(i)}
                        className={cn(
                          "relative w-16 h-16 rounded-[12px] overflow-hidden flex-shrink-0 transition-all border-2",
                          activeImageIdx === i ? "border-primary scale-110 shadow-lg" : "border-transparent opacity-60 hover:opacity-100"
                        )}
                      >
                        <Image src={img} alt="" fill className="object-cover" unoptimized />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-6 md:p-8 space-y-8">
                {/* Header Info */}
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-2">
                    <span className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-1.5 bg-primary/10 w-fit px-3 py-1 rounded-full">
                      <Tag className="w-3 h-3" />
                      {selectedProduct.category}
                    </span>
                    <DialogTitle className="text-2xl md:text-3xl font-black text-foreground leading-tight">
                      {language === 'ar' ? selectedProduct.name_ar : selectedProduct.name_en}
                    </DialogTitle>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black text-primary mb-1">
                      {selectedProduct.priceOnRequest ? t('priceOnRequest') : `${selectedProduct.price.toLocaleString()} ${t('currency')}`}
                    </p>
                    <div className="flex items-center justify-end gap-1 text-muted-foreground">
                      <Users className="w-3 h-3" />
                      <span className="text-[10px] font-bold">({selectedProduct.reviews.length} مراجعة)</span>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-3">
                  <h4 className="text-[11px] font-black uppercase tracking-widest text-muted-foreground border-b border-border/40 pb-2">وصف الوجبة</h4>
                  <DialogDescription className="text-sm md:text-base font-medium text-muted-foreground leading-relaxed">
                    {language === 'ar' ? selectedProduct.description_ar : selectedProduct.description_en}
                  </DialogDescription>
                </div>

                {/* IMMEDIATE ACTION BUTTONS - NEW PLACEMENT */}
                <div className="bg-secondary/10 p-6 rounded-[25px] border border-border/30 space-y-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-foreground">الكمية المطلوبة</span>
                    <div className="flex items-center gap-4 bg-white p-1 rounded-[12px] shadow-inner border border-border/50">
                      <button 
                        onClick={() => setModalQty(Math.max(1, modalQty - 1))}
                        className="w-10 h-10 rounded-[10px] bg-secondary/20 flex items-center justify-center text-primary active:scale-90 transition-all"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="text-lg font-black min-w-[40px] text-center">{modalQty}</span>
                      <button 
                        onClick={() => setModalQty(modalQty + 1)}
                        className="w-10 h-10 rounded-[10px] bg-primary text-white flex items-center justify-center shadow-md active:scale-90 transition-all"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button 
                      onClick={() => {
                        addToCart({ ...selectedProduct, quantity: modalQty, image: selectedProduct.images?.[0] || '' });
                        setSelectedProduct(null);
                      }}
                      variant="outline"
                      className="h-16 rounded-[15px] border-primary border-2 text-primary font-black gap-3 shadow-sm hover:bg-primary/5 transition-all text-base"
                    >
                      <ShoppingBag className="w-5 h-5" />
                      إضافة إلى السلة
                    </Button>
                    <Button 
                      onClick={() => handleOrderWhatsApp(selectedProduct, modalQty)}
                      className="h-16 rounded-[15px] bg-[#25D366] hover:bg-[#1fb355] text-white font-black gap-3 shadow-xl text-base"
                    >
                      <MessageCircle className="w-6 h-6" />
                      طلب عبر واتساب
                    </Button>
                  </div>
                </div>

                {/* Customer Reviews Section */}
                <div className="space-y-6 pt-4">
                  <h4 className="text-[11px] font-black uppercase tracking-widest text-muted-foreground border-b border-border/40 pb-2">ماذا يقول عملاؤنا</h4>
                  <div className="grid gap-4">
                    {selectedProduct.reviews.map((rev: any, i: number) => (
                      <div key={i} className="bg-white p-5 rounded-[20px] space-y-3 shadow-sm border border-border/10">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-secondary/30 flex items-center justify-center border border-border/30">
                            <Users className="w-5 h-5 text-primary/60" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-black text-foreground">{rev.name}</span>
                            <div className="flex gap-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star key={s} className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                              ))}
                            </div>
                          </div>
                        </div>
                        <p className="text-xs md:text-sm font-medium text-muted-foreground italic leading-relaxed pr-4 border-r-2 border-primary/20 py-1">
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
      className="app-card rounded-[15px] overflow-hidden flex flex-col h-full border-none ring-1 ring-border/30 cursor-pointer active:scale-95 transition-all bg-white"
    >
      <div className="relative aspect-[4/3] overflow-hidden m-2 rounded-[12px] bg-secondary/10">
        {product.images && product.images.length > 0 ? (
          <Image
            src={product.images[0]}
            alt={language === 'ar' ? product.name_ar : product.name_en}
            fill
            className="object-cover transition-transform duration-700 hover:scale-110"
            unoptimized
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
            className="h-8 rounded-[8px] bg-primary text-white shadow-md active:scale-90 transition-all hover:bg-accent text-[10px] font-black px-3 flex gap-1.5"
          >
            <Plus className="w-3 h-3" />
            <span>{language === 'ar' ? 'إضافة' : 'Add'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
