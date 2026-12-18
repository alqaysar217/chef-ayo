'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import {
  Plus,
  Trash2,
  Edit,
  ShoppingBag,
  Search,
  Tag,
  Wallet,
  ImageIcon,
  Filter,
  Type,
  ListOrdered,
  Star,
  User,
  X,
  Upload,
  Loader2,
  CheckCircle2,
  MoreVertical,
  Eye,
  EyeOff,
  PlusCircle,
  ChevronDown,
  Camera,
  AlertTriangle
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  addDocumentNonBlocking,
  updateDocumentNonBlocking
} from '@/firebase/non-blocking-updates';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';

interface ProductReview {
  userName: string;
  comment: string;
  image?: string;
  order: number;
}

export default function AdminProducts() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState('all');

  // Modals States
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showActivateModal, setShowConfirmActivateModal] = useState(false);
  const [itemToConfirm, setItemToConfirm] = useState<any>(null);

  // Custom Category Selector State
  const [isCatPickerOpen, setIsCatPickerOpen] = useState(false);
  const [catSearch, setCatSearch] = useState('');

  const [formData, setFormData] = useState({
    name_ar: '',
    description_ar: '',
    price: '' as any,
    order: 1,
    rating: '5.0' as any,
    categoryId: '',
    image: '',
    gallery: [] as string[],
    reviews: [] as ProductReview[],
    available: true
  });

  const categoriesQuery = useMemoFirebase(() => collection(firestore, 'categories'), [firestore]);
  const { data: allCategories } = useCollection(categoriesQuery);
  const categories = useMemo(() => allCategories?.filter(c => !c.isDeleted && c.active) || [], [allCategories]);

  const productsQuery = useMemoFirebase(() => collection(firestore, 'products'), [firestore]);
  const { data: allProducts, isLoading } = useCollection(productsQuery);
  const products = useMemo(() => allProducts?.filter(p => !p.isDeleted) || [], [allProducts]);

  const resetForm = () => {
    setFormData({
      name_ar: '', description_ar: '', price: '', order: products.length + 1,
      rating: '5.0', categoryId: '', image: '', gallery: [], reviews: [], available: true
    });
    setEditingId(null);
    setCatSearch('');
    setIsCatPickerOpen(false);
  };

  // فك قفل التفاعل وضبط الفورم بأمان بعد إغلاق النوافذ (خصوصاً عند الضغط على إلغاء)
  useEffect(() => {
    if (!isDialogOpen) {
      setIsCatPickerOpen(false);
      resetForm();
    }
  }, [isDialogOpen]);

  useEffect(() => {
    if (!showConfirmModal && !showActivateModal) {
      setItemToConfirm(null);
    }
  }, [showConfirmModal, showActivateModal]);

  useEffect(() => {
    if (!isDialogOpen && !showConfirmModal && !showActivateModal) {
      const releaseLock = () => {
        if (document.body.style.pointerEvents === 'none') {
          document.body.style.pointerEvents = '';
        }
      };
      releaseLock();
      const t = setTimeout(releaseLock, 80);
      return () => clearTimeout(t);
    }
  }, [isDialogOpen, showConfirmModal, showActivateModal]);

  const filteredProducts = products.filter(p => {
    const productName = (p.name_ar || '').toLowerCase();
    const matchesSearch = productName.includes(searchQuery.toLowerCase());
    const matchesCat = selectedCatFilter === 'all' || p.categoryId === selectedCatFilter;
    return matchesSearch && matchesCat;
  });

  const filteredCatsForSelect = useMemo(() => {
    return categories.filter(c =>
      (c.name_ar || '').toLowerCase().includes(catSearch.toLowerCase()) ||
      (c.name_en || '').toLowerCase().includes(catSearch.toLowerCase())
    );
  }, [categories, catSearch]);

  const compressImage = (file: File, maxSize: number = 500): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxSize) {
              height *= maxSize / width;
              width = maxSize;
            }
          } else {
            if (height > maxSize) {
              width *= maxSize / height;
              height = maxSize;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.6));
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'main' | 'gallery' | 'review', reviewIndex?: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingImage(true);
    try {
      const base64 = await compressImage(file, type === 'review' ? 200 : 500);

      if (type === 'main') {
        setFormData(prev => ({ ...prev, image: base64 }));
      } else if (type === 'gallery') {
        setFormData(prev => ({ ...prev, gallery: [...prev.gallery, base64] }));
      } else if (type === 'review' && reviewIndex !== undefined) {
        const newReviews = [...formData.reviews];
        newReviews[reviewIndex].image = base64;
        setFormData(prev => ({ ...prev, reviews: newReviews }));
      }
    } catch (err) {
      console.error("Image upload error", err);
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleSave = () => {
    if (!formData.name_ar || !formData.categoryId) {
      toast({ variant: 'destructive', title: 'خطأ', description: 'يرجى ملء الاسم واختيار القسم.' });
      return;
    }

    const dataToSave = {
      ...formData,
      price: parseFloat(formData.price) || 0,
      rating: parseFloat(formData.rating) || 0,
      order: parseInt(formData.order as any) || 1,
      reviews: formData.reviews.map(r => ({
        ...r,
        userName: r.userName || 'أحد عملائنا ✨',
        order: parseInt(r.order as any) || 1
      }))
    };

    if (editingId) {
      const docRef = doc(firestore, 'products', editingId);
      updateDocumentNonBlocking(docRef, dataToSave);
    } else {
      const colRef = collection(firestore, 'products');
      addDocumentNonBlocking(colRef, { ...dataToSave, isDeleted: false, createdAt: new Date().toISOString() });
    }

    setIsDialogOpen(false);
    toast({ title: 'تم الحفظ بنجاح', description: 'تم تحديث قائمة المنيو الخاصة بكِ.' });
  };

  const handleEdit = (product: any) => {
    setEditingId(product.id);
    setIsCatPickerOpen(false);
    setFormData({
      name_ar: product.name_ar || '',
      description_ar: product.description_ar || '',
      price: product.price?.toString() || '',
      order: product.order || 1,
      rating: product.rating?.toString() || '5.0',
      categoryId: product.categoryId || '',
      image: product.image || '',
      gallery: product.gallery || [],
      reviews: product.reviews || [],
      available: product.available ?? true
    });
    setIsDialogOpen(true);
  };

  const confirmToggleAvailable = () => {
    if (!itemToConfirm) return;
    const nextAvailable = !itemToConfirm.available;
    const docRef = doc(firestore, 'products', itemToConfirm.id);
    updateDocumentNonBlocking(docRef, { available: nextAvailable });
    toast({
      title: nextAvailable ? 'تم التنشيط' : 'تم الإخفاء',
      description: nextAvailable ? 'سيظهر المنتج الآن للعملاء.' : 'تم إخفاء المنتج من المنيو.'
    });
    setShowConfirmActivateModal(false);
  };

  const confirmDelete = () => {
    if (!itemToConfirm) return;
    const docRef = doc(firestore, 'products', itemToConfirm.id);
    updateDocumentNonBlocking(docRef, { isDeleted: true, deletedAt: new Date().toISOString() });
    toast({ title: 'تم الحفظ', description: 'نقل المنتج إلى سلة المحذوفات.' });
    setShowConfirmModal(false);
  };

  const addReviewField = () => {
    setFormData(prev => ({
      ...prev,
      reviews: [...prev.reviews, { userName: '', comment: '', image: '', order: prev.reviews.length + 1 }]
    }));
  };

  const updateReview = (index: number, field: string, value: any) => {
    const newReviews = [...formData.reviews];
    (newReviews[index] as any)[field] = value;
    setFormData({ ...formData, reviews: newReviews });
  };

  const removeReview = (index: number) => {
    setFormData(prev => ({
      ...prev,
      reviews: prev.reviews.filter((_, i) => i !== index)
    }));
  };

  const selectedCategoryName = categories.find(c => c.id === formData.categoryId)?.name_ar || 'اختر القسم المناسب';

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative z-10" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-primary/5 pb-6">
        <div className="text-right">
          <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">إدارة المنتجات</h1>
          <p className="text-muted-foreground text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] mt-1 opacity-70">أطباق المنيو الشهية</p>
        </div>
        <Button
          type="button"
          onClick={() => { resetForm(); setIsDialogOpen(true); }}
          className="bg-primary hover:bg-accent text-white h-11 px-4 sm:px-6 rounded-md shadow-lg shadow-primary/20 active:scale-95 transition-all gap-2 font-black text-[10px] sm:text-xs shrink-0"
        >
          <Plus className="w-4 h-4 sm:w-5 h-5" />
          <span>إضافة منتج</span>
        </Button>
      </div>

      {/* Row Filters */}
      <div className="flex items-center gap-2">
        <div className="relative flex-grow">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
          <Input
            placeholder="ابحثي عن منتج..."
            className="pr-12 h-14 bg-white/80 border-border/40 text-[12px] font-bold shadow-sm rounded-md focus:ring-primary/20 text-right"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <Select value={selectedCatFilter} onValueChange={setSelectedCatFilter}>
          <SelectTrigger className="w-32 sm:w-48 h-14 bg-white/80 border-border/40 text-[10px] font-black uppercase shadow-sm rounded-md" dir="rtl">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-primary/60" />
              <SelectValue placeholder="القسم" />
            </div>
          </SelectTrigger>
          <SelectContent className="font-tajawal z-[120]" dir="rtl">
            <SelectItem value="all" className="text-[11px] font-bold">كل الأقسام</SelectItem>
            {categories?.map(cat => (
              <SelectItem key={cat.id} value={cat.id} className="text-[11px] font-bold">{cat.name_ar}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Main Dialog for Add/Edit */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="p-0 border-none bg-background shadow-2xl max-w-[92vw] sm:max-w-[500px] h-[90vh] flex flex-col rounded-xl overflow-hidden" dir="rtl">
          <ScrollArea className="flex-grow p-6">
            <div className="space-y-6 pb-12" dir="rtl">
              <DialogHeader className="border-b border-border/10 pb-4 mb-2 text-right">
                <DialogTitle className="text-[11px] font-black text-primary uppercase tracking-[0.2em] flex items-center justify-start gap-2">
                  <ShoppingBag className="w-4 h-4" />
                  {editingId ? 'تعديل بيانات المنتج' : 'إضافة منتج جديد للمنيو'}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-5 text-right">
                {/* Name */}
                <div className="space-y-2">
                  <div className="flex items-center justify-start gap-2 px-1">
                    <Type className="w-3.5 h-3.5 text-primary/60" />
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">اسم المنتج بالعربي</label>
                  </div>
                  <Input
                    value={formData.name_ar}
                    onChange={e => setFormData({ ...formData, name_ar: e.target.value })}
                    className="h-12 text-[12px] font-bold bg-white border-border/40 text-right"
                    placeholder="مثال: كيكة الزعفران"
                  />
                </div>

                {/* Category Custom Selector */}
                <div className="space-y-2">
                  <div className="flex items-center justify-start gap-2 px-1">
                    <Tag className="w-3.5 h-3.5 text-primary/60" />
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">القسم</label>
                  </div>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsCatPickerOpen(!isCatPickerOpen)}
                      className="w-full h-12 flex items-center justify-between px-4 bg-white border border-border/40 rounded-md text-[12px] font-bold text-right"
                    >
                      <span className={cn(!formData.categoryId && "text-muted-foreground")}>{selectedCategoryName}</span>
                      <ChevronDown className={cn("w-4 h-4 transition-transform", isCatPickerOpen && "rotate-180")} />
                    </button>

                    {isCatPickerOpen && (
                      <div className="absolute top-full right-0 w-full mt-1 bg-white border border-border shadow-xl rounded-md z-[150] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="p-2 border-b border-border/40 bg-secondary/5">
                          <div className="relative" dir="rtl">
                            <Search className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-primary/40" />
                            <input
                              placeholder="ابحثي عن قسم..."
                              className="w-full h-9 pr-8 pl-2 bg-background border border-border/40 rounded-md text-[11px] font-bold outline-none text-right"
                              value={catSearch}
                              onChange={(e) => setCatSearch(e.target.value)}
                              autoFocus
                            />
                          </div>
                        </div>
                        <ScrollArea className="max-h-48">
                          <div className="p-1">
                            {filteredCatsForSelect.length === 0 ? (
                              <p className="p-4 text-center text-[10px] font-bold text-muted-foreground">لا توجد نتائج</p>
                            ) : (
                              filteredCatsForSelect.map((cat) => (
                                <button
                                  key={cat.id}
                                  type="button"
                                  onClick={() => {
                                    setFormData({ ...formData, categoryId: cat.id });
                                    setIsCatPickerOpen(false);
                                  }}
                                  className={cn(
                                    "w-full text-right px-3 py-2.5 text-[11px] font-bold rounded-md hover:bg-primary/5",
                                    formData.categoryId === cat.id && "bg-primary/10 text-primary"
                                  )}
                                >
                                  {cat.name_ar}
                                </button>
                              ))
                            )}
                          </div>
                        </ScrollArea>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-start gap-2 px-1">
                      <Wallet className="w-3.5 h-3.5 text-primary/60" />
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">السعر (د.ع)</label>
                    </div>
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={formData.price}
                      onChange={e => setFormData({ ...formData, price: e.target.value })}
                      className="h-12 text-[12px] font-bold bg-white border-border/40 text-right"
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-start gap-2 px-1">
                      <ListOrdered className="w-3.5 h-3.5 text-primary/60" />
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">رقم الترتيب</label>
                    </div>
                    <Input
                      type="number"
                      value={formData.order}
                      onChange={e => setFormData({ ...formData, order: parseInt(e.target.value) || 1 })}
                      className="h-12 text-[12px] font-bold bg-white border-border/40 text-right"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-start gap-2 px-1">
                    <Star className="w-3.5 h-3.5 text-amber-500" />
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">التقييم (0.0 - 5.0)</label>
                  </div>
                  <Input
                    type="text"
                    inputMode="decimal"
                    value={formData.rating}
                    onChange={e => {
                      const val = e.target.value;
                      if (val === '' || /^[0-5]?(\.\d?)?$/.test(val)) {
                        setFormData({ ...formData, rating: val as any });
                      }
                    }}
                    onBlur={() => {
                      let val = parseFloat(formData.rating as any);
                      if (isNaN(val)) val = 0;
                      if (val > 5) val = 5.0;
                      setFormData({ ...formData, rating: val.toString() });
                    }}
                    className="h-12 text-[12px] font-bold bg-white border-border/40 text-right"
                    placeholder="5.0"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-start gap-2 px-1">
                    <Star className="w-3.5 h-3.5 text-primary/60" />
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">وصف المنتج</label>
                  </div>
                  <Textarea value={formData.description_ar} onChange={e => setFormData({ ...formData, description_ar: e.target.value })} className="min-h-[100px] text-[12px] font-bold bg-white border-border/40 text-right" placeholder="اكتبي تفاصيل المنتج هنا..." />
                </div>

                {/* Images */}
                <div className="space-y-3">
                  <div className="flex items-center justify-start gap-2 px-1">
                    <ImageIcon className="w-3.5 h-3.5 text-primary/60" />
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">الصورة الأساسية</label>
                  </div>
                  <div className="flex flex-col items-center gap-4 p-6 border-2 border-dashed border-border/60 rounded-md bg-white relative">
                    {formData.image ? (
                      <div className="relative w-32 h-32 rounded-md overflow-hidden shadow-md ring-2 ring-primary/20 bg-white">
                        <img src={formData.image} alt="Main" className="w-full h-full object-contain" />
                        <button type="button" onClick={() => setFormData({ ...formData, image: '' })} className="absolute top-1 right-1 bg-black/60 text-white p-1.5 rounded-full"><X className="w-3.5 h-3.5" /></button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-3 py-4">
                        {isProcessingImage ? <Loader2 className="w-10 h-10 animate-spin text-primary/60" /> : <Upload className="w-10 h-10 opacity-20" />}
                        <p className="text-[10px] font-bold uppercase tracking-tight text-center">ارفعي صورة المنتج</p>
                      </div>
                    )}
                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={(e) => handleImageUpload(e, 'main')} disabled={isProcessingImage} />
                  </div>
                </div>

                {/* Gallery */}
                <div className="space-y-3">
                  <div className="flex items-center justify-start gap-2 px-1">
                    <PlusCircle className="w-3.5 h-3.5 text-primary/60" />
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">المعرض (صور إضافية)</label>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {formData.gallery.map((img, idx) => (
                      <div key={idx} className="relative aspect-square rounded-md overflow-hidden bg-white ring-1 ring-border/30">
                        <img src={img} className="w-full h-full object-contain" alt="" />
                        <button type="button" onClick={() => setFormData({ ...formData, gallery: formData.gallery.filter((_, i) => i !== idx) })} className="absolute top-0.5 left-0.5 bg-black/60 text-white p-1 rounded-full"><X className="w-2.5 h-2.5" /></button>
                      </div>
                    ))}
                    <div className="relative aspect-square rounded-md border-2 border-dashed border-border/60 flex items-center justify-center bg-white">
                      <Plus className="w-5 h-5 text-primary/40" />
                      <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={(e) => handleImageUpload(e, 'gallery')} disabled={isProcessingImage} />
                    </div>
                  </div>
                </div>

                {/* Reviews */}
                <div className="space-y-4 pt-4 border-t border-border/10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center justify-start gap-2">
                      <User className="w-3.5 h-3.5 text-primary/60" />
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">آراء الناس</label>
                    </div>
                    <Button type="button" variant="ghost" size="sm" onClick={addReviewField} className="h-7 text-[9px] font-black text-primary">إضافة رأي</Button>
                  </div>

                  {formData.reviews.map((rev, idx) => (
                    <div key={idx} className="p-5 bg-white rounded-xl border border-border/40 space-y-4 relative text-right shadow-sm group">
                      <button type="button" onClick={() => removeReview(idx)} className="absolute top-3 left-3 text-muted-foreground/30 hover:text-destructive transition-colors"><Trash2 className="w-4 h-4" /></button>

                      <div className="flex items-start gap-4">
                        <div className="relative w-16 h-16 rounded-full overflow-hidden bg-secondary/10 shrink-0 border border-border/40 group/img">
                          {rev.image ? (
                            <img src={rev.image} className="w-full h-full object-cover" alt="" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center"><User className="w-8 h-8 text-muted-foreground/20" /></div>
                          )}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                            <Camera className="w-5 h-5 text-white" />
                            <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={(e) => handleImageUpload(e, 'review', idx)} />
                          </div>
                        </div>

                        <div className="flex-grow space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[8px] font-black text-primary uppercase px-1">اسم العميل</label>
                              <Input
                                value={rev.userName}
                                onChange={e => updateReview(idx, 'userName', e.target.value)}
                                placeholder="أحد عملائنا ✨"
                                className="h-10 text-[11px] text-right font-bold"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[8px] font-black text-primary uppercase px-1">الترتيب</label>
                              <Input
                                type="number"
                                value={rev.order}
                                onChange={e => updateReview(idx, 'order', e.target.value)}
                                className="h-10 text-[11px] text-right font-bold"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[8px] font-black text-primary uppercase px-1">الرأي / التعليق</label>
                        <Textarea
                          value={rev.comment}
                          onChange={e => updateReview(idx, 'comment', e.target.value)}
                          placeholder="اكتبي تعليق العميل هنا..."
                          className="min-h-[70px] text-[11px] text-right font-medium leading-relaxed"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ScrollArea>

          <div className="p-4 border-t border-border/10 bg-white flex gap-3 shrink-0" dir="rtl">
            <Button type="button" onClick={handleSave} disabled={isProcessingImage} className="flex-grow bg-primary h-14 text-white text-[12px] font-black shadow-lg">
              {isProcessingImage ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
              <span>حفظ البيانات</span>
            </Button>
            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="h-14 px-8 text-[12px] font-black">إلغاء</Button>
          </div>
        </DialogContent>
      </Dialog>
      {/* Product List */}
      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          [1, 2, 3].map(i => <div key={i} className="h-28 bg-white/50 animate-pulse rounded-md" />)
        ) : filteredProducts.length === 0 ? (
          <div className="py-24 text-center opacity-30 flex flex-col items-center gap-4 bg-white/50 rounded-xl border border-dashed border-primary/20">
            <ShoppingBag className="w-16 h-16 text-primary" />
            <p className="text-[12px] font-black uppercase tracking-[0.3em]">لا توجد منتجات مطابقة</p>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <Card key={product.id} className={cn(
              "border-none shadow-sm group bg-white/90 backdrop-blur-sm overflow-hidden ring-1 ring-border/20 rounded-md transition-all",
              !product.available && "opacity-60 grayscale-[50%]"
            )}>
              <CardContent className="p-3 flex items-center gap-4">
                <div className="relative w-20 h-20 rounded-md bg-white overflow-hidden shrink-0 border border-border/30 flex items-center justify-center">
                  {product.image ? (
                    <img src={product.image} alt={product.name_ar} className="w-full h-full object-contain" />
                  ) : (
                    <ShoppingBag className="w-8 h-8 text-primary/20" />
                  )}
                </div>
                <div className="flex-grow min-w-0 space-y-1 text-right">
                  <div className="flex items-center justify-start gap-2">
                    <span className="text-[8px] font-black text-primary/60 bg-primary/5 px-2 py-0.5 rounded-md uppercase tracking-widest truncate">
                      {categories?.find(c => c.id === product.categoryId)?.name_ar || 'بدون قسم'}
                    </span>
                    <span className="text-[8px] font-black text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-md flex items-center gap-1">
                      <Star className="w-2 h-2 fill-current" /> {product.rating}
                    </span>
                  </div>
                  <h3 className="text-[13px] font-black text-foreground truncate">{product.name_ar}</h3>
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-1 text-primary">
                      <Wallet className="w-3 h-3" />
                      <span className="text-[10px] font-black">{product.price?.toLocaleString()} د.ع</span>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button type="button" variant="ghost" size="icon" className="text-muted-foreground hover:text-primary h-8 w-8">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48 font-tajawal rounded-md border-border/40 shadow-xl" dir="rtl">
                        <DropdownMenuItem
                          onSelect={(e) => {
                            e.preventDefault();
                            setTimeout(() => handleEdit(product), 10);
                          }}
                          className="gap-3 py-3 text-[11px] font-black cursor-pointer"
                        >
                          <Edit className="w-4 h-4 text-primary" /> تعديل المنتج
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={(e) => {
                            e.preventDefault();
                            setTimeout(() => {
                              setItemToConfirm(product);
                              setShowConfirmActivateModal(true);
                            }, 10);
                          }}
                          className="gap-3 py-3 text-[11px] font-black cursor-pointer"
                        >
                          {product.available ? (
                            <>
                              <EyeOff className="w-4 h-4 text-amber-500" /> إخفاء من المنيو
                            </>
                          ) : (
                            <>
                              <Eye className="w-4 h-4 text-emerald-500" /> تنشيط العرض
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-border/20" />
                        <DropdownMenuItem
                          onSelect={(e) => {
                            e.preventDefault();
                            setTimeout(() => {
                              setItemToConfirm(product);
                              setShowConfirmModal(true);
                            }, 10);
                          }}
                          className="gap-3 py-3 text-[11px] font-black text-destructive cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" /> نقل للمحذوفات
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Confirmation Modals - متناسقة مع الشاشة السابقة */}
      <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
        <DialogContent
          className="p-0 border-none bg-background shadow-2xl max-w-[92vw] sm:max-w-[440px] rounded-xl overflow-hidden"
          dir="rtl"
        >
          <DialogHeader className="px-6 py-4 border-b border-border/10 bg-white text-right">
            <DialogTitle className="text-[11px] font-black text-destructive uppercase tracking-[0.2em] flex items-center justify-start gap-2">
              <AlertTriangle className="w-4 h-4" />
              تأكيد النقل للمحذوفات
            </DialogTitle>
          </DialogHeader>

          <div className="p-6 space-y-5 text-right">
            <div className="p-4 rounded-xl bg-white border border-border/40 shadow-sm flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-md bg-rose-50 text-destructive flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-grow space-y-1">
                <p className="text-[13px] font-black text-foreground truncate">
                  {itemToConfirm?.name_ar || 'منتج'}
                </p>
                <p className="text-[11px] font-bold text-muted-foreground leading-relaxed">
                  هل أنتِ متأكدة من نقل المنتج "{itemToConfirm?.name_ar}" للمحذوفات؟
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <Button
                type="button"
                onClick={confirmDelete}
                className="flex-grow h-12 bg-destructive hover:bg-destructive/90 text-white font-black text-xs rounded-md shadow-lg active:scale-95 transition-all gap-2"
              >
                <Trash2 className="w-4 h-4" />
                <span>تأكيد العملية</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowConfirmModal(false)}
                className="h-12 px-6 font-black text-xs rounded-md"
              >
                إلغاء
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showActivateModal} onOpenChange={setShowConfirmActivateModal}>
        <DialogContent
          className="p-0 border-none bg-background shadow-2xl max-w-[92vw] sm:max-w-[440px] rounded-xl overflow-hidden"
          dir="rtl"
        >
          <DialogHeader className="px-6 py-4 border-b border-border/10 bg-white text-right">
            <DialogTitle
              className={cn(
                "text-[11px] font-black uppercase tracking-[0.2em] flex items-center justify-start gap-2",
                itemToConfirm?.available ? "text-amber-600" : "text-emerald-600"
              )}
            >
              {itemToConfirm?.available ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
              {itemToConfirm?.available ? 'إخفاء المنتج' : 'تنشيط المنتج'}
            </DialogTitle>
          </DialogHeader>

          <div className="p-6 space-y-5 text-right">
            <div className="p-4 rounded-xl bg-white border border-border/40 shadow-sm flex items-center gap-3.5">
              <div
                className={cn(
                  "w-12 h-12 rounded-md flex items-center justify-center shrink-0",
                  itemToConfirm?.available
                    ? "bg-amber-50 text-amber-600"
                    : "bg-emerald-50 text-emerald-600"
                )}
              >
                {itemToConfirm?.available ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0 flex-grow space-y-1">
                <p className="text-[13px] font-black text-foreground truncate">
                  {itemToConfirm?.name_ar || 'منتج'}
                </p>
                <p className="text-[11px] font-bold text-muted-foreground leading-relaxed">
                  هل تودين {itemToConfirm?.available ? 'إخفاء' : 'إظهار'} المنتج "{itemToConfirm?.name_ar}" للعملاء في المنيو؟
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <Button
                type="button"
                onClick={confirmToggleAvailable}
                className="flex-grow h-12 bg-primary hover:bg-accent text-white font-black text-xs rounded-md shadow-lg active:scale-95 transition-all gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>تأكيد العملية</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowConfirmActivateModal(false)}
                className="h-12 px-6 font-black text-xs rounded-md"
              >
                إلغاء
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}