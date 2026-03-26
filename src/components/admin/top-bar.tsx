"use client"

import { Bell, Search, User, Menu, Circle, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/firebase"
import { signOut } from "firebase/auth"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

interface TopBarProps {
  toggleMobile: () => void
  toggleDesktop: () => void
  adminName: string
}

export function AdminTopBar({ toggleMobile, toggleDesktop, adminName }: TopBarProps) {
  const auth = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    await signOut(auth)
    router.push("/admin/login")
  }

  return (
    <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 md:px-10 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleMobile}
          className="lg:hidden rounded-xl bg-gray-50 h-10 w-10"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleDesktop}
          className="hidden lg:flex rounded-xl bg-gray-50 h-10 w-10 transition-all active:scale-90"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="flex items-center gap-2 px-4 py-2 bg-green-50 rounded-full border border-green-100 hidden sm:flex">
          <Circle className="h-2 w-2 fill-green-500 text-green-500" />
          <span className="text-[10px] font-black text-green-600">النظام متصل</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3 border-l border-gray-100 pl-6">
          <div className="text-left hidden sm:block">
            <p className="text-xs font-black text-gray-900 leading-none">{adminName}</p>
            <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-tight">مسؤول النظام</p>
          </div>
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shadow-inner">
            <User className="h-5 w-5" />
          </div>
        </div>

        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleLogout}
          className="rounded-xl text-rose-500 hover:bg-rose-50 h-10 w-10"
        >
          <LogOut className="h-5 w-5" />
        </Button>
      </div>
    </header>
  )
}
