'use client';

import React, { useState, useMemo, useEffect, useRef, Suspense } from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { 
  ShoppingBag, Heart, Search, Star, Tag, Wallet, 
  MessageCircle, Plus, Minus, Users, Share2, 
  ChevronRight, ChevronLeft, Loader2, Filter 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

function MenuContent() {
  const { t, language, addToCart, toggleFavorite, isFavorite } = useApp();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [modalQty, setModalQty] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchParams.get('focus') === 'true') {
      searchInputRef.current?.focus();
    }
  }, [searchParams]);

  const categories = [
    { id: 'all', name: t('all') },
    { id: 'desserts', name: t('desserts') },
    { id: 'cakes', name: t('cakes') },
    { id: 'main', name: t('mainDishes') },
    { id: 'appetizers', name: t('appetizers') },
    { id: 'salads', name: t('salads') },
    { id: 'bakery', name: t('bakery') },
  ];

  const products = [
    {
      id: 'p1',
      name_ar: 'كيك الشوكولاته',
      name_en: 'Chocolate Cake',
      description_ar: 'كيكة الشوكولاتة الغنية والمحضرة منزلياً بكل حب، مغطاة بطبقة كريمية فاخرة.',
      description_en: 'Rich homemade chocolate cake made with love, covered in a premium creamy layer.',
      price: 15000,
      priceOnRequest: false,
      images: ['/dept-1.png', '/dept-2.png', '/dept-5.png'],
      rating: 4.8,
      reviews: [
        { name: 'فاطمة الزهراء', comment: 'الطعم خيالي والتغليف يجنن، شكراً شيف آية!' },
        { name: 'زينب علي', comment: 'أفضل كيكة جربتها، خفيفة جداً ولذيذة.' }
      ],
      categoryId: 'cakes',
      category_name: t('cakes')
    },
    {
      id: 'p2',
      name_ar: 'ورق عنب',
      name_en: 'Stuffed Grape Leaves',
      description_ar: 'ورق عنب حامض حلو بخلطة مميزة وتقديم منزلي راقي، يذوب في الفم.',
      description_en: 'Sweet and sour stuffed grape leaves with a special mix and elegant home presentation.',
      price: 10000,
      priceOnRequest: false,
      images: ['/dept-2.png', '/dept-7.png', '/dept-1.png'],
      rating: 4.9,
      reviews: [
        { name: 'مريم جاسم', comment: 'ورق عنب حامض ونفس اللي أحبه بالضبط.' }
      ],
      categoryId: 'main',
      category_name: t('mainDishes')
    },
    {
      id: 'p3',
      name_ar: 'فتة ورق عنب',
      name_en: 'Grape Leaves Fatteh',
      description_ar: 'فتة ورق العنب اللذيذة مع الصوص الخاص والرمان والخبز المقرمش واللبن.',
      description_en: 'Delicious grape leaves fatteh with special sauce, pomegranate, and crispy bread.',
      price: 8500,
      priceOnRequest: false,
      images: ['/dept-3.png', '/dept-4.png'],
      rating: 4.7,
      reviews: [
        { name: 'سارة خالد', comment: 'منعشة جداً والرمان يضيف نكهة رهيبة.' }
      ],
      categoryId: 'appetizers',
      category_name: t('appetizers')
    },
    {
      id: 'p4',
      name_ar: 'مندي',
      name_en: 'Mandi',
      description_ar: 'طبق المندي التقليدي المطهو بعناية مع الأرز المتبل واللحم أو الدجاج المحمر.',
      description_en: 'Traditional Mandi dish carefully cooked with seasoned rice and roasted chicken.',
      price: 13000,
      priceOnRequest: false,
      images: ['/dept-4.png', '/dept-6.png'],
      rating: 4.6,
      reviews: [
        { name: 'نور الهدى', comment: 'مناسبة جداً للعزائم والتقديم مرتب.' }
      ],
      categoryId: 'main',
      category_name: t('mainDishes')
    },
    {
      id: 'p5',
      name_ar: 'سلطة',
      name_en: 'Fresh Salad',
      description_ar: 'تشكيلة من الخضروات الطازجة المختارة بعناية مع تتبيلة شيف آية الخاصة.',
      description_en: 'A variety of carefully selected fresh vegetables with Chef Ayo\'s special dressing.',
      price: 5000,
      priceOnRequest: false,
      images: ['/dept-5.png', '/dept-7.png'],
      rating: 4.8,
      reviews: [
        { name: 'علي حسن', comment: 'سلطة خفيفة ومنعشة جداً.' }
      ],
      categoryId: 'salads',
      category_name: t('salads')
    },
    {
      id: 'p6',
      name_ar: 'خلية نحل',
      name_en: 'Honeycomb Bread',
      description_ar: 'خلية نحل هشة جداً ومحشوة بالجبن الفاخر مع لمسة من العسل والحبة السوداء.',
      description_en: 'Very soft honeycomb bread stuffed with premium cheese with a touch of honey.',
      price: 7000,
      priceOnRequest: false,
      images: ['/dept-6.png', '/dept-1.png'],
      rating: 4.9,
      reviews: [
        { name: 'ليلى هادي', comment: 'التقديم جداً راقي والطعم أروع.' }
      ],
      categoryId: 'bakery',
      category_name: t('bakery')
    },
    {
      id: 'p7',
      name_ar: 'طرشي',
      name_en: 'Pickles',
      description_ar: 'طرشي منزلي بخلطة بهارات عراقية أصيلة، يضيف نكهة مميزة لأي مائدة.',
      description_en: 'Homemade pickles with authentic Iraqi spice mix, perfect for any table.',
      price: 3500,
      priceOnRequest: false,
      images: ['/dept-7.png', '/dept-5.png'],
      rating: 4.7,
      reviews: [
        { name: 'حسين جواد', comment: 'أطيب طرشي ذقته، حموضته ممتازة.' }
      ],
      categoryId: 'appetizers',
      category_name: t('appetizers')
    }
  ];

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesCategory = selectedCategory === 'all' || p.categoryId === selectedCategory;
      const productName = (language === 'ar' ? p.name_ar : p.name_en).toLowerCase();
      const matchesSearch = productName.includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery, language]);

  const openProduct = (product: any) => {
    setSelectedProduct(product);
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
    const isNowFavorite = !isFavorite(product.id);
    toast({
      title: isNowFavorite ? (language === 'ar' ? 'تم الحفظ في المفضلة ✨' : 'Saved to favorites ✨') : (language === 'ar' ? 'تمت الإزالة من المفضلة' : 'Removed from favorites'),
      description: isNowFavorite ? (language === 'ar' ? `أصبح ${product.name_ar} ضمن أطباقك المختارة.` : `${product.name_en} is now in your picks.`) : undefined,
    });
  };

  const handleAddToCartModal = () => {
    addToCart({ ...selectedProduct, quantity: modalQty, image: selectedProduct.images?.[0] || '' });
    toast({
      title: language === 'ar' ? 'تمت الإضافة للسلة 🛍️' : 'Added to cart 🛍️',
      description: language === 'ar' ? `تمت إضافة ${modalQty} من ${selectedProduct.name_ar} بنجاح.` : `${modalQty} of ${selectedProduct.name_en} added successfully.`,
    });
  };

  const GeometricBackground = () => (
    <div className="absolute inset-0 pointer-events-none opacity-[0.06] z-0 overflow-hidden">
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="thin-line-pattern-menu" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
            {/* Thin Triangles */}
            <path d="M40 0 L80 80 L0 80 Z" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-primary" />
            <path d="M20 20 L60 20 L40 60 Z" stroke="currentColor" strokeWidth="0.4" fill="none" className="text-primary" />
            
            {/* Thin Circles */}
            <circle cx="40" cy="40" r="30" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-accent" />
            <circle cx="40" cy="40" r="10" stroke="currentColor" strokeWidth="0.3" fill="none" className="text-accent" />
            
            {/* Intersecting Thin Lines */}
            <path d="M0 0 L80 80 M80 0 L0 80" stroke="currentColor" strokeWidth="0.2" fill="none" className="text-muted-foreground" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#thin-line-pattern-menu)" />
      </svg>
    </div>
  );

  return (
    <div className="relative w-full min-h-screen bg-background overflow-hidden pb-12">
      <GeometricBackground />
      
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4">
        <div className="py-4 text-center border-b border-border/30">
          <h1 className="text-lg md:text-xl font-black text-foreground tracking-tight">
            {language === 'ar' ? 'أطباقنا.. حكاية حب في كل لقمة 😋🤍' : 'Our dishes.. a love story in every bite'}
          </h1>
        </div>

        <div className="sticky top-16 z-40 bg-background/95 backdrop-blur-md py-4 flex items-center gap-2">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder={language === 'ar' ? 'ابحثي هنا...' : 'Search...'}
              className="w-full h-11 pl-10 pr-4 rounded-md bg-white border border-border focus:ring-2 focus:ring-primary/20 transition-all text-xs font-bold"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <Select onValueChange={(val) => setSelectedCategory(val)} defaultValue="all">
            <SelectTrigger className="w-32 h-11 rounded-md border-border bg-white text-[10px] font-black uppercase tracking-tighter">
              <div className="flex items-center gap-2">
                <Filter className="w-3 h-3 text-primary" />
                <SelectValue placeholder={t('all')} />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-md">
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id} className="text-[11px] font-bold">
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="mt-2 pb-20">
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
              {filteredProducts.map((product) => (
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
          ) : (
            <div className="py-20 text-center opacity-30">
              <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto text-2xl mb-4">🔍</div>
              <h3 className="text-xs font-black">{language === 'ar' ? 'لا توجد نتائج' : 'No results'}</h3>
            </div>
          )}
        </div>
      </div>

      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        <DialogContent className="max-w-[95vw] md:max-w-2xl rounded-md p-0 overflow-hidden border-none bg-background max-h-[92vh] flex flex-col">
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
                    <button 
                      onClick={() => handleToggleFavorite(selectedProduct)}
                      className={cn(
                        "h-8 w-8 rounded-full backdrop-blur-md flex items-center justify-center shadow-sm active:scale-90 transition-all border border-border/20",
                        isFavorite(selectedProduct.id) ? "bg-primary text-white" : "bg-white/90 text-primary"
                      )}
                    >
                      <Heart className={cn("w-3.5 h-3.5", isFavorite(selectedProduct.id) && "fill-current")} />
                    </button>
                    <button className="h-8 w-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-primary shadow-sm active:scale-90 transition-all border border-border/20">
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {selectedProduct.images.length > 1 && (
                  <div className="flex items-center gap-2 p-3 overflow-x-auto no-scrollbar bg-white/50 backdrop-blur-sm">
                    {selectedProduct.images.map((img: string, i: number) => (
                      <button 
                        key={i} 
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
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-black text-primary uppercase tracking-widest flex items-center gap-1 bg-primary/5 w-fit px-2 py-0.5 rounded-md">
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
                        <span className="text-[9px] font-black text-amber-700">{selectedProduct.rating}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-[9px] font-black uppercase tracking-widest text-muted-foreground border-b border-border/20 pb-1.5">وصف الوجبة</h4>
                  <DialogDescription className="text-xs md:text-sm font-medium text-muted-foreground leading-relaxed">
                    {language === 'ar' ? selectedProduct.description_ar : selectedProduct.description_en}
                  </DialogDescription>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center bg-white p-0.5 rounded-md border border-border/40 shadow-sm">
                      <button onClick={() => setModalQty(Math.max(1, modalQty - 1))} className="w-8 h-8 rounded-md bg-secondary/10 flex items-center justify-center text-primary active:scale-90 transition-all">
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-black min-w-[28px] text-center">{modalQty}</span>
                      <button onClick={() => setModalQty(modalQty + 1)} className="w-8 h-8 rounded-md bg-primary text-white flex items-center justify-center shadow-md active:scale-90 transition-all">
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <Button 
                      onClick={handleAddToCartModal} 
                      variant="outline" 
                      className="flex-1 h-9 rounded-md border-primary border-2 text-primary font-black gap-1 px-2 text-[10px] min-w-0"
                    >
                      <ShoppingBag className="w-3 h-3" />
                      <span className="truncate">إضافة للسلة</span>
                    </Button>
                  </div>
                  <Button 
                    onClick={() => handleOrderWhatsApp(selectedProduct, modalQty)} 
                    className="w-full h-11 rounded-md bg-[#25D366] hover:bg-[#1fb355] text-white font-black gap-2 text-xs shadow-md"
                  >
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

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({ ...product, quantity: 1, image: product.images?.[0] || '' });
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
        {product.images && product.images.length > 0 ? (
          <img
            src={product.images[0]}
            alt={language === 'ar' ? product.name_ar : product.name_en}
            className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingBag className="w-5 h-5 text-muted-foreground opacity-20" />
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
      
      <div className="px-2.5 pt-0 pb-2.5 flex flex-col flex-grow">
        <div className="flex items-center gap-1 mb-0.5">
          <Tag className="w-2 h-2 text-primary/70" />
          <span className="text-[8px] font-black uppercase tracking-widest text-primary/70">
            {product.category_name}
          </span>
        </div>
        <h3 className="text-[11px] font-black text-foreground leading-tight line-clamp-1">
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
            onClick={handleAddToCart}
            className="h-7 rounded-md bg-primary text-white shadow-sm active:scale-90 transition-all hover:bg-accent text-[8px] font-black px-1.5 flex gap-1 shrink-0"
          >
            <ShoppingBag className="h-3 w-3" />
            <span>{language === 'ar' ? 'إضافة' : 'Add'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>}>
      <MenuContent />
    </Suspense>
  );
}
