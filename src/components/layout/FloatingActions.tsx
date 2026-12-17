'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { MessageCircle, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * مكون الأزرار العائمة للتواصل السريع والذكاء الاصطناعي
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
    <div className="fixed bottom-[100px] z-[55] w-full max-w-[450px] left-1/2 -translate-x-1/2 pointer-events-none">
      <div className="flex flex-col gap-3 items-end px-5 pointer-events-auto animate-in slide-in-from-right-10 duration-700">
        {/* زر المساعد الذكي */}
        <Button
          onClick={handleAI}
          className="w-12 h-12 rounded-full bg-white text-primary shadow-2xl border border-primary/20 hover:bg-primary/5 active:scale-90 transition-all flex items-center justify-center p-0 group relative"
          aria-label="AI Assistant"
        >
          <Bot className="w-6 h-6 group-hover:rotate-12 transition-transform duration-300 text-primary" />
          <span className="absolute -top-1 -left-1 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
          </span>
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
    </div>
  );
}
