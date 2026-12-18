
'use client';

import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import {
  Plus,
  Trash2,
  Edit,
  Grid,
  Search,
  Type,
  ListOrdered,
  CheckCircle2,
  X,
  Upload,
  Loader2,
  AlertTriangle,
  MoreVertical,
  Eye,
  EyeOff,
  ArrowUpDown,
  Calendar,
  Filter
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
  addDocumentNonBlocking,
  updateDocumentNonBlocking
} from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ConfirmActionDialog } from '@/components/admin/confirm-action-dialog';
import { compressImageFile } from '@/lib/image-compression';

type SortField = 'order' | 'name_ar' | 'createdAt';
type SortDirection = 'asc' | 'desc';

function forceUnlockBody() {
  if (typeof document === 'undefined') return;
  document.body.style.pointerEvents = '';
  document.body.style.overflow = '';
  document.body.removeAttribute('data-pointer-events');
  document.body.removeAttribute('data-scroll-locked');
}

export default function AdminCategories() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [sortField, setSortField] = useState<SortField>('order');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showActivateModal, setShowConfirmActivateModal] = useState(false);
  const [itemToConfirm, setItemToConfirm] = useState<any>(null);

  const [formData, setFormData] = useState({
    name_ar: '',
    name_en: '',
    image: '',
    order: 1,
    active: true
  });

  const categoriesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'categories');
  }, [firestore]);
  const { data: allCategories, isLoading } = useCollection(categoriesQuery);

  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'products');
  }, [firestore]);
  const { data: allProducts } = useCollection(productsQuery);

  const categories = useMemo(() => allCategories?.filter(cat => !cat.isDeleted) || [], [allCategories]);

  useEffect(() => {
    if (!isDialogOpen && !showConfirmModal && !showActivateModal && !openMenuId) {
      forceUnlockBody();
      const t = setTimeout(forceUnlockBody, 120);
      return () => clearTimeout(t);
    }
  }, [isDialogOpen, showConfirmModal, showActivateModal, openMenuId]);

  const resetForm = useCallback(() => {
    setFormData({
      name_ar: '',
      name_en: '',
      image: '',
      order: (categories?.length || 0) + 1,
      active: true
    });
    setEditingId(null);
  }, [categories?.length]);

  const runAfterMenuClose = useCallback((fn: () => void) => {
    setOpenMenuId(null);
    requestAnimationFrame(() => {
      setTimeout(() => {
        forceUnlockBody();
        fn();
      }, 60);
    });
  }, []);

  const processedCategories = useMemo(() => {
    const filtered = categories.filter(c =>
      (c.name_ar || '').includes(searchQuery) ||
      (c.name_en || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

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
  }, [categories, searchQuery, sortField, sortDirection]);

  const hasLinkedProducts = (catId: string) => {
    return allProducts?.some(p => p.categoryId === catId && !p.isDeleted);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingImage(true);
    try {
      const compressed = await compressImageFile(file, 400, 0.6);
      setFormData(prev => ({ ...prev, image: compressed }));
    } catch (error) {
      console.error('Image upload error:', error);
      toast({ variant: 'destructive', title: 'خطأ', description: 'تعذر معالجة الصورة.' });
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleSave = () => {
    if (!formData.name_ar || !formData.name_en) {
      toast({ variant: 'destructive', title: 'خطأ', description: 'يرجى ملء الاسم بالعربي والإنجليزي.' });
      return;
    }

    if (editingId) {
      const docRef = doc(firestore, 'categories', editingId);
      updateDocumentNonBlocking(docRef, formData);
    } else {
      const colRef = collection(firestore, 'categories');
      addDocumentNonBlocking(colRef, { ...formData, isDeleted: false, createdAt: new Date().toISOString() });
    }

    setIsDialogOpen(false);
    forceUnlockBody();
    setTimeout(resetForm, 120);
    toast({ title: 'تم الحفظ', description: 'تم تحديث بيانات الأقسام بنجاح.' });
  };

  const handleEdit = (cat: any) => {
    setEditingId(cat.id);
    setFormData({
      name_ar: cat.name_ar,
      name_en: cat.name_en,
      image: cat.image || '',
      order: cat.order || 1,
      active: cat.active ?? true
    });
    setIsDialogOpen(true);
  };

  const openActivateConfirm = (cat: any) => {
    if (cat.active && hasLinkedProducts(cat.id)) {
      toast({
        variant: 'destructive',
        title: 'لا يمكن تعطيل القسم',
        description: 'هذا القسم مرتبط بمنتجات نشطة. يرجى نقل المنتجات أولاً.'
      });
      return;
    }
    setItemToConfirm(cat);
    setShowConfirmActivateModal(true);
  };

  const confirmToggleActive = () => {
    if (!itemToConfirm) return;
    const nextActive = !itemToConfirm.active;
    const docRef = doc(firestore, 'categories', itemToConfirm.id);
    updateDocumentNonBlocking(docRef, { active: nextActive });
    toast({
      title: nextActive ? 'تم التنشيط' : 'تم إيقاف التنشيط',
      description: nextActive ? 'سيظهر القسم الآن للعملاء.' : 'تم إخفاء القسم من المنيو.'
    });
    setItemToConfirm(null);
    forceUnlockBody();
  };

  const openDeleteModal = (cat: any) => {
    if (hasLinkedProducts(cat.id)) {
      toast({ variant: 'destructive', title: 'عذراً، لا يمكن الحذف', description: 'يوجد منتجات مسجلة داخل هذا القسم.' });
      return;
    }
    setItemToConfirm(cat);
    setShowConfirmModal(true);
  };

  const confirmDelete = () => {
    if (!itemToConfirm) return;
    const docRef = doc(firestore, 'categories', itemToConfirm.id);
    updateDocumentNonBlocking(docRef, { isDeleted: true, deletedAt: new Date().toISOString() });
    setItemToConfirm(null);
    forceUnlockBody();
    toast({ title: 'تم النقل للمحذوفات', description: 'يمكنكِ استعادة القسم من صفحة المحذوفات.' });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative z-10">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-primary/5 pb-6">
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">إدارة الأقسام</h1>
          <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] mt-1 opacity-70">تنظيم وتصنيف المنيو</p>
        </div>
        <Button
          type="button"
          onClick={() => { resetForm(); setIsDialogOpen(true); }}
          className="bg-primary hover:bg-accent text-white h-12 px-6 rounded-md shadow-lg shadow-primary/20 active:scale-95 transition-all gap-2 font-black text-xs"
        >
          <Plus className="w-5 h-5" />
          <span>إضافة قسم</span>
        </Button>
      </div>

      {/* Row Search/Filter */}
      <div className="flex items-center gap-2">
        <div className="relative flex-grow">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
          <Input
            placeholder="ابحثي عن قسم..."
            className="pr-12 h-14 bg-white/80 border-border/40 text-[12px] font-bold shadow-sm rounded-md focus:ring-primary/20"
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
            <DropdownMenuItem onClick={() => setSortField('order')} className={cn('gap-2 text-[11px] font-black cursor-pointer py-3', sortField === 'order' && 'text-primary bg-primary/5')}>
              <ListOrdered className="w-4 h-4" /> الترتيب {sortField === 'order' && (sortDirection === 'asc' ? '↑' : '↓')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortField('name_ar')} className={cn('gap-2 text-[11px] font-black cursor-pointer py-3', sortField === 'name_ar' && 'text-primary bg-primary/5')}>
              <Type className="w-4 h-4" /> الاسم {sortField === 'name_ar' && (sortDirection === 'asc' ? '↑' : '↓')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortField('createdAt')} className={cn('gap-2 text-[11px] font-black cursor-pointer py-3', sortField === 'createdAt' && 'text-primary bg-primary/5')}>
              <Calendar className="w-4 h-4" /> التاريخ {sortField === 'createdAt' && (sortDirection === 'asc' ? '↑' : '↓')}
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-border/10" />
            <DropdownMenuItem onClick={() => setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')} className="gap-2 text-[11px] font-black text-primary cursor-pointer py-3">
              <ArrowUpDown className="w-4 h-4" /> تبديل اتجاه الفرز
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Main Add/Edit Category Dialog */}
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
          className="p-0 border-none bg-background shadow-2xl rounded-xl overflow-hidden max-w-[92vw] sm:max-w-[500px] outline-none"
          dir="rtl"
        >
          <div className="p-6 space-y-6">
            <DialogHeader className="border-b border-border/10 pb-4 mb-2">
              <DialogTitle className="text-[11px] font-black text-primary uppercase tracking-[0.2em] flex items-center gap-2">
                <Grid className="w-4 h-4" />
                {editingId ? 'تعديل بيانات القسم' : 'إضافة قسم جديد'}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">الاسم بالعربي</label>
                <Input value={formData.name_ar} onChange={e => setFormData({ ...formData, name_ar: e.target.value })} className="h-12 text-[12px] font-bold bg-white border-border/40" placeholder="مثال: الحلويات" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">الاسم بالإنجليزي</label>
                <Input value={formData.name_en} onChange={e => setFormData({ ...formData, name_en: e.target.value })} className="h-12 text-[12px] font-bold bg-white border-border/40" placeholder="e.g. Desserts" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">رقم الترتيب</label>
                <Input type="number" value={formData.order} onChange={e => setFormData({ ...formData, order: parseInt(e.target.value) || 1 })} className="h-12 text-[12px] font-bold bg-white border-border/40" />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">صورة القسم</label>
                <div className="flex flex-col items-center gap-4 p-6 border-2 border-dashed border-border/60 rounded-md bg-white relative">
                  {formData.image ? (
                    <div className="relative w-32 h-32 rounded-md overflow-hidden shadow-md ring-2 ring-primary/20 bg-white">
                      <img src={formData.image} alt="Preview" className="w-full h-full object-contain" />
                      <button type="button" onClick={() => setFormData({ ...formData, image: '' })} className="absolute top-1 right-1 bg-black/60 text-white p-1.5 rounded-full">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3 py-4 text-muted-foreground">
                      {isProcessingImage ? <Loader2 className="w-10 h-10 animate-spin text-primary/60" /> : <Upload className="w-10 h-10 opacity-20" />}
                      <p className="text-[10px] font-bold uppercase tracking-tight">ارفعي صورة للقسم</p>
                    </div>
                  )}
                  <input type="file" ref={fileInputRef} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={handleImageUpload} disabled={isProcessingImage} />
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-border/10">
              <Button type="button" onClick={handleSave} disabled={isProcessingImage} className="flex-grow bg-primary hover:bg-accent text-white text-[12px] font-black h-14 shadow-md gap-3">
                {isProcessingImage ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                <span>حفظ البيانات</span>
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
          </div>
        </DialogContent>
      </Dialog>

      {/* Shared Confirmation Dialogs */}
      <ConfirmActionDialog
        open={showConfirmModal}
        onOpenChange={(open) => {
          setShowConfirmModal(open);
          if (!open) setTimeout(() => setItemToConfirm(null), 120);
        }}
        title="تأكيد النقل للمحذوفات؟"
        description={`هل أنتِ متأكدة من نقل القسم "${itemToConfirm?.name_ar || ''}" للمحذوفات؟`}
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
        title={itemToConfirm?.active ? 'إيقاف تنشيط القسم؟' : 'تنشيط القسم؟'}
        description={`هل تودين ${itemToConfirm?.active ? 'إخفاء' : 'إظهار'} قسم "${itemToConfirm?.name_ar || ''}" للعملاء في المنيو؟`}
        icon={itemToConfirm?.active ? <EyeOff className="w-10 h-10" /> : <Eye className="w-10 h-10" />}
        iconContainerClassName={itemToConfirm?.active ? 'bg-amber-50 text-amber-500' : 'bg-emerald-50 text-emerald-500'}
        onConfirm={confirmToggleActive}
      />

      {/* Categories List */}
      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          [1, 2, 3].map(i => <div key={i} className="h-24 bg-white/50 animate-pulse rounded-md" />)
        ) : processedCategories.length === 0 ? (
          <div className="py-24 text-center opacity-30 flex flex-col items-center gap-4 bg-white/50 rounded-xl border border-dashed border-primary/20">
            <Grid className="w-16 h-16 text-primary" />
            <p className="text-[12px] font-black uppercase tracking-[0.3em]">لا توجد أقسام مطابقة</p>
          </div>
        ) : (
          processedCategories.map((cat) => (
            <Card
              key={cat.id}
              className={cn(
                'border-none shadow-sm overflow-hidden bg-white/90 backdrop-blur-sm ring-1 ring-border/20 hover:shadow-md transition-all active:scale-[0.99] group rounded-md',
                !cat.active && 'opacity-60'
              )}
            >
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 rounded-md bg-white overflow-hidden shrink-0 border border-border/30 flex items-center justify-center relative shadow-inner">
                    {cat.image ? (
                      <img src={cat.image} alt={cat.name_en} className="w-full h-full object-contain" />
                    ) : (
                      <Grid className="w-7 h-7 text-primary/30" />
                    )}
                    <span className="absolute -top-1.5 -right-1.5 bg-primary text-white text-[10px] font-black w-6 h-6 flex items-center justify-center rounded-full shadow-md border-2 border-white">
                      {cat.order || 1}
                    </span>
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[15px] font-black text-foreground truncate">{cat.name_ar}</h3>
                      {!cat.active && (
                        <span className="text-[8px] font-black bg-muted text-muted-foreground px-1.5 py-0.5 rounded uppercase tracking-widest">موقف</span>
                      )}
                    </div>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest truncate">{cat.name_en}</p>
                  </div>
                </div>

                <DropdownMenu
                  open={openMenuId === cat.id}
                  onOpenChange={(isOpen) => setOpenMenuId(isOpen ? cat.id : null)}
                >
                  <DropdownMenuTrigger asChild>
                    <Button type="button" variant="ghost" size="icon" className="text-muted-foreground hover:text-primary h-10 w-10 shrink-0">
                      <MoreVertical className="w-5 h-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48 font-tajawal rounded-md border-border/40 shadow-xl z-[110]">
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        runAfterMenuClose(() => handleEdit(cat));
                      }}
                      className="gap-3 py-3 text-[11px] font-black cursor-pointer"
                    >
                      <Edit className="w-4 h-4 text-primary" /> تعديل القسم
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        runAfterMenuClose(() => openActivateConfirm(cat));
                      }}
                      className="gap-3 py-3 text-[11px] font-black cursor-pointer"
                    >
                      {cat.active ? (
                        <>
                          <EyeOff className="w-4 h-4 text-amber-500" /> إيقاف التنشيط
                        </>
                      ) : (
                        <>
                          <Eye className="w-4 h-4 text-emerald-500" /> تنشيط القسم
                        </>
                      )}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-border/20" />
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        runAfterMenuClose(() => openDeleteModal(cat));
                      }}
                      className="gap-3 py-3 text-[11px] font-black text-destructive cursor-pointer hover:bg-destructive/5"
                    >
                      <Trash2 className="w-4 h-4" /> نقل للمحذوفات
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
