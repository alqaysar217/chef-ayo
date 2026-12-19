'use client';

/**
 * @fileOverview منسق رسائل ذكي يدعم الجداول، تمييز الشعارات، والروابط التفاعلية.
 */

import React from 'react';
import { Truck, MessageCircle, Instagram, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MessageFormatterProps {
  text: string;
  isAI?: boolean;
}

const stripUrlPunctuation = (url: string) => url.replace(/[.,!?;:)]+$/, '');

const extractUrls = (text: string) => {
  const urlPattern = /https?:\/\/[^\s]+/g;
  return text.match(urlPattern) || [];
};

export const MessageFormatter: React.FC<MessageFormatterProps> = ({ text, isAI = true }) => {
  if (!isAI) {
    return <p className="whitespace-pre-wrap text-white text-right break-words leading-relaxed font-bold">{text}</p>;
  }

  // تنظيف النص من أي علامات تفكير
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
  // كشف الجداول وتحويلها لأسطر نظيفة (تجنب مشاكل عرض الجداول المعقدة على الموبايل)
  if (block.includes('|') && block.includes('---')) {
    return renderTableAsList(block);
  }

  const urls = extractUrls(block);
  let displayableText = block;
  
  // إزالة الروابط من النص الأصلي لعرضها كأزرار لاحقاً لضمان عدم بتر الكلام
  urls.forEach(url => {
    displayableText = displayableText.replace(url, '');
  });

  return (
    <div className="space-y-3">
      {displayableText.trim() && (
        <div className="text-[12px] font-medium leading-relaxed break-words text-foreground whitespace-pre-wrap">
          {formatTextHighlights(displayableText)}
        </div>
      )}
      
      {urls.length > 0 && (
        <div className="flex flex-col gap-2 mt-1">
          {urls.map((url, i) => {
            const cleanUrl = stripUrlPunctuation(url);
            const isWhatsapp = /wa\.me|whatsapp\.com/i.test(cleanUrl);
            const isInstagram = /instagram\.com/i.test(cleanUrl);

            if (isWhatsapp || isInstagram) {
              return (
                <a 
                  key={i}
                  href={cleanUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-md border border-border/60 transition-all active:scale-[0.98] shadow-sm bg-white/50 text-foreground hover:bg-secondary/10"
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

      {/(ديالى|توصيل|محافظة)/i.test(block) && (
        <div className="flex items-start gap-2 py-1 text-foreground/80">
          <Truck className="w-4 h-4 shrink-0 mt-0.5 opacity-60" />
          <p className="text-[11px] font-bold">متوفر توصيل داخل ديالى فقط</p>
        </div>
      )}
    </div>
  );
}

function renderTableAsList(tableText: string) {
  // تحويل الجداول إلى أسطر نصية مرتبة لضمان الوضوح
  const rows = tableText.trim().split('\n')
    .filter(r => !r.includes('---') && r.includes('|'));
  
  if (rows.length < 1) return null;

  return (
    <div className="my-2 space-y-1.5 bg-secondary/5 p-3 rounded-md border border-border/40">
      {rows.map((row, i) => {
        const cells = row.split('|').map(c => c.trim()).filter(Boolean);
        return (
          <div key={i} className={cn(
            "flex justify-between items-center gap-4 text-[11px]",
            i === 0 ? "font-black text-primary border-b border-border/20 pb-1 mb-1" : "font-bold text-muted-foreground"
          )}>
            <span>{cells[0]}</span>
            {cells[1] && <span className="text-foreground shrink-0">{cells[1]}</span>}
          </div>
        );
      })}
    </div>
  );
}

function formatTextHighlights(text: string) {
  if (!text) return null;
  
  // صيغة مرنة للعبارة الشهيرة (دعم الهاء والتاء المربوطة)
  const sloganPattern = /(كل مشكلة والها اكله تحلها|كل مشكلة ولها أكلة تحلها|كل مشكله والها اكله تحلها)/gi;
  // الأسعار والكلمات المفتاحية
  const pricePattern = /(\d+[,.]?\d*\s*د\.ع|حسب الطلب)/gi;

  let parts: (string | JSX.Element)[] = [text];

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

  let result = applyPattern(parts, sloganPattern, "font-black text-foreground text-[13px] border-b-2 border-primary/10");
  result = applyPattern(result, pricePattern, "font-black text-primary");

  return result;
}
