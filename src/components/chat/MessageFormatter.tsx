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
  // نصوص المستخدم تظهر دائماً باللون الأبيض
  if (!isAI) return <p className="whitespace-pre-wrap text-white text-right break-words leading-relaxed font-bold">{text}</p>;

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
  // الكشف عن معلومات التوصيل وديالى
  if (/(ديالى|توصيل|محافظة)/gi.test(block) && block.includes('ديالى')) {
    return (
      <div className="flex items-start gap-2 py-1 font-black text-foreground">
        <Truck className="w-4 h-4 shrink-0 mt-0.5 text-primary" />
        <p className="text-[12px] leading-relaxed break-words">
          {formatTextContent(block)}
        </p>
      </div>
    );
  }

  // الكشف عن روابط التواصل
  if (block.includes('http')) {
    const isWhatsapp = block.includes('wa.me') || block.includes('whatsapp.com');
    const isInstagram = block.includes('instagram.com');

    if (isWhatsapp || isInstagram) {
      const urlMatch = block.match(/https?:\/\/[^\s]+/);
      const url = urlMatch ? urlMatch[0] : '#';
      return (
        <div className="w-full">
          <a 
            href={url} 
            target="_blank" 
            rel="noopener noreferrer"
            className={cn(
              "flex items-center justify-between p-3 rounded-md border-2 transition-all active:scale-[0.98] mt-1 shadow-sm min-w-0 overflow-hidden",
              isWhatsapp ? "bg-white border-[#25D366]/30 text-[#25D366]" : "bg-white border-accent/30 text-accent"
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0 overflow-hidden">
              {isWhatsapp ? <MessageCircle className="w-4 h-4 shrink-0" /> : <Instagram className="w-4 h-4 shrink-0" />}
              <span className="text-[11px] font-black truncate">
                {isWhatsapp ? 'واتساب الشيف للطلب' : 'إنستغرام الشيف للمتابعة'}
              </span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 opacity-40 shrink-0" />
          </a>
        </div>
      );
    }
  }

  // النص العادي بلون الهوية الداكن (المقارب للأسود)
  return (
    <p className="text-[12px] font-bold leading-relaxed break-words text-foreground">
      {formatTextContent(block)}
    </p>
  );
}

function formatTextContent(text: string) {
  const filtered = applyEmojiStrictFilter(text);
  
  // تقسيم النص للتعامل مع الكلمات المفتاحية
  const parts = filtered.split(/((\d+,?\d*)\s+د\.ع|حسب الطلب|كل مشكلة والها اكله تحلها)/g);

  return parts.map((part, i) => {
    if (part === undefined) return null;
    
    // تمييز الشعار بالخط العريض فقط دون تغيير اللون للوردي
    if (part === 'كل مشكلة والها اكله تحلها') {
      return <span key={i} className="font-black border-b-2 border-primary/20 pb-0.5">{part}</span>;
    }
    
    // تمييز الأسعار بالخط العريض واللون الأساسي بشكل خفيف جداً
    if (part.match(/\d/) && filtered.includes(part + ' د.ع')) {
      return <span key={i} className="font-black text-[13px]">{part}</span>;
    }
    if (part === ' د.ع' || part === 'د.ع') {
      return <span key={i} className="font-black opacity-60 text-[10px] mr-0.5">{part}</span>;
    }
    if (part === 'حسب الطلب') {
      return <span key={i} className="font-black bg-secondary/30 px-1 rounded">{part}</span>;
    }
    
    return part;
  });
}
