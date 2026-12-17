
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import Image from "next/image"
import { 
  LayoutDashboard, Users, Grid, Utensils, 
  Star, Wallet, ShoppingBag, Settings, LogOut
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/firebase"
import { signOut } from "firebase/auth"
import { useRouter } from "next/navigation"

interface SidebarProps {
  isCollapsed: boolean
  setIsCollapsed: (val: boolean) => void
  isMobileOpen: boolean
  setIsMobileOpen: (val: boolean) => void
}

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: "لوحة القيادة", href: "/admin" },
  { icon: Grid, label: "الأقسام", href: "/admin/categories" },
  { icon: Utensils, label: "المنتجات", href: "/admin/products" },
  { icon: ShoppingBag, label: "الطلبات", href: "/admin/orders" },
  { icon: Star, label: "آراء العملاء", href: "/admin/reviews" },
  { icon: Users, label: "المستخدمين", href: "/admin/users" },
  { icon: Settings, label: "الإعدادات", href: "/admin/settings" },
]

export function AdminSidebar({ isCollapsed, isMobileOpen, setIsMobileOpen }: SidebarProps) {
  const pathname = usePathname()
  const auth = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    await signOut(auth)
    router.push("/admin/login")
  }

  const sidebarClasses = cn(
    "fixed lg:relative inset-y-0 right-0 z-[110] bg-white border-l border-gray-100 flex flex-col transition-all duration-300 shadow-xl lg:shadow-none",
    isCollapsed ? "lg:w-[90px]" : "lg:w-[280px]",
    isMobileOpen ? "translate-x-0 w-[280px]" : "translate-x-full lg:translate-x-0"
  )

  return (
    <aside className={sidebarClasses}>
      {/* Brand Section */}
      <div className={cn(
        "h-24 flex items-center border-b border-gray-50 shrink-0",
        isCollapsed ? "justify-center px-0" : "px-8 justify-start"
      )}>
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-[16px] bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
            <ShoppingBag className="h-6 w-6 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col animate-in fade-in duration-500">
              <span className="font-black text-xl text-primary leading-none">شيف آية</span>
              <span className="text-[10px] font-bold text-gray-400 tracking-widest uppercase">Admin</span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-8 px-4 space-y-2">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link 
              key={item.href} 
              href={item.href}
              onClick={() => setIsMobileOpen(false)}
              className={cn(
                "flex items-center gap-4 p-4 rounded-[20px] transition-all duration-200 group",
                isActive 
                  ? "bg-primary text-white shadow-xl shadow-primary/20 scale-[1.02]" 
                  : "text-gray-500 hover:bg-gray-50 hover:text-primary",
                isCollapsed && "justify-center p-4"
              )}
            >
              <item.icon className={cn(
                "shrink-0 h-5 w-5",
                isActive ? "text-white" : "text-gray-400 group-hover:text-primary"
              )} />
              
              {!isCollapsed && (
                <span className="font-bold text-sm">
                  {item.label}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-6 border-t border-gray-50">
        <button 
          onClick={handleLogout}
          className={cn(
            "w-full flex items-center gap-4 p-4 rounded-[20px] text-rose-500 hover:bg-rose-50 transition-all",
            isCollapsed && "justify-center"
          )}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!isCollapsed && (
            <span className="font-bold text-sm">خروج</span>
          )}
        </button>
      </div>
    </aside>
  )
}
