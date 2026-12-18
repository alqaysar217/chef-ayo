'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { 
  Trash2, 
  RotateCcw, 
  AlertCircle, 
  Grid, 
  ShoppingBag,
  Info,
  Search,
  Filter,
  Calendar,
  Image as ImageIcon,
  HelpCircle,
  Star,
  MessageSquare,
  MoreVertical,
  ArrowUpDown,
  CheckCircle2
} from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { 
  updateDocumentNonBlocking, 
  deleteDocumentNonBlocking 
} from '@/firebase/non-blocking-updates';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';
import { ConfirmActionDialog } from '@/components/admin/confirm-action-dialog';

type TrashType = 'all' | 'categories' | 'products' | 'faq' | 'banners' | 'reviews';

function forceUnlockBody() {
  if (typeof document === 'undefined') return;
  document.body.style.pointerEvents = '';
  document.body.style.overflow = '';
  document.body.removeAttribute('data-pointer-events');
  document.body.removeAttribute('data-scroll-locked');
}

export default function AdminTrash() {
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<TrashType>('all');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToProcess, setItemToProcess] = useState<any>(null);

  // Queries for all possible deleted items
  const categoriesQuery = useMemoFirebase(() => firestore ? collection(firestore, 'categories') : null, [firestore]);
  const { data: allCategories, isLoading: catLoading } = useCollection(categoriesQuery);

  const productsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'products') : null, [firestore]);
  const { data: allProducts, isLoading: prodLoading } = useCollection(productsQuery);

  const faqQuery = useMemoFirebase(() => firestore ? collection(firestore, 'faq') : null, [firestore]);
  const { data: allFaq, isLoading: faqLoading } = useCollection(faqQuery);

  const bannersQuery = useMemoFirebase(() => firestore ? collection(firestore, 'banners') : null, [firestore]);
  const { data: allBanners, isLoading: bannerLoading } = useCollection(bannersQuery);

  const reviewsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'reviews') : null, [firestore]);
  const { data: allReviews, isLoading: reviewLoading } = useCollection(reviewsQuery);

  useEffect(() => {
    if (!showRestoreModal && !showDeleteModal && !openMenuId) {
      forceUnlockBody();
    }
  }, [showRestoreModal, showDeleteModal, openMenuId]);

  const runAfterMenuClose = useCallback((fn: () => void) => {
    setOpenMenuId(null);
    requestAnimationFrame(() => {
      setTimeout(() => {
        forceUnlockBody();
        fn();
      }, 60);
    });
  }, []);

  const processedItems = useMemo(() => {
    const items: any[] = [];

    // Map Categories
    allCategories?.filter(c => c.isDeleted).forEach(c => items.push({
      ...c, type: 'categories', typeLabel: 'قسم', icon: Grid, title: c.name_ar, subtitle: c.name_en
    }));

    // Map Products
    allProducts?.filter(p => p.isDeleted).forEach(p => items.push({
      ...p, type: 'products', typeLabel: 'منتج', icon: ShoppingBag, title: p.name_ar, subtitle: `${p.price} د.ع`
    }));

    // Map FAQ
    allFaq?.filter(f => f.isDeleted).forEach(f => items.push({
      ...f, type: 'faq', typeLabel: 'سؤال', icon: HelpCircle, title: f.question, subtitle: f.answer
    }));

    // Map Banners
    allBanners?.filter(b => b.isDeleted).forEach(b => items.push({
      ...b, type: 'banners', typeLabel: 'بنر', icon: ImageIcon, title: b.title || 'بنر متحرك', subtitle: 'صورة الواجهة'
    }));

    // Map Reviews
    allReviews?.filter(r => r.isDeleted).forEach(r => items.push({
      ...r, type: 'reviews', typeLabel: 'رأي عميل', icon: MessageSquare, title: r.userName, subtitle: r.comment
    }));

    return items
      .filter(item => {
        const matchesType = filterType === 'all' || item.type === filterType;
        const matchesSearch = (item.title || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                             (item.subtitle || '').toLowerCase().includes(searchQuery.toLowerCase());
        return matchesType && matchesSearch;
      })
      .sort((a, b) => {
        const dateA = new Date(a.deletedAt || 0).getTime();
        const dateB = new Date(b.deletedAt || 0).getTime();
        return dateB - dateA;
      });
  }, [allCategories, allProducts, allFaq, allBanners, allReviews, filterType, searchQuery]);

  const handleRestore = () => {
    if (!itemToProcess) return;
    const docRef = doc(firestore!, itemToProcess.type, itemToProcess.id);
    updateDocumentNonBlocking(docRef, { isDeleted: false, restoredAt: new Date().toISOString() });
    toast({ title: 'تمت الاستعادة', description: `تمت إعادة ${itemToProcess.typeLabel} بنجاح.` });
    setItemToProcess(null);
    forceUnlockBody();
  };

  const handleHardDelete = () => {
    if (!itemToProcess) return;
    const docRef = doc(firestore!, itemToProcess.type, itemToProcess.id);
    deleteDocumentNonBlocking(docRef);
    toast({ variant: 'destructive', title: 'حذف نهائي', description: 'تم مسح البيانات تماماً.' });
    setItemToProcess(null);
    forceUnlockBody();
  };

  const isLoading = catLoading || prodLoading || faqLoading || bannerLoading || reviewLoading;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative z-10" dir="rtl">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border/10 pb-6">
        <div className="w-12 h-12 bg-primary/10 rounded-md flex items-center justify-center text-primary shadow-sm border border-primary/5">
          <Trash2 className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">سلة المحذوفات</h1>
          <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] mt-1 opacity-70">إدارة الأرشيف واستعادة البيانات</p>
        </div>
      </div>

      {/* Search & Filter Bar - Unified in One Row */}
      <div className="flex items-center gap-2">
        <div className="relative flex-grow">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
          <Input
            placeholder="ابحثي في السلة..."
            className="pr-12 h-14 bg-white/80 border-border/40 text-[12px] font-bold shadow-sm rounded-md focus:ring-primary/20 text-right w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="h-14 px-5 bg-white/80 border-border/40 text-primary gap-2 font-black text-[10px] uppercase shadow-sm shrink-0">
              <Filter className="w-4 h-4" />
              <span className="hidden sm:inline">{filterType === 'all' ? 'تصفية' : processedItems.find(i => i.type === filterType)?.typeLabel}</span>
              <ArrowUpDown className="w-3 h-3 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 font-tajawal rounded-md border-border/40 shadow-xl z-[120]" dir="rtl">
            <DropdownMenuItem onClick={() => setFilterType('all')} className={cn("gap-2 text-[11px] font-black py-3", filterType === 'all' && "text-primary bg-primary/5")}>الكل</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setFilterType('categories')} className={cn("gap-2 text-[11px] font-black py-3", filterType === 'categories' && "text-primary bg-primary/5")}>الأقسام</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setFilterType('products')} className={cn("gap-2 text-[11px] font-black py-3", filterType === 'products' && "text-primary bg-primary/5")}>المنتجات</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setFilterType('banners')} className={cn("gap-2 text-[11px] font-black py-3", filterType === 'banners' && "text-primary bg-primary/5")}>البنرات</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setFilterType('faq')} className={cn("gap-2 text-[11px] font-black py-3", filterType === 'faq' && "text-primary bg-primary/5")}>الأسئلة</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setFilterType('reviews')} className={cn("gap-2 text-[11px] font-black py-3", filterType === 'reviews' && "text-primary bg-primary/5")}>الآراء</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Alert Info */}
      <div className="bg-amber-50/50 border border-amber-200/50 p-4 rounded-md flex gap-4 shadow-sm backdrop-blur-sm">
         <Info className="w-6 h-6 text-amber-500 shrink-0" />
         <div className="space-y-1">
           <p className="text-[11px] font-black text-amber-900 leading-relaxed uppercase tracking-tighter">تنبيه الإدارة</p>
           <p className="text-[10px] font-bold text-amber-800/80 leading-relaxed">
             العناصر هنا غير مرئية للعملاء. يمكنكِ استعادتها لتعود للظهور فوراً، أو حذفها نهائياً لتوفير مساحة التخزين.
           </p>
         </div>
      </div>

      {/* Items List */}
      <div className="space-y-3 pb-20">
        {isLoading ? (
          [1, 2, 3].map(i => <div key={i} className="h-24 bg-white/50 animate-pulse rounded-md" />)
        ) : processedItems.length === 0 ? (
          <div className="py-24 text-center opacity-30 flex flex-col items-center gap-4 bg-white/50 rounded-xl border border-dashed border-primary/20">
            <Trash2 className="w-16 h-16 text-primary" />
            <p className="text-[12px] font-black uppercase tracking-[0.3em]">لا توجد محذوفات مطابقة</p>
          </div>
        ) : (
          processedItems.map((item) => (
            <Card key={item.id} className="border-none shadow-sm bg-white/70 backdrop-blur-sm ring-1 ring-border/10 overflow-hidden rounded-md group hover:bg-white/95 transition-all">
              <CardContent className="p-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 flex-grow min-w-0">
                  <div className="w-14 h-14 rounded-md bg-secondary/10 overflow-hidden shrink-0 border border-border/10 flex items-center justify-center grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all">
                    {item.image ? (
                      <img src={item.image} className="w-full h-full object-cover" alt="" />
                    ) : (
                      <item.icon className="w-6 h-6 text-primary/40" />
                    )}
                  </div>
                  <div className="min-w-0 space-y-1 text-right">
                    <div className="flex items-center justify-start gap-2">
                      <span className="text-[7px] font-black bg-primary/10 text-primary px-1.5 py-0.5 rounded uppercase tracking-widest">{item.typeLabel}</span>
                      <h4 className="text-[13px] font-black text-foreground truncate">{item.title}</h4>
                    </div>
                    <p className="text-[10px] font-bold text-muted-foreground/60 truncate italic">"{item.subtitle}"</p>
                    <div className="flex items-center justify-start gap-1.5 text-[9px] font-bold text-muted-foreground/40">
                      <Calendar className="w-3 h-3" />
                      <span>حُذف في: {item.deletedAt ? new Date(item.deletedAt).toLocaleDateString('ar-EG') : 'غير معروف'}</span>
                    </div>
                  </div>
                </div>

                <DropdownMenu
                  open={openMenuId === item.id}
                  onOpenChange={(isOpen) => setOpenMenuId(isOpen ? item.id : null)}
                >
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary h-10 w-10 shrink-0">
                      <MoreVertical className="w-5 h-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48 font-tajawal rounded-md border-border/40 shadow-xl z-[110]" dir="rtl">
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        runAfterMenuClose(() => {
                          setItemToProcess(item);
                          setShowRestoreModal(true);
                        });
                      }}
                      className="gap-3 py-3 text-[11px] font-black cursor-pointer text-right"
                    >
                      <RotateCcw className="w-4 h-4 text-emerald-600" /> استعادة للعمل
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-border/20" />
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        runAfterMenuClose(() => {
                          setItemToProcess(item);
                          setShowDeleteModal(true);
                        });
                      }}
                      className="gap-3 py-3 text-[11px] font-black text-destructive cursor-pointer hover:bg-destructive/5 text-right"
                    >
                      <Trash2 className="w-4 h-4" /> حذف نهائي للأبد
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Confirm Dialogs - Agreed Circular Design */}
      <ConfirmActionDialog
        open={showRestoreModal}
        onOpenChange={(open) => {
          setShowRestoreModal(open);
          if (!open) setTimeout(() => setItemToProcess(null), 120);
        }}
        title="تأكيد استعادة العنصر؟"
        description={`هل تودين إعادة ${itemToProcess?.typeLabel} "${itemToProcess?.title}" للظهور مرة أخرى في المتجر للعملاء؟`}
        icon={<RotateCcw className="w-10 h-10" />}
        confirmText="نعم، استعادة الآن"
        iconContainerClassName="bg-emerald-50 text-emerald-600"
        onConfirm={handleRestore}
      />

      <ConfirmActionDialog
        open={showDeleteModal}
        onOpenChange={(open) => {
          setShowDeleteModal(open);
          if (!open) setTimeout(() => setItemToProcess(null), 120);
        }}
        title="حذف نهائي للأبد؟"
        description={`تحذير: لا يمكن التراجع عن هذه الخطوة. سيتم مسح ${itemToProcess?.typeLabel} "${itemToProcess?.title}" تماماً من قاعدة البيانات ولن تتمكني من استعادته.`}
        icon={<AlertCircle className="w-10 h-10" />}
        confirmText="نعم، حذف نهائي"
        iconContainerClassName="bg-rose-50 text-primary"
        confirmButtonClassName="bg-destructive hover:bg-red-700"
        onConfirm={handleHardDelete}
      />

      <p className="text-center text-[9px] font-black text-muted-foreground/30 uppercase tracking-[0.4em] pt-12 pb-10">
        نظام الحماية والأمان - شيف آية
      </p>
    </div>
  );
}
