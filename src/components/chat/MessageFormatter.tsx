'use client';

import React from 'react';
import { Truck, MessageCircle, Instagram, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { cleanAIResponse, applyStrictEmojiRule } from './messageTextUtils';

interface MessageFormatterProps {
  text: string;
  isAI?: boolean;
}

/**
 * مكوّن عرض وتنسيق ردود المساعد الذكي بشكل بسيط ونظيف.
 * يتميز النص المساعد باللون البني المعتمد (foreground) مع إبراز الشعار والأسعار بالخط العريض.
 */
export const MessageFormatter: React.FC<MessageFormatterProps> = ({ text, isAI = true }) => {
  if (!isAI) return <p className="whitespace-pre-wrap text-white text-right break-words leading-relaxed font-bold">{text}</p>;

  const cleaned = cleanAIResponse(text);
  const finalOutput = applyStrictEmojiRule(cleaned);
  
  // تقسيم النص إلى فقرات
  const paragraphs = finalOutput.split(/\n\n+/);

  return (
    <div className="space-y-3 w-full text-right" dir="rtl">
      {paragraphs.map((p, idx) => (
        <section key={idx} className="animate-in fade-in duration-300">
          {renderBlock(p)}
        </section>
      ))}
    </div>
  );
};

function renderBlock(block: string) {
  // 1. الكشف عن روابط التواصل وتحويلها لأزرار بسيطة
  if (block.includes('http')) {
    const isWhatsapp = block.includes('wa.me') || block.includes('whatsapp.com');
    const isInstagram = block.includes('instagram.com');

    if (isWhatsapp || isInstagram) {
      // تحسين Regex لاكتشاف الرابط بدقة واستبعاد علامات الترقيم أو الأقواس اللاحقة
      const urlMatch = block.match(/https?:\/\/[^\s)]+/);
      let url = urlMatch ? urlMatch[0] : '#';
      
      // إزالة أي نقطة أو فاصلة في نهاية الرابط إذا وجدت
      url = url.replace(/[.,!?;:]+$/, '');

      return (
        <a 
          href={url} 
          target="_blank" 
          rel="noopener noreferrer"
          className={cn(
            "flex items-center justify-between p-3 rounded-md border border-border transition-all active:scale-[0.98] mt-1 shadow-sm bg-secondary/5",
            "text-[#403332] hover:bg-secondary/10"
          )}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {isWhatsapp ? <MessageCircle className="w-4 h-4 shrink-0" /> : <Instagram className="w-4 h-4 shrink-0" />}
            <span className="text-[11px] font-black truncate">
              {isWhatsapp ? 'تواصل واتساب للطلب' : 'تابعينا على إنستغرام'}
            </span>
          </div>
          <ExternalLink className="w-3.5 h-3.5 opacity-40 shrink-0" />
        </a>
      );
    }
  }

  // 2. الكشف عن معلومات التوصيل وديالى
  if (/(ديالى|توصيل|محافظة)/gi.test(block)) {
    return (
      <div className="flex items-start gap-2 py-1 font-bold text-[#403332]">
        <Truck className="w-4 h-4 shrink-0 mt-0.5 opacity-60" />
        <p className="text-[12px] leading-relaxed">
          {formatTextHighlights(block)}
        </p>
      </div>
    );
  }

  // 3. النص العادي مع إبراز الشعار والأسعار داخله بالخط العريض فقط
  return (
    <p className="text-[12px] font-medium leading-relaxed break-words text-[#403332]">
      {formatTextHighlights(block)}
    </p>
  );
}

/**
 * تمييز الشعار والأسعار بالخط العريض فقط دون تغيير اللون
 */
function formatTextHighlights(text: string) {
  const highlightPattern = /(كل مشكلة والها اكله تحلها|كل مشكلة ولها حل أفضل|(\d+,?\d*)\s+د\.ع|حسب الطلب)/gi;
  const parts = text.split(highlightPattern);
  
  return parts.map((part, i) => {
    if (!part) return null;
    if (highlightPattern.test(part)) {
      return <span key={i} className="font-black">{part}</span>;
    }
    return part;
  });
}
