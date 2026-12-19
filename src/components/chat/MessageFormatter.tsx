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
  // 1. كشف الشعار - يظهر بخط أسود عريض جداً مع لون الشيف لتمييزه
  const signatureRegex = /(كل مشكلة والها اكله تحلها|كل مشكلة ولها حل أفضل)/gi;
  if (signatureRegex.test(block)) {
    return (
      <p className="text-[13px] font-black text-primary italic py-1 border-r-2 border-primary/20 pr-2">
        {formatTextContent(block)}
      </p>
    );
  }

  // 2. كشف معلومات التوصيل - نستخدم الخط العريض والأسود مع أيقونة ملونة للانتباه
  if (/(ديالى|توصيل|محافظة)/gi.test(block) && block.includes('ديالى')) {
    return (
      <div className="flex items-start gap-2 py-1.5 text-foreground font-black">
        <Truck className="w-4 h-4 shrink-0 mt-0.5 text-primary" />
        <p className="text-[12px] leading-relaxed">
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
            "flex items-center justify-between p-3 rounded-md border-2 transition-all active:scale-[0.98] mt-2 shadow-sm",
            isWhatsapp ? "bg-white border-[#25D366]/40 text-[#25D366]" : "bg-white border-accent/40 text-accent"
          )}
        >
          <div className="flex items-center gap-2.5">
            {isWhatsapp ? <MessageCircle className="w-4 h-4" /> : <Instagram className="w-4 h-4" />}
            <span className="text-[12px] font-black">{isWhatsapp ? 'واتساب الشيف للطلب' : 'إنستغرام الشيف للمتابعة'}</span>
          </div>
          <ExternalLink className="w-3.5 h-3.5 opacity-40" />
        </a>
      );
    }
  }

  // 4. معالجة القوائم - نص أسود عريض
  if (block.startsWith('•') || block.includes('\n•')) {
    return (
      <ul className="space-y-2 py-1">
        {block.split('\n').map((line, i) => (
          <li key={i} className="flex items-start gap-2 text-[12px] font-black text-foreground">
            <span className="text-primary mt-2 w-1.5 h-1.5 rounded-full bg-current shrink-0" />
            <span>{formatTextContent(line.replace('•', '').trim())}</span>
          </li>
        ))}
      </ul>
    );
  }

  // 5. النص العادي بالأسود الواضح مع وزن خط متوسط/ثقيل للقراءة
  return (
    <p className="text-[12px] font-bold leading-[1.8] text-foreground">
      {formatTextContent(block)}
    </p>
  );
}

function formatTextContent(text: string) {
  const filtered = applyEmojiStrictFilter(text);
  // تقسيم النص لإبراز المبالغ والكلمات المفتاحية
  const parts = filtered.split(/((\d+,?\d*)\s+د\.ع|حسب الطلب)/g);

  return parts.map((part, i) => {
    if (part === undefined) return null;
    // تمييز السعر باللون والسمك
    if (part.match(/\d/) && filtered.includes(part + ' د.ع')) {
      return <span key={i} className="font-black text-primary text-[13px] underline decoration-primary/20">{part}</span>;
    }
    if (part === ' د.ع' || part === 'د.ع') {
      return <span key={i} className="font-black text-primary/80 text-[10px] mr-0.5">{part}</span>;
    }
    if (part === 'حسب الطلب') {
      return <span key={i} className="font-black text-accent bg-accent/5 px-1 rounded">{part}</span>;
    }
    return part;
  });
}
