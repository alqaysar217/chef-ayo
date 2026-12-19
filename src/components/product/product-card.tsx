'use client';
import React from 'react';
import { ShoppingBag, Heart, Tag, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export function ProductCard({ 
  product, 
  onClick, 
  isFav, 
  onFavToggle, 
  categoryName 
}: { 
  product: any, 
  onClick: () => void, 
  isFav: boolean, 
  onFavToggle: (e: any) => void,
  categoryName?: string
}) {
  const { t, language, addToCart } = useApp();
  const { toast } = useToast();

  const coverImage = product.image || (product.images && product.images[0]) || (product.gallery && product.gallery[0]) || '';

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({ ...product, quantity: 1, image: coverImage });
    toast({
      title: (
        <span className="inline-flex items-center gap-1.5">
          <ShoppingBag className="w-3.5 h-3.5 text-primary" />
          <span>{language === 'ar' ? 'تمت الإضافة' : 'Added'}</span>
        </span>
      ),
      description: language === 'ar'
        ? `تم إضافة ${product.name_ar} إلى سلتك.`
        : `${product.name_en} added to cart.`,
    });
  };

  return (
    <div 
      onClick={onClick}
      className="app-card rounded-md overflow-hidden flex flex-col h-full border-none ring-1 ring-border/30 cursor-pointer active:scale-95 transition-all bg-white"
    >
      {/* Image Container with padding and object-contain to prevent edge cropping */}
      <div className="relative aspect-[4/3] overflow-hidden m-1.5 rounded-sm bg-secondary/10 p-2">
        {coverImage ? (
          <img
            src={coverImage}
            alt={language === 'ar' ? product.name_ar : product.name_en}
            className="w-full h-full object-contain transition-transform duration-700 hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingBag className="w-6 h-6 text-muted-foreground opacity-20" />
          </div>
        )}
        
        <button 
          type="button"
          onClick={onFavToggle}
          aria-label={language === 'ar' ? 'المفضلة' : 'Favorite'}
          className={cn(
            "absolute top-1.5 right-1.5 h-6 w-6 rounded-full backdrop-blur-sm flex items-center justify-center shadow-sm active:scale-90 transition-all",
            isFav ? "bg-primary text-white" : "bg-white/90 text-primary"
          )}
        >
          <Heart className={cn("w-3 h-3", isFav && "fill-current")} />
        </button>
      </div>
      
      <div className="px-3 pt-0.5 pb-3 flex flex-col flex-grow">
        <div className="flex items-center gap-1 mb-0.5">
          <Tag className="w-2 h-2 text-primary/70" />
          <span className="text-[8px] font-black uppercase tracking-widest text-primary/70">{categoryName}</span>
        </div>
        <h3 className="text-[11px] font-black text-foreground leading-tight line-clamp-1">
          {language === 'ar' ? product.name_ar : product.name_en}
        </h3>
        <div className="mt-auto pt-2 flex items-center justify-between gap-1">
          <div className="flex items-center gap-1 min-w-0">
            <Wallet className="w-2.5 h-2.5 text-primary shrink-0" />
            <span className="text-[9px] font-black text-foreground truncate">
              {product.priceOnRequest ? t('priceOnRequest') : `${product.price.toLocaleString()} ${t('currency')}`}
            </span>
          </div>
          <Button 
            type="button"
            onClick={handleAddToCart}
            className="h-7 rounded-md bg-primary text-white shadow-sm active:scale-90 transition-all hover:bg-accent text-[9px] font-black px-2 flex gap-1 shrink-0"
          >
            <ShoppingBag className="h-3 w-3" />
            <span>{language === 'ar' ? 'إضافة' : 'Add'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
