
"use client"

import { useState } from "react"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, orderBy, doc, setDoc, serverTimestamp, deleteDoc } from "firebase/firestore"
import { Utensils, Plus, Edit3, Trash2, Loader2, Image as ImageIcon, Star, Tag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { setDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates"

export default function AdminProductsPage() {
  const db = useFirestore()
  const { toast } = useToast()
  const [isAdding, setIsAdding] = useState(false)
  const [loading, setLoading] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    name_ar: "",
    name_en: "",
    description_ar: "",
    description_en: "",
    price: 0,
    priceOnRequest: false,
    categoryId: "",
    image: "",
    available: true,
    featured: false
  })

  // جلب الأقسام للاختيار
  const categoriesQuery = useMemoFirebase(() => db ? query(collection(db, "categories"), orderBy("order", "asc")) : null, [db])
  const { data: categories } = useCollection(categoriesQuery)

  // جلب المنتجات
  const productsQuery = useMemoFirebase(() => db ? query(collection(db, "products"), orderBy("createdAt", "desc")) : null, [db])
  const { data: products, isLoading } = useCollection(productsQuery)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!db) return
    setLoading(true)
    
    const id = editId || `prod_${Date.now()}`
    const productRef = doc(db, "products", id)
    
    setDocumentNonBlocking(productRef, {
      ...formData,
      id,
      updatedAt: serverTimestamp(),
      createdAt: editId ? undefined : serverTimestamp()
    }, { merge: true })

    toast({ title: editId ? "تم التعديل" : "تمت الإضافة", description: "تم تحديث المنيو بنجاح" })
    setIsAdding(false)
    setEditId(null)
    setFormData({ name_ar: "", name_en: "", description_ar: "", description_en: "", price: 0, priceOnRequest: false, categoryId: "", image: "", available: true, featured: false })
    setLoading(false)
  }

  const handleEdit = (product: any) => {
    setEditId(product.id)
    setFormData({
      name_ar: product.name_ar,
      name_en: product.name_en,
      description_ar: product.description_ar || "",
      description_en: product.description_en || "",
      price: product.price || 0,
      priceOnRequest: product.priceOnRequest || false,
      categoryId: product.categoryId || "",
      image: product.image || "",
      available: product.available ?? true,
      featured: product.featured || false
    })
    setIsAdding(true)
  }

  const handleDelete = (id: string) => {
    if (!db) return
    const productRef = doc(db, "products", id)
    deleteDocumentNonBlocking(productRef)
    toast({ title: "تم الحذف", description: "تمت إزالة الطبق من المنيو" })
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 leading-tight">إدارة أطباق المنيو</h1>
          <p className="text-gray-400 text-sm font-bold mt-1">تحديث المنتجات، الأسعار، والصور</p>
        </div>
        
        <Dialog open={isAdding} onOpenChange={(val) => { setIsAdding(val); if(!val) setEditId(null); }}>
          <DialogTrigger asChild>
            <Button className="rounded-[20px] bg-primary hover:bg-primary/90 font-black gap-2 h-14 px-8 shadow-lg shadow-primary/20">
              <Plus className="h-5 w-5" /> إضافة طبق جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-[32px] border-none max-w-2xl overflow-y-auto max-h-[90vh] p-8" dir="rtl">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-right font-black text-xl flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <Utensils className="h-5 w-5" />
                </div>
                {editId ? "تعديل الطبق" : "إضافة طبق جديد للمنيو"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 text-right">
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 pr-2">اسم الطبق (عربي)</label>
                <Input value={formData.name_ar} onChange={(e) => setFormData({...formData, name_ar: e.target.value})} placeholder="مثال: دونات ملونة" className="h-14 rounded-2xl bg-gray-50 border-none font-bold" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 pr-2">Product Name (English)</label>
                <Input value={formData.name_en} onChange={(e) => setFormData({...formData, name_en: e.target.value})} placeholder="e.g. Colorful Donuts" className="h-14 rounded-2xl bg-gray-50 border-none font-bold text-left" dir="ltr" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 pr-2">القسم</label>
                <Select onValueChange={(val) => setFormData({...formData, categoryId: val})} value={formData.categoryId}>
                  <SelectTrigger className="h-14 rounded-2xl bg-gray-50 border-none font-bold">
                    <SelectValue placeholder="اختر القسم" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-xl">
                    {categories?.map((cat: any) => (
                      <SelectItem key={cat.id} value={cat.id} className="font-bold">{cat.name_ar}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 pr-2">السعر (د.ع)</label>
                <Input type="number" value={formData.price} onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value)})} className="h-14 rounded-2xl bg-gray-50 border-none font-bold" />
              </div>
              <div className="col-span-full space-y-2">
                <label className="text-xs font-black text-gray-400 pr-2">وصف الطبق (عربي)</label>
                <Textarea value={formData.description_ar} onChange={(e) => setFormData({...formData, description_ar: e.target.value})} className="rounded-2xl bg-gray-50 border-none font-bold" />
              </div>
              <div className="col-span-full space-y-2">
                <label className="text-xs font-black text-gray-400 pr-2">رابط صورة الطبق</label>
                <Input value={formData.image} onChange={(e) => setFormData({...formData, image: e.target.value})} placeholder="https://..." className="h-14 rounded-2xl bg-gray-50 border-none font-bold text-left" dir="ltr" />
              </div>
              <div className="flex items-center gap-4 pt-4">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-xs text-gray-600">
                  <input type="checkbox" checked={formData.featured} onChange={(e) => setFormData({...formData, featured: e.target.checked})} className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
                  تمييز كأفضل طبق
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-bold text-xs text-gray-600">
                  <input type="checkbox" checked={formData.available} onChange={(e) => setFormData({...formData, available: e.target.checked})} className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
                  متاح للطلب
                </label>
              </div>
              <Button type="submit" disabled={loading} className="col-span-full h-16 rounded-2xl bg-primary font-black mt-4 shadow-xl shadow-primary/20">
                {loading ? <Loader2 className="animate-spin h-6 w-6" /> : (editId ? "حفظ التعديلات" : "إضافة الطبق للنظام")}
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
                <TableHead className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">المنتج</TableHead>
                <TableHead className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">القسم</TableHead>
                <TableHead className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">السعر</TableHead>
                <TableHead className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">الحالة</TableHead>
                <TableHead className="px-8 py-5 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={5} className="h-40 text-center"><Loader2 className="animate-spin h-8 w-8 mx-auto text-primary" /></TableCell></TableRow>
              ) : products?.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="h-40 text-center font-bold text-gray-400">لا توجد منتجات مسجلة حالياً</TableCell></TableRow>
              ) : products?.map((prod: any) => {
                const category = categories?.find(c => c.id === prod.categoryId)
                return (
                  <TableRow key={prod.id} className="hover:bg-gray-50/50 transition-colors border-b border-gray-50">
                    <TableCell className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-2xl bg-gray-100 flex items-center justify-center overflow-hidden border border-gray-50">
                          {prod.image ? <img src={prod.image} alt="" className="object-cover h-full w-full" /> : <ImageIcon className="h-6 w-6 text-gray-300" />}
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="font-black text-[15px] text-gray-900">{prod.name_ar}</span>
                          {prod.featured && <Badge className="bg-amber-100 text-amber-600 border-none px-2 py-0.5 w-fit text-[8px] font-black">أفضل طبق</Badge>}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-8 py-5">
                      <div className="flex items-center gap-2 text-sm font-bold text-gray-600">
                        <Tag className="h-4 w-4 text-primary" /> {category?.name_ar || "غير مصنف"}
                      </div>
                    </TableCell>
                    <TableCell className="px-8 py-5 font-black text-primary">{prod.price} <small className="text-[10px]">د.ع</small></TableCell>
                    <TableCell className="px-8 py-5">
                      <Badge className={cn("text-[9px] font-black border-none", prod.available ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600")}>
                        {prod.available ? 'متاح' : 'غير متوفر'}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-8 py-5 text-left">
                       <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" className="text-primary hover:bg-primary/5 rounded-xl h-10 w-10" onClick={() => handleEdit(prod)}>
                             <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-rose-500 hover:bg-rose-50 rounded-xl h-10 w-10" onClick={() => handleDelete(prod.id)}>
                             <Trash2 className="h-4 w-4" />
                          </Button>
                       </div>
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
