
'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { ShoppingBag, Heart, Search, Filter, X } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';

export default function MenuPage() {
  const { t, language, isRTL, addToCart } = useApp();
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
      description_en: 'Beautifully decorated donuts with pastel pink, white, and purple coatings, finished with colorful sprinkles.',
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
      description_en: 'A delicious combination of stuffed grape leaves and stuffed onions, beautifully presented.',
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
      description_en: 'A refreshing blend of fresh herbs and vegetables, topped with pomegranate seeds and lemon.',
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
      description_en: 'Golden baked stuffed rolls, beautifully arranged and perfect for sharing.',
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
      description_en: 'A homemade ring-shaped savory-style cake topped with sesame and black seeds.',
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
      description_en: 'Homemade stuffed grape leaves, beautifully arranged and ready to serve.',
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
    <div className="max-w-7xl mx-auto px-6 py-8 sm:py-12">
      <div className="flex flex-col space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <h1 className="text-4xl font-black text-foreground">{t('navMenu')}</h1>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-grow">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
              <input
                type="text"
                placeholder={language === 'ar' ? 'ابحثي عن أكلتك المفضلة...' : 'Search for your favorite bite...'}
                className="w-full h-14 pl-12 pr-6 rounded-2xl bg-white border border-border focus:border-accent focus:ring-4 focus:ring-accent/5 transition-all text-lg font-medium"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-accent"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
            <Button variant="outline" className="h-14 px-6 rounded-2xl border-border flex items-center gap-2 font-bold md:hidden">
              <Filter className="w-5 h-5" />
              {language === 'ar' ? 'تصفية' : 'Filter'}
            </Button>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar -mx-6 px-6 pb-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                "flex-shrink-0 flex items-center space-x-2 rtl:space-x-reverse px-6 py-3 rounded-full border transition-all font-bold text-sm",
                selectedCategory === cat.id
                  ? "bg-accent border-accent text-white shadow-lg shadow-accent/20"
                  : "bg-white border-border text-foreground/60 hover:border-accent/40"
              )}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-8">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center space-y-4">
            <div className="text-6xl">🔍</div>
            <h3 className="text-xl font-bold text-foreground/60">
              {language === 'ar' ? 'عذراً، لم نجد ما تبحثين عنه' : 'Sorry, we couldn\'t find what you\'re looking for'}
            </h3>
            <Button 
              variant="link" 
              className="text-accent font-bold"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
            >
              {language === 'ar' ? 'إعادة تعيين البحث' : 'Reset search'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function ProductCard({ product }: { product: any }) {
  const { t, language, addToCart } = useApp();

  return (
    <div className="group flex flex-col bg-white rounded-[2rem] overflow-hidden border border-border shadow-sm hover:shadow-xl transition-all duration-500 active:scale-[0.98]">
      <div className="relative aspect-[4/5] overflow-hidden">
        <Image
          src={product.image || ''}
          alt={language === 'ar' ? product.name_ar : product.name_en}
          fill
          className="object-cover group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute top-4 left-4 rtl:left-auto rtl:right-4">
          <span className="px-3 py-1 rounded-full bg-white/90 glass text-[10px] font-black uppercase text-accent shadow-sm border border-accent/20">
            {product.category_name}
          </span>
        </div>
        <button className="absolute top-4 right-4 rtl:right-auto rtl:left-4 h-10 w-10 rounded-full bg-white/90 glass flex items-center justify-center text-accent shadow-sm active:scale-90 transition-all">
          <Heart className="w-5 h-5" />
        </button>
      </div>
      <div className="p-4 sm:p-6 flex flex-col flex-grow space-y-2">
        <h3 className="text-sm sm:text-lg font-black text-foreground leading-tight line-clamp-2 min-h-[2.5rem]">
          {language === 'ar' ? product.name_ar : product.name_en}
        </h3>
        <p className="text-[10px] sm:text-xs text-foreground/50 font-medium line-clamp-2">
          {language === 'ar' ? product.description_ar : product.description_en}
        </p>
        <div className="pt-4 mt-auto flex items-center justify-between">
          <div className="flex flex-col">
            {product.priceOnRequest ? (
              <span className="text-[10px] sm:text-xs font-black text-accent uppercase">
                {t('priceOnRequest')}
              </span>
            ) : (
              <span className="text-lg font-black text-foreground">
                {product.price} {t('currency')}
              </span>
            )}
          </div>
          <Button 
            onClick={() => addToCart({ ...product, quantity: 1, image: product.image || '' })}
            size="icon" 
            className="h-10 w-10 sm:h-12 sm:w-12 rounded-2xl bg-accent hover:bg-accent/90 text-white shadow-lg shadow-accent/20 transition-all active:scale-90"
          >
            <ShoppingBag className="w-5 h-5 sm:w-6 h-6" />
          </Button>
        </div>
      </div>
    </div>
  );
}
