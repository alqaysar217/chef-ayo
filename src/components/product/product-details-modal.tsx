
'use client';

import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, Heart, Star, Tag, MessageCircle, Plus, Minus, Share2, 
  Quote, X, Sparkles, Copy, Check
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { useApp } from '@/context/AppContext';
import { useToast } from "@/hooks/use-toast";

interface ProductDetailsModalProps {
  product: any;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  productReviews?: any[];
}

export function ProductDetailsModal({ 
  product, 
  isOpen, 
  onOpenChange,
  productReviews = []
}: ProductDetailsModalProps) {
  const { t, language, addToCart, toggleFavorite, isFavorite } = useApp();
  const { toast } = useToast();
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [modalQty, setModalQty] = useState(1);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveImageIdx(0);
      setModalQty(1);
      setIsCopied(false);
    }
  }, [isOpen, product?.id]);

  if (!product) return null;

  const handleOrderWhatsApp = () => {
    const whatsappNumber = '9647767060752';
    const name = language === 'ar' ? product.name_ar : product.name_en;
    const price = product.priceOnRequest ? t('priceOnRequest') : `${product.price.toLocaleString()} ${t('currency')}`;
    const total = product.priceOnRequest ? '' : `\n*الإجمالي:* ${(product.price * modalQty).toLocaleString()} ${t('currency')}`;
    const message = `*طلب مباشر من شيف آية*\n\n*المنتج:* ${name}\n*السعر:* ${price}\n*الكمية:* ${modalQty}${total}`;
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${whatsappNumber}?text=${encodedMessage}`, '_blank');
  };

  const handleToggleFavorite = () => {
    toggleFavorite(product);
    const isNowFavorite = !isFavorite(product.id);
    toast({
      title: (
        <span className="inline-flex items-center gap-1.5">
          {isNowFavorite && <Sparkles className="w-3.5 h-3.5 text-primary" />}
          <span>
            {isNowFavorite
              ? (language === 'ar' ? 'تم الحفظ في المفضلة' : 'Saved to favorites')
              : (language === 'ar' ? 'تمت الإزالة من المفضلة' : 'Removed from favorites')}
          </span>
        </span>
      ),
      description: isNowFavorite
        ? (language === 'ar' ? `أصبح ${product.name_ar} ضمن أطباقك المختارة.` : `${product.name_en} is now in your picks.`)
        : undefined,
    });
  };

  const handleShare = async () => {
    // رابط SEO الجديد للمشاركة
    const shareUrl = `${window.location.origin}/product/${product.id}`;
    
    const shareData = {
      title: language === 'ar' ? product.name_ar : product.name_en,
      text: language === 'ar' ? product.description_ar : product.description_en,
      url: shareUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Error sharing', err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
        toast({
          title: language === 'ar' ? 'تم نسخ الرابط' : 'Link copied',
          description: language === 'ar' ? 'يمكنكِ الآن مشاركة رابط المنتج مع من تحبين.' : 'Product link copied to clipboard.',
        });
      } catch (err) {
        console.error('Failed to copy', err);
      }
    }
  };

  const handleAddToCartModal = () => {
    const image = product.images?.[0] || product.image || '';
    addToCart({ ...product, quantity: modalQty, image });
    toast({
      title: (
        <span className="inline-flex items-center gap-1.5">
          <ShoppingBag className="w-3.5 h-3.5 text-primary" />
          <span>{language === 'ar' ? 'تمت الإضافة للسلة' : 'Added to cart'}</span>
        </span>
      ),
      description: language === 'ar'
        ? `تم إضافة ${modalQty} من ${product.name_ar} بنجاح.`
        : `${modalQty} of ${product.name_en} added successfully.`,
    });
  };

  const productImages = product.images && product.images.length > 0 
    ? product.images 
    : (product.gallery && product.gallery.length > 0 ? product.gallery : [product.image]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] md:max-w-2xl rounded-md p-0 overflow-hidden border-none bg-background max-h-[92vh] flex flex-col outline-none [&>button:last-of-type]:hidden" dir="rtl">
        <div className="flex flex-col overflow-y-auto custom-scrollbar">
          <div className="relative w-full">
            <div className="relative aspect-square w-full bg-secondary/10">
              <img 
                src={productImages[activeImageIdx] || ''} 
                alt={product.name_en} 
                className="w-full h-full object-cover transition-opacity duration-300" 
              />

              <DialogClose asChild>
                <button
                  type="button"
                  aria-label={language === 'ar' ? 'إغلاق' : 'Close'}
                  className="absolute top-4 right-4 z-20 h-8 w-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-foreground hover:text-primary shadow-sm active:scale-90 transition-all border border-border/20"
                >
                  <X className="w-4 h-4" />
                </button>
              </DialogClose>

              <div className="absolute top-4 left-4 flex items-center gap-2 z-20">
                <button 
                  type="button"
                  onClick={handleToggleFavorite}
                  title={language === 'ar' ? 'إضافة للمفضلة' : 'Add to favorites'}
                  className={cn(
                    "h-8 w-8 rounded-full backdrop-blur-md flex items-center justify-center shadow-sm active:scale-90 transition-all border border-border/20",
                    isFavorite(product.id) ? "bg-primary text-white" : "bg-white/90 text-primary"
                  )}
                >
                  <Heart className={cn("w-3.5 h-3.5", isFavorite(product.id) && "fill-current")} />
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  title={language === 'ar' ? 'مشاركة هذا الطبق' : 'Share this dish'}
                  className="h-8 w-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-primary shadow-sm active:scale-90 transition-all border border-border/20"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            {productImages.length > 1 && (
              <div className="flex items-center gap-2 p-3 overflow-x-auto no-scrollbar bg-white/50 backdrop-blur-sm">
                {productImages.map((img: string, i: number) => (
                  <button 
                    key={i} 
                    type="button"
                    onClick={() => setActiveImageIdx(i)} 
                    className={cn(
                      "relative w-14 h-14 rounded-md overflow-hidden flex-shrink-0 transition-all border-2", 
                      activeImageIdx === i ? "border-primary scale-105 shadow-md" : "border-transparent opacity-60 hover:opacity-100"
                    )}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <div className="p-5 md:p-8 space-y-6">
            <div className="flex justify-between items-start gap-4 text-right">
              <div className="space-y-1.5">
                <span className="text-[9px] font-black text-primary uppercase tracking-widest flex items-center gap-1 bg-primary/5 w-fit px-2 py-0.5 rounded-md">
                  <Tag className="w-2.5 h-2.5" />
                  {product.category_name}
                </span>
                <DialogTitle className="text-lg md:text-2xl font-black text-foreground leading-tight">
                  {language === 'ar' ? product.name_ar : product.name_en}
                </DialogTitle>
              </div>
              <div className="text-right">
                <p className="text-lg md:text-xl font-black text-primary mb-1">
                  {product.priceOnRequest ? t('priceOnRequest') : `${product.price.toLocaleString()} ${t('currency')}`}
                </p>
                <div className="flex items-center justify-end gap-2 text-muted-foreground">
                  <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md">
                    <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                    <span className="text-[9px] font-black text-amber-700">{product.rating ?? 5.0}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-right">
              <h4 className="text-[9px] font-black uppercase tracking-widest text-muted-foreground border-b border-border/20 pb-1.5">وصف الوجبة</h4>
              <DialogDescription className="text-xs md:text-sm font-medium text-muted-foreground leading-relaxed">
                {language === 'ar' ? product.description_ar : product.description_en}
              </DialogDescription>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="flex items-center bg-white p-0.5 rounded-md border border-border/40 shadow-sm">
                  <button type="button" onClick={() => setModalQty(Math.max(1, modalQty - 1))} className="w-8 h-8 rounded-md bg-secondary/10 flex items-center justify-center text-primary active:scale-90 transition-all">
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-xs font-black min-w-[28px] text-center">{modalQty}</span>
                  <button type="button" onClick={() => setModalQty(modalQty + 1)} className="w-8 h-8 rounded-md bg-primary text-white flex items-center justify-center shadow-md active:scale-90 transition-all">
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                <Button 
                  type="button"
                  onClick={handleAddToCartModal} 
                  variant="outline" 
                  className="flex-1 h-9 rounded-md border-primary border-2 text-primary font-black gap-1 px-2 text-[10px] min-w-0"
                >
                  <ShoppingBag className="w-3 h-3" />
                  <span className="truncate">إضافة للسلة</span>
                </Button>
              </div>
              <Button 
                type="button"
                onClick={handleOrderWhatsApp} 
                className="w-full h-11 rounded-md bg-[#25D366] hover:bg-[#1fb355] text-white font-black gap-2 text-xs shadow-md"
              >
                <MessageCircle className="w-4 h-4" />
                <span>اطلب الآن عبر واتساب</span>
              </Button>
            </div>

            {productReviews.length > 0 && (
              <div className="pt-4 border-t border-border/20 space-y-4 text-right">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2 justify-start">
                  <Quote className="w-3 h-3" />
                  آراء العميلات عن هذا المنتج
                </h4>
                <div className="space-y-3">
                  {productReviews.map((review: any) => {
                    const reviewerName = review.userName || review.name || 'عميلة';
                    return (
                      <div key={review.id} className="bg-secondary/5 p-3 rounded-lg border border-border/10 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-black text-primary">
                              {reviewerName.charAt(0)}
                            </div>
                            <span className="text-[10px] font-black text-foreground">{reviewerName}</span>
                          </div>
                          <div className="flex gap-0.5">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className={cn("w-2 h-2", i < (review.rating || 5) ? "fill-amber-400 text-amber-400" : "text-border")} />
                            ))}
                          </div>
                        </div>
                        <p className="text-[10px] font-bold text-muted-foreground leading-relaxed text-right">"{review.comment}"</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
