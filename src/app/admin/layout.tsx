"use client"

import { ReactNode, useState, useEffect } from "react"
import { AdminSidebar } from "@/components/admin/sidebar"
import { AdminTopBar } from "@/components/admin/top-bar"
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase"
import { useRouter, usePathname } from "next/navigation"
import { doc } from "firebase/firestore"
import { Loader2 } from "lucide-react"

export default function AdminLayout({ children }: { children: ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const { user, isUserLoading } = useUser()
  const db = useFirestore()
  const router = useRouter()
  const pathname = usePathname()

  const adminRef = useMemoFirebase(() => {
    if (!db || !user) return null
    return doc(db, "admins", user.uid)
  }, [db, user])

  const { data: adminData, isLoading: isAdminLoading } = useDoc(adminRef)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted && !isUserLoading && !isAdminLoading) {
      if (pathname === "/admin/login") return
      
      if (!user) {
        router.replace("/admin/login")
      } else if (!adminData || adminData.role === "none") {
        // إذا كان المستخدم مسجل دخول ولكن ليس أدمن
        router.replace("/")
      }
    }
  }, [user, isUserLoading, adminData, isAdminLoading, mounted, pathname, router])

  if (!mounted || isUserLoading || (pathname !== "/admin/login" && isAdminLoading)) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="font-bold text-gray-400">جاري التحقق من الصلاحيات...</p>
        </div>
      </div>
    )
  }

  if (pathname === "/admin/login") return <>{children}</>

  return (
    <div className="flex h-screen w-full bg-[#F8FAFB] overflow-hidden" dir="rtl">
      {/* Sidebar Overlay for Mobile */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[100] lg:hidden backdrop-blur-sm animate-in fade-in duration-300"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <AdminSidebar 
        isCollapsed={isCollapsed} 
        setIsCollapsed={setIsCollapsed}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <AdminTopBar 
          toggleMobile={() => setIsMobileOpen(!isMobileOpen)} 
          toggleDesktop={() => setIsCollapsed(!isCollapsed)}
          adminName={adminData?.name || "المسؤول"}
        />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-10">
          <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
