'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { 
  Heart, ShoppingBag, Search, Tag, Wallet, 
  ArrowRight, ArrowLeft, Filter, MessageCircle,
  Plus, Minus, Star, Share2, Quote, X
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

export default function FavoritesPage() {
  const { t, language, favorites, toggleFavorite, isFavorite, addToCart } = useApp();
  const { toast } = useToast();
  const firestore = useFirestore();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [modalQty, setModalQty] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const categoriesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'categories');
  }, [firestore]);
  const { data: dbCategories } = useCollection(categoriesQuery);

  const categories = useMemo(() => {
    const list = [{ id: 'all', name: t('all') }];
    if (dbCategories) {
      const activeCats = dbCategories
        .filter(c => c.active && !c.isDeleted)
        .map(c => ({ id: c.id, name: language === 'ar' ? c.name_ar : c.name_en }));
      return [...list, ...activeCats];
    }
    return list;
  }, [dbCategories, language, t]);

  const reviewsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'reviews');
  }, [firestore]);
  const { data: allReviews } = useCollection(reviewsQuery);

  const filteredFavorites = useMemo(() => {
    return favorites.filter(p => {
      const matchesCategory = selectedCategory === 'all' || p.categoryId === selectedCategory;
      const productName = (language === 'ar' ? p.name_ar : p.name_en).toLowerCase();
      const matchesSearch = productName.includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [favorites, selectedCategory, searchQuery, language]);

  const openProduct = (product: any) => {
    const catName = categories.find(c => c.id === product.categoryId)?.name || 'بدون قسم';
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

  const productReviews = useMemo(() => {
    if (!selectedProduct || !allReviews) return [];
    return allReviews.filter(r => r.productId === selectedProduct.id && r.approved && !r.isDeleted);
  }, [selectedProduct, allReviews]);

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
    });
  };

  const handleAddToCartModal = () => {
    addToCart({ ...selectedProduct, quantity: modalQty, image: selectedProduct.images?.[0] || '' });
    toast({ title: language === 'ar' ? 'تمت الإضافة للسلة 🛍️' : 'Added to cart 🛍️' });
  };

  const GeometricBackground = () => (
    <div className="absolute inset-0 pointer-events-none opacity-[0.06] z-0 overflow-hidden">
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="thin-line-pattern-fav" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M40 0 L80 80 L0 80 Z" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-primary" />
            <path d="M20 20 L60 20 L40 60 Z" stroke="currentColor" strokeWidth="0.4" fill="none" className="text-primary" />
            <circle cx="40" cy="40" r="30" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-accent" />
            <circle cx="40" cy="40" r="10" stroke="currentColor" strokeWidth="0.3" fill="none" className="text-accent" />
            <path d="M0 0 L80 80 M80 0 L0 80" stroke="currentColor" strokeWidth="0.2" fill="none" className="text-muted-foreground" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#thin-line-pattern-fav)" />
      </svg>
    </div>
  );

  if (!mounted) return null;

  if (favorites.length === 0) {
    return (
      <div className="relative flex flex-col items-center justify-center min-h-[calc(100vh-64px)] bg-background overflow-hidden p-6">
        <GeometricBackground />
        <div className="relative z-10 w-full max-w-sm flex flex-col items-center text-center space-y-10 animate-in fade-in zoom-in duration-1000">
          <div className="relative">
            <div className="w-32 h-32 bg-primary/5 rounded-[40px] flex items-center justify-center rotate-3 border border-primary/10 shadow-inner">
              <Heart className="w-14 h-14 text-primary/40 animate-pulse" />
            </div>
          </div>
          <div className="space-y-3">
            <h1 className="text-2xl font-black text-primary tracking-tight">{t('navFavorites')}</h1>
            <div className="h-1 w-10 bg-primary/20 mx-auto rounded-full" />
            <p className="text-muted-foreground text-[11px] font-bold uppercase tracking-[0.2em] max-w-[240px] leading-relaxed">{t('favoritesEmpty')}</p>
          </div>
          <Link href="/menu" className="w-full">
            <Button size="lg" className="w-full rounded-xl bg-primary hover:bg-accent text-white h-14 font-black px-10 shadow-xl shadow-primary/20 active:scale-95 transition-all group gap-3">
              <span>{language === 'ar' ? 'اكتشاف أطباقنا الشهية' : 'Explore Our Menu'}</span>
              <ArrowLeft className={cn("w-4 h-4 transition-transform group-hover:-translate-x-1", language === 'en' && "rotate-180")} />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full min-h-screen bg-background overflow-hidden pb-12">
      <GeometricBackground />
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4">
        <div className="py-6 text-center border-b border-border/30 relative">
          <h1 className="text-lg md:text-xl font-black text-foreground tracking-tight px-10">
            {language === 'ar' ? 'أطباقكِ المفضلة.. منتقاة بكل حب' : 'Your favorite dishes.. selected with love'}
          </h1>
        </div>
        <div className="sticky top-16 z-40 bg-background/95 backdrop-blur-md py-4 flex items-center gap-2">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder={language === 'ar' ? 'ابحثي في مفضلتك...' : 'Search favorites...'}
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
                <SelectItem key={cat.id} value={cat.id} className="text-[11px] font-bold">{cat.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="mt-2 pb-20">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
            {filteredFavorites.map((product) => {
              const catName = categories.find(c => c.id === product.categoryId)?.name || '';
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
        </div>
      </div>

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
                    <button type="button" className="absolute top-4 right-4 z-20 h-8 w-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-foreground hover:text-primary shadow-sm active:scale-90 transition-all border border-border/20">
                      <X className="w-4 h-4" />
                    </button>
                  </DialogClose>
                  <div className="absolute top-4 left-4 flex items-center gap-2 z-20">
                    <button type="button" onClick={() => handleToggleFavorite(selectedProduct)} className={cn("h-8 w-8 rounded-full backdrop-blur-md flex items-center justify-center shadow-sm active:scale-90 transition-all border border-border/20", isFavorite(selectedProduct.id) ? "bg-primary text-white" : "bg-white/90 text-primary")}>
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
                      <button key={i} type="button" onClick={() => setActiveImageIdx(i)} className={cn("relative w-14 h-14 rounded-md overflow-hidden flex-shrink-0 transition-all border-2", activeImageIdx === i ? "border-primary scale-105 shadow-md" : "border-transparent opacity-60 hover:opacity-100")}>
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
                    <DialogTitle className="text-lg md:text-2xl font-black text-foreground leading-tight">{language === 'ar' ? selectedProduct.name_ar : selectedProduct.name_en}</DialogTitle>
                  </div>
                  <div className="text-right">
                    <p className="text-lg md:text-xl font-black text-primary mb-1">{selectedProduct.priceOnRequest ? t('priceOnRequest') : `${selectedProduct.price.toLocaleString()} ${t('currency')}`}</p>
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
                  <DialogDescription className="text-xs md:text-sm font-medium text-muted-foreground leading-relaxed text-right">{language === 'ar' ? selectedProduct.description_ar : selectedProduct.description_en}</DialogDescription>
                </div>
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center bg-white p-0.5 rounded-md border border-border/40 shadow-sm shrink-0">
                      <button type="button" onClick={() => setModalQty(Math.max(1, modalQty - 1))} className="w-8 h-8 rounded-md bg-secondary/10 flex items-center justify-center text-primary active:scale-90 transition-all"><Minus className="w-3 h-3" /></button>
                      <span className="text-xs font-black min-w-[28px] text-center">{modalQty}</span>
                      <button type="button" onClick={() => setModalQty(modalQty + 1)} className="w-8 h-8 rounded-md bg-primary text-white flex items-center justify-center shadow-md active:scale-90 transition-all"><Plus className="w-3 h-3" /></button>
                    </div>
                    <Button type="button" onClick={handleAddToCartModal} variant="outline" className="flex-1 h-9 rounded-md border-primary border-2 text-primary font-black gap-1 px-2 text-[10px] min-w-0"><ShoppingBag className="w-3 h-3" /><span className="truncate">إضافة للسلة</span></Button>
                  </div>
                  <Button type="button" onClick={() => handleOrderWhatsApp(selectedProduct, modalQty)} className="w-full h-11 rounded-md bg-[#25D366] hover:bg-[#1fb355] text-white font-black gap-2 text-xs shadow-md"><MessageCircle className="w-4 h-4" /><span>اطلب الآن عبر واتساب</span></Button>
                </div>
                {productReviews.length > 0 && (
                  <div className="pt-4 border-t border-border/20 space-y-4 text-right">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center justify-end gap-2">آراء العميلات عن هذا المنتج <Quote className="w-3 h-3" /></h4>
                    <div className="space-y-3">
                      {productReviews.map((review: any) => (
                        <div key={review.id} className="bg-secondary/5 p-3 rounded-lg border border-border/10 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex gap-0.5">{[...Array(5)].map((_, i) => (<Star key={i} className={cn("w-2 h-2", i < (review.rating || 5) ? "fill-amber-400 text-amber-400" : "text-border")} />))}</div>
                            <div className="flex items-center gap-2"><span className="text-[10px] font-black text-foreground">{review.userName || 'عميلة'}</span><div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-black text-primary">{(review.userName || 'ع').charAt(0)}</div></div>
                          </div>
                          <p className="text-[10px] font-bold text-muted-foreground leading-relaxed">"{review.comment}"</p>
                        </div>
                      ))}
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
    toast({ title: <span><ShoppingBag className="w-3.5 h-3.5 text-primary inline mr-1" /> {language === 'ar' ? 'تمت الإضافة' : 'Added'}</span> });
  };
  return (
    <div onClick={onClick} className="app-card rounded-md overflow-hidden flex flex-col h-full border-none ring-1 ring-border/30 cursor-pointer active:scale-95 transition-all bg-white">
      <div className="relative aspect-[4/3] overflow-hidden m-1.5 rounded-sm bg-transparent">
        {coverImage ? (<img src={coverImage} alt={product.name_ar} className="w-full h-full object-contain transition-transform duration-700 hover:scale-110" />) : (<div className="w-full h-full flex items-center justify-center text-muted-foreground/20"><ShoppingBag className="w-6 h-6" /></div>)}
        <button type="button" onClick={onFavToggle} className={cn("absolute top-1.5 right-1.5 h-6 w-6 rounded-full backdrop-blur-sm flex items-center justify-center shadow-sm active:scale-90 transition-all border border-border/10", isFav ? "bg-primary text-white" : "bg-white/90 text-primary")}><Heart className={cn("w-3 h-3", isFav && "fill-current")} /></button>
      </div>
      <div className="px-3 pt-0.5 pb-3 flex flex-col flex-grow">
        <div className="flex items-center gap-1 mb-0.5"><Tag className="w-2 h-2 text-primary/70" /><span className="text-[8px] font-black uppercase tracking-widest text-primary/70">{categoryName}</span></div>
        <h3 className="text-[11px] font-black text-foreground leading-tight line-clamp-1 mb-1">{language === 'ar' ? product.name_ar : product.name_en}</h3>
        <div className="mt-auto pt-2 flex items-center justify-between gap-1">
          <div className="flex items-center gap-1 min-w-0"><Wallet className="w-2.5 h-2.5 text-primary shrink-0" /><span className="text-[9px] font-black text-foreground truncate">{product.priceOnRequest ? t('priceOnRequest') : `${product.price.toLocaleString()} ${t('currency')}`}</span></div>
          <Button type="button" onClick={handleAddToCart} className="h-7 rounded-md bg-primary text-white shadow-sm active:scale-90 transition-all hover:bg-accent text-[9px] font-black px-2 flex gap-1 shrink-0"><ShoppingBag className="h-3 w-3" /><span>{language === 'ar' ? 'إضافة' : 'Add'}</span></Button>
        </div>
      </div>
    </div>
  );
}