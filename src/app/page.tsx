'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Heart, ShoppingBag, ArrowLeft, ArrowRight, Star } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';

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
    <div className="flex flex-col w-full max-w-7xl mx-auto">
      {/* Editorial Hero Section */}
      <section className="relative px-4 pt-6 md:pt-10">
        <div className="relative h-[240px] md:h-[450px] w-full rounded-[15px] overflow-hidden shadow-2xl">
          {heroImg && (
            <Image
              src={heroImg}
              alt="Chef Ayo Hero"
              fill
              className="object-cover brightness-90"
              priority
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-transparent flex flex-col justify-center px-8 md:px-20">
            <div className="max-w-[280px] md:max-w-md space-y-4">
              <h1 className="text-2xl md:text-5xl font-black text-white leading-tight">
                {language === 'ar' ? 'كل مشكلة ولها أكلة تحلها' : 'Every Craving Has Its Perfect Bite.'}
              </h1>
              <p className="text-white/90 text-sm md:text-lg font-medium">
                {language === 'ar' ? 'أشهى الأكلات والحلويات المنزلية محضّرة بحب.' : 'Delicious homemade meals and desserts, made with love.'}
              </p>
              <Link href="/menu">
                <Button size="lg" className="bg-primary hover:bg-accent text-white rounded-[12px] h-11 md:h-14 px-8 font-black text-sm md:text-base shadow-xl active:scale-95 transition-all">
                  {t('exploreMenu')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Boutique Categories */}
      <section className="mt-12 md:mt-20 px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl md:text-3xl font-black text-foreground">{t('categoriesTitle')}</h2>
            <div className="w-12 h-1 bg-primary rounded-full mt-2" />
          </div>
          <Link href="/menu" className="text-xs font-black uppercase tracking-widest text-primary hover:text-accent flex items-center gap-2">
            {t('all')} {language === 'ar' ? <ArrowLeft className="w-3 h-3" /> : <ArrowRight className="w-3 h-3" />}
          </Link>
        </div>

        <div className="flex items-center gap-5 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4 md:mx-0 md:px-0">
          {categories.map((cat) => (
            <Link key={cat.id} href={`/menu?category=${cat.id}`} className="flex-shrink-0 group">
              <div className="flex flex-col items-center gap-4">
                <div className="relative w-20 h-20 md:w-32 md:h-32 rounded-[12px] overflow-hidden border border-border shadow-sm active:scale-95 transition-all group-hover:shadow-md">
                  {cat.image ? (
                    <Image src={cat.image} alt={cat.name} fill className="object-cover group-hover:scale-110 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full bg-secondary flex items-center justify-center text-muted-foreground/30">
                      <ShoppingBag className="w-6 h-6" />
                    </div>
                  )}
                </div>
                <span className="text-[11px] md:text-sm font-black uppercase tracking-tighter text-foreground/80 group-hover:text-primary transition-colors">
                  {cat.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Curated Favorites Section */}
      <section className="mt-16 md:mt-24 px-4 bg-secondary/10 py-16 -mx-4 md:mx-0 md:rounded-[20px]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col items-center text-center mb-12 space-y-3">
            <h2 className="text-2xl md:text-4xl font-black text-foreground">{t('featuredTitle')}</h2>
            <p className="text-muted-foreground text-xs md:text-base font-medium max-w-md">
              {language === 'ar' ? 'مجموعة مختارة بعناية من أفضل ما نقدمه لكم' : 'A handpicked selection of our finest homemade creations.'}
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Promotional Art Piece */}
      <section className="mt-20 md:mt-32 px-4 mb-20">
        <div className="relative bg-cocoa text-white rounded-[20px] overflow-hidden md:flex items-center min-h-[300px]">
          <div className="p-8 md:p-16 flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/20 text-primary border border-primary/30 rounded-full text-[10px] font-black uppercase tracking-widest">
              <Star className="w-3 h-3 fill-current" /> {language === 'ar' ? 'جديدنا' : 'Latest Release'}
            </div>
            <h2 className="text-3xl md:text-5xl font-black leading-tight">
              {language === 'ar' ? 'احتفالاتكم تكتمل معنا' : 'Your Celebrations Are Better With Us'}
            </h2>
            <p className="text-white/60 text-sm md:text-lg font-medium leading-relaxed max-w-md">
              {t('reviewsTitle')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="https://wa.me/9677767060752" target="_blank" className="flex-1 sm:flex-none">
                <Button className="w-full sm:px-10 h-14 rounded-[12px] bg-primary text-white font-black text-sm uppercase tracking-widest shadow-lg">
                  {language === 'ar' ? 'تواصلي معنا' : 'Contact Us'}
                </Button>
              </Link>
              <Link href="https://www.instagram.com/chef__ayo/" target="_blank" className="flex-1 sm:flex-none">
                <Button variant="outline" className="w-full sm:px-10 h-14 rounded-[12px] border-white/20 text-white hover:bg-white hover:text-cocoa font-black text-sm uppercase tracking-widest transition-all">
                  {t('followUs')}
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative hidden md:block w-1/2 h-[500px]">
            {PlaceHolderImages.find(img => img.id === 'donuts')?.imageUrl && (
              <Image 
                src={PlaceHolderImages.find(img => img.id === 'donuts')!.imageUrl} 
                alt="Promo" 
                fill 
                className="object-cover opacity-80"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-l from-cocoa via-transparent to-transparent" />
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
      <div className="relative aspect-[4/5] overflow-hidden m-2.5 rounded-[12px] bg-secondary/10">
        {product.image ? (
          <Image
            src={product.image}
            alt={language === 'ar' ? product.name_ar : product.name_en}
            fill
            className="object-cover transition-transform duration-700 hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingBag className="w-8 h-8 text-muted-foreground opacity-20" />
          </div>
        )}
        <button className="absolute top-2.5 right-2.5 h-8 w-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-primary shadow-sm active:scale-90 transition-all">
          <Heart className="w-4 h-4" />
        </button>
      </div>
      <div className="p-4 pt-2 flex flex-col flex-grow">
        <div className="flex flex-col space-y-1">
          <span className="text-[9px] font-black uppercase tracking-widest text-primary/70">{product.category}</span>
          <h3 className="text-sm md:text-base font-black text-foreground leading-tight line-clamp-2">
            {language === 'ar' ? product.name_ar : product.name_en}
          </h3>
        </div>
        <div className="mt-auto pt-5 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[12px] md:text-sm font-black text-foreground">
              {product.priceOnRequest ? t('priceOnRequest') : `${product.price} ${t('currency')}`}
            </span>
          </div>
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
