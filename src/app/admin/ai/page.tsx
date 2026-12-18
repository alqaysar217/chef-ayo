'use client';

import React, { useState, useEffect } from 'react';
import { useFirestore, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { 
  BrainCircuit, 
  Plus, 
  Trash2, 
  Edit, 
  X, 
  Lightbulb, 
  Info,
  Database,
  Power,
  PowerOff,
  CheckCircle2,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  addDocumentNonBlocking, 
  updateDocumentNonBlocking, 
  deleteDocumentNonBlocking,
  setDocumentNonBlocking
} from '@/firebase/non-blocking-updates';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';

export default function AdminAIKnowledge() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'معلومات عامة'
  });

  // Global AI Settings
  const settingsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'settings', 'ai_config');
  }, [firestore]);
  const { data: aiSettings, isLoading: isSettingsLoading } = useDoc(settingsRef);

  // Knowledge Base Items
  const knowledgeQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'knowledge_base');
  }, [firestore]);
  const { data: knowledge, isLoading } = useCollection(knowledgeQuery);

  const handleToggleAI = (enabled: boolean) => {
    if (!settingsRef) return;
    setDocumentNonBlocking(settingsRef, { enabled }, { merge: true });
    toast({
      title: enabled ? 'تم تفعيل الذكاء الاصطناعي' : 'تم إيقاف المساعد الذكي',
      description: enabled ? 'المساعد جاهز الآن للرد على العميلات.' : 'لن يتمكن المساعد من الرد حتى يتم تفعيله مجدداً.',
    });
  };

  const handleSave = () => {
    if (!formData.title || !formData.content) {
      toast({ variant: 'destructive', title: 'خطأ', description: 'يرجى إدخال العنوان والمحتوى.' });
      return;
    }

    const data = { ...formData, updatedAt: new Date().toISOString() };

    if (editingId) {
      const docRef = doc(firestore!, 'knowledge_base', editingId);
      updateDocumentNonBlocking(docRef, data);
      setEditingId(null);
    } else {
      const colRef = collection(firestore!, 'knowledge_base');
      addDocumentNonBlocking(colRef, data);
      setIsAdding(false);
    }
    
    setFormData({ title: '', content: '', category: 'معلومات عامة' });
    toast({ title: 'تم الحفظ', description: 'تم تحديث قاعدة معرفة الشيف بنجاح.' });
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setFormData({ 
      title: item.title, 
      content: item.content, 
      category: item.category || 'معلومات عامة' 
    });
    setIsAdding(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذه المعلومة؟')) {
      const docRef = doc(firestore!, 'knowledge_base', id);
      deleteDocumentNonBlocking(docRef);
      toast({ title: 'تم الحذف', description: 'تم إزالة المعلومة بنجاح.' });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      {/* Header & Status Toggle */}
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-primary/10 shadow-sm">
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-12 h-12 rounded-lg flex items-center justify-center text-white transition-all shadow-lg",
              aiSettings?.enabled ? "bg-primary shadow-primary/20" : "bg-muted-foreground/40 shadow-none"
            )}>
              <BrainCircuit className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-black text-foreground">ذكاء الشيف (AI)</h1>
              <p className="text-muted-foreground text-[9px] font-black uppercase tracking-widest mt-0.5">التحكم في المساعد الذكي</p>
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center space-x-2 space-x-reverse">
              <Label htmlFor="ai-status" className="text-[10px] font-black uppercase tracking-tighter">
                {aiSettings?.enabled ? 'نظام الرد نشط' : 'نظام الرد معطل'}
              </Label>
              <Switch 
                id="ai-status" 
                checked={aiSettings?.enabled ?? true}
                onCheckedChange={handleToggleAI}
              />
            </div>
          </div>
        </div>

        <Button 
          onClick={() => { setIsAdding(true); setEditingId(null); setFormData({ title: '', content: '', category: 'معلومات عامة' }); }}
          className="bg-primary hover:bg-accent text-white h-12 rounded-md text-[11px] font-black shadow-lg shadow-primary/10 w-full gap-2"
        >
          <Plus className="w-4 h-4" />
          تزويد المساعد بمعلومات جديدة
        </Button>
      </div>

      {/* Add/Edit Form */}
      {isAdding && (
        <Card className="border-none bg-white shadow-2xl ring-1 ring-primary/10 overflow-hidden animate-in slide-in-from-top-4 duration-300">
          <CardHeader className="border-b border-border/20 bg-primary/5">
            <CardTitle className="text-[10px] font-black flex items-center gap-2 uppercase tracking-widest text-primary">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              {editingId ? 'تعديل معلومة موجودة' : 'إضافة معلومة جديدة لقاعدة البيانات'}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-5">
               <div className="space-y-1.5 text-right">
                 <label className="text-[9px] font-black text-muted-foreground uppercase px-1 tracking-widest">العنوان (موضوع المعلومة)</label>
                 <Input 
                   value={formData.title} 
                   onChange={e => setFormData({...formData, title: e.target.value})} 
                   placeholder="مثال: طريقة حفظ كيك الشوكولاته"
                   className="text-[11px] font-bold border-border/40 bg-background h-12 text-right"
                 />
               </div>
               <div className="space-y-1.5 text-right">
                 <label className="text-[9px] font-black text-muted-foreground uppercase px-1 tracking-widest">المحتوى المعرفي (ماذا سيقول المساعد؟)</label>
                 <Textarea 
                   value={formData.content} 
                   onChange={e => setFormData({...formData, content: e.target.value})} 
                   placeholder="اكتبي التفاصيل التي سيستخدمها الذكاء الاصطناعي للرد على العميلات..."
                   className="text-[11px] font-bold border-border/40 bg-background min-h-[150px] text-right leading-relaxed"
                 />
               </div>
               <div className="flex gap-3 pt-2">
                 <Button onClick={handleSave} className="flex-grow bg-primary text-white text-[11px] font-black h-12 shadow-md gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    حفظ المعلومة
                 </Button>
                 <Button variant="outline" onClick={() => setIsAdding(false)} className="h-12 px-6 border-border/40 text-[11px] font-black">
                   إلغاء
                 </Button>
               </div>
          </CardContent>
        </Card>
      )}

      {/* Knowledge Base List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">قاعدة المعرفة الحالية</h3>
          <Database className="w-4 h-4 text-primary/40" />
        </div>
        
        {isLoading ? (
          [1,2].map(i => <div key={i} className="h-28 bg-white/50 animate-pulse rounded-xl border border-border/20" />)
        ) : knowledge?.length === 0 ? (
          <div className="py-20 text-center opacity-30 flex flex-col items-center gap-4 bg-white/40 rounded-xl border border-dashed border-primary/20">
            <AlertCircle className="w-12 h-12 text-primary" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em]">قاعدة المعرفة فارغة حالياً</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {knowledge?.map((item) => (
              <Card key={item.id} className="border-none shadow-sm bg-white/90 backdrop-blur-sm overflow-hidden ring-1 ring-border/20 group hover:shadow-md transition-all">
                <CardContent className="p-5">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                        <h3 className="text-[12px] font-black text-foreground">{item.title}</h3>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleEdit(item)} className="p-2 text-muted-foreground hover:text-primary transition-colors bg-secondary/20 rounded-md">
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDelete(item.id)} className="p-2 text-muted-foreground hover:text-destructive transition-colors bg-secondary/20 rounded-md">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="bg-secondary/5 p-3 rounded-md border border-border/10">
                      <p className="text-[11px] text-muted-foreground leading-relaxed italic text-right">
                        "{item.content}"
                      </p>
                    </div>
                    <div className="flex items-center justify-end gap-1.5 mt-1 opacity-40">
                      <span className="text-[8px] font-black uppercase tracking-widest">تاريخ التحديث: {new Date(item.updatedAt).toLocaleDateString('ar-EG')}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
      
      {/* Footer Info */}
      <div className="bg-amber-50/50 border border-amber-200/50 p-5 rounded-xl flex gap-4 shadow-sm backdrop-blur-sm">
         <Info className="w-6 h-6 text-amber-500 shrink-0" />
         <div className="space-y-1">
           <p className="text-[10px] font-black text-amber-900 uppercase tracking-tighter">ملاحظة للمدير</p>
           <p className="text-[10px] font-bold text-amber-800/70 leading-relaxed text-right">
             هذه المعلومات يتم تزويد المساعد الذكي بها فورياً. كلما كانت المعلومات دقيقة وشاملة، كانت ردود المساعد أكثر ذكاءً وقرباً من أسلوبكِ الخاص.
           </p>
         </div>
      </div>
    </div>
  );
}
