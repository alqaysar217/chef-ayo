
'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import {
  Plus,
  Trash2,
  Edit,
  ImageIcon,
  Search,
  ListOrdered,
  CheckCircle2,
  X,
  Upload,
  Loader2,
  AlertTriangle,
  MoreVertical,
  Eye,
  EyeOff,
  Type,
  Link2,
  ShoppingBag,
  Grid,
  ChevronDown,
  Filter,
  ArrowUpDown,
  Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  addDocumentNonBlocking,
  updateDocumentNonBlocking,
  deleteDocumentNonBlocking
} from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ConfirmActionDialog } from '@/components/admin/confirm-action-dialog';
import { compressImageFile } from '@/lib/image-compression';

type SortField = 'order' | 'title' | 'createdAt';
type SortDirection = 'asc' | 'desc';

function forceUnlockBody() {
  if (typeof document === 'undefined') return;
  document.body.style.pointerEvents = '';
  document.body.style.overflow = '';
  document.body.removeAttribute('data-pointer-events');
  document.body.removeAttribute('data-scroll-locked');
}

export default function AdminBanners() {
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
  
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showActivateModal, setShowConfirmActivateModal] = useState(false);
  const [itemToConfirm, setItemToConfirm] = useState<any>(null);

  // Search and Picker States for Dialog
  const [isLinkPickerOpen, setIsLinkPickerOpen] = useState(false);
  const [linkSearch, setLinkSearch] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    image: '',
    order: 1,
    active: true,
    linkType: 'none',
    linkId: ''
  });

  // Fetch Banners
  const bannersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'banners');
  }, [firestore]);
  const { data: banners, isLoading } = useCollection(bannersQuery);

  // Fetch Categories & Products for linking
  const categoriesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'categories');
  }, [firestore]);
  const { data: allCategories } = useCollection(categoriesQuery);
  const categories = useMemo(() => allCategories?.filter(c => !c.isDeleted && c.active) || [], [allCategories]);

  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'products');
  }, [firestore]);
  const { data: allProducts } = useCollection(productsQuery);
  const products = useMemo(() => allProducts?.filter(p => !p.isDeleted && p.available) || [], [allProducts]);

  useEffect(() => {
    if (!isDialogOpen && !showConfirmModal && !showActivateModal && !openMenuId) {
      forceUnlockBody();
      const t = setTimeout(forceUnlockBody, 120);
      return () => clearTimeout(t);
    }
  }, [isDialogOpen, showConfirmModal, showActivateModal, openMenuId]);

  const resetForm = useCallback(() => {
    setFormData({
      title: '',
      image: '',
      order: (banners?.length || 0) + 1,
      active: true,
      linkType: 'none',
      linkId: ''
    });
    setEditingId(null);
    setLinkSearch('');
    setIsLinkPickerOpen(false);
  }, [banners?.length]);

  const runAfterMenuClose = useCallback((fn: () => void) => {
    setOpenMenuId(null);
    requestAnimationFrame(() => {
      setTimeout(() => {
        forceUnlockBody();
        fn();
      }, 60);
    });
  }, []);

  const processedBanners = useMemo(() => {
    if (!banners) return [];
    
    // Filter
    let filtered = banners.filter(b => 
      (b.title || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Sort
    return filtered.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (sortField === 'order') {
        valA = Number(valA) || 0;
        valB = Number(valB) || 0;
      }

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [banners, searchQuery, sortField, sortDirection]);

  const filteredLinks = useMemo(() => {
    if (formData.linkType === 'category') {
      return categories.filter(c => 
        (c.name_ar || '').toLowerCase().includes(linkSearch.toLowerCase()) ||
        (c.name_en || '').toLowerCase().includes(linkSearch.toLowerCase())
      );
    } else if (formData.linkType === 'product') {
      return products.filter(p => 
        (p.name_ar || '').toLowerCase().includes(linkSearch.toLowerCase()) ||
        (p.name_en || '').toLowerCase().includes(linkSearch.toLowerCase())
      );
    }
    return [];
  }, [formData.linkType, categories, products, linkSearch]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingImage(true);
    try {
      const compressed = await compressImageFile(file, 800, 0.6);
      setFormData(prev => ({ ...prev, image: compressed }));
    } catch (error) {
      console.error('Image upload error:', error);
      toast({ variant: 'destructive', title: 'خطأ', description: 'تعذر معالجة الصورة.' });
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleSave = () => {
    if (!formData.image) {
      toast({ variant: 'destructive', title: 'خطأ', description: 'يرجى رفع صورة للبنر.' });
      return;
    }

    const isOrderDuplicate = banners?.some(b => 
      b.order === formData.order && b.id !== editingId
    );

    if (isOrderDuplicate) {
      toast({ variant: 'destructive', title: 'خطأ في الترتيب', description: 'رقم الترتيب هذا مستخدم بالفعل في بنر آخر.' });
      return;
    }

    if (editingId) {
      const docRef = doc(firestore, 'banners', editingId);
      updateDocumentNonBlocking(docRef, formData);
    } else {
      const colRef = collection(firestore, 'banners');
      addDocumentNonBlocking(colRef, { ...formData, createdAt: new Date().toISOString() });
    }

    setIsDialogOpen(false);
    forceUnlockBody();
    setTimeout(resetForm, 120);
    toast({ title: 'تم الحفظ', description: 'تم تحديث البنرات المتحركة بنجاح.' });
  };

  const handleEdit = (banner: any) => {
    setEditingId(banner.id);
    setFormData({
      title: banner.title || '',
      image: banner.image || '',
      order: banner.order || 1,
      active: banner.active ?? true,
      linkType: banner.linkType || 'none',
      linkId: banner.linkId || ''
    });
    setIsDialogOpen(true);
  };

  const confirmToggleActive = () => {
    if (!itemToConfirm) return;
    const nextActive = !itemToConfirm.active;
    const docRef = doc(firestore, 'banners', itemToConfirm.id);
    updateDocumentNonBlocking(docRef, { active: nextActive });
    toast({
      title: nextActive ? 'تم التنشيط' : 'تم إيقاف التنشيط',
      description: nextActive ? 'سيظهر البنر الآن في الرئيسية.' : 'تم إخفاء البنر من الرئيسية.'
    });
    setItemToConfirm(null);
    forceUnlockBody();
  };

  const confirmDelete = () => {
    if (!itemToConfirm) return;
    const docRef = doc(firestore, 'banners', itemToConfirm.id);
    deleteDocumentNonBlocking(docRef);
    setItemToConfirm(null);
    forceUnlockBody();
    toast({ title: 'تم الحذف', description: 'تم حذف البنر نهائياً.' });
  };

  const selectedLinkName = useMemo(() => {
    if (formData.linkType === 'category') {
      return categories.find(c => c.id === formData.linkId)?.name_ar || 'اختر القسم...';
    } else if (formData.linkType === 'product') {
      return products.find(p => p.id === formData.linkId)?.name_ar || 'اختر المنتج...';
    }
    return '';
  }, [formData.linkType, formData.linkId, categories, products]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative z-10" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-primary/5 pb-6">
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">إدارة البنرات</h1>
          <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] mt-1 opacity-70">الصور المتحركة والروابط في الرئيسية</p>
        </div>
        <Button
          type="button"
          onClick={() => { resetForm(); setIsDialogOpen(true); }}
          className="bg-primary hover:bg-accent text-white h-12 px-6 rounded-md shadow-lg shadow-primary/20 active:scale-95 transition-all gap-2 font-black text-xs"
        >
          <Plus className="w-5 h-5" />
          <span>إضافة بنر</span>
        </Button>
      </div>

      {/* Row Search/Filter */}
      <div className="flex items-center gap-2">
        <div className="relative flex-grow">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
          <Input
            placeholder="ابحثي عن بنر..."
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
          <DropdownMenuContent align="end" className="w-48 font-tajawal rounded-md border-border/40 shadow-xl z-[120]">
            <DropdownMenuItem onClick={() => setSortField('order')} className={cn('gap-2 text-[11px] font-black cursor-pointer py-3 text-right', sortField === 'order' && 'text-primary bg-primary/5')}>
              <ListOrdered className="w-4 h-4" /> الترتيب {sortField === 'order' && (sortDirection === 'asc' ? '↑' : '↓')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortField('title')} className={cn('gap-2 text-[11px] font-black cursor-pointer py-3 text-right', sortField === 'title' && 'text-primary bg-primary/5')}>
              <Type className="w-4 h-4" /> العنوان {sortField === 'title' && (sortDirection === 'asc' ? '↑' : '↓')}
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
                  <ImageIcon className="w-4 h-4" />
                  {editingId ? 'تعديل بيانات البنر' : 'إضافة بنر جديد'}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-5 px-1 text-right">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">عنوان توضيحي (إعلان / عرض ..إلخ)</label>
                  <div className="relative">
                     <Type className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
                     <Input 
                      value={formData.title} 
                      onChange={e => setFormData({ ...formData, title: e.target.value })} 
                      className="h-12 pr-10 text-[12px] font-bold bg-white border-border/40 text-right" 
                      placeholder="مثال: عرض نهاية الأسبوع"
                    />
                  </div>
                </div>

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
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">نوع الارتباط عند الضغط</label>
                  <Select value={formData.linkType} onValueChange={(val) => {
                    setFormData({ ...formData, linkType: val, linkId: '' });
                    setLinkSearch('');
                    setIsLinkPickerOpen(false);
                  }}>
                    <SelectTrigger className="h-12 bg-white border-border/40 text-[12px] font-bold" dir="rtl">
                      <SelectValue placeholder="اختر نوع الرابط" />
                    </SelectTrigger>
                    <SelectContent className="font-tajawal z-[150]" dir="rtl">
                      <SelectItem value="none" className="text-[11px] font-bold">بدون رابط (صورة فقط)</SelectItem>
                      <SelectItem value="category" className="text-[11px] font-bold">رابط لفتح قسم معين</SelectItem>
                      <SelectItem value="product" className="text-[11px] font-bold">رابط لفتح منتج معين</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {formData.linkType !== 'none' && (
                  <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">
                      {formData.linkType === 'category' ? 'ابحثي عن قسم' : 'ابحثي عن منتج'}
                    </label>
                    
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setIsLinkPickerOpen(!isLinkPickerOpen)}
                        className="w-full h-12 flex items-center justify-between px-4 bg-white border border-border/40 rounded-md text-[12px] font-bold text-right"
                      >
                        <span className={cn(!formData.linkId && "text-muted-foreground")}>{selectedLinkName}</span>
                        <ChevronDown className={cn("w-4 h-4 transition-transform", isLinkPickerOpen && "rotate-180")} />
                      </button>

                      {isLinkPickerOpen && (
                        <div className="absolute top-full right-0 w-full mt-1 bg-white border border-border shadow-xl rounded-md z-[150] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                          <div className="p-2 border-b border-border/40 bg-secondary/5">
                            <div className="relative" dir="rtl">
                              <Search className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-primary/40" />
                              <input
                                placeholder={formData.linkType === 'category' ? "ابحثي عن قسم..." : "ابحثي عن منتج..."}
                                className="w-full h-9 pr-8 pl-2 bg-background border border-border/40 rounded-md text-[11px] font-bold outline-none text-right"
                                value={linkSearch}
                                onChange={(e) => setLinkSearch(e.target.value)}
                                autoFocus
                              />
                            </div>
                          </div>
                          <ScrollArea className="max-h-48">
                            <div className="p-1">
                              {filteredLinks.length === 0 ? (
                                <p className="p-4 text-center text-[10px] font-bold text-muted-foreground">لا توجد نتائج</p>
                              ) : (
                                filteredLinks.map((item) => (
                                  <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => {
                                      setFormData({ ...formData, linkId: item.id });
                                      setIsLinkPickerOpen(false);
                                    }}
                                    className={cn(
                                      "w-full text-right px-3 py-2.5 text-[11px] font-bold rounded-md hover:bg-primary/5",
                                      formData.linkId === item.id && "bg-primary/10 text-primary"
                                    )}
                                  >
                                    {item.name_ar}
                                  </button>
                                ))
                              )}
                            </div>
                          </ScrollArea>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-3 pt-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">صورة البنر (يفضل أن تكون عريضة)</label>
                  <div className="flex flex-col items-center gap-4 p-6 border-2 border-dashed border-border/60 rounded-md bg-white relative">
                    {formData.image ? (
                      <div className="relative w-full aspect-[16/8] rounded-md overflow-hidden shadow-md ring-2 ring-primary/20 bg-white">
                        <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                        <button type="button" onClick={() => setFormData({ ...formData, image: '' })} className="absolute top-1 right-1 bg-black/60 text-white p-1.5 rounded-full">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-3 py-4 text-muted-foreground">
                        {isProcessingImage ? <Loader2 className="w-10 h-10 animate-spin text-primary/60" /> : <Upload className="w-10 h-10 opacity-20" />}
                        <p className="text-[10px] font-bold uppercase tracking-tight">ارفعي صورة للبنر</p>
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
              <span>حفظ البنر</span>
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
        title="تأكيد حذف البنر؟"
        description={`هل أنتِ متأكدة من حذف هذا البنر نهائياً؟`}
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
        title={itemToConfirm?.active ? 'إيقاف عرض البنر؟' : 'تنشيط عرض البنر؟'}
        description={`هل تودين ${itemToConfirm?.active ? 'إخفاء' : 'إظهار'} هذا البنر للعملاء في الصفحة الرئيسية؟`}
        icon={itemToConfirm?.active ? <EyeOff className="w-10 h-10" /> : <Eye className="w-10 h-10" />}
        iconContainerClassName={itemToConfirm?.active ? 'bg-amber-50 text-amber-500' : 'bg-emerald-50 text-emerald-500'}
        onConfirm={confirmToggleActive}
      />

      {/* Banners List */}
      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          [1, 2].map(i => <div key={i} className="h-32 bg-white/50 animate-pulse rounded-md" />)
        ) : processedBanners.length === 0 ? (
          <div className="py-24 text-center opacity-30 flex flex-col items-center gap-4 bg-white/50 rounded-xl border border-dashed border-primary/20">
            <ImageIcon className="w-16 h-16 text-primary" />
            <p className="text-[12px] font-black uppercase tracking-[0.3em]">لا توجد بنرات مطابقة</p>
          </div>
        ) : (
          processedBanners.map((banner) => (
            <Card
              key={banner.id}
              className={cn(
                'border-none shadow-sm overflow-hidden bg-white/90 backdrop-blur-sm ring-1 ring-border/20 group rounded-md transition-all',
                !banner.active && 'opacity-60 grayscale'
              )}
            >
              <CardContent className="p-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 flex-grow min-w-0">
                  <div className="w-28 aspect-[16/9] rounded-md bg-white overflow-hidden shrink-0 border border-border/30 relative shadow-sm">
                    <img src={banner.image} alt="Banner" className="w-full h-full object-cover" />
                    <span className="absolute -top-1.5 -right-1.5 bg-primary text-white text-[9px] font-black w-5 h-5 flex items-center justify-center rounded-full shadow-md border-2 border-white">
                      {banner.order || 1}
                    </span>
                  </div>
                  <div className="min-w-0 space-y-1 text-right">
                    <div className="flex items-center justify-start gap-2">
                       <h3 className="text-[12px] font-black text-foreground truncate">{banner.title || `البنر رقم ${banner.order}`}</h3>
                       {!banner.active && (
                        <span className="text-[7px] font-black bg-muted text-muted-foreground px-1.5 py-0.5 rounded uppercase tracking-widest">غير نشط</span>
                       )}
                    </div>
                    
                    <div className="flex flex-col gap-1">
                      {banner.linkType !== 'none' ? (
                        <div className="flex items-center justify-start gap-1.5 text-primary">
                          {banner.linkType === 'category' ? <Grid className="w-3 h-3 opacity-60" /> : <ShoppingBag className="w-3 h-3 opacity-60" />}
                          <span className="text-[9px] font-bold truncate">
                            مرتبط {banner.linkType === 'category' ? 'بقسم' : 'بمنتج'}: 
                            {banner.linkType === 'category' 
                              ? categories?.find(c => c.id === banner.linkId)?.name_ar 
                              : products?.find(p => p.id === banner.linkId)?.name_ar}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-start gap-1.5 text-muted-foreground/40">
                          <Link2 className="w-3 h-3" />
                          <span className="text-[9px] font-bold">بدون رابط مباشر</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <DropdownMenu
                  open={openMenuId === banner.id}
                  onOpenChange={(isOpen) => setOpenMenuId(isOpen ? banner.id : null)}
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
                        runAfterMenuClose(() => handleEdit(banner));
                      }}
                      className="gap-3 py-3 text-[11px] font-black cursor-pointer text-right"
                    >
                      <Edit className="w-4 h-4 text-primary" /> تعديل البيانات
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        runAfterMenuClose(() => {
                          setItemToConfirm(banner);
                          setShowConfirmActivateModal(true);
                        });
                      }}
                      className="gap-3 py-3 text-[11px] font-black cursor-pointer text-right"
                    >
                      {banner.active ? (
                        <>
                          <EyeOff className="w-4 h-4 text-amber-500" /> إيقاف العرض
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
                        runAfterMenuClose(() => {
                          setItemToConfirm(banner);
                          setShowConfirmModal(true);
                        });
                      }}
                      className="gap-3 py-3 text-[11px] font-black text-destructive cursor-pointer hover:bg-destructive/5 text-right"
                    >
                      <Trash2 className="w-4 h-4" /> حذف نهائي
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
