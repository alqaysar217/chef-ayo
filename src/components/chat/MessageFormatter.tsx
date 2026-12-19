'use client';

import React from 'react';
import { Truck, MessageCircle, Instagram, ExternalLink, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { cleanAIResponse, applyStrictEmojiRule } from './messageTextUtils';

interface MessageFormatterProps {
  text: string;
  isAI?: boolean;
}

export const MessageFormatter: React.FC<MessageFormatterProps> = ({ text, isAI = true }) => {
  if (!isAI) return <p className="whitespace-pre-wrap text-white text-right break-words leading-relaxed font-bold">{text}</p>;

  const cleaned = cleanAIResponse(text);
  const finalOutput = applyStrictEmojiRule(cleaned);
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
  // 1. تزيين الشعار الشهير
  const sloganPattern = /(كل مشكلة والها اكله تحلها|كل مشكلة ولها حل أفضل)/gi;
  if (sloganPattern.test(block)) {
    return (
      <div className="bg-primary/5 border border-primary/10 p-3 rounded-lg my-2 text-center shadow-sm">
        <p className="text-[12px] font-black text-primary flex items-center justify-center gap-2">
          <Heart className="w-3 h-3 fill-primary" />
          {block}
        </p>
      </div>
    );
  }

  // 2. الكشف عن معلومات التوصيل وديالى
  if (/(ديالى|توصيل|محافظة)/gi.test(block)) {
    return (
      <div className="flex items-start gap-2 py-1 font-bold text-foreground">
        <Truck className="w-4 h-4 shrink-0 mt-0.5 text-primary" />
        <p className="text-[12px] leading-relaxed">
          {formatTextHighlights(block)}
        </p>
      </div>
    );
  }

  // 3. الكشف عن روابط التواصل وتحويلها لأزرار
  if (block.includes('http')) {
    const isWhatsapp = block.includes('wa.me') || block.includes('whatsapp.com');
    const isInstagram = block.includes('instagram.com');

    if (isWhatsapp || isInstagram) {
      const urlMatch = block.match(/https?:\/\/[^\s]+/);
      const url = urlMatch ? urlMatch[0] : '#';
      return (
        <a 
          href={url} 
          target="_blank" 
          rel="noopener noreferrer"
          className={cn(
            "flex items-center justify-between p-3 rounded-md border-2 transition-all active:scale-[0.98] mt-1 shadow-sm",
            isWhatsapp ? "bg-white border-[#25D366]/30 text-[#25D366]" : "bg-white border-accent/30 text-accent"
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

  // 4. النص العادي
  return (
    <p className="text-[12px] font-medium leading-relaxed break-words text-foreground">
      {formatTextHighlights(block)}
    </p>
  );
}

function formatTextHighlights(text: string) {
  // تمييز الأسعار والكلمات المفتاحية بالخط العريض
  const parts = text.split(/((\d+,?\d*)\s+د\.ع|حسب الطلب)/g);
  return parts.map((part, i) => {
    if (!part) return null;
    if (part.match(/\d/) && text.includes(part + ' د.ع')) {
      return <span key={i} className="font-black text-[13px] text-foreground">{part}</span>;
    }
    if (part === ' د.ع' || part === 'حسب الطلب') {
      return <span key={i} className="font-black text-primary mx-0.5">{part}</span>;
    }
    return part;
  });
}
