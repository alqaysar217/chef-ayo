
"use client"

import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, orderBy, doc, deleteDoc, updateDoc } from "firebase/firestore"
import { Star, Trash2, CheckCircle2, XCircle, Loader2, Quote } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

export default function AdminReviewsPage() {
  const db = useFirestore()
  const { toast } = useToast()

  const reviewsQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "reviews"), orderBy("createdAt", "desc"))
  }, [db])

  const { data: reviews, isLoading } = useCollection(reviewsQuery)

  const handleToggleApproval = async (id: string, currentStatus: boolean) => {
    if (!db) return
    try {
      await updateDoc(doc(db, "reviews", id), { approved: !currentStatus })
      toast({ title: "تم التحديث", description: "تغيرت حالة ظهور التقييم في الواجهة" })
    } catch (e) {
      toast({ variant: "destructive", title: "خطأ" })
    }
  }

  const handleDelete = async (id: string) => {
    if (!db) return
    try {
      await deleteDoc(doc(db, "reviews", id))
      toast({ title: "تم الحذف", description: "تمت إزالة التقييم نهائياً" })
    } catch (e) {
      toast({ variant: "destructive", title: "فشل الحذف" })
    }
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-black text-gray-900 leading-tight">إدارة آراء العملاء</h1>
        <p className="text-gray-400 text-sm font-bold mt-1">الموافقة على التقييمات أو إخفاؤها من الموقع</p>
      </div>

      <Card className="border-none shadow-sm rounded-[32px] bg-white overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-gray-50/50">
              <TableRow className="border-b border-gray-100">
                <TableHead className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase">العميلة</TableHead>
                <TableHead className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase">التقييم</TableHead>
                <TableHead className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase">التعليق</TableHead>
                <TableHead className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase">الحالة</TableHead>
                <TableHead className="px-8 py-5 text-left text-[11px] font-black text-gray-400 uppercase">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={5} className="h-40 text-center"><Loader2 className="animate-spin h-8 w-8 mx-auto text-primary" /></TableCell></TableRow>
              ) : reviews?.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="h-40 text-center font-bold text-gray-400">لا توجد آراء مسجلة بعد</TableCell></TableRow>
              ) : reviews?.map((review: any) => (
                <TableRow key={review.id} className="hover:bg-gray-50/50 transition-colors border-b border-gray-50">
                  <TableCell className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-secondary/30 flex items-center justify-center font-black text-primary text-sm shrink-0">
                        {review.userName?.charAt(0) || "U"}
                      </div>
                      <span className="font-black text-sm text-gray-900">{review.userName || "عميلة"}</span>
                    </div>
                  </TableCell>
                  <TableCell className="px-8 py-5">
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      <span className="text-xs font-black">{review.rating || 5}</span>
                    </div>
                  </TableCell>
                  <TableCell className="px-8 py-5">
                    <p className="text-xs font-bold text-gray-600 line-clamp-2 max-w-xs leading-relaxed italic">
                      <Quote className="h-3 w-3 inline ml-1 opacity-20" />
                      {review.comment}
                    </p>
                  </TableCell>
                  <TableCell className="px-8 py-5">
                    <Badge className={cn("text-[9px] font-black border-none", review.approved ? "bg-green-100 text-green-600" : "bg-orange-100 text-orange-600")}>
                      {review.approved ? 'معروض' : 'مخفي'}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-8 py-5 text-left">
                     <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="icon" className={cn("rounded-xl h-10 w-10", review.approved ? "text-orange-500 hover:bg-orange-50" : "text-green-500 hover:bg-green-50")} onClick={() => handleToggleApproval(review.id, !!review.approved)}>
                           {review.approved ? <XCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="text-rose-500 hover:bg-rose-50 rounded-xl h-10 w-10" onClick={() => handleDelete(review.id)}>
                           <Trash2 className="h-4 w-4" />
                        </Button>
                     </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
