
'use client';

import React, { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { 
  BrainCircuit, 
  Plus, 
  Trash2, 
  Edit, 
  Save, 
  X, 
  Lightbulb, 
  Info,
  ChevronRight,
  Database
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  addDocumentNonBlocking, 
  updateDocumentNonBlocking, 
  deleteDocumentNonBlocking 
} from '@/firebase/non-blocking-updates';
import { useToast } from "@/hooks/use-toast";

export default function AdminAIKnowledge() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'General'
  });

  const knowledgeQuery = useMemoFirebase(() => collection(firestore, 'knowledge_base'), [firestore]);
  const { data: knowledge, isLoading } = useCollection(knowledgeQuery);

  const handleSave = () => {
    if (!formData.title || !formData.content) {
      toast({ variant: 'destructive', title: 'خطأ', description: 'يرجى إدخال العنوان والمحتوى.' });
      return;
    }

    const data = { ...formData, updatedAt: new Date().toISOString() };

    if (editingId) {
      const docRef = doc(firestore, 'knowledge_base', editingId);
      updateDocumentNonBlocking(docRef, data);
      setEditingId(null);
    } else {
      const colRef = collection(firestore, 'knowledge_base');
      addDocumentNonBlocking(colRef, data);
      setIsAdding(false);
    }
    
    setFormData({ title: '', content: '', category: 'General' });
    toast({ title: 'تم الحفظ', description: 'تم تحديث قاعدة معرفة الشيف بنجاح.' });
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setFormData({ ...item });
    setIsAdding(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذه المعلومة؟ ستختفي من معرفة الذكاء الاصطناعي.')) {
      const docRef = doc(firestore, 'knowledge_base', id);
      deleteDocumentNonBlocking(docRef);
      toast({ title: 'تم الحذف', description: 'تم إزالة المعلومة بنجاح.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-rose-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-rose-200">
            <BrainCircuit className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-800">ذكاء الشيف (AI)</h1>
            <p className="text-slate-500 text-[11px] font-bold">إدارة المعلومات التي يستخدمها المساعد الذكي لاقتراح الوجبات.</p>
          </div>
        </div>
        <Button 
          onClick={() => { setIsAdding(true); setEditingId(null); }}
          className="bg-rose-500 hover:bg-rose-600 text-white gap-2 h-10 px-6 rounded-lg text-xs font-black"
        >
          <Plus className="w-4 h-4" />
          إضافة معلومة جديدة
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Knowledge List */}
        <div className="lg:col-span-2 space-y-4">
          {isLoading ? (
            [1,2,3].map(i => <div key={i} className="h-24 bg-slate-100 animate-pulse rounded-xl" />)
          ) : knowledge?.length === 0 ? (
            <div className="py-20 text-center bg-white rounded-xl border border-dashed border-slate-200 opacity-40">
              <Database className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p className="text-xs font-black">قاعدة المعرفة فارغة حالياً</p>
            </div>
          ) : knowledge?.map((item) => (
            <Card key={item.id} className="border-none shadow-sm hover:shadow-md transition-all group overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2 flex-grow">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-black text-rose-500 bg-rose-50 px-2 py-0.5 rounded-md uppercase">
                        {item.category}
                      </span>
                      <h3 className="text-sm font-black text-slate-800">{item.title}</h3>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{item.content}</p>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    <button onClick={() => handleEdit(item)} className="p-2 text-slate-400 hover:text-blue-600"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Editor Sidebar */}
        <div className="lg:col-span-1">
          <Card className={cn(
            "border-none shadow-lg transition-all sticky top-24",
            isAdding ? "ring-2 ring-rose-500/20" : "opacity-50 grayscale pointer-events-none"
          )}>
            <CardHeader className="border-b border-slate-50">
              <CardTitle className="text-sm font-black flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                {editingId ? 'تعديل معلومة' : 'إضافة معلومة جديدة'}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
               <div className="space-y-1.5">
                 <label className="text-[10px] font-black text-slate-500 uppercase px-1">العنوان (الكلمة المفتاحية)</label>
                 <Input 
                   value={formData.title} 
                   onChange={e => setFormData({...formData, title: e.target.value})} 
                   placeholder="مثال: فوائد ورق العنب"
                   className="text-xs font-bold border-slate-200"
                 />
               </div>
               <div className="space-y-1.5">
                 <label className="text-[10px] font-black text-slate-500 uppercase px-1">المحتوى التعليمي</label>
                 <Textarea 
                   value={formData.content} 
                   onChange={e => setFormData({...formData, content: e.target.value})} 
                   placeholder="ادخلي التفاصيل التي سيستخدمها الذكاء الاصطناعي في الرد..."
                   className="text-xs font-bold border-slate-200 h-40"
                 />
               </div>
               <div className="flex gap-2 pt-4">
                 <Button onClick={handleSave} className="flex-grow bg-rose-500 hover:bg-rose-600 text-white text-xs font-black h-11">
                    حفظ المعلومة
                 </Button>
                 <Button variant="ghost" onClick={() => setIsAdding(false)} className="h-11">
                   <X className="w-4 h-4" />
                 </Button>
               </div>
            </CardContent>
          </Card>
          
          <div className="mt-6 bg-amber-50 border border-amber-100 p-4 rounded-xl flex gap-3">
             <Info className="w-5 h-5 text-amber-500 shrink-0" />
             <p className="text-[10px] font-bold text-amber-800 leading-relaxed">
               هذه المعلومات تساعد المساعد الذكي على فهم منتجاتكِ بشكل أفضل واقتراحها للعملاء بناءً على فوائدها أو مكوناتها.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
