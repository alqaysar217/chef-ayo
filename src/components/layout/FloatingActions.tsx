'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * مكون الأزرار العائمة للتواصل السريع والذكاء الاصطناعي
 * تم تحسينه ليظهر فوراً دون تأخير عند التحديث
 */
export function FloatingActions() {
  const pathname = usePathname();
  const router = useRouter();
  const whatsappNumber = '9647767060752';

  // إخفاء الأزرار في صفحة المساعد الذكي وصفحات الإدارة
  const isChatPage = pathname === '/ai-assistant';
  const isAdminPage = pathname?.startsWith('/admin');
  
  if (isChatPage || isAdminPage) return null;

  const handleWhatsApp = () => {
    window.open(`https://wa.me/${whatsappNumber}`, '_blank');
  };

  const handleAI = () => {
    router.push('/ai-assistant');
  };

  return (
    <div className="fixed bottom-[82px] z-[55] w-full max-w-[450px] left-1/2 -translate-x-1/2 pointer-events-none">
      {/* حاوية الأزرار - تظهر فوراً مع الأنيميشن البسيط */}
      <div className="flex flex-col gap-2.5 items-end px-5 pointer-events-auto animate-in fade-in slide-in-from-right-5 duration-500">
        {/* زر المساعد الذكي */}
        <Button
          onClick={handleAI}
          className="w-11 h-11 rounded-full bg-white text-primary shadow-2xl border border-primary/20 hover:bg-primary/5 active:scale-90 transition-all flex items-center justify-center p-0 group relative overflow-hidden"
          aria-label="AI Assistant"
        >
          <img 
            src="/ai-chat.gif" 
            alt="AI Assistant" 
            className="w-[75%] h-[75%] object-contain"
          />
        </Button>

        {/* زر الواتساب */}
        <Button
          onClick={handleWhatsApp}
          className="w-11 h-11 rounded-full bg-[#25D366] text-white shadow-2xl hover:bg-[#20ba5a] active:scale-90 transition-all flex items-center justify-center p-0"
          aria-label="Contact on WhatsApp"
        >
          <MessageCircle className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}
