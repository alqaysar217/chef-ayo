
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
  Grid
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
import {
  addDocumentNonBlocking,
  updateDocumentNonBlocking,
  deleteDocumentNonBlocking
} from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ConfirmActionDialog } from '@/components/admin/confirm-action-dialog';
import { compressImageFile } from '@/lib/image-compression';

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
  
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showActivateModal, setShowConfirmActivateModal] = useState(false);
  const [itemToConfirm, setItemToConfirm] = useState<any>(null);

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
  const { data: categories } = useCollection(categoriesQuery);

  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'products');
  }, [firestore]);
  const { data: products } = useCollection(productsQuery);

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
    return [...banners].sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [banners]);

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

    // التحقق من تكرار رقم الترتيب
    const isOrderDuplicate = banners?.some(b => 
      b.order === formData.order && b.id !== editingId
    );

    if (isOrderDuplicate) {
      toast({ variant: 'destructive', title: 'خطأ في الترتيب', description: 'رقم الترتيب هذا مستخدم بالفعل في بنر آخر. يرجى اختيار رقم مختلف.' });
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
          className="p-0 border-none bg-background shadow-2xl rounded-xl overflow-hidden max-w-[92vw] sm:max-w-[500px] outline-none"
          dir="rtl"
        >
          <div className="p-6 space-y-6">
            <DialogHeader className="border-b border-border/10 pb-4 mb-2">
              <DialogTitle className="text-[11px] font-black text-primary uppercase tracking-[0.2em] flex items-center gap-2">
                <ImageIcon className="w-4 h-4" />
                {editingId ? 'تعديل بيانات البنر' : 'إضافة بنر جديد'}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto px-1 no-scrollbar">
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
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">رقم الترتيب (يجب أن يكون فريداً)</label>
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
                <Select value={formData.linkType} onValueChange={(val) => setFormData({ ...formData, linkType: val, linkId: '' })}>
                  <SelectTrigger className="h-12 bg-white border-border/40 text-[12px] font-bold" dir="rtl">
                    <SelectValue placeholder="اختر نوع الرابط" />
                  </SelectTrigger>
                  <SelectContent className="font-tajawal" dir="rtl">
                    <SelectItem value="none">بدون رابط (صورة فقط)</SelectItem>
                    <SelectItem value="category">رابط لفتح قسم معين</SelectItem>
                    <SelectItem value="product">رابط لفتح منتج معين</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.linkType !== 'none' && (
                <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">
                    {formData.linkType === 'category' ? 'اختر القسم' : 'اختر المنتج'}
                  </label>
                  <Select value={formData.linkId} onValueChange={(val) => setFormData({ ...formData, linkId: val })}>
                    <SelectTrigger className="h-12 bg-white border-border/40 text-[12px] font-bold" dir="rtl">
                      <SelectValue placeholder={`اختر ${formData.linkType === 'category' ? 'القسم' : 'المنتج'}`} />
                    </SelectTrigger>
                    <SelectContent className="font-tajawal max-h-60" dir="rtl">
                      {formData.linkType === 'category' ? (
                        categories?.map(c => <SelectItem key={c.id} value={c.id}>{c.name_ar}</SelectItem>)
                      ) : (
                        products?.map(p => <SelectItem key={p.id} value={p.id}>{p.name_ar}</SelectItem>)
                      )}
                    </SelectContent>
                  </Select>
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

            <div className="flex gap-3 pt-4 border-t border-border/10">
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
            <p className="text-[12px] font-black uppercase tracking-[0.3em]">لا توجد بنرات مضافة</p>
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
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                       <h3 className="text-[12px] font-black text-foreground truncate">{banner.title || `البنر رقم ${banner.order}`}</h3>
                       {!banner.active && (
                        <span className="text-[7px] font-black bg-muted text-muted-foreground px-1.5 py-0.5 rounded uppercase tracking-widest">غير نشط</span>
                       )}
                    </div>
                    
                    <div className="flex flex-col gap-1">
                      {banner.linkType !== 'none' ? (
                        <div className="flex items-center gap-1.5 text-primary">
                          {banner.linkType === 'category' ? <Grid className="w-3 h-3 opacity-60" /> : <ShoppingBag className="w-3 h-3 opacity-60" />}
                          <span className="text-[9px] font-bold">
                            مرتبط {banner.linkType === 'category' ? 'بقسم' : 'بمنتج'}: 
                            {banner.linkType === 'category' 
                              ? categories?.find(c => c.id === banner.linkId)?.name_ar 
                              : products?.find(p => p.id === banner.linkId)?.name_ar}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-muted-foreground/40">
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
