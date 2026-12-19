'use client';

import React from 'react';
import { Truck, MessageCircle, Instagram, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MessageFormatterProps {
  text: string;
  isAI?: boolean;
}

/**
 * دالة مساعدة لتنظيف الروابط من علامات الترقيم الطرفية
 */
const stripUrlPunctuation = (url: string) => url.replace(/[.,!?;:)]+$/, '');

/**
 * استخراج الروابط من النص بشكل آمن
 */
const extractUrls = (text: string) => {
  const urlPattern = /https?:\/\/[^\s]+/g;
  return text.match(urlPattern) || [];
};

export const MessageFormatter: React.FC<MessageFormatterProps> = ({ text, isAI = true }) => {
  if (!isAI) {
    return <p className="whitespace-pre-wrap text-white text-right break-words leading-relaxed font-bold">{text}</p>;
  }

  // تنظيف الرد من كتل التفكير (Think Blocks)
  const cleanedText = text.replace(/<(think|reasoning)>[\s\S]*?<\/\1>/gi, '').trim();
  
  // تقسيم النص إلى فقرات
  const paragraphs = cleanedText.split(/\n\n+/);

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
  const urls = extractUrls(block);
  const hasUrl = urls.length > 0;

  // إخفاء الروابط الخام من النص لعرضها كأزرار فقط
  let displayableText = block;
  urls.forEach(url => {
    displayableText = displayableText.replace(url, '');
  });

  return (
    <div className="space-y-3">
      {displayableText.trim() && (
        <div className="text-[12px] font-medium leading-relaxed break-words text-foreground">
          {formatTextHighlights(displayableText)}
        </div>
      )}
      
      {hasUrl && (
        <div className="flex flex-col gap-2 mt-1">
          {urls.map((url, i) => {
            const cleanUrl = stripUrlPunctuation(url);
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
                    "flex items-center justify-between p-3 rounded-md border border-border/60 transition-all active:scale-[0.98] shadow-sm bg-white/50",
                    "text-foreground hover:bg-secondary/10"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isWhatsapp ? (
                      <MessageCircle className="w-4 h-4 shrink-0 text-[#25D366]" />
                    ) : (
                      <Instagram className="w-4 h-4 shrink-0 text-foreground" />
                    )}
                    <span className="text-[11px] font-black truncate">
                      {isWhatsapp ? 'تواصل واتساب للحجز' : 'تابعينا على إنستغرام'}
                    </span>
                  </div>
                  <ExternalLink className="w-3 h-3 opacity-40 shrink-0" />
                </a>
              );
            }
            return null;
          })}
        </div>
      )}

      {/* أيقونة توصيل ديالى */}
      {/(ديالى|توصيل|محافظة)/gi.test(block) && !hasUrl && (
        <div className="flex items-start gap-2 py-1 text-foreground/80">
          <Truck className="w-4 h-4 shrink-0 mt-0.5 opacity-60" />
          <p className="text-[11px] font-bold">متوفر توصيل داخل ديالى فقط</p>
        </div>
      )}
    </div>
  );
}

function formatTextHighlights(text: string) {
  if (!text) return null;

  // 1. تمييز العبارة الشهيرة
  const sloganPattern = /(كل مشكلة والها اكله تحلها|كل مشكلة ولها حل أفضل)/gi;
  
  // 2. تمييز الأسعار
  const pricePattern = /(\d+[,.]?\d*\s*د\.ع|حسب الطلب)/g;

  let parts = [text];

  const applyPattern = (currentParts: (string | JSX.Element)[], pattern: RegExp, className: string) => {
    let newParts: (string | JSX.Element)[] = [];
    currentParts.forEach(part => {
      if (typeof part === 'string') {
        const split = part.split(pattern);
        const matches = part.match(pattern);
        split.forEach((s, i) => {
          newParts.push(s);
          if (matches && matches[i]) {
            newParts.push(<span key={`${className}-${i}`} className={className}>{matches[i]}</span>);
          }
        });
      } else {
        newParts.push(part);
      }
    });
    return newParts;
  };

  let result = applyPattern(parts, sloganPattern, "font-black text-foreground text-[13px]");
  result = applyPattern(result, pricePattern, "font-black underline decoration-primary/20 underline-offset-2");

  return result;
}