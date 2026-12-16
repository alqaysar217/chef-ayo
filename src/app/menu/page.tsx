
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { 
  ShoppingBag, Heart, Search, X, Star, Tag, Wallet, 
  MessageCircle, Plus, Minus, Users, Share2, 
  ChevronRight, ChevronLeft, Loader2 
} from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export default function MenuPage() {
  const { t, language, addToCart } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [modalQty, setModalQty] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const categories = [
    { id: 'all', name: t('all') },
    { id: 'desserts', name: t('desserts') },
    { id: 'cakes', name: t('cakes') },
    { id: 'main', name: t('mainDishes') },
    { id: 'appetizers', name: t('appetizers') },
    { id: 'salads', name: t('salads') },
    { id: 'bakery', name: t('bakery') },
  ];

  // المنيو الكاملة مع بيانات غنية لتدعم التصميم الجديد
  const products = [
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
      categoryId: 'desserts',
      category_name: t('desserts')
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
        { name: 'مريم جاسم', comment: 'ورق عنب حامض ونفس اللي أحبه بالضبط.' }
      ],
      categoryId: 'main',
      category_name: t('mainDishes')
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
      categoryId: 'salads',
      category_name: t('salads')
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
      categoryId: 'appetizers',
      category_name: t('appetizers')
    },
    {
      id: 'p5',
      name_ar: 'كيك دائري بالسمسم والحبة السوداء',
      name_en: 'Sesame & Black Seed Ring Cake',
      description_ar: 'كيك دائري منزلي مزين بالسمسم والحبة السوداء.',
      description_en: 'A homemade ring-shaped savory-style cake.',
      price: 8500,
      priceOnRequest: false,
      images: ['/dept-6.png', '/dept-7.png'],
      rating: 4.8,
      reviews: [
        { name: 'علي حسن', comment: 'كيكة خفيفة ومناسبة للشاي.' }
      ],
      categoryId: 'bakery',
      category_name: t('bakery')
    },
    {
      id: 'p6',
      name_ar: 'ورق عنب',
      name_en: 'Stuffed Grape Leaves',
      description_ar: 'ورق عنب محشي يقدم في صينية بتقديم منزلي مميز.',
      description_en: 'Homemade stuffed grape leaves, beautifully arranged.',
      price: 10000,
      priceOnRequest: false,
      images: ['/dept-2.png', '/dept-1.png'],
      rating: 4.9,
      reviews: [
        { name: 'ليلى هادي', comment: 'التقديم جداً راقي والطعم أروع.' }
      ],
      categoryId: 'main',
      category_name: t('mainDishes')
    },
    {
      id: 'p7',
      name_ar: 'أرز أحمر مع الدجاج',
      name_en: 'Spiced Red Rice with Chicken',
      description_ar: 'طبق من الأرز الأحمر المتبل مع الدجاج المحمر وتقديم مميز.',
      description_en: 'Flavorful spiced red rice served with roasted chicken.',
      price: 13000,
      priceOnRequest: false,
      images: ['/dept-7.png', '/dept-5.png'],
      rating: 4.7,
      reviews: [
        { name: 'حسين جواد', comment: 'أطيب رز أحمر ذقته، الدجاج تتبيلته خرافية.' }
      ],
      categoryId: 'main',
      category_name: t('mainDishes')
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

  return (
    <div className="w-full max-w-7xl mx-auto pb-10">
      <div className="px-4 pt-10 md:pt-16 pb-10 text-center space-y-4">
        <h1 className="text-3xl md:text-5xl font-black text-foreground">{t('navMenu')}</h1>
        <p className="text-muted-foreground text-sm md:text-lg max-w-2xl mx-auto font-medium">
          {language === 'ar' ? 'تصفحي قائمتنا الغنية بالأصناف المنزلية المحضرة طازجة يومياً لأجلك.' : 'Explore our rich menu of homemade dishes prepared fresh daily just for you.'}
        </p>
      </div>

      <div className="sticky top-16 z-40 bg-background/95 backdrop-blur-md px-4 py-5 border-b border-border/40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center gap-6">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  "flex-shrink-0 px-5 py-2.5 rounded-[12px] border transition-all font-black text-[11px] uppercase tracking-widest",
                  selectedCategory === cat.id
                    ? "bg-primary border-primary text-white shadow-md"
                    : "bg-white border-border text-foreground/50 hover:border-primary/50"
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="relative md:ml-auto w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder={language === 'ar' ? 'ابحثي عن أكلتك المفضلة...' : 'Search for a dish...'}
              className="w-full h-12 pl-12 pr-5 rounded-[12px] bg-white border border-border focus:ring-4 focus:ring-primary/5 transition-all text-sm font-bold"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="px-4 mt-12">
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
            {filteredProducts.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onClick={() => openProduct(product)}
              />
            ))}
          </div>
        ) : (
          <div className="py-32 text-center space-y-4 opacity-40">
            <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto text-3xl">🔍</div>
            <h3 className="text-lg font-black">{language === 'ar' ? 'لا توجد نتائج مطابقة' : 'No matching results'}</h3>
          </div>
        )}
      </div>

      {/* نافذة التفاصيل الموحدة */}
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
                      {selectedProduct.category_name}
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

                <div className="bg-secondary/5 p-3 rounded-xl border border-border/20 shadow-sm space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center bg-white p-0.5 rounded-lg border border-border/40 shadow-sm shrink-0">
                      <button onClick={() => setModalQty(Math.max(1, modalQty - 1))} className="w-9 h-9 rounded-md bg-secondary/10 flex items-center justify-center text-primary active:scale-90 transition-all">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-sm font-black min-w-[32px] text-center">{modalQty}</span>
                      <button onClick={() => setModalQty(modalQty + 1)} className="w-9 h-9 rounded-md bg-primary text-white flex items-center justify-center shadow-md active:scale-90 transition-all">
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
                  </div>
                  <Button 
                    onClick={() => handleOrderWhatsApp(selectedProduct, modalQty)} 
                    className="w-full h-12 rounded-lg bg-[#25D366] hover:bg-[#1fb355] text-white font-black gap-2 text-sm shadow-md"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span>اطلب الآن عبر واتساب</span>
                  </Button>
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
          <span className="text-[8px] font-black uppercase tracking-widest text-primary/70">
            {product.category_name}
          </span>
        </div>
        <h3 className="text-xs font-black text-foreground leading-tight line-clamp-1">
          {language === 'ar' ? product.name_ar : product.name_en}
        </h3>
        <div className="mt-auto pt-2 flex items-center justify-between gap-1">
          <div className="flex items-center gap-1 min-w-0">
            <Wallet className="w-2.5 h-2.5 text-primary shrink-0" />
            <span className="text-[10px] font-black text-foreground truncate">
              {product.priceOnRequest ? t('priceOnRequest') : `${product.price.toLocaleString()} ${t('currency')}`}
            </span>
          </div>
          <Button 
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
