
'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Trash2, Plus, Minus, MessageCircle, ShoppingBag, ArrowRight, ArrowLeft, RotateCcw, User, MapPin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const { t, language, cart, updateQuantity, removeFromCart, cartCount, clearCart } = useApp();
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    region: ''
  });

  const cartTotal = cart.reduce((acc, item) => {
    if (item.price) return acc + (item.price * item.quantity);
    return acc;
  }, 0);

  const hasPriceOnRequest = cart.some(item => item.priceOnRequest);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckout = () => {
    const whatsappNumber = '9647767060752';
    
    let message = `*طلب جديد من شيف آية*\n\n`;
    message += `*الاسم:* ${formData.name}\n`;
    message += `*العنوان:* ${formData.region}\n`;
    
    message += `\n*الأصناف المطلوبة:*\n`;
    cart.forEach(item => {
      const name = language === 'ar' ? item.name_ar : item.name_en;
      const priceStr = item.priceOnRequest ? t('priceOnRequest') : `${item.price?.toLocaleString()} ${t('currency')}`;
      message += `- ${name} (x${item.quantity}) [${priceStr}]\n`;
    });

    if (!hasPriceOnRequest) {
      message += `\n*الإجمالي الكلي:* ${cartTotal.toLocaleString()} ${t('currency')}`;
    }

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${whatsappNumber}?text=${encodedMessage}`, '_blank');
  };

  const isFormValid = formData.name && formData.region;

  if (cartCount === 0) {
    return (
      <div className="px-6 py-20 text-center flex flex-col items-center justify-center min-h-[70vh] space-y-8">
        <div className="relative">
          <div className="w-24 h-24 bg-primary/5 rounded-full flex items-center justify-center text-primary/30">
            <ShoppingBag className="w-12 h-12" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-white rounded-full shadow-sm flex items-center justify-center border border-border/40">
            <div className="w-5 h-5 bg-secondary/30 rounded-full animate-pulse" />
          </div>
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-black text-foreground">{t('cartEmpty')}</h1>
          <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest px-8 leading-relaxed opacity-60">
            قائمتنا بانتظارك لتملئيها بما تحبين من أشهى المأكولات والحلويات
          </p>
        </div>
        <Link href="/menu">
          <Button size="lg" className="rounded-md bg-primary h-12 font-black px-10 shadow-lg active:scale-95 transition-all">
            {language === 'ar' ? 'اكتشاف المنيو' : 'Explore Menu'}
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Cart Items List */}
        <div className="flex-grow space-y-6">
          <div className="flex items-center justify-between border-b border-border/30 pb-4">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => router.back()} 
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-secondary/30 transition-all active:scale-90 text-foreground/70"
              >
                {language === 'ar' ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
              </button>
              <h1 className="text-xl font-black flex items-center gap-2">
                {t('navCart')}
                <span className="text-[10px] font-black bg-primary/10 text-primary px-2 py-0.5 rounded-md uppercase tracking-tighter">
                  {cartCount}
                </span>
              </h1>
            </div>
            
            <button 
              onClick={clearCart}
              className="text-[10px] font-black text-destructive flex items-center gap-1.5 hover:bg-destructive/5 px-3 py-1.5 rounded-md transition-all active:scale-95"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {language === 'ar' ? 'تفريغ السلة' : 'Clear All'}
            </button>
          </div>

          <div className="space-y-4">
            {cart.map((item) => (
              <div key={item.id} className="app-card rounded-md p-3 flex gap-4 border-none ring-1 ring-border/30 bg-white shadow-sm">
                <div className="relative w-20 h-20 rounded-sm overflow-hidden shrink-0 bg-secondary/10">
                  {item.image ? (
                    <img src={item.image} alt={item.name_en} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingBag className="w-5 h-5 text-muted-foreground opacity-20" />
                    </div>
                  )}
                </div>
                <div className="flex-grow flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div className="space-y-0.5">
                      <h3 className="text-xs font-black leading-tight line-clamp-1">
                        {language === 'ar' ? item.name_ar : item.name_en}
                      </h3>
                      <p className="text-[10px] font-bold text-primary">
                        {item.priceOnRequest ? t('priceOnRequest') : `${item.price?.toLocaleString()} ${t('currency')}`}
                      </p>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id)} 
                      className="text-muted-foreground/40 hover:text-destructive transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="flex justify-between items-center mt-2">
                    <div className="flex items-center gap-3 bg-secondary/10 rounded-md p-0.5 border border-border/20">
                      <button 
                        onClick={() => updateQuantity(item.id, -1)} 
                        className="w-7 h-7 rounded-md bg-white flex items-center justify-center shadow-sm text-primary active:scale-90 transition-all"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-[10px] font-black min-w-[16px] text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, 1)} 
                        className="w-7 h-7 rounded-md bg-primary text-white flex items-center justify-center shadow-sm active:scale-90 transition-all"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-xs font-black text-foreground">
                      {item.priceOnRequest ? t('priceOnRequest') : `${((item.price || 0) * item.quantity).toLocaleString()} ${t('currency')}`}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <Link href="/menu" className="text-[10px] font-black text-primary hover:bg-primary/10 transition-all uppercase tracking-widest flex items-center justify-center gap-2 bg-primary/5 py-4 rounded-md border border-dashed border-primary/20">
              {language === 'ar' ? 'إضافة المزيد من الأصناف' : 'Add More Items'}
              {language === 'ar' ? <ArrowLeft className="w-3 h-3" /> : <ArrowRight className="w-3 h-3" />}
            </Link>
          </div>
        </div>

        {/* Checkout Section */}
        <div className="lg:w-[380px] shrink-0">
          <div className="bg-white border border-border/30 rounded-md p-6 space-y-5 shadow-xl sticky top-24">
            <div className="space-y-1">
              <h2 className="text-sm font-black text-foreground uppercase tracking-tight">{t('checkout')}</h2>
              <p className="text-muted-foreground text-[9px] font-bold uppercase tracking-widest">إكمال الطلب بضغطة زر واحدة</p>
            </div>

            <div className="space-y-3.5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-tight text-muted-foreground flex items-center gap-1.5 px-1">
                  <User className="w-3 h-3 text-primary/60" />
                  {t('customerName')}
                </label>
                <input 
                  name="name" 
                  placeholder={language === 'ar' ? 'أدخل اسمك الكريم' : 'Enter your name'} 
                  className="w-full h-11 px-4 rounded-md bg-secondary/5 border border-border/40 text-xs font-bold focus:ring-2 focus:ring-primary/20 transition-all outline-none" 
                  value={formData.name} 
                  onChange={handleInputChange} 
                />
              </div>
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-tight text-muted-foreground flex items-center gap-1.5 px-1">
                  <MapPin className="w-3 h-3 text-primary/60" />
                  {language === 'ar' ? 'العنوان / المنطقة' : 'Address / Area'}
                </label>
                <input 
                  name="region" 
                  placeholder={language === 'ar' ? 'مثال: حي المنصور' : 'e.g. Al Mansour'} 
                  className="w-full h-11 px-4 rounded-md bg-secondary/5 border border-border/40 text-xs font-bold focus:ring-2 focus:ring-primary/20 transition-all outline-none" 
                  value={formData.region} 
                  onChange={handleInputChange} 
                />
              </div>
            </div>

            <div className="pt-4 border-t border-border/20 space-y-4">
              <div className="flex justify-between items-center px-1">
                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{language === 'ar' ? 'المجموع الإجمالي' : 'Total'}</span>
                <span className="text-lg font-black text-foreground">
                  {hasPriceOnRequest ? t('priceOnRequest') : `${cartTotal.toLocaleString()} ${t('currency')}`}
                </span>
              </div>
              <Button 
                className="w-full h-12 rounded-md bg-primary hover:bg-accent text-white font-black text-xs uppercase tracking-widest gap-2 shadow-lg active:scale-95 transition-all disabled:opacity-50"
                disabled={!isFormValid}
                onClick={handleCheckout}
              >
                <MessageCircle className="w-4 h-4" />
                {t('sendOrder')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
