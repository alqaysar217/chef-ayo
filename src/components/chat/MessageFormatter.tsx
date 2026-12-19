'use server';
'use client';

import React from 'react';
import { Truck, MessageCircle, Instagram, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { cleanAIResponse, applyEmojiStrictFilter } from './messageTextUtils';

interface MessageFormatterProps {
  text: string;
  isAI?: boolean;
}

export const MessageFormatter: React.FC<MessageFormatterProps> = ({ text, isAI = true }) => {
  if (!isAI) return <p className="whitespace-pre-wrap">{text}</p>;

  const cleaned = cleanAIResponse(text);
  const paragraphs = cleaned.split(/\n\n+/);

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
  // 1. كشف الشعار - يظهر كجزء طبيعي من النص بدون خلفية
  const signatureRegex = /(كل مشكلة والها اكله تحلها|كل مشكلة ولها حل أفضل)/gi;
  if (signatureRegex.test(block)) {
    return (
      <p className="text-[12px] font-black text-primary italic py-1">
        {formatTextContent(block)}
      </p>
    );
  }

  // 2. كشف معلومات التوصيل
  if (/(ديالى|توصيل|محافظة)/gi.test(block) && block.includes('ديالى')) {
    return (
      <div className="flex items-start gap-2 py-1 text-amber-700/90">
        <Truck className="w-3.5 h-3.5 shrink-0 mt-1 opacity-70" />
        <p className="text-[11px] font-bold leading-relaxed">
          {formatTextContent(block)}
        </p>
      </div>
    );
  }

  // 3. كشف الروابط
  if (block.includes('http')) {
    const isWhatsapp = block.includes('wa.me') || block.includes('whatsapp.com');
    const isInstagram = block.includes('instagram.com');

    if (isWhatsapp || isInstagram) {
      const url = block.match(/https?:\/\/[^\s]+/)?.[0] || '#';
      return (
        <a 
          href={url} 
          target="_blank" 
          rel="noopener noreferrer"
          className={cn(
            "flex items-center justify-between p-3 rounded-md border transition-all active:scale-[0.98] mt-2",
            isWhatsapp ? "bg-white border-[#25D366]/30 text-[#25D366]" : "bg-white border-accent/30 text-accent"
          )}
        >
          <div className="flex items-center gap-2.5">
            {isWhatsapp ? <MessageCircle className="w-4 h-4" /> : <Instagram className="w-4 h-4" />}
            <span className="text-[11px] font-black">{isWhatsapp ? 'واتساب الشيف' : 'إنستغرام الشيف'}</span>
          </div>
          <ExternalLink className="w-3 h-3 opacity-30" />
        </a>
      );
    }
  }

  // 4. معالجة القوائم
  if (block.startsWith('•') || block.includes('\n•')) {
    return (
      <ul className="space-y-1.5 py-1">
        {block.split('\n').map((line, i) => (
          <li key={i} className="flex items-start gap-2 text-[12px] font-medium text-foreground/90">
            <span className="text-primary/40 mt-2 w-1 h-1 rounded-full bg-current shrink-0" />
            <span>{formatTextContent(line.replace('•', '').trim())}</span>
          </li>
        ))}
      </ul>
    );
  }

  // 5. النص العادي
  return (
    <p className="text-[12px] font-medium leading-[1.7] text-foreground/80">
      {formatTextContent(block)}
    </p>
  );
}

function formatTextContent(text: string) {
  const filtered = applyEmojiStrictFilter(text);
  const parts = filtered.split(/((\d+,?\d*)\s+د\.ع|حسب الطلب)/g);

  return parts.map((part, i) => {
    if (part === undefined) return null;
    if (part.match(/\d/) && filtered.includes(part + ' د.ع')) {
      return <span key={i} className="font-black text-primary">{part}</span>;
    }
    if (part === ' د.ع' || part === 'د.ع') {
      return <span key={i} className="font-black text-primary/60 text-[10px]">{part}</span>;
    }
    if (part === 'حسب الطلب') {
      return <span key={i} className="font-black text-accent">{part}</span>;
    }
    return part;
  });
}
