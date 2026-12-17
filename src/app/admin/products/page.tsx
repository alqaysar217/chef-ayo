
'use client';

import React, { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, deleteDoc, updateDoc } from 'firebase/firestore';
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-800">إدارة المنتجات</h1>
          <p className="text-slate-500 text-[11px] font-bold">إدارة المنيو وتحديث الأسعار والصور.</p>
        </div>
        <Button 
          onClick={() => { setIsAdding(true); setEditingId(null); resetForm(); }}
          className="bg-primary hover:bg-accent text-white gap-2 h-10 px-6 rounded-lg text-xs font-black shadow-lg shadow-primary/10"
        >
          <Plus className="w-4 h-4" />
          إضافة منتج جديد
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-grow">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="ابحث عن منتج بالاسم..." 
            className="pr-10 h-11 bg-white border-slate-200 text-xs font-bold focus:ring-primary/10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select value={selectedCatFilter} onValueChange={setSelectedCatFilter}>
          <SelectTrigger className="w-full md:w-48 h-11 bg-white border-slate-200 text-xs font-bold">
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
        <Card className="border-primary/20 bg-primary/5 shadow-inner overflow-hidden">
          <CardContent className="p-6 space-y-6">
            <h3 className="text-sm font-black text-primary flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              {editingId ? 'تعديل المنتج' : 'إضافة منتج جديد'}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Basic Info */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase px-1">الاسم بالعربي</label>
                    <Input value={formData.name_ar} onChange={e => setFormData({...formData, name_ar: e.target.value})} className="bg-white border-slate-200 text-xs font-bold" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase px-1">Name (English)</label>
                    <Input value={formData.name_en} onChange={e => setFormData({...formData, name_en: e.target.value})} className="bg-white border-slate-200 text-xs font-bold" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase px-1">القسم</label>
                  <Select value={formData.categoryId} onValueChange={val => setFormData({...formData, categoryId: val})}>
                    <SelectTrigger className="bg-white border-slate-200 text-xs font-bold">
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
                    <label className="text-[10px] font-black text-slate-500 uppercase px-1">السعر (د.ع)</label>
                    <Input type="number" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} className="bg-white border-slate-200 text-xs font-bold" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase px-1">رابط الصورة</label>
                    <Input value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} placeholder="https://..." className="bg-white border-slate-200 text-xs font-bold" />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase px-1">الوصف بالعربي</label>
                  <Textarea value={formData.description_ar} onChange={e => setFormData({...formData, description_ar: e.target.value})} className="bg-white border-slate-200 text-xs font-bold h-24" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase px-1">Description (English)</label>
                  <Textarea value={formData.description_en} onChange={e => setFormData({...formData, description_en: e.target.value})} className="bg-white border-slate-200 text-xs font-bold h-24" />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-primary/10">
              <Button variant="ghost" onClick={() => setIsAdding(false)} className="text-xs font-black h-10 px-6">إلغاء</Button>
              <Button onClick={handleSave} className="bg-primary hover:bg-accent text-white text-xs font-black h-10 px-8 shadow-md">حفظ المنتج</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {isLoading ? (
          [1,2,3,4].map(i => <div key={i} className="h-64 bg-slate-100 animate-pulse rounded-xl" />)
        ) : filteredProducts?.map((product) => (
          <Card key={product.id} className="border-none shadow-sm hover:shadow-md transition-all group flex flex-col h-full bg-white overflow-hidden">
            <div className="relative aspect-video bg-slate-50 overflow-hidden">
              {product.image ? (
                <img src={product.image} alt={product.name_en} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-200">
                  <ImageIcon className="w-12 h-12" />
                </div>
              )}
              <div className="absolute top-2 left-2 flex gap-1">
                <button onClick={() => handleEdit(product)} className="p-2 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm text-blue-600 hover:bg-white"><Edit className="w-3.5 h-3.5" /></button>
                <button onClick={() => handleDelete(product.id)} className="p-2 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm text-destructive hover:bg-white"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
            <CardContent className="p-4 flex-grow flex flex-col gap-3">
              <div className="flex items-center gap-1">
                <Tag className="w-3 h-3 text-primary" />
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest truncate">
                  {categories?.find(c => c.id === product.categoryId)?.name_ar || 'بدون قسم'}
                </span>
              </div>
              <h3 className="text-sm font-black text-slate-800 line-clamp-1">{product.name_ar}</h3>
              <div className="mt-auto flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-primary" />
                  <span className="text-xs font-black text-slate-700">{product.price.toLocaleString()} د.ع</span>
                </div>
                {product.available ? (
                   <span className="text-[8px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                     <CheckCircle2 className="w-2.5 h-2.5" /> متاح
                   </span>
                ) : (
                  <span className="text-[8px] font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <XCircle className="w-2.5 h-2.5" /> غير متاح
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
