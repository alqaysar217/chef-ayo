
'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { ShoppingBag, Heart, Search, X } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';

export default function MenuPage() {
  const { t, language, addToCart } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'all', name: t('all'), icon: '🍴' },
    { id: 'desserts', name: t('desserts'), icon: '🍰' },
    { id: 'cakes', name: t('cakes'), icon: '🎂' },
    { id: 'main', name: t('mainDishes'), icon: '🥘' },
    { id: 'appetizers', name: t('appetizers'), icon: '🥟' },
    { id: 'salads', name: t('salads'), icon: '🥗' },
    { id: 'bakery', name: t('bakery'), icon: '🍞' },
  ];

  const products = [
    {
      id: 'p1',
      name_ar: 'دونات ملونة',
      name_en: 'Colorful Decorated Donuts',
      description_ar: 'دونات بتغطيات وردية وبيضاء وبنفسجية، مزينة بحبيبات ملونة ومغلفة بشكل أنيق.',
      description_en: 'Beautifully decorated donuts with pastel pink, white, and purple coatings.',
      priceOnRequest: true,
      image: PlaceHolderImages.find(img => img.id === 'donuts')?.imageUrl,
      categoryId: 'desserts',
      category_name: t('desserts')
    },
    {
      id: 'p2',
      name_ar: 'ميكس ورق عنب ومحشي بصل',
      name_en: 'Stuffed Grape Leaves & Onion Mix',
      description_ar: 'تشكيلة من ورق العنب المحشي والبصل المحشي، مقدمة بطريقة شهية وأنيقة.',
      description_en: 'A delicious combination of stuffed grape leaves and stuffed onions.',
      priceOnRequest: true,
      image: PlaceHolderImages.find(img => img.id === 'grape-leaves-mix')?.imageUrl,
      categoryId: 'main',
      category_name: t('mainDishes')
    },
    {
      id: 'p3',
      name_ar: 'سلطة خضراء بالرمان والليمون',
      name_en: 'Fresh Pomegranate & Herb Salad',
      description_ar: 'سلطة خضراء طازجة بالأعشاب والخضروات مع حبات الرمان والليمون.',
      description_en: 'A refreshing blend of fresh herbs and vegetables.',
      priceOnRequest: true,
      image: PlaceHolderImages.find(img => img.id === 'salad')?.imageUrl,
      categoryId: 'salads',
      category_name: t('salads')
    },
    {
      id: 'p4',
      name_ar: 'لفائف محشية مخبوزة',
      name_en: 'Baked Stuffed Rolls',
      description_ar: 'لفائف ذهبية محشية ومخبوزة، تقدم في صينية مناسبة للمشاركة.',
      description_en: 'Golden baked stuffed rolls, beautifully arranged.',
      priceOnRequest: true,
      image: PlaceHolderImages.find(img => img.id === 'rolls')?.imageUrl,
      categoryId: 'appetizers',
      category_name: t('appetizers')
    },
    {
      id: 'p5',
      name_ar: 'كيك دائري بالسمسم والحبة السوداء',
      name_en: 'Sesame & Black Seed Ring Cake',
      description_ar: 'كيك دائري منزلي مزين بالسمسم والحبة السوداء.',
      description_en: 'A homemade ring-shaped savory-style cake.',
      priceOnRequest: true,
      image: PlaceHolderImages.find(img => img.id === 'ring-cake')?.imageUrl,
      categoryId: 'bakery',
      category_name: t('bakery')
    },
    {
      id: 'p6',
      name_ar: 'ورق عنب',
      name_en: 'Stuffed Grape Leaves',
      description_ar: 'ورق عنب محشي يقدم في صينية بتقديم منزلي مميز.',
      description_en: 'Homemade stuffed grape leaves, beautifully arranged.',
      priceOnRequest: true,
      image: PlaceHolderImages.find(img => img.id === 'grape-leaves-mix')?.imageUrl,
      categoryId: 'main',
      category_name: t('mainDishes')
    },
    {
      id: 'p7',
      name_ar: 'أرز أحمر مع الدجاج',
      name_en: 'Spiced Red Rice with Chicken',
      description_ar: 'طبق من الأرز الأحمر المتبل مع الدجاج المحمر وتقديم مميز.',
      description_en: 'Flavorful spiced red rice served with roasted chicken.',
      priceOnRequest: true,
      image: PlaceHolderImages.find(img => img.id === 'red-rice')?.imageUrl,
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

  return (
    <div className="w-full pb-20">
      {/* Sticky Filters Header */}
      <div className="sticky top-[64px] z-40 bg-background/95 backdrop-blur-sm px-4 pt-4 pb-2 border-b border-border">
        <div className="space-y-4">
          <h1 className="text-xl font-black text-foreground">{t('navMenu')}</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder={language === 'ar' ? 'ابحثي عن أكلتك المفضلة...' : 'Search...'}
              className="w-full h-11 pl-10 pr-4 rounded-lg bg-white border border-border focus:border-accent focus:ring-4 focus:ring-accent/5 transition-all text-sm font-medium"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  "flex-shrink-0 px-4 py-2 rounded-lg border transition-all font-bold text-[11px] whitespace-nowrap",
                  selectedCategory === cat.id
                    ? "bg-accent border-accent text-white shadow-sm"
                    : "bg-white border-border text-foreground/60"
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="px-4 mt-6">
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center space-y-2 opacity-50">
            <div className="text-4xl">🔍</div>
            <h3 className="text-sm font-bold">{language === 'ar' ? 'لا توجد نتائج' : 'No results found'}</h3>
          </div>
        )}
      </div>
    </div>
  );
}

function ProductCard({ product }: { product: any }) {
  const { t, language, addToCart } = useApp();

  return (
    <div className="app-card rounded-xl overflow-hidden flex flex-col h-full">
      <div className="relative aspect-[4/5] m-2 mb-0 rounded-lg overflow-hidden bg-secondary/10">
        {product.image ? (
          <Image src={product.image} alt={product.name_en} fill className="object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingBag className="w-8 h-8 text-muted-foreground opacity-20" />
          </div>
        )}
        <button className="absolute top-2 right-2 h-7 w-7 rounded-lg bg-white/90 glass flex items-center justify-center text-accent">
          <Heart className="w-4 h-4" />
        </button>
      </div>
      <div className="p-3 flex flex-col flex-grow">
        <h3 className="text-xs font-bold text-foreground line-clamp-1 leading-tight">
          {language === 'ar' ? product.name_ar : product.name_en}
        </h3>
        <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
          {language === 'ar' ? product.description_ar : product.description_en}
        </p>
        <div className="mt-auto pt-3 flex items-center justify-between">
          <span className="text-[11px] font-black text-accent">
            {product.priceOnRequest ? t('priceOnRequest') : `${product.price} ${t('currency')}`}
          </span>
          <Button 
            onClick={() => addToCart({ ...product, quantity: 1, image: product.image || '' })}
            size="icon" 
            className="h-8 w-8 rounded-lg bg-accent text-white shadow-sm"
          >
            <ShoppingBag className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
