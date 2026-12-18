'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { 
  Star, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  MessageSquare,
  User,
  Clock,
  Plus,
  Search,
  Type,
  ListOrdered,
  X,
  Upload,
  Loader2,
  MoreVertical,
  Eye,
  EyeOff,
  ChevronDown,
  Camera,
  AlertTriangle,
  ShoppingBag,
  UserCheck,
  Filter,
  ArrowUpDown,
  Calendar
} from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  addDocumentNonBlocking,
  updateDocumentNonBlocking, 
  deleteDocumentNonBlocking 
} from '@/firebase/non-blocking-updates';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';
import { ConfirmActionDialog } from '@/components/admin/confirm-action-dialog';
import { compressImageFile } from '@/lib/image-compression';

type SortField = 'order' | 'userName' | 'createdAt' | 'rating';
type SortDirection = 'asc' | 'desc';

function forceUnlockBody() {
  if (typeof document === 'undefined') return;
  document.body.style.pointerEvents = '';
  document.body.style.overflow = '';
  document.body.removeAttribute('data-pointer-events');
  document.body.removeAttribute('data-scroll-locked');
}

export default function AdminReviews() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Sorting State
  const [sortField, setSortField] = useState<SortField>('order');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Confirmation States
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showActivateModal, setShowConfirmActivateModal] = useState(false);
  const [itemToConfirm, setItemToConfirm] = useState<any>(null);

  // Product Picker State
  const [isProdPickerOpen, setIsProdPickerOpen] = useState(false);
  const [prodSearch, setProdSearch] = useState('');

  const [formData, setFormData] = useState({
    userName: '',
    comment: '',
    rating: '5.0' as any,
    order: 1,
    image: '',
    productId: 'general', // 'general' means Chef review
    approved: true
  });

  // Fetch Reviews
  const reviewsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'reviews');
  }, [firestore]);
  const { data: reviews, isLoading } = useCollection(reviewsQuery);

  // Fetch Products for linking
  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'products');
  }, [firestore]);
  const { data: allProducts } = useCollection(productsQuery);
  const products = useMemo(() => allProducts?.filter(p => !p.isDeleted) || [], [allProducts]);

  useEffect(() => {
    if (!isDialogOpen && !showConfirmModal && !showActivateModal && !openMenuId) {
      forceUnlockBody();
      const t = setTimeout(forceUnlockBody, 120);
      return () => clearTimeout(t);
    }
  }, [isDialogOpen, showConfirmModal, showActivateModal, openMenuId]);

  const resetForm = useCallback(() => {
    setFormData({
      userName: '',
      comment: '',
      rating: '5.0',
      order: (reviews?.length || 0) + 1,
      image: '',
      productId: 'general',
      approved: true
    });
    setEditingId(null);
    setProdSearch('');
    setIsProdPickerOpen(false);
  }, [reviews?.length]);

  const runAfterMenuClose = useCallback((fn: () => void) => {
    setOpenMenuId(null);
    requestAnimationFrame(() => {
      setTimeout(() => {
        forceUnlockBody();
        fn();
      }, 60);
    });
  }, []);

  const processedReviews = useMemo(() => {
    if (!reviews) return [];
    
    // Filter
    let filtered = reviews.filter(r => 
      (r.userName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.comment || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Sort
    return filtered.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (sortField === 'order' || sortField === 'rating') {
        valA = Number(valA) || 0;
        valB = Number(valB) || 0;
      }

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [reviews, searchQuery, sortField, sortDirection]);

  const filteredProdsForSelect = useMemo(() => {
    return products.filter(p =>
      (p.name_ar || '').toLowerCase().includes(prodSearch.toLowerCase()) ||
      (p.name_en || '').toLowerCase().includes(prodSearch.toLowerCase())
    );
  }, [products, prodSearch]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingImage(true);
    try {
      const compressed = await compressImageFile(file, 300, 0.6);
      setFormData(prev => ({ ...prev, image: compressed }));
    } catch (error) {
      console.error('Image upload error:', error);
      toast({ variant: 'destructive', title: 'خطأ', description: 'تعذر معالجة الصورة.' });
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleSave = () => {
    if (!formData.userName || !formData.comment) {
      toast({ variant: 'destructive', title: 'خطأ', description: 'يرجى ملء اسم العميل ونص الرأي.' });
      return;
    }

    const isOrderDuplicate = reviews?.some(r => 
      Number(r.order) === Number(formData.order) && r.id !== editingId
    );

    if (isOrderDuplicate) {
      toast({ variant: 'destructive', title: 'خطأ في الترتيب', description: 'رقم الترتيب هذا مستخدم بالفعل في مراجعة أخرى.' });
      return;
    }

    const finalData = {
      ...formData,
      rating: parseFloat(formData.rating) || 5.0,
      order: parseInt(formData.order as any) || 1
    };

    if (editingId) {
      const docRef = doc(firestore, 'reviews', editingId);
      updateDocumentNonBlocking(docRef, finalData);
    } else {
      const colRef = collection(firestore, 'reviews');
      addDocumentNonBlocking(colRef, { ...finalData, createdAt: new Date().toISOString() });
    }

    setIsDialogOpen(false);
    forceUnlockBody();
    setTimeout(resetForm, 120);
    toast({ title: 'تم الحفظ', description: 'تم تحديث قائمة الآراء بنجاح.' });
  };

  const handleEdit = (review: any) => {
    setEditingId(review.id);
    setFormData({
      userName: review.userName || '',
      comment: review.comment || '',
      rating: (review.rating || 5).toString(),
      order: review.order || 1,
      image: review.image || '',
      productId: review.productId || 'general',
      approved: review.approved ?? true
    });
    setIsDialogOpen(true);
  };

  const confirmToggleApprove = () => {
    if (!itemToConfirm) return;
    const nextApproved = !itemToConfirm.approved;
    const docRef = doc(firestore, 'reviews', itemToConfirm.id);
    updateDocumentNonBlocking(docRef, { approved: nextApproved });
    toast({
      title: nextApproved ? 'تم النشر' : 'تم الإخفاء',
      description: nextApproved ? 'سيظهر الرأي الآن للعملاء.' : 'تم إخفاء الرأي من الواجهة.'
    });
    setItemToConfirm(null);
    forceUnlockBody();
  };

  const confirmDelete = () => {
    if (!itemToConfirm) return;
    const docRef = doc(firestore, 'reviews', itemToConfirm.id);
    deleteDocumentNonBlocking(docRef);
    setItemToConfirm(null);
    forceUnlockBody();
    toast({ title: 'تم الحذف', description: 'تم حذف الرأي نهائياً.' });
  };

  const selectedProdName = useMemo(() => {
    if (formData.productId === 'general') return 'رأي عام عن الشيف';
    return products.find(p => p.id === formData.productId)?.name_ar || 'اختر المنتج...';
  }, [formData.productId, products]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative z-10" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-primary/5 pb-6">
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">إدارة آراء العملاء</h1>
          <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] mt-1 opacity-70">إضاءة على تجارب العملاء المميزة</p>
        </div>
        <Button
          type="button"
          onClick={() => { resetForm(); setIsDialogOpen(true); }}
          className="bg-primary hover:bg-accent text-white h-12 px-6 rounded-md shadow-lg shadow-primary/20 active:scale-95 transition-all gap-2 font-black text-xs"
        >
          <Plus className="w-5 h-5" />
          <span>إضافة رأي</span>
        </Button>
      </div>

      {/* Row Search/Filter */}
      <div className="flex items-center gap-2">
        <div className="relative flex-grow">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
          <Input
            placeholder="ابحثي في الآراء أو أسماء العملاء..."
            className="pr-12 h-14 bg-white/80 border-border/40 text-[12px] font-bold shadow-sm rounded-md focus:ring-primary/20 text-right"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" className="h-14 px-4 bg-white/80 border-border/40 text-primary gap-2 font-black text-[10px] uppercase shadow-sm">
              <Filter className="w-4 h-4" />
              <ArrowUpDown className="w-3 h-3 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 font-tajawal rounded-md border-border/40 shadow-xl z-[120]" dir="rtl">
            <DropdownMenuItem onClick={() => setSortField('order')} className={cn('gap-2 text-[11px] font-black cursor-pointer py-3 text-right', sortField === 'order' && 'text-primary bg-primary/5')}>
              <ListOrdered className="w-4 h-4" /> الترتيب {sortField === 'order' && (sortDirection === 'asc' ? '↑' : '↓')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortField('userName')} className={cn('gap-2 text-[11px] font-black cursor-pointer py-3 text-right', sortField === 'userName' && 'text-primary bg-primary/5')}>
              <Type className="w-4 h-4" /> اسم العميل {sortField === 'userName' && (sortDirection === 'asc' ? '↑' : '↓')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortField('rating')} className={cn('gap-2 text-[11px] font-black cursor-pointer py-3 text-right', sortField === 'rating' && 'text-primary bg-primary/5')}>
              <Star className="w-4 h-4" /> التقييم {sortField === 'rating' && (sortDirection === 'asc' ? '↑' : '↓')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortField('createdAt')} className={cn('gap-2 text-[11px] font-black cursor-pointer py-3 text-right', sortField === 'createdAt' && 'text-primary bg-primary/5')}>
              <Calendar className="w-4 h-4" /> التاريخ {sortField === 'createdAt' && (sortDirection === 'asc' ? '↑' : '↓')}
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-border/10" />
            <DropdownMenuItem onClick={() => setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')} className="gap-2 text-[11px] font-black text-primary cursor-pointer py-3 text-right">
              <ArrowUpDown className="w-4 h-4" /> تبديل اتجاه الفرز
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Main Add/Edit Dialog */}
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            forceUnlockBody();
            setTimeout(resetForm, 120);
          }
        }}
      >
        <DialogContent
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            forceUnlockBody();
          }}
          className="p-0 border-none bg-background shadow-2xl rounded-xl overflow-hidden max-w-[92vw] sm:max-w-[500px] h-[90vh] flex flex-col outline-none"
          dir="rtl"
        >
          <ScrollArea className="flex-grow p-6">
            <div className="space-y-6 pb-12" dir="rtl">
              <DialogHeader className="border-b border-border/10 pb-4 mb-2 text-right">
                <DialogTitle className="text-[11px] font-black text-primary uppercase tracking-[0.2em] flex items-center justify-start gap-2">
                  <UserCheck className="w-4 h-4" />
                  {editingId ? 'تعديل رأي العميل' : 'إضافة تجربة عميلة جديدة'}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-5 px-1 text-right">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">اسم العميل (أو اللقب)</label>
                  <div className="relative">
                     <Type className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
                     <Input 
                      value={formData.userName} 
                      onChange={e => setFormData({ ...formData, userName: e.target.value })} 
                      className="h-12 pr-10 text-[12px] font-bold bg-white border-border/40 text-right" 
                      placeholder="مثال: سارة أحمد"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">رقم الترتيب</label>
                    <div className="relative">
                      <ListOrdered className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
                      <Input 
                        type="number" 
                        value={formData.order} 
                        onChange={e => setFormData({ ...formData, order: parseInt(e.target.value) || 1 })} 
                        className="h-12 pr-10 text-[12px] font-bold bg-white border-border/40 text-right" 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">التقييم (0.0 - 5.0)</label>
                    <div className="relative">
                      <Star className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-500 fill-amber-500" />
                      <Input 
                        type="text" 
                        inputMode="decimal"
                        value={formData.rating} 
                        onChange={e => {
                          const val = e.target.value;
                          if (val === '' || /^[0-5]?(\.\d?)?$/.test(val)) {
                            setFormData({ ...formData, rating: val });
                          }
                        }}
                        onBlur={() => {
                          let val = parseFloat(formData.rating);
                          if (isNaN(val)) val = 5.0;
                          if (val > 5) val = 5.0;
                          setFormData({ ...formData, rating: val.toFixed(1) });
                        }}
                        className="h-12 pr-10 text-[12px] font-bold bg-white border-border/40 text-right" 
                        placeholder="5.0"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">نوع الرأي (ارتباط)</label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsProdPickerOpen(!isProdPickerOpen)}
                      className="w-full h-12 flex items-center justify-between px-4 bg-white border border-border/40 rounded-md text-[12px] font-bold text-right"
                    >
                      <div className="flex items-center gap-2">
                        {formData.productId === 'general' ? <UserCheck className="w-4 h-4 text-primary/40" /> : <ShoppingBag className="w-4 h-4 text-primary/40" />}
                        <span>{selectedProdName}</span>
                      </div>
                      <ChevronDown className={cn("w-4 h-4 transition-transform", isProdPickerOpen && "rotate-180")} />
                    </button>

                    {isProdPickerOpen && (
                      <div className="absolute top-full right-0 w-full mt-1 bg-white border border-border shadow-xl rounded-md z-[150] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="p-2 border-b border-border/40 bg-secondary/5">
                          <div className="relative" dir="rtl">
                            <Search className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-primary/40" />
                            <input
                              placeholder="ابحثي عن منتج..."
                              className="w-full h-9 pr-8 pl-2 bg-background border border-border/40 rounded-md text-[11px] font-bold outline-none text-right"
                              value={prodSearch}
                              onChange={(e) => setProdSearch(e.target.value)}
                              autoFocus
                            />
                          </div>
                        </div>
                        <ScrollArea className="max-h-48">
                          <div className="p-1">
                            <button
                              type="button"
                              onClick={() => {
                                setFormData({ ...formData, productId: 'general' });
                                setIsProdPickerOpen(false);
                              }}
                              className={cn(
                                "w-full text-right px-3 py-2.5 text-[11px] font-bold rounded-md hover:bg-primary/5 flex items-center gap-2",
                                formData.productId === 'general' && "bg-primary/10 text-primary"
                              )}
                            >
                              <UserCheck className="w-3.5 h-3.5 opacity-50" />
                              رأي عام عن الشيف
                            </button>
                            {filteredProdsForSelect.length > 0 && <DropdownMenuSeparator className="my-1 bg-border/20" />}
                            {filteredProdsForSelect.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  setFormData({ ...formData, productId: item.id });
                                  setIsProdPickerOpen(false);
                                }}
                                className={cn(
                                  "w-full text-right px-3 py-2.5 text-[11px] font-bold rounded-md hover:bg-primary/5 flex items-center gap-2",
                                  formData.productId === item.id && "bg-primary/10 text-primary"
                                )}
                              >
                                <ShoppingBag className="w-3.5 h-3.5 opacity-50" />
                                {item.name_ar}
                              </button>
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">نص الرأي</label>
                  <Textarea 
                    value={formData.comment} 
                    onChange={e => setFormData({ ...formData, comment: e.target.value })} 
                    className="min-h-[120px] text-[12px] font-bold bg-white border-border/40 text-right leading-relaxed" 
                    placeholder="اكتبي ما قالته العميلة بكل حب..."
                  />
                </div>

                <div className="space-y-3 pt-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">صورة العميلة (اختياري)</label>
                  <div className="flex flex-col items-center gap-4 p-6 border-2 border-dashed border-border/60 rounded-md bg-white relative">
                    {formData.image ? (
                      <div className="relative w-24 h-24 rounded-full overflow-hidden shadow-md ring-2 ring-primary/20 bg-white">
                        <img src={formData.image} alt="Customer" className="w-full h-full object-cover" />
                        <button type="button" onClick={() => setFormData({ ...formData, image: '' })} className="absolute top-1 right-1 bg-black/60 text-white p-1.5 rounded-full">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-3 py-4 text-muted-foreground">
                        {isProcessingImage ? <Loader2 className="w-10 h-10 animate-spin text-primary/60" /> : <Camera className="w-10 h-10 opacity-20" />}
                        <p className="text-[10px] font-bold uppercase tracking-tight">ارفعي صورة رمزية</p>
                      </div>
                    )}
                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={handleImageUpload} disabled={isProcessingImage} />
                  </div>
                </div>
              </div>
            </div>
          </ScrollArea>

          <div className="p-4 border-t border-border/10 bg-white flex gap-3 shrink-0" dir="rtl">
            <Button type="button" onClick={handleSave} disabled={isProcessingImage} className="flex-grow bg-primary hover:bg-accent text-white text-[12px] font-black h-14 shadow-md gap-3">
              {isProcessingImage ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
              <span>حفظ الرأي</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsDialogOpen(false);
                forceUnlockBody();
              }}
              className="h-14 text-[12px] font-black border-border/40 px-8"
            >
              إلغاء
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialogs */}
      <ConfirmActionDialog
        open={showConfirmModal}
        onOpenChange={(open) => {
          setShowConfirmModal(open);
          if (!open) setTimeout(() => setItemToConfirm(null), 120);
        }}
        title="تأكيد حذف الرأي؟"
        description={`هل أنتِ متأكدة من حذف رأي العميل "${itemToConfirm?.userName || ''}" نهائياً؟`}
        icon={<AlertTriangle className="w-10 h-10" />}
        iconContainerClassName="bg-rose-50 text-primary"
        onConfirm={confirmDelete}
      />

      <ConfirmActionDialog
        open={showActivateModal}
        onOpenChange={(open) => {
          setShowConfirmActivateModal(open);
          if (!open) setTimeout(() => setItemToConfirm(null), 120);
        }}
        title={itemToConfirm?.approved ? 'إيقاف عرض الرأي؟' : 'نشر الرأي؟'}
        description={`هل تودين ${itemToConfirm?.approved ? 'إخفاء' : 'إظهار'} هذا الرأي للعملاء في واجهة البوتيك؟`}
        icon={itemToConfirm?.approved ? <EyeOff className="w-10 h-10" /> : <Eye className="w-10 h-10" />}
        iconContainerClassName={itemToConfirm?.approved ? 'bg-amber-50 text-amber-500' : 'bg-emerald-50 text-emerald-500'}
        onConfirm={confirmToggleApprove}
      />

      {/* Reviews List */}
      <div className="grid grid-cols-1 gap-4 pb-20 mt-2">
        {isLoading ? (
          [1, 2, 3].map(i => <div key={i} className="h-32 bg-white/50 animate-pulse rounded-md" />)
        ) : processedReviews.length === 0 ? (
          <div className="py-24 text-center opacity-30 flex flex-col items-center gap-4 bg-white/50 rounded-xl border border-dashed border-primary/20">
            <MessageSquare className="w-16 h-16 text-primary" />
            <p className="text-[12px] font-black uppercase tracking-[0.3em]">لا توجد آراء مسجلة حالياً</p>
          </div>
        ) : (
          processedReviews.map((review) => (
            <Card
              key={review.id}
              className={cn(
                'border-none shadow-sm overflow-hidden bg-white/90 backdrop-blur-sm ring-1 ring-border/20 group rounded-md transition-all',
                !review.approved && 'opacity-60'
              )}
            >
              <CardContent className="p-4 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-grow min-w-0">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0 overflow-hidden relative shadow-inner border border-primary/5">
                      {review.image ? (
                        <img src={review.image} alt={review.userName} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-6 h-6" />
                      )}
                      <span className="absolute -top-1 -right-1 bg-primary text-white text-[8px] font-black w-4.5 h-4.5 flex items-center justify-center rounded-full shadow-md border border-white">
                        {review.order || 1}
                      </span>
                    </div>
                    <div className="min-w-0 space-y-0.5 text-right">
                      <div className="flex items-center justify-start gap-2">
                        <h3 className="text-[13px] font-black text-foreground truncate">{review.userName}</h3>
                        {!review.approved && (
                          <span className="text-[7px] font-black bg-muted text-muted-foreground px-1.5 py-0.5 rounded uppercase tracking-widest">غير منشور</span>
                        )}
                      </div>
                      <div className="flex items-center justify-start gap-3">
                        <div className="flex gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={cn("w-2.5 h-2.5", i < review.rating ? "fill-amber-400 text-amber-400" : "text-border")} />
                          ))}
                        </div>
                        <div className="flex items-center gap-1 text-primary">
                          {review.productId === 'general' ? <UserCheck className="w-2.5 h-2.5" /> : <ShoppingBag className="w-2.5 h-2.5" />}
                          <span className="text-[8px] font-black uppercase truncate max-w-[120px]">
                            {review.productId === 'general' 
                              ? 'رأي عام عن الشيف' 
                              : products.find(p => p.id === review.productId)?.name_ar}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <DropdownMenu
                    open={openMenuId === review.id}
                    onOpenChange={(isOpen) => setOpenMenuId(isOpen ? review.id : null)}
                  >
                    <DropdownMenuTrigger asChild>
                      <Button type="button" variant="ghost" size="icon" className="text-muted-foreground hover:text-primary h-10 w-10 shrink-0">
                        <MoreVertical className="w-5 h-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 font-tajawal rounded-md border-border/40 shadow-xl z-[110]" dir="rtl">
                      <DropdownMenuItem
                        onSelect={(e) => {
                          e.preventDefault();
                          runAfterMenuClose(() => handleEdit(review));
                        }}
                        className="gap-3 py-3 text-[11px] font-black cursor-pointer text-right"
                      >
                        <Clock className="w-4 h-4 text-primary" /> تعديل البيانات
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={(e) => {
                          e.preventDefault();
                          runAfterMenuClose(() => {
                            setItemToConfirm(review);
                            setShowConfirmActivateModal(true);
                          });
                        }}
                        className="gap-3 py-3 text-[11px] font-black cursor-pointer text-right"
                      >
                        {review.approved ? (
                          <>
                            <EyeOff className="w-4 h-4 text-amber-500" /> إيقاف النشر
                          </>
                        ) : (
                          <>
                            <Eye className="w-4 h-4 text-emerald-500" /> نشر في الواجهة
                          </>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-border/20" />
                      <DropdownMenuItem
                        onSelect={(e) => {
                          e.preventDefault();
                          runAfterMenuClose(() => {
                            setItemToConfirm(review);
                            setShowConfirmModal(true);
                          });
                        }}
                        className="gap-3 py-3 text-[11px] font-black text-destructive cursor-pointer hover:bg-destructive/5 text-right"
                      >
                        <Trash2 className="w-4 h-4" /> حذف نهائي
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="bg-secondary/5 p-3 rounded-md border border-border/10 italic text-right">
                  <p className="text-[11px] text-muted-foreground leading-relaxed leading-[1.8]">
                    "{review.comment}"
                  </p>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
