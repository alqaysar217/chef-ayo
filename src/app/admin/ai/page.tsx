
'use client';

import React, { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { 
  BrainCircuit, 
  Plus, 
  Trash2, 
  Edit, 
  X, 
  Lightbulb, 
  Info,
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
    category: 'عام'
  });

  const knowledgeQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'knowledge_base');
  }, [firestore]);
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
    
    setFormData({ title: '', content: '', category: 'عام' });
    toast({ title: 'تم الحفظ', description: 'تم تحديث قاعدة معرفة الشيف بنجاح.' });
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setFormData({ ...item });
    setIsAdding(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذه المعلومة؟')) {
      const docRef = doc(firestore, 'knowledge_base', id);
      deleteDocumentNonBlocking(docRef);
      toast({ title: 'تم الحذف', description: 'تم إزالة المعلومة بنجاح.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary rounded-md flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <BrainCircuit className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-foreground">ذكاء الشيف (AI)</h1>
            <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest mt-1">تطوير ردود المساعد الذكي</p>
          </div>
        </div>
        <Button 
          onClick={() => { setIsAdding(true); setEditingId(null); }}
          className="bg-primary hover:bg-accent text-white h-11 rounded-md text-[11px] font-black shadow-md"
        >
          <Plus className="w-4 h-4 mr-2" />
          إضافة معلومة جديدة
        </Button>
      </div>

      {isAdding && (
        <Card className="border-none bg-white/95 shadow-xl ring-1 ring-primary/10 overflow-hidden">
          <CardHeader className="border-b border-border/20">
            <CardTitle className="text-[10px] font-black flex items-center gap-2 uppercase tracking-widest text-primary">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              {editingId ? 'تعديل معلومة' : 'إضافة معلومة جديدة'}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
               <div className="space-y-1.5">
                 <label className="text-[9px] font-black text-muted-foreground uppercase px-1 tracking-widest">العنوان (الكلمة المفتاحية)</label>
                 <Input 
                   value={formData.title} 
                   onChange={e => setFormData({...formData, title: e.target.value})} 
                   placeholder="مثال: فوائد ورق العنب"
                   className="text-[11px] font-bold border-border/40 bg-background h-11"
                 />
               </div>
               <div className="space-y-1.5">
                 <label className="text-[9px] font-black text-muted-foreground uppercase px-1 tracking-widest">المحتوى التعليمي</label>
                 <Textarea 
                   value={formData.content} 
                   onChange={e => setFormData({...formData, content: e.target.value})} 
                   placeholder="ادخلي التفاصيل التي سيستخدمها الذكاء الاصطناعي..."
                   className="text-[11px] font-bold border-border/40 bg-background h-40"
                 />
               </div>
               <div className="flex gap-2 pt-4">
                 <Button onClick={handleSave} className="flex-grow bg-primary text-white text-[11px] font-black h-11 shadow-md">
                    حفظ المعلومة
                 </Button>
                 <Button variant="outline" onClick={() => setIsAdding(false)} className="h-11 px-6 border-border/40">
                   <X className="w-4 h-4" />
                 </Button>
               </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {isLoading ? (
          [1,2,3].map(i => <div key={i} className="h-28 bg-white/50 animate-pulse rounded-md" />)
        ) : knowledge?.length === 0 ? (
          <div className="py-20 text-center opacity-20">
            <Database className="w-12 h-12 mx-auto mb-4 text-primary" />
            <p className="text-[10px] font-black uppercase tracking-widest">قاعدة المعرفة فارغة</p>
          </div>
        ) : knowledge?.map((item) => (
          <Card key={item.id} className="border-none shadow-sm bg-white/90 backdrop-blur-sm overflow-hidden ring-1 ring-border/20">
            <CardContent className="p-5">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[8px] font-black text-primary bg-primary/5 px-2 py-0.5 rounded-md uppercase tracking-widest">
                      {item.category}
                    </span>
                    <h3 className="text-xs font-black text-foreground">{item.title}</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => handleEdit(item)} className="p-2 text-muted-foreground hover:text-primary transition-colors"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(item.id)} className="p-2 text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-3 italic">"{item.content}"</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      <div className="bg-amber-50/50 border border-amber-200/50 p-4 rounded-md flex gap-3 shadow-sm backdrop-blur-sm">
         <Info className="w-5 h-5 text-amber-500 shrink-0" />
         <p className="text-[10px] font-black text-amber-800 leading-relaxed uppercase tracking-tighter">
           هذه المعلومات تساعد المساعد الذكي على فهم منتجاتكِ بشكل أفضل واقتراحها للعملاء بناءً على فوائدها أو مكوناتها.
         </p>
      </div>
    </div>
  );
}
