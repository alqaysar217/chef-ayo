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
 * مكوّن عرض وتنسيق ردود المساعد الذكي.
 * تم تحسينه لضمان عدم ضياع النص المحيط بالروابط وتقديم الروابط كأزرار أنيقة.
 */
export const MessageFormatter: React.FC<MessageFormatterProps> = ({ text, isAI = true }) => {
  if (!isAI) return <p className="whitespace-pre-wrap text-white text-right break-words leading-relaxed font-bold">{text}</p>;

  const cleaned = cleanAIResponse(text);
  const finalOutput = applyStrictEmojiRule(cleaned);
  
  // تقسيم النص إلى فقرات
  const paragraphs = finalOutput.split(/\n\n+/);

  return (
    <div className="space-y-4 w-full text-right" dir="rtl">
      {paragraphs.map((p, idx) => (
        <section key={idx} className="animate-in fade-in duration-300">
          {renderBlock(p)}
        </section>
      ))}
    </div>
  );
};

function renderBlock(block: string) {
  const urlPattern = /(https?:\/\/[^\s)]+)/g;
  const hasUrl = urlPattern.test(block);

  if (hasUrl) {
    // نقسم النص إلى أجزاء (نص عادي وروابط)
    const parts = block.split(urlPattern);
    const urls = block.match(urlPattern) || [];

    return (
      <div className="space-y-3">
        {/* عرض النص بالكامل مع تمييز العبارات وبدون ضياع كلمات */}
        <p className="text-[12px] font-medium leading-relaxed break-words text-[#403332]">
          {parts.map((part, i) => {
            // إذا كان الجزء عبارة عن رابط، لا نعرضه نصياً لأنه سيظهر كزر
            if (urlPattern.test(part)) return null;
            return <React.Fragment key={i}>{formatTextHighlights(part)}</React.Fragment>;
          })}
        </p>
        
        {/* عرض الروابط كأزرار تفاعلية تحت النص مباشرة */}
        <div className="flex flex-col gap-2">
          {urls.map((url, i) => {
            const cleanUrl = url.replace(/[.,!?;:]+$/, '');
            const isWhatsapp = cleanUrl.includes('wa.me') || cleanUrl.includes('whatsapp.com');
            const isInstagram = cleanUrl.includes('instagram.com');

            if (isWhatsapp || isInstagram) {
              return (
                <a 
                  key={i}
                  href={cleanUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={cn(
                    "flex items-center justify-between p-3 rounded-md border border-border transition-all active:scale-[0.98] shadow-sm bg-secondary/5",
                    "text-[#403332] hover:bg-secondary/10"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isWhatsapp ? <MessageCircle className="w-4 h-4 shrink-0 text-[#25D366]" /> : <Instagram className="w-4 h-4 shrink-0 text-accent" />}
                    <span className="text-[11px] font-black truncate">
                      {isWhatsapp ? 'تواصل واتساب للطلب' : 'تابعينا على إنستغرام'}
                    </span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 opacity-40 shrink-0" />
                </a>
              );
            }
            return null;
          })}
        </div>
      </div>
    );
  }

  // الكشف عن معلومات التوصيل وديالى
  if (/(ديالى|توصيل|محافظة)/gi.test(block)) {
    return (
      <div className="flex items-start gap-2 py-1 text-[#403332]">
        <Truck className="w-4 h-4 shrink-0 mt-0.5 opacity-60" />
        <p className="text-[12px] font-medium leading-relaxed">
          {formatTextHighlights(block)}
        </p>
      </div>
    );
  }

  // النص العادي
  return (
    <p className="text-[12px] font-medium leading-relaxed break-words text-[#403332]">
      {formatTextHighlights(block)}
    </p>
  );
}

/**
 * تمييز الشعار والأسعار بالخط العريض فقط (بدون ألوان مشتتة)
 */
function formatTextHighlights(text: string) {
  if (!text) return null;
  const highlightPattern = /(كل مشكلة والها اكله تحلها|(\d+,?\d*)\s+د\.ع|حسب الطلب)/gi;
  const parts = text.split(highlightPattern);
  
  return parts.map((part, i) => {
    if (!part) return null;
    if (highlightPattern.test(part)) {
      return <span key={i} className="font-black text-foreground">{part}</span>;
    }
    return part;
  });
}