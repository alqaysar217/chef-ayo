"use client"

import { useState } from "react"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, orderBy, doc, updateDoc } from "firebase/firestore"
import { 
  ShoppingBag, Clock, CheckCircle2, Truck, 
  XCircle, Utensils, Search, ArrowRight,
  MoreVertical, Phone, MapPin, Eye, Filter
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { ar } from "date-fns/locale"
import { cn } from "@/lib/utils"

const STATUS_CONFIG: Record<string, any> = {
  pending: { label: "قيد الانتظار", color: "bg-amber-100 text-amber-600", icon: Clock },
  preparing: { label: "جاري التحضير", color: "bg-blue-100 text-blue-600", icon: Utensils },
  on_the_way: { label: "في الطريق", color: "bg-indigo-100 text-indigo-600", icon: Truck },
  delivered: { label: "تم التسليم", color: "bg-emerald-100 text-emerald-600", icon: CheckCircle2 },
  cancelled: { label: "ملغي", color: "bg-rose-100 text-rose-600", icon: XCircle },
}

export default function AdminOrdersPage() {
  const db = useFirestore()
  const { toast } = useToast()
  const [search, setSearch] = useState("")

  const ordersQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "orders"), orderBy("createdAt", "desc"))
  }, [db])

  const { data: orders, isLoading } = useCollection(ordersQuery)

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    if (!db) return
    try {
      await updateDoc(doc(db, "orders", orderId), { status: newStatus })
      toast({ title: "تم التحديث", description: `تغيرت حالة الطلب إلى ${STATUS_CONFIG[newStatus].label}` })
    } catch (e) {
      toast({ variant: "destructive", title: "خطأ", description: "فشل في تحديث حالة الطلب" })
    }
  }

  const filteredOrders = orders?.filter(o => 
    o.id.toLowerCase().includes(search.toLowerCase()) || 
    o.storeName?.toLowerCase().includes(search.toLowerCase())
  ) || []

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 leading-tight">إدارة طلبات التوصيل</h1>
          <p className="text-gray-400 text-sm font-bold mt-1">متابعة وتحديث حالات الطلبات في الوقت الفعلي</p>
        </div>
        <div className="relative w-full md:w-80 group">
          <Search className="absolute right-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="بحث برقم الطلب أو المتجر..." 
            className="h-14 pr-14 rounded-2xl bg-white border-none shadow-sm font-bold focus-visible:ring-primary/20"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <Card className="border-none shadow-sm rounded-[32px] bg-white overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-gray-50/50">
              <TableRow className="border-b border-gray-100">
                <TableHead className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase">الطلب</TableHead>
                <TableHead className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase">المتجر</TableHead>
                <TableHead className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase">المبلغ</TableHead>
                <TableHead className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase">الحالة</TableHead>
                <TableHead className="px-8 py-5 text-left text-[11px] font-black text-gray-400 uppercase">تغيير الحالة</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [1, 2, 3].map(i => <TableRow key={i} className="animate-pulse"><TableCell colSpan={5} className="h-20 bg-gray-50/10" /></TableRow>)
              ) : filteredOrders.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="h-40 text-center text-gray-400 font-bold">لا توجد طلبات تطابق بحثك</TableCell></TableRow>
              ) : filteredOrders.map((order) => {
                const config = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending
                const StatusIcon = config.icon
                return (
                  <TableRow key={order.id} className="hover:bg-gray-50/50 transition-colors border-b border-gray-50">
                    <TableCell className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="font-black text-gray-900 text-sm">#{order.id.substring(0, 8).toUpperCase()}</span>
                        <span className="text-[10px] font-bold text-gray-400">
                          {order.createdAt?.toDate ? format(order.createdAt.toDate(), "p - dd MMM", { locale: ar }) : "الآن"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="px-8 py-5">
                      <span className="font-bold text-sm text-gray-700">{order.storeName || "متجر أبشر"}</span>
                    </TableCell>
                    <TableCell className="px-8 py-5">
                      <span className="font-black text-primary text-[15px]">{order.totalAmount || 0} <small className="text-[10px] text-gray-400">ريال</small></span>
                    </TableCell>
                    <TableCell className="px-8 py-5">
                      <Badge className={cn("border-none px-4 py-1.5 rounded-full text-[10px] font-black gap-2", config.color)}>
                        <StatusIcon className="h-3 w-3" /> {config.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-8 py-5 text-left">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10 text-gray-400 hover:text-primary hover:bg-primary/5">
                            <MoreVertical className="h-5 w-5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="rounded-2xl border-none shadow-2xl p-2 w-48 font-body" dir="rtl">
                          {Object.keys(STATUS_CONFIG).map((status) => (
                            <DropdownMenuItem 
                              key={status} 
                              onClick={() => handleUpdateStatus(order.id, status)}
                              className={cn(
                                "rounded-xl font-bold text-xs py-3 px-4 flex items-center gap-3 cursor-pointer",
                                order.status === status ? "bg-primary/5 text-primary" : "text-gray-600 hover:bg-gray-50"
                              )}
                            >
                              <div className={cn("h-2 w-2 rounded-full", STATUS_CONFIG[status].color.split(' ')[0].replace('bg-', 'bg-'))} />
                              {STATUS_CONFIG[status].label}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
