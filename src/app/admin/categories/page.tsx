
'use client';

import React, { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { 
  Plus, 
  Trash2, 
  Edit, 
  Grid, 
  CheckCircle2, 
  XCircle,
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
import { cn } from '@/lib/utils';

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

  const categoriesQuery = useMemoFirebase(() => collection(firestore, 'categories'), [firestore]);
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-black text-slate-800 uppercase">الأقسام</h1>
          <p className="text-slate-400 text-[9px] font-bold uppercase tracking-widest">إدارة تصنيفات المنيو</p>
        </div>
        <Button 
          onClick={() => { setIsAdding(true); setEditingId(null); }}
          className="bg-primary hover:bg-primary/90 text-white w-10 h-10 rounded-lg p-0"
        >
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input 
          placeholder="ابحث عن قسم..." 
          className="pr-10 h-11 bg-white border-slate-200 text-xs font-bold"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {isAdding && (
        <Card className="border-primary/20 bg-white shadow-lg overflow-hidden">
          <CardContent className="p-5 space-y-4">
            <h3 className="text-xs font-black text-primary uppercase tracking-widest border-b pb-3 mb-4">
              {editingId ? 'تعديل بيانات القسم' : 'إضافة قسم جديد'}
            </h3>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase">الاسم بالعربي</label>
                <Input value={formData.name_ar} onChange={e => setFormData({...formData, name_ar: e.target.value})} className="h-10 text-xs font-bold" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase">Name (English)</label>
                <Input value={formData.name_en} onChange={e => setFormData({...formData, name_en: e.target.value})} className="h-10 text-xs font-bold" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase">المعرف (Slug)</label>
                <Input value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value.toLowerCase()})} className="h-10 text-xs font-bold" />
              </div>
            </div>
            <div className="flex gap-2 pt-4">
              <Button onClick={handleSave} className="flex-grow bg-primary text-white text-xs font-black h-11">حفظ القسم</Button>
              <Button variant="outline" onClick={() => setIsAdding(false)} className="h-11 text-xs font-black">إلغاء</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {isLoading ? (
          [1,2,3].map(i => <div key={i} className="h-20 bg-white animate-pulse rounded-xl" />)
        ) : filteredCategories?.map((cat) => (
          <Card key={cat.id} className="border-none shadow-sm overflow-hidden">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center text-slate-300">
                  <Grid className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-slate-800">{cat.name_ar}</h3>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{cat.name_en}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => handleEdit(cat)} className="text-slate-400 hover:text-blue-600"><Edit className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(cat.id)} className="text-slate-400 hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
