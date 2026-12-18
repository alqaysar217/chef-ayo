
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
  Link2,
  ImageIcon,
  ListOrdered,
  CheckCircle2,
  X,
  Upload,
  Loader2
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { 
  addDocumentNonBlocking, 
  updateDocumentNonBlocking, 
  deleteDocumentNonBlocking 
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

  const [formData, setFormData] = useState({
    name_ar: '',
    name_en: '',
    slug: '',
    image: '',
    order: 1,
    active: true
  });

  const categoriesQuery = useMemoFirebase(() => collection(firestore, 'categories'), [firestore]);
  const { data: categories, isLoading } = useCollection(categoriesQuery);

  // Sorting categories by order locally for display
  const sortedCategories = categories?.sort((a, b) => (a.order || 0) - (b.order || 0));

  const filteredCategories = sortedCategories?.filter(c => 
    c.name_ar.includes(searchQuery) || c.name_en.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Smart Image Compression and Base64 Conversion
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
        // Create canvas for resizing and compression
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Limit maximum size to 400px while maintaining aspect ratio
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

        // Convert to highly compressed WebP/JPEG
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.6);
        setFormData(prev => ({ ...prev, image: compressedBase64 }));
        setIsProcessingImage(false);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!formData.name_ar || !formData.name_en || !formData.slug) {
      toast({ variant: 'destructive', title: 'خطأ', description: 'يرجى ملء جميع الحقول الإلزامية.' });
      return;
    }

    if (editingId) {
      const docRef = doc(firestore, 'categories', editingId);
      updateDocumentNonBlocking(docRef, formData);
      setEditingId(null);
    } else {
      const colRef = collection(firestore, 'categories');
      addDocumentNonBlocking(colRef, formData);
      setIsAdding(false);
    }
    
    resetForm();
    toast({ title: 'تم الحفظ', description: 'تم تحديث بيانات الأقسام بنجاح.' });
  };

  const resetForm = () => {
    setFormData({ name_ar: '', name_en: '', slug: '', image: '', order: 1, active: true });
  };

  const handleEdit = (cat: any) => {
    setEditingId(cat.id);
    setFormData({ 
      name_ar: cat.name_ar, 
      name_en: cat.name_en, 
      slug: cat.slug, 
      image: cat.image || '', 
      order: cat.order || 1, 
      active: cat.active ?? true 
    });
    setIsAdding(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنتِ متأكدة من حذف هذا القسم؟ سيؤثر ذلك على عرض المنتجات المرتبطة به.')) {
      const docRef = doc(firestore, 'categories', id);
      deleteDocumentNonBlocking(docRef);
      toast({ title: 'تم الحذف', description: 'تم إزالة القسم بنجاح.' });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-foreground">الأقسام</h1>
          <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest mt-1">تنظيم وتصنيف المنيو</p>
        </div>
        <Button 
          onClick={() => { setIsAdding(true); setEditingId(null); resetForm(); }}
          className="bg-primary hover:bg-accent text-white h-12 w-12 rounded-md p-0 shadow-lg shadow-primary/20 active:scale-95 transition-all"
        >
          <Plus className="w-6 h-6" />
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="ابحثي عن قسم بالاسم العربي أو الإنجليزي..." 
          className="pr-10 h-12 bg-white/80 border-border/40 text-[11px] font-bold shadow-sm rounded-md"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {isAdding && (
        <Card className="border-none bg-white shadow-2xl ring-1 ring-primary/10 overflow-hidden rounded-md animate-in slide-in-from-top-4 duration-300">
          <CardContent className="p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-border/20 pb-4 mb-2">
               <h3 className="text-[11px] font-black text-primary uppercase tracking-[0.2em]">
                {editingId ? 'تعديل بيانات القسم' : 'إضافة قسم جديد'}
              </h3>
              <button onClick={() => setIsAdding(false)} className="text-muted-foreground hover:text-destructive transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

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

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 px-1">
                    <Link2 className="w-3.5 h-3.5 text-primary/60" />
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">الرابط (Slug)</label>
                  </div>
                  <Input value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} className="h-12 text-[12px] font-bold bg-background border-border/40" placeholder="desserts" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 px-1">
                    <ListOrdered className="w-3.5 h-3.5 text-primary/60" />
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">رقم الترتيب</label>
                  </div>
                  <Input type="number" value={formData.order} onChange={e => setFormData({...formData, order: parseInt(e.target.value) || 1})} className="h-12 text-[12px] font-bold bg-background border-border/40" />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 px-1">
                  <ImageIcon className="w-3.5 h-3.5 text-primary/60" />
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">صورة القسم</label>
                </div>
                
                <div className="flex flex-col items-center gap-4 p-6 border-2 border-dashed border-border/60 rounded-md bg-secondary/5 group hover:border-primary/40 transition-colors relative">
                  {formData.image ? (
                    <div className="relative w-32 h-32 rounded-md overflow-hidden shadow-md ring-2 ring-primary/20">
                      <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                      <button 
                        onClick={() => setFormData({...formData, image: ''})}
                        className="absolute top-1 right-1 bg-black/60 text-white p-1 rounded-full hover:bg-destructive transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-muted-foreground py-4">
                      {isProcessingImage ? (
                        <Loader2 className="w-8 h-8 animate-spin text-primary/60" />
                      ) : (
                        <Upload className="w-8 h-8 opacity-20" />
                      )}
                      <p className="text-[10px] font-bold uppercase tracking-tight">
                        {isProcessingImage ? 'جاري ضغط الصورة...' : 'انقري لرفع صورة القسم'}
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
                <p className="text-[8px] font-black text-muted-foreground/60 uppercase tracking-widest text-center">
                  يتم ضغط الصورة تلقائياً لتناسب قواعد البيانات
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button 
                onClick={handleSave} 
                disabled={isProcessingImage}
                className="flex-grow bg-primary hover:bg-accent text-white text-[11px] font-black h-12 shadow-md gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>حفظ بيانات القسم</span>
              </Button>
              <Button variant="outline" onClick={() => setIsAdding(false)} className="h-12 text-[11px] font-black border-border/40 px-6">إلغاء</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {isLoading ? (
          [1,2,3].map(i => <div key={i} className="h-24 bg-white/50 animate-pulse rounded-md border border-border/20" />)
        ) : filteredCategories?.length === 0 ? (
          <div className="py-20 text-center opacity-30 flex flex-col items-center gap-4">
            <Grid className="w-12 h-12 text-primary" />
            <p className="text-[10px] font-black uppercase tracking-widest">لا توجد أقسام مطابقة للبحث</p>
          </div>
        ) : (
          filteredCategories?.map((cat) => (
            <Card key={cat.id} className="border-none shadow-sm overflow-hidden bg-white/90 backdrop-blur-sm ring-1 ring-border/20 hover:shadow-md transition-all active:scale-[0.99] group rounded-md">
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-md bg-secondary/20 overflow-hidden shrink-0 border border-border/30 flex items-center justify-center relative shadow-inner">
                    {cat.image ? (
                      <img src={cat.image} alt={cat.name_en} className="w-full h-full object-cover" />
                    ) : (
                      <Grid className="w-6 h-6 text-primary/30" />
                    )}
                    <span className="absolute top-0.5 right-0.5 bg-primary text-white text-[8px] font-black w-4 h-4 flex items-center justify-center rounded-full shadow-sm">
                      {cat.order || 1}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[13px] font-black text-foreground truncate">{cat.name_ar}</h3>
                    <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest truncate">{cat.name_en}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[8px] font-black bg-primary/5 text-primary px-1.5 py-0.5 rounded-sm uppercase tracking-tighter">
                        {cat.slug}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(cat)} className="text-muted-foreground hover:text-primary active:scale-90 h-9 w-9">
                    <Edit className="w-4.5 h-4.5" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(cat.id)} className="text-muted-foreground hover:text-destructive active:scale-90 h-9 w-9">
                    <Trash2 className="w-4.5 h-4.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
      
      <p className="text-center text-[8px] font-black text-muted-foreground/30 uppercase tracking-[0.4em] pt-4">
        تحديث الأقسام يظهر فوراً في منيو العملاء
      </p>
    </div>
  );
}
