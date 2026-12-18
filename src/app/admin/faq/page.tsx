'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import {
  Plus,
  Trash2,
  Edit,
  HelpCircle,
  Search,
  ListOrdered,
  CheckCircle2,
  X,
  Loader2,
  AlertTriangle,
  MoreVertical,
  Eye,
  EyeOff,
  Type,
  MessageSquare,
  ChevronDown,
  Filter,
  ArrowUpDown,
  Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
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
  updateDocumentNonBlocking
} from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ConfirmActionDialog } from '@/components/admin/confirm-action-dialog';

type SortField = 'order' | 'question' | 'createdAt';
type SortDirection = 'asc' | 'desc';

function forceUnlockBody() {
  if (typeof document === 'undefined') return;
  document.body.style.pointerEvents = '';
  document.body.style.overflow = '';
  document.body.removeAttribute('data-pointer-events');
  document.body.removeAttribute('data-scroll-locked');
}

export default function AdminFAQ() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [sortField, setSortField] = useState<SortField>('order');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showActivateModal, setShowConfirmActivateModal] = useState(false);
  const [itemToConfirm, setItemToConfirm] = useState<any>(null);

  const [formData, setFormData] = useState({
    question: '',
    answer: '',
    order: 1,
    active: true
  });

  const faqQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'faq');
  }, [firestore]);
  const { data: allFaq, isLoading } = useCollection(faqQuery);
  const faqs = useMemo(() => allFaq?.filter(f => !f.isDeleted) || [], [allFaq]);

  useEffect(() => {
    if (!isDialogOpen && !showConfirmModal && !showActivateModal && !openMenuId) {
      forceUnlockBody();
      const t = setTimeout(forceUnlockBody, 120);
      return () => clearTimeout(t);
    }
  }, [isDialogOpen, showConfirmModal, showActivateModal, openMenuId]);

  const resetForm = useCallback(() => {
    setFormData({
      question: '',
      answer: '',
      order: (faqs?.length || 0) + 1,
      active: true
    });
    setEditingId(null);
  }, [faqs?.length]);

  const runAfterMenuClose = useCallback((fn: () => void) => {
    setOpenMenuId(null);
    requestAnimationFrame(() => {
      setTimeout(() => {
        forceUnlockBody();
        fn();
      }, 60);
    });
  }, []);

  const processedFAQs = useMemo(() => {
    let filtered = faqs.filter(f =>
      (f.question || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (f.answer || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    return filtered.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];
      if (sortField === 'order') {
        valA = Number(valA) || 0;
        valB = Number(valB) || 0;
      }
      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [faqs, searchQuery, sortField, sortDirection]);

  const handleSave = () => {
    if (!formData.question || !formData.answer) {
      toast({ variant: 'destructive', title: 'خطأ', description: 'يرجى كتابة السؤال والإجابة.' });
      return;
    }

    const targetOrder = parseInt(formData.order as any) || 1;
    const isOrderDuplicate = faqs?.some(f =>
      Number(f.order) === targetOrder && f.id !== editingId
    );

    if (isOrderDuplicate) {
      toast({
        variant: 'destructive',
        title: 'خطأ في الترتيب',
        description: `رقم الترتيب (${targetOrder}) مستخدم بالفعل في سؤال آخر.`
      });
      return;
    }

    const finalData = { ...formData, order: targetOrder };

    if (editingId) {
      const docRef = doc(firestore, 'faq', editingId);
      updateDocumentNonBlocking(docRef, finalData);
    } else {
      const colRef = collection(firestore, 'faq');
      addDocumentNonBlocking(colRef, { ...finalData, isDeleted: false, createdAt: new Date().toISOString() });
    }

    setIsDialogOpen(false);
    forceUnlockBody();
    setTimeout(resetForm, 120);
    toast({ title: 'تم الحفظ', description: 'تم تحديث قائمة الأسئلة الشائعة بنجاح.' });
  };

  const handleEdit = (faq: any) => {
    setEditingId(faq.id);
    setFormData({
      question: faq.question || '',
      answer: faq.answer || '',
      order: faq.order || 1,
      active: faq.active ?? true
    });
    setIsDialogOpen(true);
  };

  const confirmToggleActive = () => {
    if (!itemToConfirm) return;
    const nextActive = !itemToConfirm.active;
    const docRef = doc(firestore, 'faq', itemToConfirm.id);
    updateDocumentNonBlocking(docRef, { active: nextActive });
    toast({
      title: nextActive ? 'تم التنشيط' : 'تم الإيقاف',
      description: nextActive ? 'سيظهر السؤال الآن للعملاء.' : 'تم إخفاء السؤال من الواجهة.'
    });
    setItemToConfirm(null);
    forceUnlockBody();
  };

  const confirmDelete = () => {
    if (!itemToConfirm) return;
    const docRef = doc(firestore, 'faq', itemToConfirm.id);
    updateDocumentNonBlocking(docRef, { isDeleted: true, deletedAt: new Date().toISOString() });
    setItemToConfirm(null);
    forceUnlockBody();
    toast({ title: 'تم الحفظ', description: 'نقل السؤال إلى سلة المحذوفات.' });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative z-10" dir="rtl">
      <div className="flex items-center justify-between border-b border-primary/5 pb-6">
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">الأسئلة الشائعة</h1>
          <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] mt-1 opacity-70">إدارة الأسئلة والأجوبة المتكررة</p>
        </div>
        <Button
          type="button"
          onClick={() => { resetForm(); setIsDialogOpen(true); }}
          className="bg-primary hover:bg-accent text-white h-12 px-6 rounded-md shadow-lg shadow-primary/20 active:scale-95 transition-all gap-2 font-black text-xs"
        >
          <Plus className="w-5 h-5" />
          <span>إضافة سؤال</span>
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-grow">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
          <Input
            placeholder="ابحثي في الأسئلة أو الأجوبة..."
            className="pr-12 h-14 bg-white/80 border-border/40 text-[12px] font-bold shadow-sm rounded-md focus:ring-primary/20 text-right"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" className="h-14 px-4 bg-white/80 border-border/40 text-primary gap-2 font-black text-[10px] uppercase shadow-sm">
              <Filter className="w-4 h-4" />
              <ArrowUpDown className="w-3 h-3 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 font-tajawal rounded-md border-border/40 shadow-xl z-[120]" dir="rtl">
            <DropdownMenuItem onClick={() => setSortField('order')} className={cn('gap-2 text-[11px] font-black cursor-pointer py-3 text-right', sortField === 'order' && 'text-primary bg-primary/5')}>
              <ListOrdered className="w-4 h-4" /> الترتيب {sortField === 'order' && (sortDirection === 'asc' ? '↑' : '↓')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortField('question')} className={cn('gap-2 text-[11px] font-black cursor-pointer py-3 text-right', sortField === 'question' && 'text-primary bg-primary/5')}>
              <Type className="w-4 h-4" /> نص السؤال {sortField === 'question' && (sortDirection === 'asc' ? '↑' : '↓')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortField('createdAt')} className={cn('gap-2 text-[11px] font-black cursor-pointer py-3 text-right', sortField === 'createdAt' && 'text-primary bg-primary/5')}>
              <Calendar className="w-4 h-4" /> التاريخ {sortField === 'createdAt' && (sortDirection === 'asc' ? '↑' : '↓')}
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-border/10" />
            <DropdownMenuItem onClick={() => setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')} className="gap-2 text-[11px] font-black text-primary cursor-pointer py-3 text-right">
              <ArrowUpDown className="w-4 h-4" /> تبديل اتجاه الفرز
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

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
          className="p-0 border-none bg-background shadow-2xl rounded-xl overflow-hidden max-w-[92vw] sm:max-w-[500px] h-[90vh] flex flex-col outline-none"
          dir="rtl"
        >
          <ScrollArea className="flex-grow p-6">
            <div className="space-y-6 pb-12" dir="rtl">
              <DialogHeader className="border-b border-border/10 pb-4 mb-2 text-right">
                <DialogTitle className="text-[11px] font-black text-primary uppercase tracking-[0.2em] flex items-center justify-start gap-2">
                  <HelpCircle className="w-4 h-4" />
                  {editingId ? 'تعديل السؤال' : 'إضافة سؤال جديد'}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-5 px-1 text-right">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">نص السؤال</label>
                  <div className="relative">
                     <Type className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
                     <Input 
                      value={formData.question} 
                      onChange={e => setFormData({ ...formData, question: e.target.value })} 
                      className="h-12 pr-10 text-[12px] font-bold bg-white border-border/40 text-right" 
                      placeholder="مثال: هل يتوفر توصيل لجميع المناطق؟"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">رقم الترتيب</label>
                  <div className="relative">
                    <ListOrdered className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
                    <Input 
                      type="number" 
                      value={formData.order} 
                      onChange={e => setFormData({ ...formData, order: parseInt(e.target.value) || 1 })} 
                      className="h-12 pr-10 text-[12px] font-bold bg-white border-border/40 text-right" 
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">الإجابة</label>
                  <Textarea 
                    value={formData.answer} 
                    onChange={e => setFormData({ ...formData, answer: e.target.value })} 
                    className="min-h-[150px] text-[12px] font-bold bg-white border-border/40 text-right leading-relaxed" 
                    placeholder="اكتبي الإجابة الواضحة للعملاء هنا..."
                  />
                </div>
              </div>
            </div>
          </ScrollArea>

          <div className="p-4 border-t border-border/10 bg-white flex gap-3 shrink-0" dir="rtl">
            <Button type="button" onClick={handleSave} className="flex-grow bg-primary hover:bg-accent text-white text-[12px] font-black h-14 shadow-md gap-3">
              <CheckCircle2 className="w-5 h-5" />
              <span>حفظ البيانات</span>
            </Button>
            <Button
              type="button"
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
        </DialogContent>
      </Dialog>

      <ConfirmActionDialog
        open={showConfirmModal}
        onOpenChange={(open) => {
          setShowConfirmModal(open);
          if (!open) setTimeout(() => setItemToConfirm(null), 120);
        }}
        title="تأكيد النقل للمحذوفات؟"
        description={`هل أنتِ متأكدة من نقل هذا السؤال للمحذوفات؟`}
        icon={<AlertTriangle className="w-10 h-10" />}
        iconContainerClassName="bg-rose-50 text-primary"
        onConfirm={confirmDelete}
      />

      <ConfirmActionDialog
        open={showActivateModal}
        onOpenChange={(open) => {
          setShowConfirmActivateModal(open);
          if (!open) setTimeout(() => setItemToConfirm(null), 120);
        }}
        title={itemToConfirm?.active ? 'إيقاف عرض السؤال؟' : 'تفعيل عرض السؤال؟'}
        description={`هل تودين ${itemToConfirm?.active ? 'إخفاء' : 'إظهار'} هذا السؤال للعملاء؟`}
        icon={itemToConfirm?.active ? <EyeOff className="w-10 h-10" /> : <Eye className="w-10 h-10" />}
        iconContainerClassName={itemToConfirm?.active ? 'bg-amber-50 text-amber-500' : 'bg-emerald-50 text-emerald-500'}
        onConfirm={confirmToggleActive}
      />

      <div className="grid grid-cols-1 gap-4 pb-20">
        {isLoading ? (
          [1, 2, 3].map(i => <div key={i} className="h-32 bg-white/50 animate-pulse rounded-md" />)
        ) : processedFAQs.length === 0 ? (
          <div className="py-24 text-center opacity-30 flex flex-col items-center gap-4 bg-white/50 rounded-xl border border-dashed border-primary/20">
            <HelpCircle className="w-16 h-16 text-primary" />
            <p className="text-[12px] font-black uppercase tracking-[0.3em]">لا توجد أسئلة مسجلة حالياً</p>
          </div>
        ) : (
          processedFAQs.map((faq) => (
            <Card
              key={faq.id}
              className={cn(
                'border-none shadow-sm overflow-hidden bg-white/90 backdrop-blur-sm ring-1 ring-border/20 group rounded-md transition-all',
                !faq.active && 'opacity-60'
              )}
            >
              <CardContent className="p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-grow min-w-0">
                    <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary shrink-0 relative shadow-inner">
                      <HelpCircle className="w-5 h-5" />
                      <span className="absolute -top-1.5 -right-1.5 bg-primary text-white text-[8px] font-black w-4 h-4 flex items-center justify-center rounded-full">
                        {faq.order}
                      </span>
                    </div>
                    <div className="min-w-0 space-y-0.5 text-right">
                      <h3 className="text-[13px] font-black text-foreground truncate">{faq.question}</h3>
                      {!faq.active && <span className="text-[7px] font-black bg-muted text-muted-foreground px-1.5 py-0.5 rounded uppercase tracking-widest">غير مفعل</span>}
                    </div>
                  </div>

                  <DropdownMenu
                    open={openMenuId === faq.id}
                    onOpenChange={(isOpen) => setOpenMenuId(isOpen ? faq.id : null)}
                  >
                    <DropdownMenuTrigger asChild>
                      <Button type="button" variant="ghost" size="icon" className="text-muted-foreground hover:text-primary h-10 w-10 shrink-0">
                        <MoreVertical className="w-5 h-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 font-tajawal rounded-md border-border/40 shadow-xl z-[110]" dir="rtl">
                      <DropdownMenuItem
                        onSelect={(e) => {
                          e.preventDefault();
                          runAfterMenuClose(() => handleEdit(faq));
                        }}
                        className="gap-3 py-3 text-[11px] font-black cursor-pointer text-right"
                      >
                        <Edit className="w-4 h-4 text-primary" /> تعديل السؤال
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={(e) => {
                          e.preventDefault();
                          runAfterMenuClose(() => {
                            setItemToConfirm(faq);
                            setShowConfirmActivateModal(true);
                          });
                        }}
                        className="gap-3 py-3 text-[11px] font-black cursor-pointer text-right"
                      >
                        {faq.active ? (
                          <>
                            <EyeOff className="w-4 h-4 text-amber-500" /> إيقاف العرض
                          </>
                        ) : (
                          <>
                            <Eye className="w-4 h-4 text-emerald-500" /> تفعيل العرض
                          </>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-border/20" />
                      <DropdownMenuItem
                        onSelect={(e) => {
                          e.preventDefault();
                          runAfterMenuClose(() => {
                            setItemToConfirm(faq);
                            setShowConfirmModal(true);
                          });
                        }}
                        className="gap-3 py-3 text-[11px] font-black text-destructive cursor-pointer text-right"
                      >
                        <Trash2 className="w-4 h-4" /> نقل للمحذوفات
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="bg-secondary/5 p-3 rounded-md border border-border/10 text-right">
                  <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">
                    {faq.answer}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
