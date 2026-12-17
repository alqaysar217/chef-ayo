
"use client"

import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, where, orderBy, limit } from "firebase/firestore"
import { 
  TrendingUp, ShoppingBag, Utensils, Star, 
  ArrowUpRight, Grid, Package, Clock, 
  BarChart3, LayoutDashboard, MoreHorizontal
} from "lucide-react"
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area
} from "recharts"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useMemo } from "react"

const CHART_DATA = [
  { name: "السبت", sales: 15 },
  { name: "الأحد", sales: 22 },
  { name: "الاثنين", sales: 18 },
  { name: "الثلاثاء", sales: 31 },
  { name: "الأربعاء", sales: 25 },
  { name: "الخميس", sales: 42 },
  { name: "الجمعة", sales: 55 },
]

export default function AdminDashboard() {
  const db = useFirestore()

  // استعلامات البيانات الحقيقية من المجموعات الجديدة
  const productsQuery = useMemoFirebase(() => db ? collection(db, "products") : null, [db])
  const categoriesQuery = useMemoFirebase(() => db ? collection(db, "categories") : null, [db])
  const reviewsQuery = useMemoFirebase(() => db ? collection(db, "reviews") : null, [db])

  const { data: products } = useCollection(productsQuery)
  const { data: categories } = useCollection(categoriesQuery)
  const { data: reviews } = useCollection(reviewsQuery)

  return (
    <div className="space-y-10" dir="rtl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">نظرة عامة على بوتيك شيف آية</h1>
          <p className="text-gray-400 text-sm font-bold mt-2">أهلاً بكِ مجدداً، إليكِ ملخص نشاط المنيو والمبيعات اليوم</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="border-none shadow-sm rounded-[32px] bg-white overflow-hidden transition-all hover:shadow-md">
          <CardContent className="p-8 space-y-6">
            <div className="flex justify-between items-start">
              <div className="h-14 w-14 rounded-[20px] bg-primary/5 flex items-center justify-center text-primary">
                <Utensils className="h-7 w-7" />
              </div>
              <Badge className="bg-green-100 text-green-600 border-none font-black rounded-full px-3 py-1 text-[10px]">
                {products?.length || 0} صنف
              </Badge>
            </div>
            <div>
              <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">إجمالي المنتجات</p>
              <h3 className="text-3xl font-black text-gray-900 mt-1">{products?.length || 0}</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm rounded-[32px] bg-white overflow-hidden transition-all hover:shadow-md">
          <CardContent className="p-8 space-y-6">
            <div className="flex justify-between items-start">
              <div className="h-14 w-14 rounded-[20px] bg-amber-50 flex items-center justify-center text-amber-600">
                <Grid className="h-7 w-7" />
              </div>
              <Badge className="bg-amber-100 text-amber-600 border-none font-black rounded-full px-3 py-1 text-[10px]">
                {categories?.length || 0} أقسام
              </Badge>
            </div>
            <div>
              <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">أقسام المنيو</p>
              <h3 className="text-3xl font-black text-gray-900 mt-1">{categories?.length || 0}</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm rounded-[32px] bg-white overflow-hidden transition-all hover:shadow-md">
          <CardContent className="p-8 space-y-6">
            <div className="flex justify-between items-start">
              <div className="h-14 w-14 rounded-[20px] bg-rose-50 flex items-center justify-center text-rose-600">
                <Star className="h-7 w-7" />
              </div>
              <Badge className="bg-rose-100 text-rose-600 border-none font-black rounded-full px-3 py-1 text-[10px]">
                {reviews?.length || 0} رأي
              </Badge>
            </div>
            <div>
              <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">آراء العملاء</p>
              <h3 className="text-3xl font-black text-gray-900 mt-1">{reviews?.length || 0}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-none shadow-sm rounded-[32px] bg-white p-8">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-lg font-black flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" /> نشاط الطلبات الأسبوعي
            </h3>
            <div className="flex gap-2">
              <Badge variant="outline" className="rounded-full font-bold">آخر ٧ أيام</Badge>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={CHART_DATA}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D77C99" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#D77C99" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F1F1" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fontWeight: 'bold', fill: '#94a3b8' }} 
                  dy={15}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fontWeight: 'bold', fill: '#94a3b8' }} 
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', direction: 'rtl' }}
                  labelStyle={{ fontWeight: '900', color: '#D77C99', marginBottom: '5px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="sales" 
                  stroke="#D77C99" 
                  strokeWidth={4} 
                  fillOpacity={1} 
                  fill="url(#colorSales)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="border-none shadow-sm rounded-[32px] bg-white p-8">
          <h3 className="text-lg font-black mb-8 flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" /> آخر التحديثات
          </h3>
          <div className="space-y-6">
            <div className="flex gap-4 p-4 rounded-[20px] bg-gray-50 border border-gray-100 group hover:border-primary/20 transition-all cursor-pointer">
              <div className="h-10 w-10 rounded-[12px] bg-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 transition-transform">
                <Package className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-black text-gray-900">تم إضافة "دونات ملونة" بنجاح</p>
                <p className="text-[10px] text-gray-400 font-bold mt-1">منذ ١٠ دقائق</p>
              </div>
            </div>
            <div className="flex gap-4 p-4 rounded-[20px] bg-gray-50 border border-gray-100 group hover:border-primary/20 transition-all cursor-pointer">
              <div className="h-10 w-10 rounded-[12px] bg-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 transition-transform">
                <Star className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-xs font-black text-gray-900">رأي جديد من عميلة سعيدة</p>
                <p className="text-[10px] text-gray-400 font-bold mt-1">منذ ساعة</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
