"use client"

import { useState } from "react"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, doc, setDoc, serverTimestamp, deleteDoc } from "firebase/firestore"
import { Store, Plus, MapPin, Clock, Star, Loader2, Image as ImageIcon, Trash2 } from "lucide-react"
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
  
  // نموذج بيانات المتجر الجديد
  const [newStore, setNewStore] = useState({
    name: "",
    cityName: "", // سيتم ربطه بـ cities
    address: "",
    deliveryTime: "30-45 د",
    workingHours: "08:00 AM - 11:00 PM",
    logoUrl: "",
    category: "مطاعم"
  })

  // جلب المدن لاستخدامها في قائمة الاختيار
  const citiesQuery = useMemoFirebase(() => db ? collection(db, "cities") : null, [db])
  const { data: cities } = useCollection(citiesQuery)

  // جلب المتاجر لعرضها
  const storesQuery = useMemoFirebase(() => db ? collection(db, "stores") : null, [db])
  const { data: stores, isLoading } = useCollection(storesQuery)

  const handleAddStore = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!db || !newStore.cityName) {
      toast({ title: "تنبيه", description: "يرجى اختيار المدينة أولاً" })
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

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">إدارة المتاجر</h1>
          <p className="text-gray-400 text-sm font-bold mt-1">إضافة وإدارة شركاء أبشر (مطاعم، صيدليات، ماركت)</p>
        </div>
        
        <Dialog open={isAdding} onOpenChange={setIsAdding}>
          <DialogTrigger asChild>
            <Button className="rounded-xl bg-primary font-black gap-2 h-12 shadow-lg shadow-primary/20">
              <Plus className="h-4 w-4" /> إضافة متجر جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-[25px] border-none max-w-2xl overflow-y-auto max-h-[90vh]">
            <DialogHeader>
              <DialogTitle className="text-right font-black flex items-center gap-2">
                <Store className="h-5 w-5 text-primary" /> تسجيل متجر جديد في النظام
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddStore} className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 text-right">
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 mr-1">اسم المتجر</label>
                <Input value={newStore.name} onChange={(e) => setNewStore({...newStore, name: e.target.value})} placeholder="مثال: مطعم الشيباني" className="h-12 rounded-xl bg-gray-50 border-none font-bold" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 mr-1">المدينة (من قائمة المدن)</label>
                <Select onValueChange={(val) => setNewStore({...newStore, cityName: val})}>
                  <SelectTrigger className="h-12 rounded-xl bg-gray-50 border-none font-bold">
                    <SelectValue placeholder="اختر المدينة" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities?.map((city: any) => (
                      <SelectItem key={city.id} value={city.cityName}>{city.cityName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 mr-1">التصنيف</label>
                <Select onValueChange={(val) => setNewStore({...newStore, category: val})} defaultValue="مطاعم">
                  <SelectTrigger className="h-12 rounded-xl bg-gray-50 border-none font-bold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="مطاعم">مطاعم</SelectItem>
                    <SelectItem value="كافيهات">كافيهات</SelectItem>
                    <SelectItem value="ماركت">ماركت</SelectItem>
                    <SelectItem value="صيدليات">صيدليات</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 mr-1">وقت التوصيل المتوقع</label>
                <Input value={newStore.deliveryTime} onChange={(e) => setNewStore({...newStore, deliveryTime: e.target.value})} className="h-12 rounded-xl bg-gray-50 border-none font-bold" />
              </div>
              <div className="col-span-full space-y-2">
                <label className="text-xs font-black text-gray-400 mr-1">رابط الشعار (Logo URL)</label>
                <Input value={newStore.logoUrl} onChange={(e) => setNewStore({...newStore, logoUrl: e.target.value})} placeholder="https://..." className="h-12 rounded-xl bg-gray-50 border-none font-bold text-left" dir="ltr" />
              </div>
              <Button type="submit" disabled={loading} className="col-span-full h-12 rounded-xl bg-primary font-black mt-2">
                {loading ? <Loader2 className="animate-spin h-5 w-5" /> : "إضافة المتجر فوراً"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-none shadow-sm rounded-[25px] bg-white overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-gray-50/50">
              <TableRow className="border-b border-gray-50">
                <TableHead className="px-6 py-4 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest">المتجر</TableHead>
                <TableHead className="px-6 py-4 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest">الموقع</TableHead>
                <TableHead className="px-6 py-4 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest">التصنيف</TableHead>
                <TableHead className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">التحكم</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={4} className="h-32 text-center"><Loader2 className="animate-spin h-6 w-6 mx-auto text-primary" /></TableCell></TableRow>
              ) : stores?.map((store: any) => (
                <TableRow key={store.id} className="hover:bg-gray-50/50 transition-colors border-b border-gray-50">
                  <TableCell className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden">
                        {store.logoUrl ? <img src={store.logoUrl} alt="" className="object-cover h-full w-full" /> : <ImageIcon className="h-5 w-5 text-gray-300" />}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-black text-sm text-gray-900">{store.name}</span>
                        <div className="flex items-center gap-1 text-[10px] text-amber-500 font-black">
                          <Star className="h-3 w-3 fill-amber-500" /> {store.averageRating}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-gray-600">
                      <MapPin className="h-3.5 w-3.5 text-primary" /> {store.cityName}
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-lg text-[10px] font-black">{store.category}</span>
                  </TableCell>
                  <TableCell className="px-6 py-4 text-left">
                     <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-50 rounded-xl" onClick={() => deleteDoc(doc(db, "stores", store.id))}>
                        <Trash2 className="h-4 w-4" />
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