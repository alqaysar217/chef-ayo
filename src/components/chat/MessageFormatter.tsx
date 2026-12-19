'use client';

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

  const cleanedText = text.replace(/<(think|reasoning)>[\s\S]*?<\/\1>/gi, '').trim();
  
  // تقسيم النص مع مراعاة كتل الجداول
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
  // التحقق مما إذا كانت الكتلة تحتوي على جدول Markdown
  const lines = block.trim().split('\n');
  const hasTableMarkers = lines.some(l => l.includes('|')) && lines.some(l => l.includes('---'));

  if (hasTableMarkers) {
    return renderTable(block);
  }

  const urls = extractUrls(block);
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
      
      {urls.length > 0 && (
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

      {/(ديالى|توصيل|محافظة)/i.test(block) && !urls.length && (
        <div className="flex items-start gap-2 py-1 text-foreground/80">
          <Truck className="w-4 h-4 shrink-0 mt-0.5 opacity-60" />
          <p className="text-[11px] font-bold">متوفر توصيل داخل ديالى فقط</p>
        </div>
      )}
    </div>
  );
}

function renderTable(markdownTable: string) {
  const rows = markdownTable.trim().split('\n').filter(r => r.includes('|'));
  if (rows.length < 2) return <p className="text-[12px] whitespace-pre-wrap">{markdownTable}</p>;

  // استخراج البيانات وتنظيفها
  const tableData = rows
    .map(row => 
      row.split('|')
         .filter((_, i, arr) => i > 0 && i < arr.length - 1)
         .map(cell => cell.trim())
    )
    .filter(row => !row.every(cell => cell.includes('---')));

  if (tableData.length < 1) return <p className="text-[12px] whitespace-pre-wrap">{markdownTable}</p>;

  const headers = tableData[0];
  const body = tableData.slice(1);

  return (
    <div className="overflow-x-auto my-3 border border-border/40 rounded-md shadow-sm">
      <table className="w-full text-[11px] text-right" dir="rtl">
        <thead className="bg-secondary/10 border-b border-border/40">
          <tr>
            {headers.map((h, i) => (
              <th key={i} className="p-2.5 font-black text-primary whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/10 bg-white/50">
          {body.map((row, ri) => (
            <tr key={ri} className="hover:bg-secondary/5 transition-colors">
              {row.map((cell, ci) => (
                <td key={ci} className={cn("p-2.5 font-medium", ci === 0 ? "font-bold text-foreground" : "text-muted-foreground")}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function formatTextHighlights(text: string) {
  if (!text) return null;
  const sloganPattern = /(كل مشكلة والها اكله تحلها|كل مشكلة ولها حل أفضل)/gi;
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
