'use client';

import React, { useState, useRef, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { 
  Plus, 
  Trash2, 
  Edit, 
  Grid, 
  Search, 
  Type,
  ImageIcon,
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  addDocumentNonBlocking, 
  updateDocumentNonBlocking 
} from '@/firebase/non-blocking-updates';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';

type SortField = 'order' | 'name_ar' | 'createdAt';
type SortDirection = 'asc' | 'desc';

export default function AdminCategories() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Sorting State
  const [sortField, setSortField] = useState<SortField>('order');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  
  // Custom Modal States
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

  const categoriesQuery = useMemoFirebase(() => collection(firestore, 'categories'), [firestore]);
  const { data: allCategories, isLoading } = useCollection(categoriesQuery);

  const productsQuery = useMemoFirebase(() => collection(firestore, 'products'), [firestore]);
  const { data: allProducts } = useCollection(productsQuery);

  // Filter out soft-deleted items
  const categories = useMemo(() => allCategories?.filter(cat => !cat.isDeleted) || [], [allCategories]);

  // Sort and Filter Logic
  const processedCategories = useMemo(() => {
    let filtered = categories.filter(c => 
      c.name_ar.includes(searchQuery) || c.name_en.toLowerCase().includes(searchQuery.toLowerCase())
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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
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

        const MAX_SIZE = 400;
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

        setFormData(prev => ({ ...prev, image: canvas.toDataURL('image/jpeg', 0.6) }));
        setIsProcessingImage(false);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!formData.name_ar || !formData.name_en) {
      toast({ variant: 'destructive', title: 'خطأ', description: 'يرجى ملء الاسم بالعربي والإنجليزي.' });
      return;
    }

    const isOrderDuplicate = categories?.some(cat => 
      Number(cat.order) === Number(formData.order) && cat.id !== editingId
    );

    if (isOrderDuplicate) {
      toast({ variant: 'destructive', title: 'رقم الترتيب موجود مسبقاً', description: `الرقم ${formData.order} مستخدم بالفعل.` });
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
    resetForm();
    toast({ title: 'تم الحفظ', description: 'تم تحديث بيانات الأقسام بنجاح.' });
  };

  const resetForm = () => {
    setFormData({ name_ar: '', name_en: '', image: '', order: (categories?.length || 0) + 1, active: true });
    setEditingId(null);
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
    const docRef = doc(firestore, 'categories', itemToConfirm.id);
    updateDocumentNonBlocking(docRef, { active: !itemToConfirm.active });
    toast({ 
      title: !itemToConfirm.active ? 'تم التنشيط' : 'تم إيقاف التنشيط', 
      description: !itemToConfirm.active ? 'سيظهر القسم الآن للعملاء.' : 'تم إخفاء القسم من المنيو.' 
    });
    setShowConfirmActivateModal(false);
    setItemToConfirm(null);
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
    setShowConfirmModal(false);
    setItemToConfirm(null);
    toast({ title: 'تم النقل للمحذوفات', description: 'يمكنكِ استعادة القسم من صفحة المحذوفات.' });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative z-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-primary/5 pb-6">
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">إدارة الأقسام</h1>
          <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] mt-1 opacity-70">تنظيم وتصنيف المنيو لراحة العملاء</p>
        </div>
        <Button 
          onClick={() => { resetForm(); setIsDialogOpen(true); }}
          className="bg-primary hover:bg-accent text-white h-12 px-6 rounded-md shadow-lg shadow-primary/20 active:scale-95 transition-all gap-2 font-black text-xs"
        >
          <Plus className="w-5 h-5" />
          <span>إضافة قسم جديد</span>
        </Button>
      </div>

      {/* Compact Search & Sort Row */}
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
            <Button variant="outline" className="h-14 px-4 bg-white/80 border-border/40 text-primary gap-2 font-black text-[10px] uppercase shadow-sm">
              <Filter className="w-4 h-4" />
              <span className="hidden sm:inline">خيارات الفرز</span>
              <ArrowUpDown className="w-3 h-3 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 font-tajawal rounded-md border-border/40 shadow-xl">
            <DropdownMenuItem onClick={() => setSortField('order')} className={cn("gap-2 text-[11px] font-black cursor-pointer py-3", sortField === 'order' && "text-primary bg-primary/5")}>
              <ListOrdered className="w-4 h-4" /> الترتيب {sortField === 'order' && (sortDirection === 'asc' ? '↑' : '↓')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortField('name_ar')} className={cn("gap-2 text-[11px] font-black cursor-pointer py-3", sortField === 'name_ar' && "text-primary bg-primary/5")}>
              <Type className="w-4 h-4" /> الاسم {sortField === 'name_ar' && (sortDirection === 'asc' ? '↑' : '↓')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortField('createdAt')} className={cn("gap-2 text-[11px] font-black cursor-pointer py-3", sortField === 'createdAt' && "text-primary bg-primary/5")}>
              <Calendar className="w-4 h-4" /> التاريخ {sortField === 'createdAt' && (sortDirection === 'asc' ? '↑' : '↓')}
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-border/10" />
            <DropdownMenuItem onClick={() => setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')} className="gap-2 text-[11px] font-black text-primary cursor-pointer py-3">
              <ArrowUpDown className="w-4 h-4" /> {sortDirection === 'asc' ? 'تبديل لتنازلي' : 'تبديل لتصاعدي'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if(!open) resetForm(); }}>
        <DialogContent className="max-w-[95vw] sm:max-w-[450px] p-0 border-none bg-white overflow-hidden rounded-md animate-in zoom-in-95 duration-300">
          <div className="p-6 space-y-6">
            <DialogHeader className="border-b border-border/10 pb-4 mb-2">
               <DialogTitle className="text-[11px] font-black text-primary uppercase tracking-[0.2em] flex items-center gap-2">
                <Grid className="w-4 h-4" />
                {editingId ? 'تعديل بيانات القسم' : 'إضافة قسم جديد للمنيو'}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-5">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 px-1">
                    <Type className="w-3.5 h-3.5 text-primary/60" />
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">الاسم بالعربي</label>
                  </div>
                  <Input value={formData.name_ar} onChange={e => setFormData({...formData, name_ar: e.target.value})} className="h-12 text-[12px] font-bold bg-background border-border/40" placeholder="مثال: الحلويات" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 px-1">
                    <Type className="w-3.5 h-3.5 text-primary/60" />
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">الاسم بالإنجليزي</label>
                  </div>
                  <Input value={formData.name_en} onChange={e => setFormData({...formData, name_en: e.target.value})} className="h-12 text-[12px] font-bold bg-background border-border/40" placeholder="e.g. Desserts" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 px-1">
                    <ListOrdered className="w-3.5 h-3.5 text-primary/60" />
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">رقم الترتيب</label>
                  </div>
                  <Input type="number" value={formData.order} onChange={e => setFormData({...formData, order: parseInt(e.target.value) || 1})} className="h-12 text-[12px] font-bold bg-background border-border/40" />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 px-1">
                    <ImageIcon className="w-3.5 h-3.5 text-primary/60" />
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">صورة القسم</label>
                  </div>
                  
                  <div className="flex flex-col items-center gap-4 p-6 border-2 border-dashed border-border/60 rounded-md bg-secondary/5 group hover:border-primary/40 transition-colors relative">
                    {formData.image ? (
                      <div className="relative w-32 h-32 rounded-md overflow-hidden shadow-md ring-2 ring-primary/20 bg-white">
                        <img src={formData.image} alt="Preview" className="w-full h-full object-contain" />
                        <button 
                          onClick={() => setFormData({...formData, image: ''})}
                          className="absolute top-1 right-1 bg-black/60 text-white p-1.5 rounded-full hover:bg-destructive transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-3 text-muted-foreground py-4">
                        {isProcessingImage ? <Loader2 className="w-10 h-10 animate-spin text-primary/60" /> : <Upload className="w-10 h-10 opacity-20" />}
                        <p className="text-[10px] font-bold uppercase tracking-tight text-center">
                          {isProcessingImage ? 'جاري التحويل...' : 'انقري لرفع صورة'}
                        </p>
                      </div>
                    )}
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      className="absolute inset-0 opacity-0 cursor-pointer" 
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={isProcessingImage}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-border/10">
              <Button 
                onClick={handleSave} 
                disabled={isProcessingImage}
                className="flex-grow bg-primary hover:bg-accent text-white text-[12px] font-black h-14 shadow-md gap-3"
              >
                {isProcessingImage ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                <span>حفظ البيانات</span>
              </Button>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="h-14 text-[12px] font-black border-border/40 px-8">إلغاء</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* List */}
      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          [1,2,3].map(i => <div key={i} className="h-24 bg-white/50 animate-pulse rounded-md" />)
        ) : processedCategories.length === 0 ? (
          <div className="py-24 text-center opacity-30 flex flex-col items-center gap-4 bg-white/50 rounded-xl border border-dashed border-primary/20">
            <Grid className="w-16 h-16 text-primary" />
            <p className="text-[12px] font-black uppercase tracking-[0.3em]">لا توجد أقسام مطابقة</p>
          </div>
        ) : (
          processedCategories.map((cat) => (
            <Card key={cat.id} className={cn(
              "border-none shadow-sm overflow-hidden bg-white/90 backdrop-blur-sm ring-1 ring-border/20 hover:shadow-md transition-all active:scale-[0.99] group rounded-md",
              !cat.active && "opacity-60"
            )}>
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
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary h-10 w-10 shrink-0">
                      <MoreVertical className="w-5 h-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48 font-tajawal rounded-md border-border/40 shadow-xl">
                    <DropdownMenuItem onClick={() => handleEdit(cat)} className="gap-3 py-3 text-[11px] font-black cursor-pointer">
                      <Edit className="w-4 h-4 text-primary" />
                      تعديل البيانات
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openActivateConfirm(cat)} className="gap-3 py-3 text-[11px] font-black cursor-pointer">
                      {cat.active ? (
                        <>
                          <EyeOff className="w-4 h-4 text-amber-500" />
                          إيقاف التنشيط
                        </>
                      ) : (
                        <>
                          <Eye className="w-4 h-4 text-emerald-500" />
                          تنشيط القسم
                        </>
                      )}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-border/20" />
                    <DropdownMenuItem 
                      onClick={() => openDeleteModal(cat)} 
                      className="gap-3 py-3 text-[11px] font-black text-destructive cursor-pointer hover:bg-destructive/5"
                    >
                      <Trash2 className="w-4 h-4" />
                      نقل للمحذوفات
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Unified Confirmation Modal for Actions */}
      {(showConfirmModal || showActivateModal) && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { setShowConfirmModal(false); setShowConfirmActivateModal(false); }} />
          <div className="relative bg-white w-full max-w-[400px] rounded-xl shadow-2xl overflow-hidden border border-primary/10 animate-in zoom-in-95 duration-300">
            <div className="relative z-10 p-8 space-y-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className={cn(
                  "w-20 h-20 rounded-full flex items-center justify-center shadow-inner",
                  showConfirmModal ? "bg-rose-50 text-primary" : "bg-amber-50 text-amber-500"
                )}>
                  {showConfirmModal ? <AlertTriangle className="w-10 h-10" /> : (itemToConfirm?.active ? <EyeOff className="w-10 h-10" /> : <Eye className="w-10 h-10" />)}
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-black text-foreground">
                    {showConfirmModal ? 'تأكيد النقل للمحذوفات؟' : (itemToConfirm?.active ? 'إيقاف تنشيط القسم؟' : 'تنشيط القسم؟')}
                  </h3>
                  <p className="text-[12px] font-bold text-muted-foreground leading-relaxed">
                    {showConfirmModal 
                      ? `هل أنتِ متأكدة من نقل "${itemToConfirm?.name_ar}" للمحذوفات؟`
                      : `هل تودين ${itemToConfirm?.active ? 'إخفاء' : 'إظهار'} قسم "${itemToConfirm?.name_ar}" للعملاء في المنيو؟`}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Button 
                  onClick={showConfirmModal ? confirmDelete : confirmToggleActive}
                  className="w-full h-14 bg-primary hover:bg-accent text-white font-black text-sm shadow-lg active:scale-95 transition-all"
                >
                  تأكيد العملية
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={() => { setShowConfirmModal(false); setShowConfirmActivateModal(false); }}
                  className="w-full h-12 text-muted-foreground font-bold text-xs"
                >
                  تراجع
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <p className="text-center text-[9px] font-black text-muted-foreground/30 uppercase tracking-[0.4em] pt-8">
        الأرقام بالإنجليزية لضمان دقة التنظيم
      </p>
    </div>
  );
}
