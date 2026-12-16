'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Heart, ArrowRight, Star, Plus, ShoppingBag } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';

export default function HomePage() {
  const { t, language, isRTL } = useApp();

  const categories = [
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
      description_en: 'Beautifully decorated donuts with pastel pink, white, and purple coatings, finished with colorful sprinkles.',
      priceOnRequest: true,
      image: PlaceHolderImages.find(img => img.id === 'donuts')?.imageUrl,
      category: t('desserts')
    },
    {
      id: 'p2',
      name_ar: 'ميكس ورق عنب ومحشي بصل',
      name_en: 'Stuffed Grape Leaves & Onion Mix',
      description_ar: 'تشكيلة من ورق العنب المحشي والبصل المحشي، مقدمة بطريقة شهية وأنيقة.',
      description_en: 'A delicious combination of stuffed grape leaves and stuffed onions, beautifully presented.',
      priceOnRequest: true,
      image: PlaceHolderImages.find(img => img.id === 'grape-leaves-mix')?.imageUrl,
      category: t('mainDishes')
    },
    {
      id: 'p3',
      name_ar: 'سلطة خضراء بالرمان والليمون',
      name_en: 'Fresh Pomegranate & Herb Salad',
      description_ar: 'سلطة خضراء طازجة بالأعشاب والخضروات مع حبات الرمان والليمون.',
      description_en: 'A refreshing blend of fresh herbs and vegetables, topped with pomegranate seeds and lemon.',
      priceOnRequest: true,
      image: PlaceHolderImages.find(img => img.id === 'salad')?.imageUrl,
      category: t('salads')
    }
  ];

  return (
    <div className="flex flex-col w-full overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative h-[80vh] sm:h-[70vh] md:h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src={PlaceHolderImages.find(img => img.id === 'hero')?.imageUrl || ''}
            alt="Hero Background"
            fill
            className="object-cover brightness-[0.85]"
            priority
            data-ai-hint="homemade food"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/40 to-transparent" />
        </div>
        
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center space-y-6">
          <div className="inline-block px-4 py-1.5 rounded-full bg-secondary text-accent text-xs sm:text-sm font-bold animate-in slide-in-from-top duration-700">
            {t('slogan')}
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-foreground tracking-tight leading-[1.1] animate-in slide-in-from-bottom duration-700 delay-100">
            {t('heroHeading')}
          </h1>
          <p className="text-lg sm:text-xl text-foreground/80 font-medium max-w-2xl mx-auto animate-in fade-in duration-700 delay-200">
            {t('heroSub')}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 animate-in zoom-in duration-700 delay-300">
            <Link href="/menu" className="w-full sm:w-auto">
              <Button size="lg" className="w-full h-14 px-10 rounded-2xl bg-accent hover:bg-accent/90 text-white font-black text-lg shadow-xl shadow-accent/20">
                {t('exploreMenu')}
              </Button>
            </Link>
            <Link href="/contact" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full h-14 px-10 rounded-2xl border-2 border-accent text-accent font-black text-lg hover:bg-secondary">
                {t('orderNow')}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-12 bg-white/50 border-y border-border">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-black text-foreground">{t('categoriesTitle')}</h2>
            <Link href="/menu" className="text-accent font-bold text-sm flex items-center gap-1 hover:underline">
              {t('all')} <ArrowRight className={cn("w-4 h-4", isRTL && "rotate-180")} />
            </Link>
          </div>
          <div className="flex items-center gap-4 overflow-x-auto no-scrollbar -mx-6 px-6 pb-2">
            {categories.map((cat) => (
              <Link 
                key={cat.id} 
                href={`/menu?category=${cat.id}`}
                className="flex-shrink-0 group"
              >
                <div className="flex flex-col items-center space-y-3 p-5 rounded-[2rem] bg-background border border-border min-w-[100px] hover:border-accent hover:bg-secondary transition-all active:scale-95 shadow-sm">
                  <span className="text-3xl grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all">{cat.icon}</span>
                  <span className="text-xs font-bold text-foreground/80">{cat.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col items-center text-center mb-12 space-y-2">
            <h2 className="text-3xl sm:text-4xl font-black text-foreground">{t('featuredTitle')}</h2>
            <div className="w-20 h-1 bg-accent rounded-full" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link href="/menu">
              <Button variant="ghost" className="text-accent font-black text-lg h-14 px-8 hover:bg-secondary rounded-2xl group">
                {language === 'ar' ? 'عرض القائمة الكاملة' : 'View Full Menu'}
                <ArrowRight className={cn("w-5 h-5 ml-2 transition-transform group-hover:translate-x-1", isRTL && "rotate-180")} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* About Chef Section */}
      <section className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center gap-12">
          <div className="relative w-full md:w-1/2 aspect-square max-w-md">
            <div className="absolute inset-0 bg-accent/10 rounded-[3rem] rotate-3 scale-105" />
            <div className="relative h-full w-full rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white">
              <Image
                src="https://picsum.photos/seed/chefayo-profile/600/600"
                alt="Chef Ayo"
                fill
                className="object-cover"
                data-ai-hint="chef cooking"
              />
            </div>
            <div className="absolute -bottom-6 -right-6 bg-white p-6 rounded-3xl shadow-xl border border-border animate-bounce-slow">
              <Star className="w-8 h-8 text-amber-400 fill-amber-400" />
            </div>
          </div>
          <div className="w-full md:w-1/2 space-y-6 text-center md:text-start">
            <h2 className="text-4xl font-black text-foreground leading-tight">
              {t('aboutHeading')}
            </h2>
            <p className="text-lg text-foreground/70 font-medium leading-relaxed">
              {t('aboutContent')}
            </p>
            <div className="pt-4 flex flex-wrap justify-center md:justify-start gap-4">
              <div className="flex items-center gap-3 px-6 py-4 bg-white rounded-2xl shadow-sm border border-border">
                <span className="text-2xl">👩‍🍳</span>
                <span className="font-bold text-sm">{language === 'ar' ? 'شيف منزلية' : 'Home Chef'}</span>
              </div>
              <div className="flex items-center gap-3 px-6 py-4 bg-white rounded-2xl shadow-sm border border-border">
                <span className="text-2xl">🤍</span>
                <span className="font-bold text-sm">{language === 'ar' ? 'صنع بحب' : 'Made with Love'}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Call to Action */}
      <section className="py-20 bg-background overflow-hidden">
        <div className="max-w-5xl mx-auto px-6">
          <div className="bg-secondary p-8 sm:p-12 rounded-[3rem] shadow-inner border border-border relative text-center space-y-8">
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-lg border-4 border-secondary">
              <Plus className="w-10 h-10 text-accent" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-foreground pt-4">
              {t('reviewsTitle')}
            </h2>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="https://www.instagram.com/chef__ayo/" target="_blank" className="w-full sm:w-auto">
                <Button className="w-full h-16 rounded-2xl bg-[#493B3C] text-white font-black px-10 gap-3 hover:opacity-90">
                  <Image src="https://placehold.co/40x40/transparent/white?text=IG" alt="Instagram" width={24} height={24} className="grayscale brightness-200" />
                  {t('followUs')}
                </Button>
              </Link>
              <Link href="https://wa.me/9677767060752" className="w-full sm:w-auto">
                <Button className="w-full h-16 rounded-2xl bg-[#25D366] text-white font-black px-10 gap-3 hover:opacity-90">
                  <Image src="https://placehold.co/40x40/transparent/white?text=WA" alt="WhatsApp" width={24} height={24} className="grayscale brightness-200" />
                  {language === 'ar' ? 'تواصلي معنا' : 'Contact Us'}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-white border-t border-border">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-6">
          <div className="flex flex-col items-center">
            <span className="text-3xl font-black text-foreground tracking-tight uppercase">CHEF AYO</span>
            <span className="text-accent font-bold mt-1 tracking-[0.2em]">🌿 SHIFA AYA 🌿</span>
          </div>
          <div className="flex justify-center gap-8">
            <Link href="/" className="text-sm font-bold text-foreground/60 hover:text-accent">{t('navHome')}</Link>
            <Link href="/menu" className="text-sm font-bold text-foreground/60 hover:text-accent">{t('navMenu')}</Link>
            <Link href="/contact" className="text-sm font-bold text-foreground/60 hover:text-accent">{t('navContact')}</Link>
          </div>
          <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest">
            &copy; {new Date().getFullYear()} CHEF AYO. ALL RIGHTS RESERVED.
          </p>
        </div>
      </footer>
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
            {product.category}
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
