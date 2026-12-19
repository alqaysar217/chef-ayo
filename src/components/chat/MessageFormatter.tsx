'use client';

import React from 'react';
import { Truck, MessageCircle, Instagram, ExternalLink, List } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * @fileOverview منسق رسائل ذكي يدعم الجداول والروابط والفقرات بأسلوب احترافي.
 */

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
  
  // تقسيم النص إلى كتل (فقرات أو جداول)
  const blocks = cleanedText.split(/\n\n+/);

  return (
    <div className="space-y-4 w-full text-right" dir="rtl">
      {blocks.map((block, idx) => (
        <section key={idx} className="animate-in fade-in duration-300">
          {renderBlock(block)}
        </section>
      ))}
    </div>
  );
};

function renderBlock(block: string) {
  // كشف الجداول وتحويلها لتنسيق مرتب (يدعم الجداول بدون الهيدر الكامل)
  const hasTableMarkers = block.includes('|') && (block.includes('---') || block.includes(':-') || block.split('\n').some(l => l.includes('|')));
  
  if (hasTableMarkers && block.split('\n').filter(l => l.includes('|')).length >= 2) {
    return renderTableAsList(block);
  }

  const urls = extractUrls(block);
  let displayableText = block;
  
  urls.forEach(url => {
    displayableText = displayableText.replace(url, '');
  });

  return (
    <div className="space-y-3">
      {displayableText.trim() && (
        <div className="text-[12px] font-medium leading-relaxed break-words text-foreground whitespace-pre-wrap">
          {formatHighlights(displayableText)}
        </div>
      )}
      
      {urls.length > 0 && (
        <div className="flex flex-col gap-2 mt-1">
          {urls.map((url, i) => {
            const cleanUrl = stripUrlPunctuation(url);
            const isWhatsapp = /wa\.me|whatsapp\.com|api\.whatsapp/i.test(cleanUrl);
            const isInstagram = /instagram\.com/i.test(cleanUrl);

            if (isWhatsapp || isInstagram) {
              return (
                <a 
                  key={i}
                  href={cleanUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-md border border-primary/10 transition-all active:scale-[0.98] shadow-sm bg-primary/5 text-foreground hover:bg-primary/10"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isWhatsapp ? (
                      <MessageCircle className="w-4 h-4 shrink-0 text-[#25D366]" />
                    ) : (
                      <Instagram className="w-4 h-4 shrink-0 text-primary" />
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

      {/ديالى|توصيل|محافظة/i.test(block) && (
        <div className="flex items-start gap-2 py-1 text-primary/80 border-t border-border/10 mt-2">
          <Truck className="w-4 h-4 shrink-0 mt-0.5 opacity-60 text-primary" />
          <p className="text-[11px] font-bold">متوفر توصيل داخل ديالى فقط</p>
        </div>
      )}
    </div>
  );
}

function renderTableAsList(tableText: string) {
  const rows = tableText.trim().split('\n')
    .filter(r => !r.includes('---') && r.includes('|'));
  
  if (rows.length < 1) return null;

  return (
    <div className="my-2 space-y-2 bg-secondary/10 p-3 rounded-md border border-border/40 shadow-inner overflow-hidden">
      <div className="flex items-center gap-2 mb-3 border-b border-border/20 pb-2">
        <List className="w-3.5 h-3.5 text-primary" />
        <span className="text-[10px] font-black text-primary uppercase tracking-widest">قائمة الأسعار</span>
      </div>
      {rows.map((row, i) => {
        const cells = row.split('|').map(c => c.trim()).filter(Boolean);
        if (cells.length < 1) return null;
        
        // إذا كان السطر هو الهيدر (غالباً يحتوي على كلمة صنف أو سعر)
        const isHeader = i === 0 && (cells[0].includes('صنف') || cells[0].includes('Item'));

        return (
          <div key={i} className={cn(
            "flex justify-between items-center gap-4 text-[11px] py-1.5",
            isHeader ? "hidden" : "border-b border-border/5 last:border-0"
          )}>
            <span className="text-right font-bold text-foreground/80">{cells[0]}</span>
            {cells[1] && (
              <span className="text-primary shrink-0 font-black bg-white px-2 py-0.5 rounded-md shadow-sm border border-primary/5">
                {cells[1]}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function formatHighlights(text: string) {
  if (!text) return null;
  
  const sloganPattern = /(كل مشكلة والها اكله تحلها|كل مشكلة ولها أكلة تحلها|كل مشكلة ولها حل)/i;
  const pricePattern = /(\d+[,.]?\d*\s*د\.ع|حسب الطلب)/i;

  let parts: (string | JSX.Element)[] = [text];

  const applyPattern = (currentParts: (string | JSX.Element)[], pattern: RegExp, className: string) => {
    let newParts: (string | JSX.Element)[] = [];
    currentParts.forEach(part => {
      if (typeof part === 'string') {
        const split = part.split(pattern);
        const globalMatches = part.match(new RegExp(pattern, 'gi')) || [];
        
        let matchIdx = 0;
        split.forEach((s, i) => {
          newParts.push(s);
          if (i < split.length - 1 && globalMatches[matchIdx]) {
            newParts.push(<span key={`${className}-${i}-${matchIdx}`} className={className}>{globalMatches[matchIdx]}</span>);
            matchIdx++;
          }
        });
      } else {
        newParts.push(part);
      }
    });
    return newParts;
  };

  let result = applyPattern(parts, sloganPattern, "font-black text-foreground text-[13px] border-b-2 border-primary/10 px-0.5");
  result = applyPattern(result, pricePattern, "font-black text-primary bg-primary/5 px-1 rounded-sm");

  return result;
}