
"use client"

import { useState } from "react"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, orderBy, doc, deleteDoc, setDoc, serverTimestamp } from "firebase/firestore"
import { Grid, Plus, Edit3, Trash2, Loader2, Image as ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useToast } from "@/hooks/use-toast"
import { setDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates"

export default function AdminCategoriesPage() {
  const db = useFirestore()
  const { toast } = useToast()
  const [isAdding, setIsAdding] = useState(false)
  const [loading, setLoading] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    name_ar: "",
    name_en: "",
    slug: "",
    icon: "",
    order: 0,
    active: true
  })

  const categoriesQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "categories"), orderBy("order", "asc"))
  }, [db])

  const { data: categories, isLoading } = useCollection(categoriesQuery)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!db) return
    setLoading(true)
    
    const id = editId || `cat_${Date.now()}`
    const categoryRef = doc(db, "categories", id)
    
    setDocumentNonBlocking(categoryRef, {
      ...formData,
      id,
      updatedAt: serverTimestamp()
    }, { merge: true })

    toast({ title: editId ? "تم التعديل" : "تمت الإضافة", description: "تم تحديث قائمة الأقسام بنجاح" })
    setIsAdding(false)
    setEditId(null)
    setFormData({ name_ar: "", name_en: "", slug: "", icon: "", order: 0, active: true })
    setLoading(false)
  }

  const handleEdit = (category: any) => {
    setEditId(category.id)
    setFormData({
      name_ar: category.name_ar,
      name_en: category.name_en,
      slug: category.slug,
      icon: category.icon || "",
      order: category.order || 0,
      active: category.active ?? true
    })
    setIsAdding(true)
  }

  const handleDelete = (id: string) => {
    if (!db) return
    const categoryRef = doc(db, "categories", id)
    deleteDocumentNonBlocking(categoryRef)
    toast({ title: "تم الحذف", description: "تمت إزالة القسم من المنيو" })
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 leading-tight">إدارة أقسام المنيو</h1>
          <p className="text-gray-400 text-sm font-bold mt-1">تنظيم الوجبات والحلويات حسب التصنيفات</p>
        </div>
        
        <Dialog open={isAdding} onOpenChange={(val) => { setIsAdding(val); if(!val) { setEditId(null); setFormData({ name_ar: "", name_en: "", slug: "", icon: "", order: 0, active: true }); } }}>
          <DialogTrigger asChild>
            <Button className="rounded-[20px] bg-primary hover:bg-primary/90 font-black gap-2 h-14 px-8 shadow-lg shadow-primary/20">
              <Plus className="h-5 w-5" /> إضافة قسم جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-[32px] border-none p-8" dir="rtl">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-right font-black text-xl flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <Grid className="h-5 w-5" />
                </div>
                {editId ? "تعديل القسم" : "إضافة قسم جديد"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-5 text-right">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 pr-2">الاسم (عربي)</label>
                  <Input value={formData.name_ar} onChange={(e) => setFormData({...formData, name_ar: e.target.value})} placeholder="مثال: الحلويات" className="h-14 rounded-2xl bg-gray-50 border-none font-bold" required />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 pr-2">Name (English)</label>
                  <Input value={formData.name_en} onChange={(e) => setFormData({...formData, name_en: e.target.value})} placeholder="e.g. Desserts" className="h-14 rounded-2xl bg-gray-50 border-none font-bold text-left" dir="ltr" required />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 pr-2">المعرف الفريد (Slug)</label>
                <Input value={formData.slug} onChange={(e) => setFormData({...formData, slug: e.target.value})} placeholder="desserts" className="h-14 rounded-2xl bg-gray-50 border-none font-bold text-left" dir="ltr" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 pr-2">الترتيب</label>
                  <Input type="number" value={formData.order} onChange={(e) => setFormData({...formData, order: parseInt(e.target.value)})} className="h-14 rounded-2xl bg-gray-50 border-none font-bold text-center" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 pr-2">رابط الأيقونة (اختياري)</label>
                  <Input value={formData.icon} onChange={(e) => setFormData({...formData, icon: e.target.value})} placeholder="https://..." className="h-14 rounded-2xl bg-gray-50 border-none font-bold text-left" dir="ltr" />
                </div>
              </div>
              <Button type="submit" disabled={loading} className="w-full h-16 rounded-2xl bg-primary font-black mt-4 shadow-xl shadow-primary/20">
                {loading ? <Loader2 className="animate-spin h-6 w-6" /> : (editId ? "حفظ التعديلات" : "إضافة القسم للنظام")}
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
                <TableHead className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">القسم</TableHead>
                <TableHead className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">المعرف (Slug)</TableHead>
                <TableHead className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">الترتيب</TableHead>
                <TableHead className="px-8 py-5 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={4} className="h-40 text-center"><Loader2 className="animate-spin h-8 w-8 mx-auto text-primary" /></TableCell></TableRow>
              ) : categories?.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="h-40 text-center font-bold text-gray-400">لا توجد أقسام مسجلة حالياً</TableCell></TableRow>
              ) : categories?.map((cat: any) => (
                <TableRow key={cat.id} className="hover:bg-gray-50/50 transition-colors border-b border-gray-50">
                  <TableCell className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary">
                        {cat.icon ? <img src={cat.icon} className="h-6 w-6 object-contain" /> : <Grid className="h-5 w-5" />}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-black text-sm text-gray-900">{cat.name_ar}</span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase">{cat.name_en}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-8 py-5 font-bold text-xs text-gray-500">
                    <code className="bg-gray-100 px-2 py-1 rounded-md">{cat.slug}</code>
                  </TableCell>
                  <TableCell className="px-8 py-5 font-black text-primary">{cat.order}</TableCell>
                  <TableCell className="px-8 py-5 text-left">
                     <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="icon" className="text-primary hover:bg-primary/5 rounded-xl h-10 w-10" onClick={() => handleEdit(cat)}>
                           <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-rose-500 hover:bg-rose-50 rounded-xl h-10 w-10" onClick={() => handleDelete(cat.id)}>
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
