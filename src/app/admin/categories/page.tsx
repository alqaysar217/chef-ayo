'use client';

import React, { useState, useRef } from 'react';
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
  RotateCcw
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { 
  addDocumentNonBlocking, 
  updateDocumentNonBlocking 
} from '@/firebase/non-blocking-updates';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';

export default function AdminCategories() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isAdding, setIsAdding] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Custom Modal States
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<any>(null);

  const [formData, setFormData] = useState({
    name_ar: '',
    name_en: '',
    image: '',
    order: 1,
    active: true
  });

  const categoriesQuery = useMemoFirebase(() => collection(firestore, 'categories'), [firestore]);
  const { data: allCategories, isLoading } = useCollection(categoriesQuery);

  // Filter out soft-deleted items
  const categories = allCategories?.filter(cat => !cat.isDeleted);

  const sortedCategories = categories?.sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

  const filteredCategories = sortedCategories?.filter(c => 
    c.name_ar.includes(searchQuery) || c.name_en.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({ variant: 'destructive', title: 'خطأ', description: 'يرجى اختيار ملف صورة صالح.' });
      return;
    }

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
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.6);
        setFormData(prev => ({ ...prev, image: compressedBase64 }));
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
      toast({ 
        variant: 'destructive', 
        title: 'رقم الترتيب موجود مسبقاً', 
        description: `الرقم ${formData.order} مستخدم بالفعل. يرجى اختيار رقم فريد.` 
      });
      return;
    }

    if (editingId) {
      const docRef = doc(firestore, 'categories', editingId);
      updateDocumentNonBlocking(docRef, formData);
      setEditingId(null);
    } else {
      const colRef = collection(firestore, 'categories');
      addDocumentNonBlocking(colRef, { ...formData, isDeleted: false, createdAt: new Date().toISOString() });
      setIsAdding(false);
    }
    
    resetForm();
    toast({ title: 'تم الحفظ', description: 'تم تحديث بيانات الأقسام بنجاح.' });
  };

  const resetForm = () => {
    setFormData({ name_ar: '', name_en: '', image: '', order: (categories?.length || 0) + 1, active: true });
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
    setIsAdding(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDeleteModal = (cat: any) => {
    setItemToDelete(cat);
    setShowConfirmModal(true);
  };

  const confirmDelete = () => {
    if (!itemToDelete) return;
    const docRef = doc(firestore, 'categories', itemToDelete.id);
    updateDocumentNonBlocking(docRef, { isDeleted: true, deletedAt: new Date().toISOString() });
    
    setShowConfirmModal(false);
    setItemToDelete(null);
    
    toast({ 
      title: 'تم النقل للمحذوفات', 
      description: 'يمكنكِ استعادة القسم أو حذفه نهائياً من صفحة المحذوفات.' 
    });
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
          onClick={() => { setIsAdding(true); setEditingId(null); resetForm(); }}
          className="bg-primary hover:bg-accent text-white h-12 px-6 rounded-md shadow-lg shadow-primary/20 active:scale-95 transition-all gap-2 font-black text-xs"
        >
          <Plus className="w-5 h-5" />
          <span>إضافة قسم جديد</span>
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
        <Input 
          placeholder="ابحثي عن قسم بالاسم العربي أو الإنجليزي..." 
          className="pr-12 h-14 bg-white/80 border-border/40 text-[12px] font-bold shadow-sm rounded-md focus:ring-primary/20"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Add/Edit Form */}
      {isAdding && (
        <Card className="border-none bg-white shadow-2xl ring-1 ring-primary/10 overflow-hidden rounded-md animate-in slide-in-from-top-4 duration-300">
          <CardContent className="p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-border/10 pb-4 mb-2">
               <h3 className="text-[11px] font-black text-primary uppercase tracking-[0.2em] flex items-center gap-2">
                <Grid className="w-4 h-4" />
                {editingId ? 'تعديل بيانات القسم' : 'إضافة قسم جديد للمنيو'}
              </h3>
              <button onClick={() => setIsAdding(false)} className="text-muted-foreground hover:text-destructive transition-colors p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">رقم الترتيب في القائمة</label>
                </div>
                <Input type="number" value={formData.order} onChange={e => setFormData({...formData, order: parseInt(e.target.value) || 1})} className="h-12 text-[12px] font-bold bg-background border-border/40" />
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 px-1">
                  <ImageIcon className="w-3.5 h-3.5 text-primary/60" />
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">صورة القسم التعريفية</label>
                </div>
                
                <div className="flex flex-col items-center gap-4 p-6 border-2 border-dashed border-border/60 rounded-md bg-secondary/5 group hover:border-primary/40 transition-colors relative">
                  {formData.image ? (
                    <div className="relative w-32 h-32 rounded-md overflow-hidden shadow-md ring-2 ring-primary/20">
                      <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                      <button 
                        onClick={() => setFormData({...formData, image: ''})}
                        className="absolute top-1 right-1 bg-black/60 text-white p-1.5 rounded-full hover:bg-destructive transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3 text-muted-foreground py-4">
                      {isProcessingImage ? (
                        <Loader2 className="w-10 h-10 animate-spin text-primary/60" />
                      ) : (
                        <Upload className="w-10 h-10 opacity-20 group-hover:opacity-40 transition-opacity" />
                      )}
                      <p className="text-[10px] font-bold uppercase tracking-tight text-center">
                        {isProcessingImage ? 'جاري ضغط وتحويل الصورة...' : 'انقري هنا لرفع صورة القسم مباشرة'}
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

            <div className="flex gap-3 pt-4 border-t border-border/10">
              <Button 
                onClick={handleSave} 
                disabled={isProcessingImage}
                className="flex-grow bg-primary hover:bg-accent text-white text-[12px] font-black h-14 shadow-md gap-3"
              >
                {isProcessingImage ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                <span>حفظ بيانات القسم</span>
              </Button>
              <Button variant="outline" onClick={() => setIsAdding(false)} className="h-14 text-[12px] font-black border-border/40 px-8">إلغاء</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* List */}
      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          [1,2,3].map(i => <div key={i} className="h-24 bg-white/50 animate-pulse rounded-md border border-border/20" />)
        ) : filteredCategories?.length === 0 ? (
          <div className="py-24 text-center opacity-30 flex flex-col items-center gap-4 bg-white/50 rounded-xl border border-dashed border-primary/20">
            <Grid className="w-16 h-16 text-primary" />
            <p className="text-[12px] font-black uppercase tracking-[0.3em]">لا توجد أقسام مطابقة للبحث</p>
          </div>
        ) : (
          filteredCategories?.map((cat) => (
            <Card key={cat.id} className="border-none shadow-sm overflow-hidden bg-white/90 backdrop-blur-sm ring-1 ring-border/20 hover:shadow-md transition-all active:scale-[0.99] group rounded-md">
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 rounded-md bg-secondary/20 overflow-hidden shrink-0 border border-border/30 flex items-center justify-center relative shadow-inner">
                    {cat.image ? (
                      <img src={cat.image} alt={cat.name_en} className="w-full h-full object-cover" />
                    ) : (
                      <Grid className="w-7 h-7 text-primary/30" />
                    )}
                    <span className="absolute -top-1.5 -right-1.5 bg-primary text-white text-[10px] font-black w-6 h-6 flex items-center justify-center rounded-full shadow-md border-2 border-white">
                      {cat.order || 1}
                    </span>
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <h3 className="text-[15px] font-black text-foreground truncate">{cat.name_ar}</h3>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest truncate">{cat.name_en}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(cat)} className="text-muted-foreground hover:text-primary active:scale-90 h-10 w-10">
                    <Edit className="w-5 h-5" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => openDeleteModal(cat)} className="text-muted-foreground hover:text-destructive active:scale-90 h-10 w-10">
                    <Trash2 className="w-5 h-5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Custom Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowConfirmModal(false)} />
          <div className="relative bg-white w-full max-w-[400px] rounded-xl shadow-2xl overflow-hidden border border-primary/10 animate-in zoom-in-95 duration-300">
            {/* Geometric Pattern in Modal */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
              <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                <pattern id="modal-pattern" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M20 0 L40 40 L0 40 Z" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-primary" />
                </pattern>
                <rect width="100%" height="100%" fill="url(#modal-pattern)" />
              </svg>
            </div>

            <div className="relative z-10 p-8 space-y-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center text-primary shadow-inner">
                  <AlertTriangle className="w-10 h-10" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-black text-foreground">تأكيد نقل للمحذوفات؟</h3>
                  <p className="text-[12px] font-bold text-muted-foreground leading-relaxed">
                    هل أنتِ متأكدة من رغبتكِ في نقل القسم <span className="text-primary">"{itemToDelete?.name_ar}"</span> إلى قائمة المحذوفات؟ لن يظهر للعملاء في المنيو بعد الآن.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Button 
                  onClick={confirmDelete}
                  className="w-full h-14 bg-primary hover:bg-accent text-white font-black text-sm gap-3 shadow-lg shadow-primary/20 active:scale-95 transition-all"
                >
                  <Trash2 className="w-5 h-5" />
                  <span>تأكيد النقل للمحذوفات</span>
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={() => setShowConfirmModal(false)}
                  className="w-full h-12 text-muted-foreground hover:text-foreground font-bold text-xs"
                >
                  تراجع عن العملية
                </Button>
              </div>
            </div>
            
            <div className="bg-primary/5 h-1.5 w-full" />
          </div>
        </div>
      )}
      
      <p className="text-center text-[9px] font-black text-muted-foreground/30 uppercase tracking-[0.4em] pt-8">
        تحديث الأقسام يظهر فوراً في منيو العملاء
      </p>
    </div>
  );
}
