
'use client';

import React, { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { 
  Plus, 
  Trash2, 
  Edit, 
  Save, 
  X, 
  Grid, 
  CheckCircle2, 
  XCircle,
  MoreVertical,
  Search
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

export default function AdminCategories() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    name_ar: '',
    name_en: '',
    slug: '',
    icon: 'Utensils',
    active: true,
    order: 0
  });

  const categoriesQuery = useMemoFirebase(() => {
    return collection(firestore, 'categories');
  }, [firestore]);

  const { data: categories, isLoading } = useCollection(categoriesQuery);

  const filteredCategories = categories?.filter(c => 
    c.name_ar.includes(searchQuery) || c.name_en.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
    
    setFormData({ name_ar: '', name_en: '', slug: '', icon: 'Utensils', active: true, order: 0 });
    toast({ title: 'تم الحفظ', description: 'تم تحديث الأقسام بنجاح.' });
  };

  const handleEdit = (cat: any) => {
    setEditingId(cat.id);
    setFormData({ ...cat });
    setIsAdding(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا القسم؟')) {
      const docRef = doc(firestore, 'categories', id);
      deleteDocumentNonBlocking(docRef);
      toast({ title: 'تم الحذف', description: 'تم إزالة القسم بنجاح.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-800">إدارة الأقسام</h1>
          <p className="text-slate-500 text-[11px] font-bold">إضافة وتصنيف الوجبات والحلويات.</p>
        </div>
        <Button 
          onClick={() => { setIsAdding(true); setEditingId(null); }}
          className="bg-primary hover:bg-accent text-white gap-2 h-10 px-6 rounded-lg text-xs font-black shadow-lg shadow-primary/10"
        >
          <Plus className="w-4 h-4" />
          إضافة قسم جديد
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input 
          placeholder="ابحث عن قسم..." 
          className="pr-10 h-11 bg-white border-slate-200 text-xs font-bold focus:ring-primary/10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {isAdding && (
        <Card className="border-primary/20 bg-primary/5 shadow-inner">
          <CardContent className="p-6 space-y-4">
            <h3 className="text-sm font-black text-primary mb-4 flex items-center gap-2">
              <Grid className="w-4 h-4" />
              {editingId ? 'تعديل قسم' : 'إضافة قسم جديد'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase px-1">الاسم (بالعربي)</label>
                <Input 
                  value={formData.name_ar} 
                  onChange={e => setFormData({...formData, name_ar: e.target.value})} 
                  className="bg-white border-slate-200 text-xs font-bold h-10"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase px-1">الاسم (English)</label>
                <Input 
                  value={formData.name_en} 
                  onChange={e => setFormData({...formData, name_en: e.target.value})} 
                  className="bg-white border-slate-200 text-xs font-bold h-10"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase px-1">المعرف (Slug)</label>
                <Input 
                  value={formData.slug} 
                  onChange={e => setFormData({...formData, slug: e.target.value.toLowerCase()})} 
                  placeholder="e.g. desserts"
                  className="bg-white border-slate-200 text-xs font-bold h-10"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-primary/10">
              <Button variant="ghost" onClick={() => setIsAdding(false)} className="text-xs font-black h-10 px-6">إلغاء</Button>
              <Button onClick={handleSave} className="bg-primary hover:bg-accent text-white text-xs font-black h-10 px-8 shadow-md">حفظ البيانات</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          [1,2,3].map(i => <div key={i} className="h-32 bg-slate-100 animate-pulse rounded-xl" />)
        ) : filteredCategories?.map((cat) => (
          <Card key={cat.id} className="border-none shadow-sm hover:shadow-md transition-all group overflow-hidden">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                  <Grid className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-800">{cat.name_ar}</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{cat.name_en}</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center gap-2">
                  <button onClick={() => handleEdit(cat)} className="p-2 text-slate-400 hover:text-blue-600 transition-colors"><Edit className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(cat.id)} className="p-2 text-slate-400 hover:text-destructive transition-colors"><Trash2 className="w-4 h-4" /></button>
                </div>
                {cat.active ? (
                  <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-2.5 h-2.5" /> مفعّل
                  </span>
                ) : (
                  <span className="text-[9px] font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <XCircle className="w-2.5 h-2.5" /> معطل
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
