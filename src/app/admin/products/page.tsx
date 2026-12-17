
'use client';

import React, { useState } from 'react';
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
  CheckCircle2,
  XCircle,
  Filter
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
  addDocumentNonBlocking, 
  updateDocumentNonBlocking, 
  deleteDocumentNonBlocking 
} from '@/firebase/non-blocking-updates';
import { useToast } from "@/hooks/use-toast";

export default function AdminProducts() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState('all');

  const [formData, setFormData] = useState({
    name_ar: '',
    name_en: '',
    description_ar: '',
    description_en: '',
    price: 0,
    priceOnRequest: false,
    categoryId: '',
    available: true,
    featured: false,
    image: ''
  });

  const categoriesQuery = useMemoFirebase(() => collection(firestore, 'categories'), [firestore]);
  const { data: categories } = useCollection(categoriesQuery);

  const productsQuery = useMemoFirebase(() => collection(firestore, 'products'), [firestore]);
  const { data: products, isLoading } = useCollection(productsQuery);

  const filteredProducts = products?.filter(p => {
    const matchesSearch = p.name_ar.includes(searchQuery) || p.name_en.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCatFilter === 'all' || p.categoryId === selectedCatFilter;
    return matchesSearch && matchesCat;
  });

  const handleSave = () => {
    if (!formData.name_ar || !formData.categoryId) {
      toast({ variant: 'destructive', title: 'خطأ', description: 'يرجى ملء الاسم والقسم.' });
      return;
    }

    if (editingId) {
      const docRef = doc(firestore, 'products', editingId);
      updateDocumentNonBlocking(docRef, formData);
      setEditingId(null);
    } else {
      const colRef = collection(firestore, 'products');
      addDocumentNonBlocking(colRef, formData);
      setIsAdding(false);
    }
    
    resetForm();
    toast({ title: 'تم الحفظ', description: 'تم تحديث قائمة المنتجات بنجاح.' });
  };

  const resetForm = () => {
    setFormData({
      name_ar: '', name_en: '', description_ar: '', description_en: '',
      price: 0, priceOnRequest: false, categoryId: '', available: true,
      featured: false, image: ''
    });
  };

  const handleEdit = (product: any) => {
    setEditingId(product.id);
    setFormData({ ...product });
    setIsAdding(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
      const docRef = doc(firestore, 'products', id);
      deleteDocumentNonBlocking(docRef);
      toast({ title: 'تم الحذف', description: 'تم إزالة المنتج بنجاح.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-xl font-black text-foreground">إدارة المنتجات</h1>
          <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest">تحديث المنيو والأسعار</p>
        </div>
        <Button 
          onClick={() => { setIsAdding(true); setEditingId(null); resetForm(); }}
          className="bg-primary hover:bg-accent text-white gap-2 h-11 rounded-md text-[11px] font-black shadow-lg shadow-primary/20"
        >
          <Plus className="w-4 h-4" />
          إضافة منتج جديد
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="ابحث عن منتج..." 
            className="pr-10 h-11 bg-white/80 border-border/40 text-[11px] font-bold"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select value={selectedCatFilter} onValueChange={setSelectedCatFilter}>
          <SelectTrigger className="w-full h-11 bg-white/80 border-border/40 text-[11px] font-black">
            <div className="flex items-center gap-2">
              <Filter className="w-3 h-3 text-primary" />
              <SelectValue placeholder="تصفية حسب القسم" />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">كل الأقسام</SelectItem>
            {categories?.map(cat => (
              <SelectItem key={cat.id} value={cat.id}>{cat.name_ar}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isAdding && (
        <Card className="border-none bg-white/95 shadow-xl ring-1 ring-primary/10 overflow-hidden">
          <CardContent className="p-6 space-y-6">
            <h3 className="text-xs font-black text-primary flex items-center gap-2 uppercase tracking-widest border-b border-border/20 pb-4">
              <ShoppingBag className="w-4 h-4" />
              {editingId ? 'تعديل المنتج' : 'إضافة منتج جديد'}
            </h3>
            
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-muted-foreground uppercase px-1 tracking-widest">الاسم بالعربي</label>
                    <Input value={formData.name_ar} onChange={e => setFormData({...formData, name_ar: e.target.value})} className="bg-background border-border/40 text-[11px] font-bold" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-muted-foreground uppercase px-1 tracking-widest">Name (English)</label>
                    <Input value={formData.name_en} onChange={e => setFormData({...formData, name_en: e.target.value})} className="bg-background border-border/40 text-[11px] font-bold" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-muted-foreground uppercase px-1 tracking-widest">القسم</label>
                  <Select value={formData.categoryId} onValueChange={val => setFormData({...formData, categoryId: val})}>
                    <SelectTrigger className="bg-background border-border/40 text-[11px] font-bold h-11">
                      <SelectValue placeholder="اختر القسم" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map(cat => (
                        <SelectItem key={cat.id} value={cat.id}>{cat.name_ar}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-muted-foreground uppercase px-1 tracking-widest">السعر (د.ع)</label>
                    <Input type="number" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} className="bg-background border-border/40 text-[11px] font-bold" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-muted-foreground uppercase px-1 tracking-widest">رابط الصورة</label>
                    <Input value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} placeholder="https://..." className="bg-background border-border/40 text-[11px] font-bold" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-muted-foreground uppercase px-1 tracking-widest">الوصف بالعربي</label>
                  <Textarea value={formData.description_ar} onChange={e => setFormData({...formData, description_ar: e.target.value})} className="bg-background border-border/40 text-[11px] font-bold h-24" />
                </div>
            </div>

            <div className="flex justify-end gap-2 pt-6">
              <Button variant="outline" onClick={() => setIsAdding(false)} className="text-[11px] font-black h-11 px-6 border-border/40">إلغاء</Button>
              <Button onClick={handleSave} className="bg-primary hover:bg-accent text-white text-[11px] font-black h-11 px-8 shadow-md">حفظ المنتج</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          [1,2,3].map(i => <div key={i} className="h-28 bg-white/50 animate-pulse rounded-md" />)
        ) : filteredProducts?.map((product) => (
          <Card key={product.id} className="border-none shadow-sm hover:shadow-md transition-all group bg-white/90 backdrop-blur-sm overflow-hidden ring-1 ring-border/20">
            <CardContent className="p-3 flex items-center gap-4">
              <div className="relative w-20 h-20 rounded-md bg-secondary/20 overflow-hidden shrink-0">
                {product.image ? (
                  <img src={product.image} alt={product.name_en} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-primary/20">
                    <ImageIcon className="w-8 h-8" />
                  </div>
                )}
              </div>
              <div className="flex-grow min-w-0 space-y-1">
                <div className="flex items-center gap-1">
                  <Tag className="w-2.5 h-2.5 text-primary/60" />
                  <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest truncate">
                    {categories?.find(c => c.id === product.categoryId)?.name_ar || 'بدون قسم'}
                  </span>
                </div>
                <h3 className="text-xs font-black text-foreground truncate">{product.name_ar}</h3>
                <div className="flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-1 text-primary">
                    <Wallet className="w-3 h-3" />
                    <span className="text-[10px] font-black">{product.price.toLocaleString('en-US')} د.ع</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => handleEdit(product)} className="p-2 text-muted-foreground hover:text-primary transition-colors"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(product.id)} className="p-2 text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
