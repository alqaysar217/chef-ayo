'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Heart, ShoppingBag, ArrowLeft, ArrowRight, Star } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function HomePage() {
  const { t, language, addToCart } = useApp();

  const categories = [
    { id: 'desserts', name: t('desserts'), image: PlaceHolderImages.find(img => img.id === 'donuts')?.imageUrl },
    { id: 'main', name: t('mainDishes'), image: PlaceHolderImages.find(img => img.id === 'grape-leaves-mix')?.imageUrl },
    { id: 'appetizers', name: t('appetizers'), image: PlaceHolderImages.find(img => img.id === 'rolls')?.imageUrl },
    { id: 'salads', name: t('salads'), image: PlaceHolderImages.find(img => img.id === 'salad')?.imageUrl },
    { id: 'bakery', name: t('bakery'), image: PlaceHolderImages.find(img => img.id === 'ring-cake')?.imageUrl },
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
      description_en: 'A refreshing blend of fresh herbs and vegetables.',
      priceOnRequest: true,
      image: PlaceHolderImages.find(img => img.id === 'salad')?.imageUrl,
      category: t('salads')
    },
    {
      id: 'p4',
      name_ar: 'لفائف محشية مخبوزة',
      name_en: 'Baked Stuffed Rolls',
      description_ar: 'لفائف ذهبية محشية ومخبوزة، تقدم في صينية مناسبة للمشاركة.',
      description_en: 'Golden baked stuffed rolls, beautifully arranged.',
      priceOnRequest: true,
      image: PlaceHolderImages.find(img => img.id === 'rolls')?.imageUrl,
      category: t('appetizers')
    }
  ];

  const heroImg = PlaceHolderImages.find(img => img.id === 'hero')?.imageUrl;

  return (
    <div className="flex flex-col w-full">
      {/* Editorial Hero Section */}
      <section className="px-4 pt-6">
        <div className="relative h-[200px] w-full rounded-[15px] overflow-hidden shadow-lg bg-secondary/10">
          {heroImg ? (
            <Image
              src={heroImg}
              alt="Chef Ayo Hero"
              fill
              className="object-cover brightness-90"
              priority
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground/30">
              <ShoppingBag className="w-12 h-12" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-transparent flex flex-col justify-center px-6">
            <div className="max-w-[240px] space-y-3">
              <h1 className="text-xl font-black text-white leading-tight">
                {language === 'ar' ? 'كل مشكلة ولها أكلة تحلها' : 'Every Craving Has Its Perfect Bite.'}
              </h1>
              <Link href="/menu">
                <Button size="sm" className="bg-primary hover:bg-accent text-white rounded-[10px] h-9 px-6 font-black text-xs shadow-xl transition-all">
                  {t('exploreMenu')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Boutique Categories */}
      <section className="mt-8 px-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-black text-foreground">{t('categoriesTitle')}</h2>
          <Link href="/menu" className="text-[10px] font-black uppercase tracking-widest text-primary hover:text-accent flex items-center gap-1">
            {t('all')} {language === 'ar' ? <ArrowLeft className="w-2.5 h-2.5" /> : <ArrowRight className="w-2.5 h-2.5" />}
          </Link>
        </div>

        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-2">
          {categories.map((cat) => (
            <Link key={cat.id} href={`/menu?category=${cat.id}`} className="flex-shrink-0 group">
              <div className="flex flex-col items-center gap-2">
                <div className="relative w-16 h-16 rounded-[12px] overflow-hidden border border-border shadow-sm active:scale-95 transition-all bg-white">
                  {cat.image ? (
                    <Image src={cat.image} alt={cat.name} fill className="object-cover group-hover:scale-110 transition-transform duration-500" />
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
      <section className="mt-8 px-4 bg-secondary/10 py-8">
        <div className="flex flex-col items-center text-center mb-6 space-y-1">
          <h2 className="text-xl font-black text-foreground">{t('featuredTitle')}</h2>
          <p className="text-muted-foreground text-[10px] font-medium max-w-[200px]">
            {language === 'ar' ? 'مجموعة مختارة بعناية من أفضل ما نقدمه لكم' : 'A handpicked selection of our finest creations.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Social Promo */}
      <section className="mt-8 px-4 mb-8">
        <div className="bg-cocoa text-white rounded-[15px] p-6 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/20 text-primary border border-primary/30 rounded-full text-[9px] font-black uppercase">
            <Star className="w-3 h-3 fill-current" /> {language === 'ar' ? 'جديدنا' : 'Latest'}
          </div>
          <h2 className="text-2xl font-black leading-tight">
            {language === 'ar' ? 'احتفالاتكم تكتمل معنا' : 'Your Celebrations Are Better With Us'}
          </h2>
          <div className="flex flex-col gap-3">
            <Link href="https://wa.me/9677767060752" target="_blank">
              <Button className="w-full h-11 rounded-[10px] bg-primary text-white font-black text-xs uppercase tracking-widest shadow-lg">
                {language === 'ar' ? 'تواصلي معنا' : 'Contact Us'}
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
    <div className="app-card rounded-[15px] overflow-hidden flex flex-col h-full border-none ring-1 ring-border/30">
      <div className="relative aspect-[4/5] overflow-hidden m-2 rounded-[12px] bg-secondary/10">
        {product.image ? (
          <Image
            src={product.image}
            alt={language === 'ar' ? product.name_ar : product.name_en}
            fill
            className="object-cover transition-transform duration-700 hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingBag className="w-6 h-6 text-muted-foreground opacity-20" />
          </div>
        )}
        <button className="absolute top-2 right-2 h-7 w-7 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-primary shadow-sm active:scale-90 transition-all">
          <Heart className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="p-3 pt-1 flex flex-col flex-grow">
        <span className="text-[8px] font-black uppercase tracking-widest text-primary/70">{product.category}</span>
        <h3 className="text-xs font-black text-foreground leading-tight line-clamp-2 mt-0.5">
          {language === 'ar' ? product.name_ar : product.name_en}
        </h3>
        <div className="mt-auto pt-3 flex items-center justify-between">
          <span className="text-[11px] font-black text-foreground">
            {product.priceOnRequest ? t('priceOnRequest') : `${product.price} ${t('currency')}`}
          </span>
          <Button 
            onClick={() => addToCart({ ...product, quantity: 1, image: product.image || '' })}
            size="icon" 
            className="h-8 w-8 rounded-[8px] bg-primary text-white shadow-md active:scale-90 transition-all hover:bg-accent"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
