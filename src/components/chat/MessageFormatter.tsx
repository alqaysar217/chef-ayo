'use client';

import React from 'react';
import { Truck, MessageCircle, Instagram, Heart, Sparkles, Quote, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { cleanAIResponse, applyEmojiStrictFilter } from './messageTextUtils';

interface MessageFormatterProps {
  text: string;
  isAI?: boolean;
}

export const MessageFormatter: React.FC<MessageFormatterProps> = ({ text, isAI = true }) => {
  if (!isAI) return <p className="whitespace-pre-wrap">{text}</p>;

  // التنظيف الأولي
  const cleaned = cleanAIResponse(text);

  // تقسيم النص إلى فقرات بناءً على الأسطر الفارغة
  const paragraphs = cleaned.split(/\n\n+/);

  return (
    <div className="space-y-4 w-full text-right" dir="rtl">
      {paragraphs.map((p, idx) => (
        <section key={idx} className="animate-in fade-in slide-in-from-bottom-1 duration-500">
          {renderBlock(p)}
        </section>
      ))}
    </div>
  );
};

function renderBlock(block: string) {
  // 1. كشف العبارة الشهيرة (شعار الشيف)
  const signatureRegex = /(كل مشكلة والها اكله تحلها|كل مشكلة ولها حل أفضل)/gi;
  if (signatureRegex.test(block)) {
    return (
      <div className="my-2 p-3 rounded-lg bg-primary/5 border border-primary/10 flex items-center justify-center gap-2 text-center group">
        <Sparkles className="w-3.5 h-3.5 text-primary/40 group-hover:scale-110 transition-transform" />
        <p className="text-[11px] font-black text-primary tracking-tight italic">
          {applyEmojiStrictFilter(block, true)} 😋🤍
        </p>
        <Sparkles className="w-3.5 h-3.5 text-primary/40 group-hover:scale-110 transition-transform" />
      </div>
    );
  }

  // 2. كشف معلومات التوصيل وديالى
  const deliveryRegex = /(ديالى|توصيل|محافظة|شحن)/gi;
  if (deliveryRegex.test(block) && (block.includes('ديالى') || block.includes('توصيل'))) {
    return (
      <div className="flex items-start gap-2.5 bg-amber-50/40 p-3 rounded-md border-r-2 border-amber-300/50">
        <Truck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p className="text-[11px] font-bold text-amber-900/80 leading-relaxed">
          {formatTextContent(block)}
        </p>
      </div>
    );
  }

  // 3. كشف روابط التواصل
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
            "flex items-center justify-between p-3.5 rounded-md border transition-all active:scale-[0.98] shadow-sm",
            isWhatsapp ? "bg-[#25D366]/5 border-[#25D366]/20 text-[#25D366]" : "bg-accent/5 border-accent/20 text-accent"
          )}
        >
          <div className="flex items-center gap-3">
            <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-white shadow-md", isWhatsapp ? "bg-[#25D366]" : "bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600")}>
              {isWhatsapp ? <MessageCircle className="w-4 h-4 fill-current" /> : <Instagram className="w-4 h-4" />}
            </div>
            <span className="text-[11px] font-black">{isWhatsapp ? 'واتساب شيف آية' : 'إنستغرام شيف آية'}</span>
          </div>
          <ExternalLink className="w-3.5 h-3.5 opacity-40" />
        </a>
      );
    }
  }

  // 4. معالجة القوائم
  if (block.startsWith('•') || block.includes('\n•')) {
    return (
      <ul className="space-y-2 px-1">
        {block.split('\n').map((line, i) => (
          <li key={i} className="flex items-start gap-2 text-[12px] font-medium text-foreground/90">
            <span className="text-primary mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
            <span>{formatTextContent(line.replace('•', '').trim())}</span>
          </li>
        ))}
      </ul>
    );
  }

  // 5. النص العادي مع معالجة الأسعار والكلمات المفتاحية
  return (
    <p className="text-[12px] font-medium leading-[1.8] text-foreground/80 px-1">
      {formatTextContent(block)}
    </p>
  );
}

/**
 * وظيفة فرعية لتلوين الأسعار وتطبيق الفلتر الصارم للإيموجيات
 */
function formatTextContent(text: string) {
  const filtered = applyEmojiStrictFilter(text);
  
  // التقاط الأسعار (رقم يليه د.ع) أو كلمة "حسب الطلب"
  const parts = filtered.split(/((\d+,?\d*)\s+د\.ع|حسب الطلب)/g);

  return parts.map((part, i) => {
    if (part === undefined) return null;
    if (part.match(/\d/) && filtered.includes(part + ' د.ع')) {
      return <span key={i} className="font-black text-primary bg-primary/5 px-1 rounded">{part}</span>;
    }
    if (part === ' د.ع' || part === 'د.ع') {
      return <span key={i} className="font-black text-primary/60 text-[10px] mr-0.5">{part}</span>;
    }
    if (part === 'حسب الطلب') {
      return <span key={i} className="font-black text-accent italic border-b border-accent/20 px-0.5">{part}</span>;
    }
    return part;
  });
}
