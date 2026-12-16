
"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

/**
 * Search Redirect Page
 * Redirects users to the Menu page search engine to consolidate search functionality.
 */
export default function SearchPage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to menu page and trigger search focus
    router.replace("/menu?focus=true")
  }, [router])

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  )
}
