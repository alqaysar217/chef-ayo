
'use client';

import React from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { 
  Star, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  MessageSquare,
  User,
  Clock
} from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  updateDocumentNonBlocking, 
  deleteDocumentNonBlocking 
} from '@/firebase/non-blocking-updates';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';

export default function AdminReviews() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const reviewsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'reviews');
  }, [firestore]);
  const { data: reviews, isLoading } = useCollection(reviewsQuery);

  const handleApprove = (id: string, currentStatus: boolean) => {
    const docRef = doc(firestore, 'reviews', id);
    updateDocumentNonBlocking(docRef, { approved: !currentStatus });
    toast({ 
      title: !currentStatus ? 'تمت الموافقة' : 'تم الإخفاء', 
      description: !currentStatus ? 'سيظهر التقييم الآن للعملاء.' : 'تم إخفاء التقييم من الواجهة.' 
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا التقييم؟')) {
      const docRef = doc(firestore, 'reviews', id);
      deleteDocumentNonBlocking(docRef);
      toast({ title: 'تم الحذف', description: 'تم إزالة التقييم نهائياً.' });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-foreground">إدارة آراء العملاء</h1>
        <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest mt-1">مراجعة والتحكم في ما يتم عرضه</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          [1,2,3].map(i => <div key={i} className="h-32 bg-white/50 animate-pulse rounded-md" />)
        ) : reviews?.length === 0 ? (
          <div className="py-20 text-center opacity-20">
            <MessageSquare className="w-12 h-12 mx-auto mb-4" />
            <p className="text-xs font-black uppercase tracking-widest">لا توجد تقييمات حالياً</p>
          </div>
        ) : reviews?.map((review) => (
          <Card key={review.id} className={cn(
            "border-none shadow-sm transition-all overflow-hidden border-r-4 bg-white/90 backdrop-blur-sm ring-1 ring-border/20",
            review.approved ? "border-r-emerald-500" : "border-r-primary"
          )}>
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-foreground">{review.userName}</h3>
                    <div className="flex items-center gap-1 text-[9px] font-bold text-muted-foreground">
                      <Clock className="w-3 h-3 text-primary/40" />
                      {review.createdAt ? new Date(review.createdAt).toLocaleDateString('en-US') : 'غير متوفر'}
                    </div>
                  </div>
                </div>
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={cn("w-3 h-3", i < review.rating ? "fill-primary text-primary" : "text-border")} />
                  ))}
                </div>
              </div>
              
              <p className="text-[11px] font-medium text-muted-foreground leading-relaxed italic bg-secondary/5 p-3 rounded-md border border-border/10">
                "{review.comment}"
              </p>

              <div className="flex gap-2 pt-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleApprove(review.id, review.approved)}
                  className={cn(
                    "flex-1 text-[10px] font-black h-9 gap-2 border-border/30",
                    review.approved ? "text-primary hover:bg-primary/5" : "text-emerald-600 hover:bg-emerald-50"
                  )}
                >
                  {review.approved ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  {review.approved ? 'إخفاء التقييم' : 'نشر التقييم'}
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => handleDelete(review.id)}
                  className="text-destructive hover:bg-destructive/5 text-[10px] font-black h-9 px-4"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
