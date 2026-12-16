
'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Trash2, Plus, Minus, MessageCircle, ShoppingBag } from 'lucide-react';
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
    const whatsappNumber = '9677767060752';
    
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
      message += `\n*الإجمالي:* ${cartTotal} ${t('currency')}`;
    }

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${whatsappNumber}?text=${encodedMessage}`, '_blank');
  };

  const isFormValid = formData.name && formData.phone && formData.address && formData.date;

  if (cartCount === 0) {
    return (
      <div className="px-6 py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-secondary/50 rounded-xl flex items-center justify-center mx-auto text-4xl opacity-50">
          🛍️
        </div>
        <h1 className="text-xl font-black text-foreground">{t('cartEmpty')}</h1>
        <Link href="/menu">
          <Button size="lg" className="rounded-lg bg-accent px-8 font-bold">
            {t('exploreMenu')}
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-8 pb-32">
      <h1 className="text-2xl font-black mb-8 flex items-center gap-3">
        {t('navCart')}
        <span className="text-sm font-bold text-accent px-2 py-0.5 bg-soft-blush rounded-lg">
          {cartCount}
        </span>
      </h1>

      <div className="space-y-4">
        {cart.map((item) => (
          <div key={item.id} className="app-card rounded-xl p-3 flex gap-4">
            <div className="relative w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-secondary/10">
              {item.image ? (
                <Image src={item.image} alt={item.name_en} fill className="object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ShoppingBag className="w-6 h-6 text-muted-foreground opacity-20" />
                </div>
              )}
            </div>
            <div className="flex-grow flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <h3 className="text-sm font-bold line-clamp-1">{language === 'ar' ? item.name_ar : item.name_en}</h3>
                <button onClick={() => removeFromCart(item.id)} className="text-muted-foreground">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-sm font-black text-accent">
                  {item.priceOnRequest ? t('priceOnRequest') : `${item.price} ${t('currency')}`}
                </span>
                <div className="flex items-center gap-3 bg-secondary/30 rounded-lg p-1">
                  <button onClick={() => updateQuantity(item.id, -1)} className="w-6 h-6 rounded bg-white flex items-center justify-center shadow-sm">
                    <Minus className="w-3 h-3 text-accent" />
                  </button>
                  <span className="text-xs font-black min-w-[12px] text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)} className="w-6 h-6 rounded bg-accent text-white flex items-center justify-center shadow-sm">
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 p-6 bg-white border border-border rounded-xl space-y-4 shadow-sm">
        <h2 className="text-lg font-black text-foreground">{t('checkout')}</h2>
        <div className="space-y-3">
          <input name="name" placeholder={t('customerName')} className="w-full h-11 px-4 rounded-lg bg-background border border-border text-sm font-medium" value={formData.name} onChange={handleInputChange} />
          <input name="phone" placeholder={t('phoneNumber')} type="tel" className="w-full h-11 px-4 rounded-lg bg-background border border-border text-sm font-medium" value={formData.phone} onChange={handleInputChange} />
          <textarea name="address" placeholder={t('address')} rows={2} className="w-full p-4 rounded-lg bg-background border border-border text-sm font-medium resize-none" value={formData.address} onChange={handleInputChange} />
          <div className="grid grid-cols-2 gap-3">
            <input name="date" type="date" className="w-full h-11 px-4 rounded-lg bg-background border border-border text-sm font-medium" value={formData.date} onChange={handleInputChange} />
            <input name="time" type="time" className="w-full h-11 px-4 rounded-lg bg-background border border-border text-sm font-medium" value={formData.time} onChange={handleInputChange} />
          </div>
        </div>

        <div className="pt-6 border-t border-border space-y-2">
          <div className="flex justify-between text-sm font-bold">
            <span className="text-muted-foreground">{language === 'ar' ? 'المجموع' : 'Subtotal'}</span>
            <span>{hasPriceOnRequest ? t('priceOnRequest') : `${cartTotal} ${t('currency')}`}</span>
          </div>
          <Button 
            className="w-full h-12 rounded-lg bg-accent text-white font-black text-sm gap-2 shadow-sm"
            disabled={!isFormValid}
            onClick={handleCheckout}
          >
            <MessageCircle className="w-5 h-5" />
            {t('sendOrder')}
          </Button>
        </div>
      </div>
    </div>
  );
}
