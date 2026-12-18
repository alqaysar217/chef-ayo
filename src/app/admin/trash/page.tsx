
'use client';

import React, { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { 
  Trash2, 
  RotateCcw, 
  AlertCircle, 
  Grid, 
  ShoppingBag,
  Info,
  ChevronRight,
  X
} from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  updateDocumentNonBlocking, 
  deleteDocumentNonBlocking 
} from '@/firebase/non-blocking-updates';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';

export default function AdminTrash() {
  const firestore = useFirestore();
  const { toast } = useToast();
  
  // Modals for permanent delete
  const [showHardDeleteModal, setShowHardDeleteModal] = useState(false);
  const [itemToHardDelete, setItemToHardDelete] = useState<any>(null);

  // Queries for soft-deleted items with safety check
  const categoriesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'categories');
  }, [firestore]);
  const { data: allCategories, isLoading: catLoading } = useCollection(categoriesQuery);
  const deletedCategories = allCategories?.filter(cat => cat.isDeleted);

  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'products');
  }, [firestore]);
  const { data: allProducts, isLoading: prodLoading } = useCollection(productsQuery);
  const deletedProducts = allProducts?.filter(prod => prod.isDeleted);

  const handleRestore = (item: any, type: 'categories' | 'products') => {
    const docRef = doc(firestore, type, item.id);
    updateDocumentNonBlocking(docRef, { isDeleted: false, restoredAt: new Date().toISOString() });
    toast({ 
      title: 'تمت الاستعادة', 
      description: `تمت إعادة ${type === 'categories' ? 'القسم' : 'المنتج'} للعمل بنجاح.` 
    });
  };

  const openHardDeleteModal = (item: any, type: 'categories' | 'products') => {
    setItemToHardDelete({ ...item, type });
    setShowHardDeleteModal(true);
  };

  const confirmHardDelete = () => {
    if (!itemToHardDelete) return;
    const docRef = doc(firestore, itemToHardDelete.type, itemToHardDelete.id);
    deleteDocumentNonBlocking(docRef);
    
    setShowHardDeleteModal(false);
    setItemToHardDelete(null);
    
    toast({ 
      variant: 'destructive',
      title: 'حذف نهائي', 
      description: 'تم مسح البيانات تماماً من الخادم.' 
    });
  };

  const isEmpty = (deletedCategories?.length === 0) && (deletedProducts?.length === 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative z-10">
      <div className="flex items-center gap-3 border-b border-border/10 pb-6">
        <div className="w-12 h-12 bg-primary/10 rounded-md flex items-center justify-center text-primary shadow-sm border border-primary/5">
          <Trash2 className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">سلة المحذوفات</h1>
          <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] mt-1 opacity-70">إدارة العناصر التي تم إخفاؤها</p>
        </div>
      </div>

      <div className="bg-amber-50/50 border border-amber-200/50 p-4 rounded-md flex gap-4 shadow-sm backdrop-blur-sm">
         <Info className="w-6 h-6 text-amber-500 shrink-0" />
         <div className="space-y-1">
           <p className="text-[11px] font-black text-amber-900 leading-relaxed uppercase tracking-tighter">تنبيه الإدارة</p>
           <p className="text-[10px] font-bold text-amber-800/80 leading-relaxed">
             العناصر هنا غير مرئية للعملاء. يمكنكِ استعادتها لتعود للظهور فوراً، أو حذفها نهائياً لتوفير مساحة التخزين.
           </p>
         </div>
      </div>

      <div className="space-y-8 mt-4">
        {/* Deleted Categories Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
              <Grid className="w-4 h-4" />
              الأقسام المحذوفة ({deletedCategories?.length || 0})
            </h2>
          </div>
          
          <div className="space-y-3">
            {catLoading ? (
              <div className="h-20 bg-white/50 animate-pulse rounded-md" />
            ) : deletedCategories?.length === 0 ? (
              <div className="p-8 text-center bg-white/30 rounded-md border border-dashed border-border/30 opacity-40">
                <p className="text-[10px] font-black uppercase tracking-widest">لا توجد أقسام في السلة</p>
              </div>
            ) : (
              deletedCategories?.map((cat) => (
                <TrashItemCard 
                  key={cat.id} 
                  title={cat.name_ar} 
                  subtitle={cat.name_en} 
                  image={cat.image} 
                  onRestore={() => handleRestore(cat, 'categories')} 
                  onHardDelete={() => openHardDeleteModal(cat, 'categories')}
                />
              ))
            )}
          </div>
        </section>

        {/* Deleted Products Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              المنتجات المحذوفة ({deletedProducts?.length || 0})
            </h2>
          </div>
          
          <div className="space-y-3">
            {prodLoading ? (
              <div className="h-20 bg-white/50 animate-pulse rounded-md" />
            ) : deletedProducts?.length === 0 ? (
              <div className="p-8 text-center bg-white/30 rounded-md border border-dashed border-border/30 opacity-40">
                <p className="text-[10px] font-black uppercase tracking-widest">لا توجد منتجات في السلة</p>
              </div>
            ) : (
              deletedProducts?.map((prod) => (
                <TrashItemCard 
                  key={prod.id} 
                  title={prod.name_ar} 
                  subtitle={prod.name_en} 
                  image={prod.image} 
                  onRestore={() => handleRestore(prod, 'products')} 
                  onHardDelete={() => openHardDeleteModal(prod, 'products')}
                />
              ))
            )}
          </div>
        </section>
      </div>

      {/* Hard Delete Confirmation Modal */}
      {showHardDeleteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowHardDeleteModal(false)} />
          <div className="relative bg-white w-full max-w-[420px] rounded-xl shadow-2xl overflow-hidden border-t-4 border-t-destructive animate-in zoom-in-95 duration-300">
            <div className="p-8 space-y-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center text-destructive">
                  <AlertCircle className="w-10 h-10" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-black text-foreground">حذف نهائي للأبد؟</h3>
                  <p className="text-[12px] font-bold text-muted-foreground leading-relaxed">
                    تحذير: لا يمكن التراجع عن هذه الخطوة. سيتم مسح بيانات <span className="text-destructive">"{itemToHardDelete?.name_ar}"</span> بشكل نهائي من قاعدة البيانات.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Button 
                  onClick={confirmHardDelete}
                  className="w-full h-14 bg-destructive hover:bg-red-700 text-white font-black text-sm gap-3 shadow-lg active:scale-95 transition-all"
                >
                  <Trash2 className="w-5 h-5" />
                  <span>نعم، حذف نهائي الآن</span>
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={() => setShowHardDeleteModal(false)}
                  className="w-full h-12 text-muted-foreground font-bold text-xs"
                >
                  تراجع، أريد الاحتفاظ به
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <p className="text-center text-[9px] font-black text-muted-foreground/30 uppercase tracking-[0.4em] pt-12">
        نظام الحماية والأمان - شيف آية
      </p>
    </div>
  );
}

function TrashItemCard({ title, subtitle, image, onRestore, onHardDelete }: { title: string, subtitle: string, image?: string, onRestore: () => void, onHardDelete: () => void }) {
  return (
    <Card className="border-none shadow-sm bg-white/60 backdrop-blur-sm ring-1 ring-border/10 overflow-hidden rounded-md group hover:bg-white/90 transition-all">
      <CardContent className="p-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-md bg-secondary/10 overflow-hidden shrink-0 border border-border/10 grayscale opacity-60">
            {image ? <img src={image} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Trash2 className="w-6 h-6 text-muted-foreground/20" /></div>}
          </div>
          <div className="min-w-0">
            <h4 className="text-[13px] font-black text-muted-foreground truncate">{title}</h4>
            <p className="text-[9px] font-bold text-muted-foreground/50 uppercase tracking-widest truncate">{subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <Button variant="ghost" size="icon" onClick={onRestore} className="text-emerald-600 hover:bg-emerald-50 active:scale-90 h-9 w-9" title="استعادة">
            <RotateCcw className="w-4.5 h-4.5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onHardDelete} className="text-destructive hover:bg-destructive/5 active:scale-90 h-9 w-9" title="حذف نهائي">
            <X className="w-4.5 h-4.5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
