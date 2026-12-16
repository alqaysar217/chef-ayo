'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { ShoppingBag, Heart, Search, X, Star } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';

export default function MenuPage() {
  const { t, language, addToCart } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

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
    <div className="w-full max-w-7xl mx-auto pb-10">
      {/* Editorial Header */}
      <div className="px-4 pt-10 md:pt-16 pb-10 text-center space-y-4">
        <h1 className="text-3xl md:text-5xl font-black text-foreground">{t('navMenu')}</h1>
        <p className="text-muted-foreground text-sm md:text-lg max-w-2xl mx-auto font-medium">
          {language === 'ar' ? 'تصفحي قائمتنا الغنية بالأصناف المنزلية المحضرة طازجة يومياً لأجلك.' : 'Explore our rich menu of homemade dishes prepared fresh daily just for you.'}
        </p>
      </div>

      {/* Sticky Filters */}
      <div className="sticky top-16 z-40 bg-background/95 backdrop-blur-md px-4 py-5 border-b border-border/40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center gap-6">
          {/* Categories Toggle */}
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

          {/* Search Bar */}
          <div className="relative md:ml-auto w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder={language === 'ar' ? 'ابحثي عن أكلتك المفضلة...' : 'Search for a dish...'}
              className="w-full h-12 pl-12 pr-5 rounded-[12px] bg-white border border-border focus:ring-4 focus:ring-primary/5 transition-all text-sm font-bold"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div className="px-4 mt-12">
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="py-32 text-center space-y-4 opacity-40">
            <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto text-3xl">🔍</div>
            <h3 className="text-lg font-black">{language === 'ar' ? 'لا توجد نتائج مطابقة' : 'No matching results'}</h3>
          </div>
        )}
      </div>
    </div>
  );
}

function ProductCard({ product }: { product: any }) {
  const { t, language, addToCart } = useApp();

  return (
    <div className="app-card rounded-[15px] overflow-hidden flex flex-col h-full border-none ring-1 ring-border/30">
      <div className="relative aspect-[4/5] m-2.5 rounded-[12px] overflow-hidden bg-secondary/10">
        {product.image ? (
          <Image src={product.image} alt={product.name_en} fill className="object-cover hover:scale-110 transition-transform duration-700" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingBag className="w-8 h-8 text-muted-foreground opacity-20" />
          </div>
        )}
        <button className="absolute top-2.5 right-2.5 h-8 w-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-primary shadow-sm">
          <Heart className="w-4 h-4" />
        </button>
      </div>
      <div className="p-4 pt-2 flex flex-col flex-grow">
        <div className="flex flex-col space-y-1">
          <span className="text-[9px] font-black uppercase tracking-widest text-primary/70">{product.category_name}</span>
          <h3 className="text-sm md:text-base font-black text-foreground line-clamp-2 leading-tight">
            {language === 'ar' ? product.name_ar : product.name_en}
          </h3>
        </div>
        <p className="text-[11px] text-muted-foreground mt-2 line-clamp-2 font-medium leading-relaxed">
          {language === 'ar' ? product.description_ar : product.description_en}
        </p>
        <div className="mt-auto pt-6 flex items-center justify-between">
          <span className="text-[12px] md:text-sm font-black text-foreground">
            {product.priceOnRequest ? t('priceOnRequest') : `${product.price} ${t('currency')}`}
          </span>
          <Button 
            onClick={() => addToCart({ ...product, quantity: 1, image: product.image || '' })}
            size="icon" 
            className="h-10 w-10 rounded-[10px] bg-primary text-white shadow-md active:scale-90 transition-all hover:bg-accent"
          >
            <ShoppingBag className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
