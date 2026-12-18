'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Search, Filter, Heart, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { ProductCard } from '@/components/product/product-card';
import { ProductDetailsModal } from '@/components/product/product-details-modal';
import { Button } from '@/components/ui/button';

export default function FavoritesPage() {
  const { t, language, favorites, toggleFavorite, isFavorite } = useApp();
  const firestore = useFirestore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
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
    const cat = categories.find(c => c.id === product.categoryId);
    const catName = cat ? cat.name : (language === 'ar' ? 'بدون قسم' : 'Uncategorized');
    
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
                    toggleFavorite(product);
                  }}
                  categoryName={catName}
                />
              );
            })}
          </div>
        </div>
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
