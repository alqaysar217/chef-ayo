
'use client';

import React from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { 
  Star, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  MessageSquare,
  User,
  Clock,
  ThumbsUp
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

  const reviewsQuery = useMemoFirebase(() => collection(firestore, 'reviews'), [firestore]);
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
        <h1 className="text-xl font-black text-slate-800">إدارة آراء العملاء</h1>
        <p className="text-slate-500 text-[11px] font-bold">مراجعة والتحكم في ما يتم عرضه في صفحة الآراء.</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          [1,2,3].map(i => <div key={i} className="h-24 bg-slate-100 animate-pulse rounded-xl" />)
        ) : reviews?.length === 0 ? (
          <div className="py-20 text-center opacity-30">
            <MessageSquare className="w-12 h-12 mx-auto mb-4" />
            <p className="text-sm font-black">لا توجد تقييمات حالياً</p>
          </div>
        ) : reviews?.map((review) => (
          <Card key={review.id} className={cn(
            "border-none shadow-sm transition-all overflow-hidden border-r-4",
            review.approved ? "border-r-emerald-500" : "border-r-amber-500 bg-amber-50/10"
          )}>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row justify-between gap-6">
                <div className="space-y-3 flex-grow">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-800">{review.userName}</h3>
                      <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                        <Clock className="w-3 h-3" />
                        {review.createdAt ? new Date(review.createdAt).toLocaleDateString('ar-EG') : 'تاريخ غير متاح'}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={cn("w-3 h-3", i < review.rating ? "fill-amber-400 text-amber-400" : "text-slate-200")} />
                    ))}
                  </div>

                  <p className="text-xs font-medium text-slate-600 leading-relaxed italic bg-slate-50/50 p-3 rounded-lg border border-slate-100">
                    "{review.comment}"
                  </p>
                </div>

                <div className="flex flex-row md:flex-col justify-end gap-2 shrink-0">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleApprove(review.id, review.approved)}
                    className={cn(
                      "text-[10px] font-black h-9 px-4 gap-2",
                      review.approved ? "text-amber-600 hover:bg-amber-50" : "text-emerald-600 hover:bg-emerald-50"
                    )}
                  >
                    {review.approved ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                    {review.approved ? 'إخفاء التقييم' : 'الموافقة على النشر'}
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleDelete(review.id)}
                    className="text-destructive hover:bg-destructive/5 text-[10px] font-black h-9 px-4 gap-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    حذف نهائي
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
