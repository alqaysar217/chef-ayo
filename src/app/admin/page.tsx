"use client"

import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, where, orderBy, limit } from "firebase/firestore"
import { 
  TrendingUp, ShoppingBag, Truck, Wallet, 
  ArrowUpRight, ArrowDownRight, Package, Clock, 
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
  { name: "السبت", sales: 4500 },
  { name: "الأحد", sales: 5200 },
  { name: "الاثنين", sales: 4800 },
  { name: "الثلاثاء", sales: 6100 },
  { name: "الأربعاء", sales: 5500 },
  { name: "الخميس", sales: 7200 },
  { name: "الجمعة", sales: 8500 },
]

export default function AdminDashboard() {
  const db = useFirestore()

  // استعلام الطلبات النشطة
  const activeOrdersQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "orders"), where("status", "not-in", ["delivered", "cancelled"]))
  }, [db])

  // استعلام المبيعات (الطلبات المسلمة)
  const deliveredOrdersQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "orders"), where("status", "==", "delivered"))
  }, [db])

  // استعلام المناديب المتصلين
  const onlineDriversQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "users"), where("type", "==", "driver"), where("isOnline", "==", true))
  }, [db])

  const { data: activeOrders } = useCollection(activeOrdersQuery)
  const { data: deliveredOrders } = useCollection(deliveredOrdersQuery)
  const { data: onlineDrivers } = useCollection(onlineDriversQuery)

  const stats = useMemo(() => {
    const totalSales = deliveredOrders?.reduce((acc, order) => acc + (order.totalAmount || 0), 0) || 0
    return {
      totalSales: totalSales.toLocaleString(),
      activeOrdersCount: activeOrders?.length || 0,
      onlineDriversCount: onlineDrivers?.length || 0,
    }
  }, [activeOrders, deliveredOrders, onlineDrivers])

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">نظرة عامة على النظام</h1>
          <p className="text-gray-400 text-sm font-bold mt-2">أهلاً بك مجدداً، إليك ملخص نشاط تطبيق أبشر اليوم</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="admin-card">
          <CardContent className="p-8 space-y-6">
            <div className="flex justify-between items-start">
              <div className="h-14 w-14 rounded-[20px] bg-primary/5 flex items-center justify-center text-primary">
                <Wallet className="h-7 w-7" />
              </div>
              <Badge className="bg-green-100 text-green-600 border-none font-black rounded-full px-3 py-1 text-[10px]">
                +12.5% <ArrowUpRight className="h-3 w-3 mr-1" />
              </Badge>
            </div>
            <div>
              <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">إجمالي المبيعات</p>
              <h3 className="text-3xl font-black text-gray-900 mt-1">{stats.totalSales} <small className="text-sm">ريال</small></h3>
            </div>
          </CardContent>
        </Card>

        <Card className="admin-card">
          <CardContent className="p-8 space-y-6">
            <div className="flex justify-between items-start">
              <div className="h-14 w-14 rounded-[20px] bg-amber-50 flex items-center justify-center text-amber-600">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <Badge className="bg-amber-100 text-amber-600 border-none font-black rounded-full px-3 py-1 text-[10px]">
                {stats.activeOrdersCount} نشط
              </Badge>
            </div>
            <div>
              <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">الطلبات النشطة</p>
              <h3 className="text-3xl font-black text-gray-900 mt-1">{stats.activeOrdersCount}</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="admin-card">
          <CardContent className="p-8 space-y-6">
            <div className="flex justify-between items-start">
              <div className="h-14 w-14 rounded-[20px] bg-blue-50 flex items-center justify-center text-blue-600">
                <Truck className="h-7 w-7" />
              </div>
              <Badge className="bg-blue-100 text-blue-600 border-none font-black rounded-full px-3 py-1 text-[10px]">
                {stats.onlineDriversCount} متصل
              </Badge>
            </div>
            <div>
              <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">المناديب النشطين</p>
              <h3 className="text-3xl font-black text-gray-900 mt-1">{stats.onlineDriversCount}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 admin-card p-8">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-lg font-black flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" /> نمو المبيعات الأسبوعي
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
                    <stop offset="5%" stopColor="#1414B8" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#1414B8" stopOpacity={0}/>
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
                  labelStyle={{ fontWeight: '900', color: '#1414B8', marginBottom: '5px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="sales" 
                  stroke="#1414B8" 
                  strokeWidth={4} 
                  fillOpacity={1} 
                  fill="url(#colorSales)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="admin-card p-8">
          <h3 className="text-lg font-black mb-8 flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" /> التنبيهات الأخيرة
          </h3>
          <div className="space-y-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-4 p-4 rounded-[20px] bg-gray-50 border border-gray-100 group hover:border-primary/20 transition-all cursor-pointer">
                <div className="h-10 w-10 rounded-[12px] bg-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 transition-transform">
                  <Package className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-black text-gray-900">طلب جديد برقم #992{i}</p>
                  <p className="text-[10px] text-gray-400 font-bold mt-1">منذ ٥ دقائق</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
