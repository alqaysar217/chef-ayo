"use client"

import { Sparkles } from "lucide-react"

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-6 text-center">
      <div className="h-20 w-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-6">
        <Sparkles className="h-10 w-10 text-primary" />
      </div>
      <h1 className="text-4xl font-black tracking-tight mb-2">مساحة عمل جديدة</h1>
      <p className="text-muted-foreground max-w-[400px] leading-relaxed">
        تم تنظيف المشروع بنجاح. أنا جاهز الآن للبدء في بناء تطبيقك الجديد من الصفر بناءً على تعليماتك القادمة.
      </p>
    </div>
  )
}