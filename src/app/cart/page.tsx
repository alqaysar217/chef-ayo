'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Trash2, Plus, Minus, MessageCircle, ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function CartPage() {
  const { t, language, cart, updateQuantity, removeFromCart, cartCount } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    date: '',
    time: '',
    notes: ''
  });

  const cartTotal = cart.reduce((acc, item) => {
    if (item.price) return acc + (item.price * item.quantity);
    return acc;
  }, 0);

  const hasPriceOnRequest = cart.some(item => item.priceOnRequest);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckout = () => {
    const whatsappNumber = '9647767060752';
    
    let message = `*طلب جديد من CHEF AYO*\n\n`;
    message += `*الاسم:* ${formData.name}\n`;
    message += `*الهاتف:* ${formData.phone}\n`;
    message += `*العنوان:* ${formData.address}\n`;
    message += `*التاريخ:* ${formData.date}\n`;
    message += `*الوقت:* ${formData.time}\n`;
    if (formData.notes) message += `*ملاحظات:* ${formData.notes}\n`;
    
    message += `\n*المنتجات:*\n`;
    cart.forEach(item => {
      const name = language === 'ar' ? item.name_ar : item.name_en;
      const priceStr = item.priceOnRequest ? t('priceOnRequest') : `${item.price} ${t('currency')}`;
      message += `- ${name} (x${item.quantity}) [${priceStr}]\n`;
    });

    if (!hasPriceOnRequest) {
      message += `\n*الإجمالي:* ${cartTotal.toLocaleString()} ${t('currency')}`;
    }

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${whatsappNumber}?text=${encodedMessage}`, '_blank');
  };

  const isFormValid = formData.name && formData.phone && formData.address && formData.date;

  if (cartCount === 0) {
    return (
      <div className="px-6 py-32 text-center space-y-8 max-w-lg mx-auto">
        <div className="w-24 h-24 bg-secondary/50 rounded-[20px] flex items-center justify-center mx-auto text-4xl opacity-50 shadow-inner">
          🛍️
        </div>
        <div className="space-y-3">
          <h1 className="text-2xl font-black text-foreground">{t('cartEmpty')}</h1>
          <p className="text-muted-foreground text-sm font-medium">اكتشفي تشكيلتنا الواسعة من الحلويات والأطباق المنزلية المميزة.</p>
        </div>
        <Link href="/menu">
          <Button size="lg" className="w-full rounded-[12px] bg-primary h-14 font-black uppercase tracking-widest text-sm shadow-xl">
            {language === 'ar' ? 'ابدئي التسوق الآن' : 'Start Shopping Now'}
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-10 md:py-16">
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Cart Items */}
        <div className="flex-grow space-y-8">
          <div className="flex items-center justify-between border-b border-border/40 pb-6">
            <h1 className="text-2xl md:text-3xl font-black flex items-center gap-4">
              {t('navCart')}
              <span className="text-xs font-black bg-primary/10 text-primary px-3 py-1 rounded-full uppercase tracking-tighter">
                {cartCount} {language === 'ar' ? 'أصناف' : 'Items'}
              </span>
            </h1>
            <Link href="/menu" className="text-xs font-black text-primary hover:underline uppercase tracking-widest flex items-center gap-2">
              {language === 'ar' ? <ArrowRight className="w-3 h-3" /> : <ArrowLeft className="w-3 h-3" />}
              {language === 'ar' ? 'إضافة المزيد' : 'Add More'}
            </Link>
          </div>

          <div className="space-y-5">
            {cart.map((item) => (
              <div key={item.id} className="app-card rounded-[15px] p-4 flex gap-5 border-none ring-1 ring-border/30">
                <div className="relative w-24 h-24 md:w-32 md:h-32 rounded-[12px] overflow-hidden shrink-0 bg-secondary/10 shadow-sm">
                  {item.image ? (
                    <Image src={item.image} alt={item.name_en} fill className="object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingBag className="w-6 h-6 text-muted-foreground opacity-20" />
                    </div>
                  )}
                </div>
                <div className="flex-grow flex flex-col justify-between py-1">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <h3 className="text-sm md:text-lg font-black leading-tight line-clamp-2">{language === 'ar' ? item.name_ar : item.name_en}</h3>
                      <p className="text-[10px] md:text-xs font-bold text-primary uppercase tracking-widest">
                        {item.priceOnRequest ? t('priceOnRequest') : `${item.price?.toLocaleString()} ${t('currency')}`}
                      </p>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="text-muted-foreground/40 hover:text-destructive transition-colors p-1">
                      <Trash2 className="w-4 h-4 md:w-5 md:h-5" />
                    </button>
                  </div>
                  
                  <div className="flex justify-between items-center mt-4">
                    <div className="flex items-center gap-4 bg-secondary/20 rounded-[10px] p-1 border border-border/30">
                      <button onClick={() => updateQuantity(item.id, -1)} className="w-8 h-8 rounded-[8px] bg-white flex items-center justify-center shadow-sm text-primary active:scale-90 transition-all">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-black min-w-[20px] text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, 1)} className="w-8 h-8 rounded-[8px] bg-primary text-white flex items-center justify-center shadow-sm active:scale-90 transition-all">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm md:text-base font-black text-foreground">
                      {item.priceOnRequest ? t('priceOnRequest') : `${(item.price! * item.quantity).toLocaleString()} ${t('currency')}`}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Checkout Card */}
        <div className="lg:w-[400px] shrink-0">
          <div className="bg-white border border-border/50 rounded-[20px] p-8 space-y-8 shadow-xl sticky top-32">
            <div className="space-y-2">
              <h2 className="text-xl font-black text-foreground uppercase tracking-tight">{t('checkout')}</h2>
              <p className="text-muted-foreground text-[11px] font-bold uppercase tracking-widest">سيتم توجيهك للواتساب لإرسال الطلب</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">{t('customerName')}</label>
                <input name="name" placeholder={t('customerName')} className="w-full h-12 px-5 rounded-[12px] bg-background border border-border/50 text-sm font-bold focus:ring-4 focus:ring-primary/5 transition-all" value={formData.name} onChange={handleInputChange} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">{t('phoneNumber')}</label>
                <input name="phone" placeholder={t('phoneNumber')} type="tel" className="w-full h-12 px-5 rounded-[12px] bg-background border border-border/50 text-sm font-bold focus:ring-4 focus:ring-primary/5 transition-all" value={formData.phone} onChange={handleInputChange} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">{t('address')}</label>
                <textarea name="address" placeholder={t('address')} rows={3} className="w-full p-5 rounded-[12px] bg-background border border-border/50 text-sm font-bold focus:ring-4 focus:ring-primary/5 transition-all resize-none" value={formData.address} onChange={handleInputChange} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">{language === 'ar' ? 'التاريخ' : 'Date'}</label>
                  <input name="date" type="date" className="w-full h-12 px-5 rounded-[12px] bg-background border border-border/50 text-[10px] md:text-sm font-bold focus:ring-4 focus:ring-primary/5 transition-all" value={formData.date} onChange={handleInputChange} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">{language === 'ar' ? 'الوقت' : 'Time'}</label>
                  <input name="time" type="time" className="w-full h-12 px-5 rounded-[12px] bg-background border border-border/50 text-sm font-bold focus:ring-4 focus:ring-primary/5 transition-all" value={formData.time} onChange={handleInputChange} />
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-border/40 space-y-4">
              <div className="flex justify-between items-center px-1">
                <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">{language === 'ar' ? 'المجموع الإجمالي' : 'Grand Total'}</span>
                <span className="text-2xl font-black text-foreground">{hasPriceOnRequest ? t('priceOnRequest') : `${cartTotal.toLocaleString()} ${t('currency')}`}</span>
              </div>
              <Button 
                className="w-full h-16 rounded-[12px] bg-primary hover:bg-accent text-white font-black text-sm uppercase tracking-widest gap-3 shadow-xl active:scale-95 transition-all"
                disabled={!isFormValid}
                onClick={handleCheckout}
              >
                <MessageCircle className="w-5 h-5" />
                {t('sendOrder')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
