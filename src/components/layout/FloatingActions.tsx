'use client';

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * مكون الأزرار العائمة للتواصل السريع والذكاء الاصطناعي
 */
export function FloatingActions() {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const whatsappNumber = '9647767060752';

  useEffect(() => {
    setMounted(true);
  }, []);

  // إخفاء الأزرار في صفحة المساعد الذكي وصفحات الإدارة
  const isChatPage = pathname === '/ai-assistant';
  const isAdminPage = pathname?.startsWith('/admin');
  
  // ننتظر التحميل على المتصفح لمنع أخطاء الـ Hydration
  if (!mounted || isChatPage || isAdminPage) return null;

  const handleWhatsApp = () => {
    window.open(`https://wa.me/${whatsappNumber}`, '_blank');
  };

  const handleAI = () => {
    router.push('/ai-assistant');
  };

  return (
    <div className="fixed bottom-[100px] z-[55] w-full max-w-[450px] left-1/2 -translate-x-1/2 pointer-events-none">
      {/* حاوية الأزرار - تظل في جهة اليمين */}
      <div className="flex flex-col gap-3 items-end px-5 pointer-events-auto animate-in slide-in-from-right-10 duration-700">
        {/* زر المساعد الذكي */}
        <Button
          onClick={handleAI}
          className="w-12 h-12 rounded-full bg-white text-primary shadow-2xl border border-primary/20 hover:bg-primary/5 active:scale-90 transition-all flex items-center justify-center p-0 group relative overflow-hidden"
          aria-label="AI Assistant"
        >
          <img 
            src="/ai-chat.gif" 
            alt="AI Assistant" 
            className="w-[80%] h-[80%] object-contain"
          />
        </Button>

        {/* زر الواتساب */}
        <Button
          onClick={handleWhatsApp}
          className="w-12 h-12 rounded-full bg-[#25D366] text-white shadow-2xl hover:bg-[#20ba5a] active:scale-90 transition-all flex items-center justify-center p-0"
          aria-label="Contact on WhatsApp"
        >
          <MessageCircle className="w-6 h-6" />
        </Button>
      </div>

      {/* توقيع المطور - في المنتصف */}
      <div className="w-full text-center mt-4 opacity-30 select-none pointer-events-auto">
        <a 
          href="https://www.instagram.com/mahmoud_codes/" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.3em] hover:text-primary transition-colors"
        >
          تطوير م. محمود حساني
        </a>
      </div>
    </div>
  );
}
