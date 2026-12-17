"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

/**
 * Search Redirect Page
 * Redirects users to the Menu page search engine to consolidate search functionality for Chef Ayo.
 */
export default function SearchPage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to menu page and trigger search focus
    router.replace("/menu?focus=true")
  }, [router])

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-[10px] font-black text-primary uppercase tracking-widest animate-pulse">جاري تحضير البحث...</p>
      </div>
    </div>
  )
}
