'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useFirestore, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { 
  BrainCircuit, 
  Plus, 
  Trash2, 
  Edit, 
  Lightbulb, 
  Info,
  Database,
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  Calendar,
  Type,
  AlignRight,
  MessageSquare
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  addDocumentNonBlocking, 
  updateDocumentNonBlocking, 
  deleteDocumentNonBlocking,
  setDocumentNonBlocking
} from '@/firebase/non-blocking-updates';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';
import { ConfirmActionDialog } from '@/components/admin/confirm-action-dialog';

function forceUnlockBody() {
  if (typeof document === 'undefined') return;
  document.body.style.pointerEvents = '';
  document.body.style.overflow = '';
  document.body.removeAttribute('data-pointer-events');
  document.body.removeAttribute('data-scroll-locked');
}

export default function AdminAIKnowledge() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<any>(null);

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
  const { data: aiSettings } = useDoc(settingsRef);

  // Knowledge Base Items
  const knowledgeQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'knowledge_base');
  }, [firestore]);
  const { data: knowledge, isLoading } = useCollection(knowledgeQuery);

  useEffect(() => {
    if (!isDialogOpen && !showDeleteModal && !openMenuId) {
      forceUnlockBody();
      const t = setTimeout(forceUnlockBody, 120);
      return () => clearTimeout(t);
    }
  }, [isDialogOpen, showDeleteModal, openMenuId]);

  const runAfterMenuClose = useCallback((fn: () => void) => {
    setOpenMenuId(null);
    requestAnimationFrame(() => {
      setTimeout(() => {
        forceUnlockBody();
        fn();
      }, 60);
    });
  }, []);

  const resetForm = useCallback(() => {
    setFormData({ title: '', content: '', category: 'معلومات عامة' });
    setEditingId(null);
  }, []);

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
    } else {
      const colRef = collection(firestore!, 'knowledge_base');
      addDocumentNonBlocking(colRef, data);
    }
    
    toast({ title: 'تم الحفظ', description: 'تم تحديث قاعدة معرفة الشيف بنجاح.' });
    setIsDialogOpen(false);
    forceUnlockBody();
    setTimeout(resetForm, 120);
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setFormData({ 
      title: item.title, 
      content: item.content, 
      category: item.category || 'معلومات عامة' 
    });
    setIsDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!itemToDelete) return;
    const docRef = doc(firestore!, 'knowledge_base', itemToDelete.id);
    deleteDocumentNonBlocking(docRef);
    setItemToDelete(null);
    forceUnlockBody();
    toast({ title: 'تم الحذف', description: 'تم إزالة المعلومة بنجاح.' });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20 relative z-10" dir="rtl">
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
            <div className="text-right">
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
          onClick={() => { resetForm(); setIsDialogOpen(true); }}
          className="bg-primary hover:bg-accent text-white h-12 rounded-md text-[11px] font-black shadow-lg shadow-primary/20 w-full gap-2"
        >
          <Plus className="w-4 h-4" />
          تزويد المساعد بمعلومات جديدة
        </Button>
      </div>

      {/* Main Add/Edit Dialog */}
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            forceUnlockBody();
            setTimeout(resetForm, 120);
          }
        }}
      >
        <DialogContent
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            forceUnlockBody();
          }}
          className="p-0 border-none bg-background shadow-2xl rounded-xl overflow-hidden max-w-[92vw] sm:max-w-[500px] outline-none"
          dir="rtl"
        >
          <div className="p-6 space-y-6">
            <DialogHeader className="border-b border-border/10 pb-4 mb-2 text-right">
              <DialogTitle className="text-[11px] font-black text-primary uppercase tracking-[0.2em] flex items-center justify-start gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                {editingId ? 'تعديل معلومة قاعدة المعرفة' : 'إضافة معلومة جديدة للمساعد'}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-5 px-1 text-right">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">الموضوع (العنوان)</label>
                <div className="relative">
                  <Type className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
                  <Input 
                    value={formData.title} 
                    onChange={e => setFormData({...formData, title: e.target.value})} 
                    placeholder="مثال: طريقة حفظ كيك الشوكولاته"
                    className="h-12 pr-10 text-[12px] font-bold bg-white border-border/40 text-right"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">المحتوى المعرفي</label>
                <div className="relative">
                  <Textarea 
                    value={formData.content} 
                    onChange={e => setFormData({...formData, content: e.target.value})} 
                    placeholder="اكتبي التفاصيل التي سيستخدمها المساعد للرد..."
                    className="min-h-[150px] text-[12px] font-bold bg-white border-border/40 text-right leading-relaxed"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-border/10">
              <Button onClick={handleSave} className="flex-grow bg-primary hover:bg-accent text-white text-[12px] font-black h-14 shadow-md gap-3">
                <CheckCircle2 className="w-5 h-5" />
                <span>حفظ المعلومة</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  forceUnlockBody();
                }}
                className="h-14 text-[12px] font-black border-border/40 px-8"
              >
                إلغاء
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Knowledge Base Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">قاعدة المعرفة الحالية</h3>
          <Database className="w-4 h-4 text-primary/40" />
        </div>
        
        <Card className="border-none shadow-sm bg-white/90 backdrop-blur-sm overflow-hidden ring-1 ring-border/20 rounded-md">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table dir="rtl">
                <TableHeader className="bg-primary/5">
                  <TableRow className="border-border/40">
                    <TableHead className="text-right text-[10px] font-black text-primary uppercase w-[40px]">#</TableHead>
                    <TableHead className="text-right text-[10px] font-black text-primary uppercase">الموضوع</TableHead>
                    <TableHead className="text-right text-[10px] font-black text-primary uppercase hidden sm:table-cell">المحتوى</TableHead>
                    <TableHead className="text-right text-[10px] font-black text-primary uppercase hidden md:table-cell">التحديث</TableHead>
                    <TableHead className="text-right text-[10px] font-black text-primary uppercase w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    [1,2,3].map(i => (
                      <TableRow key={i} className="animate-pulse">
                        <TableCell colSpan={5} className="h-12 bg-muted/20"></TableCell>
                      </TableRow>
                    ))
                  ) : knowledge?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-32 text-center">
                        <div className="flex flex-col items-center gap-2 opacity-30">
                          <AlertCircle className="w-8 h-8" />
                          <p className="text-[10px] font-black uppercase tracking-widest">لا توجد معلومات مسجلة</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    knowledge?.map((item, index) => (
                      <TableRow key={item.id} className="border-border/10 hover:bg-primary/5 transition-colors group">
                        <TableCell className="text-right text-[10px] font-bold text-muted-foreground/60">{index + 1}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[11px] font-black text-foreground">{item.title}</span>
                            <span className="text-[9px] font-bold text-muted-foreground sm:hidden truncate max-w-[150px]">{item.content}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right hidden sm:table-cell">
                          <span className="text-[10px] font-bold text-muted-foreground line-clamp-1 max-w-[200px]">{item.content}</span>
                        </TableCell>
                        <TableCell className="text-right hidden md:table-cell">
                          <span className="text-[9px] font-bold text-muted-foreground/50">
                            {item.updatedAt ? new Date(item.updatedAt).toLocaleDateString('ar-EG') : '---'}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu
                            open={openMenuId === item.id}
                            onOpenChange={(isOpen) => setOpenMenuId(isOpen ? item.id : null)}
                          >
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="font-tajawal z-[110]" dir="rtl">
                              <DropdownMenuItem 
                                onSelect={(e) => {
                                  e.preventDefault();
                                  runAfterMenuClose(() => handleEdit(item));
                                }}
                                className="gap-2 text-[11px] font-bold text-right py-2.5 cursor-pointer"
                              >
                                <Edit className="w-3.5 h-3.5 text-primary" /> تعديل المعلومة
                              </DropdownMenuItem>
                              <DropdownMenuSeparator className="bg-border/10" />
                              <DropdownMenuItem 
                                onSelect={(e) => {
                                  e.preventDefault();
                                  runAfterMenuClose(() => {
                                    setItemToDelete(item);
                                    setShowDeleteModal(true);
                                  });
                                }}
                                className="gap-2 text-[11px] font-bold text-destructive text-right py-2.5 cursor-pointer hover:bg-destructive/5"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> حذف نهائي
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Confirmation Dialog */}
      <ConfirmActionDialog
        open={showDeleteModal}
        onOpenChange={(open) => {
          setShowDeleteModal(open);
          if (!open) setTimeout(() => setItemToDelete(null), 120);
        }}
        title="تأكيد حذف المعلومة؟"
        description={`هل أنتِ متأكدة من حذف "${itemToDelete?.title || ''}" نهائياً من قاعدة معرفة المساعد الذكي؟`}
        icon={<AlertCircle className="w-10 h-10" />}
        iconContainerClassName="bg-rose-50 text-primary"
        onConfirm={confirmDelete}
      />

      {/* Footer Info */}
      <div className="bg-amber-50/50 border border-amber-200/50 p-5 rounded-xl flex gap-4 shadow-sm backdrop-blur-sm">
         <Info className="w-6 h-6 text-amber-500 shrink-0" />
         <div className="space-y-1 text-right">
           <p className="text-[10px] font-black text-amber-900 uppercase tracking-tighter">ملاحظة للمدير</p>
           <p className="text-[10px] font-bold text-amber-800/70 leading-relaxed">
             هذه المعلومات يتم تزويد المساعد الذكي بها فورياً. كلما كانت المعلومات دقيقة وشاملة، كانت ردود المساعد أكثر ذكاءً وقرباً من أسلوبكِ الخاص.
           </p>
         </div>
      </div>
    </div>
  );
}
