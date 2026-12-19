
'use client';

import React, { useState, useMemo, useEffect, useRef, Suspense } from 'react';
import { useApp } from '@/context/AppContext';
import { Search, Loader2, Filter } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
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

function MenuContent() {
  const { t, language, isFavorite, toggleFavorite } = useApp();
  const firestore = useFirestore();
  const searchParams = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchParams.get('focus') === 'true') {
      searchInputRef.current?.focus();
    }
    const catFromUrl = searchParams.get('category');
    if (catFromUrl) setSelectedCategory(catFromUrl);
  }, [searchParams]);

  const categoriesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'categories');
  }, [firestore]);
  const { data: dbCategories } = useCollection(categoriesQuery);
  
  const categories = useMemo(() => {
    const list = [{ id: 'all', name_ar: 'الكل', name_en: 'All' }];
    if (dbCategories) {
      const activeCats = dbCategories
        .filter(c => c.active && !c.isDeleted)
        .sort((a, b) => (a.order || 0) - (b.order || 0));
      return [...list, ...activeCats];
    }
    return list;
  }, [dbCategories]);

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

  const filteredProducts = useMemo(() => {
    if (!productsData) return [];
    return productsData
      .filter(p => {
        if (p.isDeleted || !p.available) return false;
        const matchesCategory = selectedCategory === 'all' || p.categoryId === selectedCategory;
        const productName = (language === 'ar' ? p.name_ar : p.name_en || '').toLowerCase();
        const matchesSearch = productName.includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [selectedCategory, searchQuery, language, productsData]);

  const productReviews = useMemo(() => {
    if (!selectedProduct || !allReviews) return [];
    return allReviews.filter(r => r.productId === selectedProduct.id && r.approved && !r.isDeleted);
  }, [selectedProduct, allReviews]);

  const openProduct = (product: any) => {
    const cat = categories.find(c => c.id === product.categoryId);
    const catName = cat
      ? (language === 'ar' ? (cat as any).name_ar : (cat as any).name_en)
      : (language === 'ar' ? 'بدون قسم' : 'Uncategorized');

    const rawImages = [
      product.image,
      ...(Array.isArray(product.images) ? product.images : []),
      ...(Array.isArray(product.gallery) ? product.gallery : []),
    ].filter((img: any) => typeof img === 'string' && img.trim().length > 0);

    const uniqueImages = Array.from(new Set(rawImages));

    setSelectedProduct({
      ...product,
      category_name: catName,
      images: uniqueImages,
    });
  };

  const GeometricBackground = () => (
    <div className="absolute inset-0 pointer-events-none opacity-[0.06] z-0 overflow-hidden">
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="thin-line-pattern-menu" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M40 0 L80 80 L0 80 Z" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-primary" />
            <path d="M20 20 L60 20 L40 60 Z" stroke="currentColor" strokeWidth="0.4" fill="none" className="text-primary" />
            <circle cx="40" cy="40" r="30" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-accent" />
            <circle cx="40" cy="40" r="10" stroke="currentColor" strokeWidth="0.3" fill="none" className="text-accent" />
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
            {language === 'ar' ? 'أطباقنا.. حكاية حب في كل لقمة' : 'Our dishes.. a love story in every bite'}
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

          <Select onValueChange={(val) => setSelectedCategory(val)} value={selectedCategory}>
            <SelectTrigger className="w-32 h-11 rounded-md border-border bg-white text-[10px] font-black uppercase tracking-tighter">
              <div className="flex items-center gap-2">
                <Filter className="w-3 h-3 text-primary" />
                <SelectValue placeholder={t('all')} />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-md">
              {categories.map((cat: any) => (
                <SelectItem key={cat.id} value={cat.id} className="text-[11px] font-bold">
                  {language === 'ar' ? cat.name_ar : cat.name_en}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="mt-2 pb-20">
          {productsLoading ? (
            <div className="py-20 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary/40" /></div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
              {filteredProducts.map((product) => {
                const cat = categories.find(c => c.id === product.categoryId);
                const catName = cat ? (language === 'ar' ? (cat as any).name_ar : (cat as any).name_en) : '';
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
            <div className="py-20 text-center opacity-40">
              <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-7 h-7 text-muted-foreground" />
              </div>
              <h3 className="text-xs font-black">{language === 'ar' ? 'لا توجد نتائج' : 'No results'}</h3>
            </div>
          )}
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

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>}>
      <MenuContent />
    </Suspense>
  );
}
