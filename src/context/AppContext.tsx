'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, translations } from '@/lib/translations';

interface CartItem {
  id: string;
  name_ar: string;
  name_en: string;
  price?: number;
  priceOnRequest?: boolean;
  image: string;
  quantity: number;
}

interface Product {
  id: string;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  price: number;
  priceOnRequest: boolean;
  images: string[];
  rating: number;
  categoryId: string;
  category_name: string;
  reviews?: any[];
}

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations['en']) => string;
  isRTL: boolean;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  cartCount: number;
  favorites: Product[];
  toggleFavorite: (product: Product) => void;
  isFavorite: (productId: string) => boolean;
  isBottomNavVisible: boolean;
  setBottomNavVisible: (visible: boolean) => void;
  toggleBottomNav: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('ar');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<Product[]>([]);
  const [isBottomNavVisible, setBottomNavVisible] = useState(true);

  useEffect(() => {
    const savedLang = localStorage.getItem('chefayo_lang') as Language;
    if (savedLang) setLanguage(savedLang);
    
    const savedCart = localStorage.getItem('chefayo_cart');
    if (savedCart) setCart(JSON.parse(savedCart));

    const savedFavs = localStorage.getItem('chefayo_favs');
    if (savedFavs) setFavorites(JSON.parse(savedFavs));
  }, []);

  useEffect(() => {
    localStorage.setItem('chefayo_lang', language);
    document.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    localStorage.setItem('chefayo_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('chefayo_favs', JSON.stringify(favorites));
  }, [favorites]);

  const t = (key: keyof typeof translations['en']) => translations[language][key] || key;
  const isRTL = language === 'ar';

  const addToCart = (item: CartItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i);
      }
      return [...prev, item];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.id === id) {
        const newQty = Math.max(1, i.quantity + delta);
        return { ...i, quantity: newQty };
      }
      return i;
    }));
  };

  const clearCart = () => setCart([]);

  const toggleFavorite = (product: Product) => {
    setFavorites(prev => {
      const isAlreadyFav = prev.some(p => p.id === product.id);
      if (isAlreadyFav) {
        return prev.filter(p => p.id !== product.id);
      }
      return [...prev, product];
    });
  };

  const isFavorite = (productId: string) => favorites.some(p => p.id === productId);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const toggleBottomNav = () => setBottomNavVisible(!isBottomNavVisible);

  return (
    <AppContext.Provider value={{ 
      language, 
      setLanguage, 
      t, 
      isRTL, 
      cart, 
      addToCart, 
      removeFromCart, 
      updateQuantity, 
      clearCart,
      cartCount,
      favorites,
      toggleFavorite,
      isFavorite,
      isBottomNavVisible,
      setBottomNavVisible,
      toggleBottomNav
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
