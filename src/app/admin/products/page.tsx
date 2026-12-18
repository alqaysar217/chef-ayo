'use client';

import React, { useState, useMemo } from 'react';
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
  ChevronDown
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  addDocumentNonBlocking, 
  updateDocumentNonBlocking 
} from '@/firebase/non-blocking-updates';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';

export default function AdminProducts() {
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState('all');
  
  // Search state inside category selector
  const [catSearch, setCatSearch] = useState('');
  const [isCatPopoverOpen, setIsCatPopoverOpen] = useState(false);

  const [formData, setFormData] = useState({
    name_ar: '',
    description_ar: '',
    price: 0,
    order: 1,
    rating: 5.0,
    categoryId: '',
    image: '',
    gallery: [] as string[],
    reviews: [] as { userName: string, comment: string, userImage?: string }[],
    available: true
  });

  // جلب الأقسام الحقيقية من Firestore
  const categoriesQuery = useMemoFirebase(() => collection(firestore, 'categories'), [firestore]);
  const { data: allCategories } = useCollection(categoriesQuery);
  const categories = useMemo(() => allCategories?.filter(c => !c.isDeleted && c.active) || [], [allCategories]);

  // جلب المنتجات
  const productsQuery = useMemoFirebase(() => collection(firestore, 'products'), [firestore]);
  const { data: allProducts, isLoading } = useCollection(productsQuery);
  const products = useMemo(() => allProducts?.filter(p => !p.isDeleted) || [], [allProducts]);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name_ar.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCatFilter === 'all' || p.categoryId === selectedCatFilter;
    return matchesSearch && matchesCat;
  });

  const filteredCatsForSelect = useMemo(() => {
    return categories.filter(c => 
      c.name_ar.toLowerCase().includes(catSearch.toLowerCase()) || 
      c.name_en.toLowerCase().includes(catSearch.toLowerCase())
    );
  }, [categories, catSearch]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isGallery = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingImage(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const MAX_SIZE = 500;

        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d')?.drawImage(img, 0, 0, width, height);
        const base64 = canvas.toDataURL('image/jpeg', 0.6);

        if (isGallery) {
          setFormData(prev => ({ ...prev, gallery: [...prev.gallery, base64] }));
        } else {
          setFormData(prev => ({ ...prev, image: base64 }));
        }
        setIsProcessingImage(false);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!formData.name_ar || !formData.categoryId) {
      toast({ variant: 'destructive', title: 'خطأ', description: 'يرجى ملء الاسم واختيار القسم.' });
      return;
    }

    if (editingId) {
      const docRef = doc(firestore, 'products', editingId);
      updateDocumentNonBlocking(docRef, formData);
    } else {
      const colRef = collection(firestore, 'products');
      addDocumentNonBlocking(colRef, { ...formData, isDeleted: false, createdAt: new Date().toISOString() });
    }
    
    setIsDialogOpen(false);
    resetForm();
    toast({ title: 'تم الحفظ بنجاح', description: 'تم تحديث قائمة المنيو الخاصة بكِ.' });
  };

  const resetForm = () => {
    setFormData({
      name_ar: '', description_ar: '', price: 0, order: products.length + 1,
      rating: 5.0, categoryId: '', image: '', gallery: [], reviews: [], available: true
    });
    setEditingId(null);
    setCatSearch('');
  };

  const handleEdit = (product: any) => {
    setEditingId(product.id);
    setFormData({ 
      name_ar: product.name_ar || '',
      description_ar: product.description_ar || '',
      price: product.price || 0,
      order: product.order || 1,
      rating: product.rating || 5.0,
      categoryId: product.categoryId || '',
      image: product.image || '',
      gallery: product.gallery || [],
      reviews: product.reviews || [],
      available: product.available ?? true
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (product: any) => {
    if (confirm(`هل أنتِ متأكدة من حذف "${product.name_ar}"؟`)) {
      const docRef = doc(firestore, 'products', product.id);
      updateDocumentNonBlocking(docRef, { isDeleted: true, deletedAt: new Date().toISOString() });
      toast({ title: 'تم الحذف', description: 'نقل المنتج إلى سلة المحذوفات.' });
    }
  };

  const handleToggleAvailable = (product: any) => {
    const docRef = doc(firestore, 'products', product.id);
    updateDocumentNonBlocking(docRef, { available: !product.available });
    toast({ 
      title: !product.available ? 'تم التنشيط' : 'تم الإخفاء', 
      description: !product.available ? 'سيظهر المنتج الآن للعملاء.' : 'تم إخفاء المنتج من المنيو.' 
    });
  };

  const addReviewField = () => {
    setFormData(prev => ({
      ...prev,
      reviews: [...prev.reviews, { userName: '', comment: '' }]
    }));
  };

  const updateReview = (index: number, field: string, value: string) => {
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-primary/5 pb-6">
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">إدارة المنتجات</h1>
          <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] mt-1 opacity-70">إضافة وتعديل أطباق المنيو الشهية</p>
        </div>
        <Button 
          onClick={() => { resetForm(); setIsDialogOpen(true); }}
          className="bg-primary hover:bg-accent text-white h-12 px-6 rounded-md shadow-lg shadow-primary/20 active:scale-95 transition-all gap-2 font-black text-xs"
        >
          <Plus className="w-5 h-5" />
          <span>إضافة منتج جديد</span>
        </Button>
      </div>

      {/* Row Filters - Search & Category Side by Side */}
      <div className="flex items-center gap-2">
        <div className="relative flex-grow">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
          <Input 
            placeholder="ابحثي عن منتج..." 
            className="pr-12 h-14 bg-white/80 border-border/40 text-[12px] font-bold shadow-sm rounded-md focus:ring-primary/20"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <Select value={selectedCatFilter} onValueChange={setSelectedCatFilter} dir="rtl">
          <SelectTrigger className="w-32 sm:w-48 h-14 bg-white/80 border-border/40 text-[10px] font-black uppercase shadow-sm rounded-md">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-primary/60" />
              <SelectValue placeholder="القسم" />
            </div>
          </SelectTrigger>
          <SelectContent className="font-tajawal z-[110]" dir="rtl">
            <SelectItem value="all" className="text-[11px] font-bold">كل الأقسام</SelectItem>
            {categories?.map(cat => (
              <SelectItem key={cat.id} value={cat.id} className="text-[11px] font-bold">{cat.name_ar}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Dialog for Add/Edit */}
      <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if(!open) resetForm(); }}>
        <DialogContent className="p-0 border-none bg-background overflow-hidden rounded-xl animate-in zoom-in-95 duration-300 max-w-[95vw] sm:max-w-[500px] max-h-[90vh] flex flex-col" dir="rtl">
          <div className="overflow-y-auto no-scrollbar p-6 space-y-6">
            <DialogHeader className="border-b border-border/10 pb-4 mb-2">
              <DialogTitle className="text-[11px] font-black text-primary uppercase tracking-[0.2em] flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                {editingId ? 'تعديل بيانات المنتج' : 'إضافة منتج جديد للمنيو'}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-5">
              {/* Basic Info */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 px-1">
                    <Type className="w-3.5 h-3.5 text-primary/60" />
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">اسم المنتج بالعربي</label>
                  </div>
                  <Input value={formData.name_ar} onChange={e => setFormData({...formData, name_ar: e.target.value})} className="h-12 text-[12px] font-bold bg-white border-border/40" placeholder="مثال: كيكة الزعفران" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 px-1">
                    <Tag className="w-3.5 h-3.5 text-primary/60" />
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">القسم</label>
                  </div>
                  
                  {/* Searchable Category Selector */}
                  <Popover open={isCatPopoverOpen} onOpenChange={setIsCatPopoverOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className="w-full h-12 justify-between text-[12px] font-bold bg-white border-border/40 px-3"
                      >
                        <span className={cn(!formData.categoryId && "text-muted-foreground")}>
                          {selectedCategoryName}
                        </span>
                        <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0 z-[120]" align="start">
                      <div className="flex flex-col bg-white border border-border shadow-xl rounded-md overflow-hidden" dir="rtl">
                        <div className="p-2 border-b border-border/40 bg-secondary/5">
                          <div className="relative">
                            <Search className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-primary/40" />
                            <input 
                              placeholder="ابحثي عن قسم..." 
                              className="w-full h-9 pr-8 pl-2 bg-background border border-border/40 rounded-md text-[11px] font-bold outline-none focus:ring-1 focus:ring-primary/20"
                              value={catSearch}
                              onChange={(e) => setCatSearch(e.target.value)}
                            />
                          </div>
                        </div>
                        <ScrollArea className="h-60">
                          <div className="p-1">
                            {filteredCatsForSelect.length === 0 ? (
                              <p className="p-4 text-center text-[10px] font-bold text-muted-foreground">لا توجد نتائج</p>
                            ) : (
                              filteredCatsForSelect.map((cat) => (
                                <button
                                  key={cat.id}
                                  onClick={() => {
                                    setFormData({...formData, categoryId: cat.id});
                                    setIsCatPopoverOpen(false);
                                    setCatSearch('');
                                  }}
                                  className={cn(
                                    "w-full text-right px-3 py-2.5 text-[11px] font-bold rounded-md transition-colors hover:bg-primary/5",
                                    formData.categoryId === cat.id ? "bg-primary/10 text-primary" : "text-foreground"
                                  )}
                                >
                                  {cat.name_ar}
                                </button>
                              ))
                            )}
                          </div>
                        </ScrollArea>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 px-1">
                      <Wallet className="w-3.5 h-3.5 text-primary/60" />
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">السعر (د.ع)</label>
                    </div>
                    <Input type="number" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} className="h-12 text-[12px] font-bold bg-white border-border/40" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 px-1">
                      <ListOrdered className="w-3.5 h-3.5 text-primary/60" />
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">رقم الترتيب</label>
                    </div>
                    <Input type="number" value={formData.order} onChange={e => setFormData({...formData, order: Number(e.target.value)})} className="h-12 text-[12px] font-bold bg-white border-border/40" />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 px-1">
                    <Star className="w-3.5 h-3.5 text-amber-500" />
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">متوسط التقييم (0.0 - 5.0)</label>
                  </div>
                  <Input 
                    type="number" 
                    step="0.1" 
                    max="5" 
                    min="0" 
                    value={formData.rating} 
                    onChange={e => {
                      let val = parseFloat(e.target.value);
                      if (isNaN(val)) val = 0;
                      if (val > 5) val = 5.0;
                      if (val < 0) val = 0.0;
                      setFormData({...formData, rating: val});
                    }} 
                    className="h-12 text-[12px] font-bold bg-white border-border/40" 
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 px-1">
                    <Star className="w-3.5 h-3.5 text-primary/60" />
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">وصف المنتج</label>
                  </div>
                  <Textarea value={formData.description_ar} onChange={e => setFormData({...formData, description_ar: e.target.value})} className="min-h-[100px] text-[12px] font-bold bg-white border-border/40" placeholder="اكتبي تفاصيل المنتج هنا..." />
                </div>
              </div>

              {/* Main Image */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 px-1">
                  <ImageIcon className="w-3.5 h-3.5 text-primary/60" />
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">الصورة الأساسية</label>
                </div>
                <div className="flex flex-col items-center gap-4 p-6 border-2 border-dashed border-border/60 rounded-md bg-white group hover:border-primary/40 transition-colors relative">
                  {formData.image ? (
                    <div className="relative w-32 h-32 rounded-md overflow-hidden shadow-md ring-2 ring-primary/20 bg-white">
                      <img src={formData.image} alt="Main" className="w-full h-full object-contain" />
                      <button onClick={() => setFormData({...formData, image: ''})} className="absolute top-1 right-1 bg-black/60 text-white p-1.5 rounded-full hover:bg-destructive transition-colors"><X className="w-3.5 h-3.5" /></button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3 text-muted-foreground py-4">
                      {isProcessingImage ? <Loader2 className="w-10 h-10 animate-spin text-primary/60" /> : <Upload className="w-10 h-10 opacity-20" />}
                      <p className="text-[10px] font-bold uppercase tracking-tight">انقري لرفع الصورة</p>
                    </div>
                  )}
                  <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={(e) => handleImageUpload(e, false)} disabled={isProcessingImage} />
                </div>
              </div>

              {/* Gallery */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 px-1">
                  <PlusCircle className="w-3.5 h-3.5 text-primary/60" />
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">صور إضافية للمنتج (المعرض)</label>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {formData.gallery.map((img, idx) => (
                    <div key={idx} className="relative aspect-square rounded-md overflow-hidden bg-white ring-1 ring-border/30">
                      <img src={img} className="w-full h-full object-contain" alt="" />
                      <button onClick={() => setFormData({...formData, gallery: formData.gallery.filter((_, i) => i !== idx)})} className="absolute top-0.5 right-0.5 bg-black/60 text-white p-1 rounded-full"><X className="w-2.5 h-2.5" /></button>
                    </div>
                  ))}
                  <div className="relative aspect-square rounded-md border-2 border-dashed border-border/60 flex items-center justify-center bg-white hover:bg-primary/5 transition-colors">
                    {isProcessingImage ? <Loader2 className="w-4 h-4 animate-spin text-primary/40" /> : <Plus className="w-5 h-5 text-primary/40" />}
                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={(e) => handleImageUpload(e, true)} disabled={isProcessingImage} />
                  </div>
                </div>
              </div>

              {/* Reviews Section */}
              <div className="space-y-4 pt-4 border-t border-border/10">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-primary/60" />
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">آراء الناس حول المنتج</label>
                  </div>
                  <Button type="button" variant="ghost" size="sm" onClick={addReviewField} className="h-7 text-[9px] font-black text-primary gap-1">
                    <Plus className="w-3 h-3" /> إضافة رأي
                  </Button>
                </div>
                
                {formData.reviews.map((rev, idx) => (
                  <div key={idx} className="p-4 bg-white rounded-md border border-border/40 space-y-3 relative group">
                    <button onClick={() => removeReview(idx)} className="absolute top-2 left-2 text-muted-foreground/30 hover:text-destructive transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                    <div className="space-y-2">
                      <label className="text-[9px] font-bold text-muted-foreground">اسم العميل (اختياري)</label>
                      <Input value={rev.userName} onChange={e => updateReview(idx, 'userName', e.target.value)} placeholder="أحد عملاءنا" className="h-9 text-[11px]" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-bold text-muted-foreground">التعليق</label>
                      <Textarea value={rev.comment} onChange={e => updateReview(idx, 'comment', e.target.value)} placeholder="ماذا قال العميل عن هذا الطبق؟" className="min-h-[60px] text-[11px]" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-6 border-t border-border/10">
              <Button onClick={handleSave} disabled={isProcessingImage} className="flex-grow bg-primary hover:bg-accent text-white text-[12px] font-black h-14 shadow-md gap-3">
                {isProcessingImage ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                <span>حفظ بيانات المنتج</span>
              </Button>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="h-14 text-[12px] font-black border-border/40 px-8">إلغاء</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Product List */}
      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          [1,2,3].map(i => <div key={i} className="h-28 bg-white/50 animate-pulse rounded-md" />)
        ) : filteredProducts.length === 0 ? (
          <div className="py-24 text-center opacity-30 flex flex-col items-center gap-4 bg-white/50 rounded-xl border border-dashed border-primary/20">
            <ShoppingBag className="w-16 h-16 text-primary" />
            <p className="text-[12px] font-black uppercase tracking-[0.3em]">لا توجد منتجات مطابقة</p>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <Card key={product.id} className={cn(
              "border-none shadow-sm hover:shadow-md transition-all group bg-white/90 backdrop-blur-sm overflow-hidden ring-1 ring-border/20 rounded-md",
              !product.available && "opacity-60"
            )}>
              <CardContent className="p-3 flex items-center gap-4">
                <div className="relative w-20 h-20 rounded-md bg-white overflow-hidden shrink-0 border border-border/30 flex items-center justify-center">
                  {product.image ? (
                    <img src={product.image} alt={product.name_ar} className="w-full h-full object-contain" />
                  ) : (
                    <ShoppingBag className="w-8 h-8 text-primary/20" />
                  )}
                </div>
                <div className="flex-grow min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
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
                      <span className="text-[10px] font-black">{product.price.toLocaleString()} د.ع</span>
                    </div>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary h-8 w-8">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48 font-tajawal rounded-md border-border/40 shadow-xl" dir="rtl">
                        <DropdownMenuItem onClick={() => handleEdit(product)} className="gap-3 py-3 text-[11px] font-black cursor-pointer">
                          <Edit className="w-4 h-4 text-primary" /> تعديل المنتج
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleToggleAvailable(product)} className="gap-3 py-3 text-[11px] font-black cursor-pointer">
                          {product.available ? <><EyeOff className="w-4 h-4 text-amber-500" /> إخفاء من المنيو</> : <><Eye className="w-4 h-4 text-emerald-500" /> تنشيط العرض</>}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-border/20" />
                        <DropdownMenuItem onClick={() => handleDelete(product)} className="gap-3 py-3 text-[11px] font-black text-destructive cursor-pointer">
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
      
      <p className="text-center text-[9px] font-black text-muted-foreground/30 uppercase tracking-[0.4em] pt-8">
        تنسيق المنيو - نظام شيف آية
      </p>
    </div>
  );
}
