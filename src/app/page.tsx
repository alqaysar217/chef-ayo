
'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Heart, ShoppingBag } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';

export default function HomePage() {
  const { t, language, addToCart } = useApp();

  const categories = [
    { id: 'all', name: t('all'), icon: '🍽️' },
    { id: 'desserts', name: t('desserts'), icon: '🍰' },
    { id: 'cakes', name: t('cakes'), icon: '🎂' },
    { id: 'main', name: t('mainDishes'), icon: '🥘' },
    { id: 'appetizers', name: t('appetizers'), icon: '🥟' },
    { id: 'salads', name: t('salads'), icon: '🥗' },
    { id: 'bakery', name: t('bakery'), icon: '🍞' },
  ];

  const featuredProducts = [
    {
      id: 'p1',
      name_ar: 'دونات ملونة',
      name_en: 'Colorful Decorated Donuts',
      description_ar: 'دونات بتغطيات وردية وبيضاء وبنفسجية، مزينة بحبيبات ملونة ومغلفة بشكل أنيق.',
      description_en: 'Beautifully decorated donuts with pastel pink, white, and purple coatings.',
      priceOnRequest: true,
      image: PlaceHolderImages.find(img => img.id === 'donuts')?.imageUrl,
      category: t('desserts')
    },
    {
      id: 'p2',
      name_ar: 'ميكس ورق عنب ومحشي بصل',
      name_en: 'Stuffed Grape Leaves & Onion Mix',
      description_ar: 'تشكيلة من ورق العنب المحشي والبصل المحشي، مقدمة بطريقة شهية وأنيقة.',
      description_en: 'A delicious combination of stuffed grape leaves and stuffed onions.',
      priceOnRequest: true,
      image: PlaceHolderImages.find(img => img.id === 'grape-leaves-mix')?.imageUrl,
      category: t('mainDishes')
    },
    {
      id: 'p3',
      name_ar: 'سلطة خضراء بالرمان والليمون',
      name_en: 'Fresh Pomegranate & Herb Salad',
      description_ar: 'سلطة خضراء طازجة بالأعشاب والخضروات مع حبات الرمان والليمون.',
      description_en: 'A refreshing blend of fresh herbs and vegetables, topped with pomegranate.',
      priceOnRequest: true,
      image: PlaceHolderImages.find(img => img.id === 'salad')?.imageUrl,
      category: t('salads')
    },
    {
      id: 'p4',
      name_ar: 'لفائف محشية مخبوزة',
      name_en: 'Baked Stuffed Rolls',
      description_ar: 'لفائف ذهبية محشية ومخبوزة، تقدم في صينية مناسبة للمشاركة.',
      description_en: 'Golden baked stuffed rolls, beautifully arranged and perfect for sharing.',
      priceOnRequest: true,
      image: PlaceHolderImages.find(img => img.id === 'rolls')?.imageUrl,
      category: t('appetizers')
    }
  ];

  const heroImg = PlaceHolderImages.find(img => img.id === 'hero')?.imageUrl;

  return (
    <div className="flex flex-col w-full pb-10">
      {/* Compact Hero Banner */}
      <section className="px-4 pt-6">
        <div className="relative h-[180px] rounded-xl overflow-hidden shadow-sm bg-secondary/20">
          {heroImg ? (
            <Image
              src={heroImg}
              alt="Chef Ayo"
              fill
              className="object-cover brightness-[0.75]"
              priority
              data-ai-hint="homemade food"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <ShoppingBag className="w-12 h-12 text-muted-foreground opacity-20" />
            </div>
          )}
          <div className="absolute inset-0 flex flex-col justify-center px-6 text-white bg-black/20">
            <h1 className="text-xl font-black mb-1 leading-tight max-w-[200px]">
              {t('slogan')}
            </h1>
            <p className="text-[12px] opacity-90 mb-4 font-medium max-w-[180px]">
              {t('heroHeading')}
            </p>
            <Link href="/menu">
              <Button size="sm" className="bg-accent hover:bg-accent/90 text-white rounded-lg px-4 h-9 font-bold text-xs">
                {t('exploreMenu')}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Horizontal Categories */}
      <section className="mt-8">
        <div className="px-4 flex justify-between items-end mb-4">
          <h2 className="text-lg font-black text-foreground">{t('categoriesTitle')}</h2>
          <Link href="/menu" className="text-accent font-bold text-xs hover:underline">
            {t('all')}
          </Link>
        </div>
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar px-4 pb-2">
          {categories.map((cat) => (
            <Link key={cat.id} href={`/menu?category=${cat.id}`} className="flex-shrink-0">
              <div className="flex flex-col items-center space-y-2 p-3 rounded-xl bg-white border border-border min-w-[80px] active:scale-95 transition-all shadow-sm">
                <span className="text-2xl">{cat.icon}</span>
                <span className="text-[10px] font-black text-foreground/80">{cat.name}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Two-Column Featured Grid */}
      <section className="mt-8 px-4">
        <div className="flex flex-col mb-6">
          <h2 className="text-lg font-black text-foreground">{t('featuredTitle')}</h2>
          <div className="w-12 h-1 bg-accent rounded-full mt-1" />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Instagram/WhatsApp Section */}
      <section className="mt-10 px-4">
        <div className="bg-secondary/40 p-6 rounded-xl border border-border text-center space-y-4">
          <h2 className="text-lg font-black text-foreground leading-tight">
            {t('reviewsTitle')}
          </h2>
          <div className="flex flex-col gap-2">
            <Link href="https://wa.me/9677767060752" target="_blank">
              <Button className="w-full h-11 rounded-lg bg-[#25D366] text-white font-bold text-sm gap-2">
                {language === 'ar' ? 'تواصلي معنا' : 'Contact Us'}
              </Button>
            </Link>
            <Link href="https://www.instagram.com/chef__ayo/" target="_blank">
              <Button variant="outline" className="w-full h-11 rounded-lg border-accent text-accent font-bold text-sm">
                {t('followUs')}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function ProductCard({ product }: { product: any }) {
  const { t, language, addToCart } = useApp();

  return (
    <div className="group app-card rounded-xl overflow-hidden flex flex-col h-full">
      <div className="relative aspect-[4/5] overflow-hidden m-2 mb-0 rounded-lg bg-secondary/10">
        {product.image ? (
          <Image
            src={product.image}
            alt={language === 'ar' ? product.name_ar : product.name_en}
            fill
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingBag className="w-8 h-8 text-muted-foreground opacity-20" />
          </div>
        )}
        <button className="absolute top-2 right-2 h-7 w-7 rounded-lg bg-white/90 glass flex items-center justify-center text-accent shadow-sm active:scale-90 transition-all">
          <Heart className="w-4 h-4" />
        </button>
      </div>
      <div className="p-3 flex flex-col flex-grow">
        <h3 className="text-sm font-bold text-foreground leading-tight line-clamp-1">
          {language === 'ar' ? product.name_ar : product.name_en}
        </h3>
        <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
          {language === 'ar' ? product.description_ar : product.description_en}
        </p>
        <div className="mt-auto pt-3 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[11px] font-black text-accent uppercase">
              {product.priceOnRequest ? t('priceOnRequest') : `${product.price} ${t('currency')}`}
            </span>
          </div>
          <Button 
            onClick={() => addToCart({ ...product, quantity: 1, image: product.image || '' })}
            size="icon" 
            className="h-8 w-8 rounded-lg bg-accent text-white shadow-sm transition-all active:scale-90"
          >
            <ShoppingBag className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
