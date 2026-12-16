
'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, MessageCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function CartPage() {
  const { t, language, isRTL, cart, updateQuantity, removeFromCart, cartCount } = useApp();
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
    } else {
      message += `\n*الإجمالي النهائي سيتم تأكيده من قبل الشيف*`;
    }

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${whatsappNumber}?text=${encodedMessage}`, '_blank');
  };

  const isFormValid = formData.name && formData.phone && formData.address && formData.date;

  if (cartCount === 0) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center space-y-8">
        <div className="w-32 h-32 bg-secondary rounded-full flex items-center justify-center mx-auto text-6xl">
          🛍️
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-black text-foreground">{t('cartEmpty')}</h1>
        </div>
        <Link href="/menu">
          <Button size="lg" className="h-16 px-10 rounded-2xl bg-accent hover:bg-accent/90 text-white font-black text-lg">
            {t('exploreMenu')}
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 sm:py-12">
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Cart Items */}
        <div className="flex-grow space-y-8">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-black text-foreground flex items-center gap-4">
              {t('navCart')}
              <span className="text-lg font-bold text-accent px-3 py-1 bg-secondary rounded-full">
                {cartCount}
              </span>
            </h1>
            <Button variant="ghost" className="text-foreground/40 font-bold hover:text-destructive gap-2">
              <Trash2 className="w-5 h-5" />
              {language === 'ar' ? 'مسح الكل' : 'Clear all'}
            </Button>
          </div>

          <div className="space-y-4">
            {cart.map((item) => (
              <div 
                key={item.id}
                className="flex items-center gap-4 sm:gap-6 p-4 sm:p-6 bg-white rounded-[2rem] border border-border shadow-sm"
              >
                <div className="relative w-20 h-20 sm:w-28 sm:h-28 rounded-2xl overflow-hidden flex-shrink-0 border border-border">
                  <Image src={item.image} alt={item.name_en} fill className="object-cover" />
                </div>
                <div className="flex-grow space-y-1 sm:space-y-2">
                  <h3 className="text-base sm:text-xl font-black text-foreground leading-tight">
                    {language === 'ar' ? item.name_ar : item.name_en}
                  </h3>
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      {item.priceOnRequest ? (
                        <p className="text-xs sm:text-sm font-bold text-accent uppercase">
                          {t('priceOnRequest')}
                        </p>
                      ) : (
                        <p className="text-base sm:text-xl font-black text-foreground">
                          {item.price} <span className="text-xs sm:text-sm font-bold text-foreground/40">{t('currency')}</span>
                        </p>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-3 sm:gap-4 bg-secondary/50 rounded-xl p-1 sm:p-1.5">
                      <button 
                        onClick={() => updateQuantity(item.id, -1)}
                        className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-white shadow-sm flex items-center justify-center text-accent active:scale-90 transition-all"
                      >
                        <Minus className="w-4 h-4 sm:w-5 h-5" />
                      </button>
                      <span className="text-base sm:text-lg font-black min-w-[20px] text-center">
                        {item.quantity}
                      </span>
                      <button 
                        onClick={() => updateQuantity(item.id, 1)}
                        className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-accent text-white shadow-lg shadow-accent/20 flex items-center justify-center active:scale-90 transition-all"
                      >
                        <Plus className="w-4 h-4 sm:w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => removeFromCart(item.id)}
                  className="p-2 text-foreground/20 hover:text-destructive transition-colors hidden sm:block"
                >
                  <Trash2 className="w-6 h-6" />
                </button>
              </div>
            ))}
          </div>

          <div className="p-8 bg-secondary/30 rounded-[2.5rem] space-y-4">
            <div className="flex justify-between items-center text-foreground/60 font-bold">
              <span>{language === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</span>
              <span>{hasPriceOnRequest ? t('priceOnRequest') : `${cartTotal} ${t('currency')}`}</span>
            </div>
            <div className="flex justify-between items-center text-foreground/60 font-bold">
              <span>{language === 'ar' ? 'رسوم التوصيل' : 'Delivery Fee'}</span>
              <span className="text-accent">{language === 'ar' ? 'يحدد لاحقاً' : 'TBD'}</span>
            </div>
            <div className="pt-4 border-t border-border flex justify-between items-center text-2xl sm:text-3xl font-black">
              <span>{language === 'ar' ? 'الإجمالي الكلي' : 'Total'}</span>
              <span className="text-accent">{hasPriceOnRequest ? t('priceOnRequest') : `${cartTotal} ${t('currency')}`}</span>
            </div>
          </div>
        </div>

        {/* Checkout Form */}
        <div className="w-full lg:w-[450px] flex-shrink-0">
          <div className="bg-white p-8 sm:p-10 rounded-[3rem] border border-border shadow-xl space-y-8 sticky top-32">
            <h2 className="text-3xl font-black text-foreground">{t('checkout')}</h2>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground/60 px-2">{t('customerName')}</label>
                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Sara Ahmed"
                  className="w-full h-14 px-6 rounded-2xl bg-background border border-border focus:border-accent focus:ring-4 focus:ring-accent/5 transition-all font-bold"
                  value={formData.name}
                  onChange={handleInputChange}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground/60 px-2">{t('phoneNumber')}</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="07XXXXXXXX"
                  className="w-full h-14 px-6 rounded-2xl bg-background border border-border focus:border-accent focus:ring-4 focus:ring-accent/5 transition-all font-bold"
                  value={formData.phone}
                  onChange={handleInputChange}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground/60 px-2">{t('address')}</label>
                <textarea
                  name="address"
                  rows={2}
                  placeholder="Neighborhood, building, floor..."
                  className="w-full p-6 rounded-2xl bg-background border border-border focus:border-accent focus:ring-4 focus:ring-accent/5 transition-all font-bold resize-none"
                  value={formData.address}
                  onChange={handleInputChange}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-foreground/60 px-2">{language === 'ar' ? 'التاريخ' : 'Date'}</label>
                  <input
                    type="date"
                    name="date"
                    className="w-full h-14 px-4 rounded-2xl bg-background border border-border focus:border-accent transition-all font-bold"
                    value={formData.date}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-foreground/60 px-2">{language === 'ar' ? 'الوقت' : 'Time'}</label>
                  <input
                    type="time"
                    name="time"
                    className="w-full h-14 px-4 rounded-2xl bg-background border border-border focus:border-accent transition-all font-bold"
                    value={formData.time}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground/60 px-2">{t('notes')}</label>
                <textarea
                  name="notes"
                  rows={2}
                  placeholder="Anything else we should know?"
                  className="w-full p-6 rounded-2xl bg-background border border-border focus:border-accent transition-all font-bold resize-none"
                  value={formData.notes}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <Button 
              size="lg" 
              className="w-full h-18 rounded-[1.5rem] bg-[#25D366] hover:bg-[#20ba5a] text-white font-black text-xl shadow-xl shadow-green-500/20 gap-3"
              disabled={!isFormValid}
              onClick={handleCheckout}
            >
              <MessageCircle className="w-6 h-6" />
              {t('sendOrder')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
