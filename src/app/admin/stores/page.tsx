"use client"

import { useState } from "react"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, doc, setDoc, serverTimestamp, deleteDoc, query, orderBy } from "firebase/firestore"
import { Store, Plus, MapPin, Clock, Star, Loader2, Image as ImageIcon, Trash2, LayoutGrid } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"

export default function AdminStoresPage() {
  const db = useFirestore()
  const { toast } = useToast()
  const [isAdding, setIsAdding] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const [newStore, setNewStore] = useState({
    name: "",
    cityName: "",
    address: "",
    deliveryTime: "30-45 د",
    workingHours: "08:00 AM - 11:00 PM",
    logoUrl: "",
    category: "مطاعم"
  })

  // جلب المدن لاستخدامها في قائمة الاختيار (Relational Link)
  const citiesQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "cities"), orderBy("cityName", "asc"))
  }, [db])
  const { data: cities } = useCollection(citiesQuery)

  // جلب المتاجر Real-time
  const storesQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "stores"), orderBy("createdAt", "desc"))
  }, [db])
  const { data: stores, isLoading } = useCollection(storesQuery)

  const handleAddStore = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!db || !newStore.cityName) {
      toast({ title: "تنبيه", description: "يرجى اختيار المدينة أولاً", variant: "destructive" })
      return
    }
    setLoading(true)
    try {
      const storeId = `store_${Date.now()}`
      await setDoc(doc(db, "stores", storeId), {
        ...newStore,
        id: storeId,
        averageRating: 4.8,
        status: "مفتوح",
        isActive: true,
        categoryIds: [newStore.category],
        createdAt: serverTimestamp()
      })
      toast({ title: "تمت الإضافة", description: "تم تسجيل المتجر في قاعدة البيانات" })
      setIsAdding(false)
      setNewStore({ name: "", cityName: "", address: "", deliveryTime: "30-45 د", workingHours: "08:00 AM - 11:00 PM", logoUrl: "", category: "مطاعم" })
    } catch (error) {
      toast({ variant: "destructive", title: "خطأ في الإضافة" })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!db) return
    try {
      await deleteDoc(doc(db, "stores", id))
      toast({ title: "تم الحذف", description: "تمت إزالة المتجر بنجاح" })
    } catch (e) {
      toast({ variant: "destructive", title: "فشل الحذف" })
    }
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 leading-tight">إدارة شركاء أبشر</h1>
          <p className="text-gray-400 text-sm font-bold mt-1">إضافة وإدارة المتاجر، المطاعم والصيدليات</p>
        </div>
        
        <Dialog open={isAdding} onOpenChange={setIsAdding}>
          <DialogTrigger asChild>
            <Button className="rounded-[20px] bg-primary hover:bg-primary/90 font-black gap-2 h-14 px-8 shadow-lg shadow-primary/20">
              <Plus className="h-5 w-5" /> إضافة متجر جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-[32px] border-none max-w-2xl overflow-y-auto max-h-[90vh] p-8" dir="rtl">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-right font-black text-xl flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <Store className="h-5 w-5" />
                </div>
                تسجيل متجر جديد
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddStore} className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 text-right">
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 pr-2">اسم المتجر</label>
                <Input value={newStore.name} onChange={(e) => setNewStore({...newStore, name: e.target.value})} placeholder="مثال: مطعم الشيباني" className="h-14 rounded-2xl bg-gray-50 border-none font-bold" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 pr-2">المدينة</label>
                <Select onValueChange={(val) => setNewStore({...newStore, cityName: val})}>
                  <SelectTrigger className="h-14 rounded-2xl bg-gray-50 border-none font-bold">
                    <SelectValue placeholder="اختر المدينة" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-xl">
                    {cities?.map((city: any) => (
                      <SelectItem key={city.id} value={city.cityName} className="font-bold">{city.cityName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 pr-2">التصنيف الرئيسي</label>
                <Select onValueChange={(val) => setNewStore({...newStore, category: val})} defaultValue="مطاعم">
                  <SelectTrigger className="h-14 rounded-2xl bg-gray-50 border-none font-bold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-xl">
                    <SelectItem value="مطاعم" className="font-bold">مطاعم</SelectItem>
                    <SelectItem value="كافيهات" className="font-bold">كافيهات</SelectItem>
                    <SelectItem value="ماركت" className="font-bold">ماركت</SelectItem>
                    <SelectItem value="صيدليات" className="font-bold">صيدليات</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 pr-2">وقت التوصيل</label>
                <Input value={newStore.deliveryTime} onChange={(e) => setNewStore({...newStore, deliveryTime: e.target.value})} className="h-14 rounded-2xl bg-gray-50 border-none font-bold" />
              </div>
              <div className="col-span-full space-y-2">
                <label className="text-xs font-black text-gray-400 pr-2">رابط شعار المتجر</label>
                <Input value={newStore.logoUrl} onChange={(e) => setNewStore({...newStore, logoUrl: e.target.value})} placeholder="https://..." className="h-14 rounded-2xl bg-gray-50 border-none font-bold text-left" dir="ltr" />
              </div>
              <Button type="submit" disabled={loading} className="col-span-full h-16 rounded-2xl bg-primary font-black mt-4 shadow-xl shadow-primary/20">
                {loading ? <Loader2 className="animate-spin h-6 w-6" /> : "إضافة المتجر للنظام"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-none shadow-sm rounded-[32px] bg-white overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-gray-50/50">
              <TableRow className="border-b border-gray-100">
                <TableHead className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">المتجر</TableHead>
                <TableHead className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">الموقع</TableHead>
                <TableHead className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">التصنيف</TableHead>
                <TableHead className="px-8 py-5 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={4} className="h-40 text-center"><Loader2 className="animate-spin h-8 w-8 mx-auto text-primary" /></TableCell></TableRow>
              ) : stores?.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="h-40 text-center font-bold text-gray-400">لا توجد متاجر مسجلة حالياً</TableCell></TableRow>
              ) : stores?.map((store: any) => (
                <TableRow key={store.id} className="hover:bg-gray-50/50 transition-colors border-b border-gray-50">
                  <TableCell className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 rounded-2xl bg-gray-100 flex items-center justify-center overflow-hidden border border-gray-50">
                        {store.logoUrl ? <img src={store.logoUrl} alt="" className="object-cover h-full w-full" /> : <ImageIcon className="h-6 w-6 text-gray-300" />}
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="font-black text-[15px] text-gray-900">{store.name}</span>
                        <div className="flex items-center gap-1 text-[10px] text-amber-500 font-black">
                          <Star className="h-3 w-3 fill-amber-500" /> {store.averageRating || "4.8"}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-8 py-5">
                    <div className="flex items-center gap-2 text-sm font-bold text-gray-600">
                      <MapPin className="h-4 w-4 text-primary" /> {store.cityName}
                    </div>
                  </TableCell>
                  <TableCell className="px-8 py-5">
                    <Badge className="bg-blue-50 text-blue-600 hover:bg-blue-100 border-none px-4 py-1.5 rounded-full text-[11px] font-black">
                      {store.categoryIds?.[0] || "متجر"}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-8 py-5 text-left">
                     <Button variant="ghost" size="icon" className="text-rose-500 hover:bg-rose-50 rounded-xl h-10 w-10" onClick={() => handleDelete(store.id)}>
                        <Trash2 className="h-5 w-5" />
                     </Button>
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
