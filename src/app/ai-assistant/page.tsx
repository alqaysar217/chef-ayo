'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { useFirestore, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { SendHorizontal, Loader2, ChevronDown, ChevronUp, AlertCircle, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { chefAyoAssistant } from '@/ai/flows/chef-ayo-assistant-flow';

interface Message {
  id: string;
  text: string;
  sender: 'ai' | 'user';
  timestamp: Date;
}

export default function AIAssistantPage() {
  const { language, isBottomNavVisible, toggleBottomNav, t } = useApp();
  const firestore = useFirestore();
  const [mounted, setMounted] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Fetch AI Settings
  const settingsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'settings', 'ai_config');
  }, [firestore]);
  const { data: aiSettings, isLoading: isSettingsLoading } = useDoc(settingsRef);

  // Fetch Knowledge Base
  const knowledgeQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'knowledge_base');
  }, [firestore]);
  const { data: knowledge } = useCollection(knowledgeQuery);

  // Fetch Products for context
  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'products');
  }, [firestore]);
  const { data: productsData } = useCollection(productsQuery);

  // Fetch FAQs for quick buttons
  const faqQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'faq');
  }, [firestore]);
  const { data: faqs } = useCollection(faqQuery);

  const activeFaqs = useMemo(() => {
    return faqs?.filter(f => f.active && !f.isDeleted).sort((a, b) => (a.order || 0) - (b.order || 0)) || [];
  }, [faqs]);

  useEffect(() => {
    setMounted(true);
    if (!isSettingsLoading && messages.length === 0) {
      setMessages([
        {
          id: '1',
          text: language === 'ar' 
            ? 'هلا بيج عيوني بمطبخ شيف آية! 😋 أنا مساعدتج الذكية، شلون أگدر أساعدج اليوم؟ محتاجة وجبة تناسب مزاجج لو عندج سؤال محدد؟' 
            : 'Welcome dear to Chef Ayo\'s kitchen! 😋 I am your AI assistant. How can I help you today? Need a meal for your mood or have a specific question?',
          sender: 'ai',
          timestamp: new Date()
        }
      ]);
    }
  }, [isSettingsLoading, language, messages.length]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // تحويل الرسائل الحالية إلى سجل متوافق مع API
  const getHistory = () => {
    return messages
      .filter(m => m.id !== '1') // استثناء رسالة الترحيب الثابتة
      .map(m => ({
        role: m.sender === 'ai' ? 'assistant' : 'user' as 'assistant' | 'user',
        content: m.text
      }));
  };

  const handleSend = async (customInput?: string) => {
    const textToSend = customInput || input;
    if (!textToSend.trim() || isLoading) return;

    // التحقق من حالة التفعيل
    if (aiSettings && aiSettings.enabled === false) {
      const disabledMsg: Message = {
        id: Date.now().toString(),
        text: textToSend,
        sender: 'user',
        timestamp: new Date()
      };
      const responseMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: language === 'ar' 
          ? 'عذراً يا عزيزتي، الشيف آية مشغولة حالياً والمساعد الذكي في استراحة قصيرة. يمكنكِ التواصل معنا مباشرة عبر واتساب للرد الفوري! 🤍'
          : 'Sorry dear, Chef Ayo is busy right now and the AI assistant is taking a short break. You can contact us via WhatsApp for instant reply! 🤍',
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, disabledMsg, responseMsg]);
      setInput('');
      return;
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      text: textToSend,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    const history = [...getHistory(), { role: 'user' as const, content: textToSend }];
    setInput('');
    setIsLoading(true);

    try {
      const response = await chefAyoAssistant({ 
        query: textToSend,
        history: history,
        products: productsData?.filter(p => !p.isDeleted && p.available).map(p => ({
          name_ar: p.name_ar,
          description_ar: p.description_ar,
          price: p.price,
          priceOnRequest: p.priceOnRequest,
        })) || [],
        knowledge: knowledge?.map(k => ({ title: k.title, content: k.content })) || [],
        settings: aiSettings
      });
      
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: response.message,
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: language === 'ar' 
          ? 'عذراً عيوني، صار عندي مشكلة بسيطة بالاتصال. حاولي مرة ثانية فدوة.' 
          : 'Sorry dear, a connection error occurred. Please try again.',
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // وظيفة لجعل الروابط قابلة للنقر داخل الفقاعة
  const renderText = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);
    return parts.map((part, i) => {
      if (part.match(urlRegex)) {
        return (
          <a 
            key={i} 
            href={part} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="underline text-primary hover:text-accent font-black break-all"
            onClick={(e) => e.stopPropagation()}
          >
            {part}
          </a>
        );
      }
      return part;
    });
  };

  if (!mounted) return null;

  return (
    <div className={cn(
      "fixed inset-x-0 top-16 z-30 flex flex-col bg-background transition-all duration-300 max-w-[450px] mx-auto",
      isBottomNavVisible ? "bottom-[72px]" : "bottom-0"
    )}>
      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-grow overflow-y-auto p-4 space-y-5 no-scrollbar bg-[#f0f2f5]/30 relative flex flex-col"
      >
        {/* Background Overlay if disabled */}
        {aiSettings && aiSettings.enabled === false && (
          <div className="absolute inset-0 z-20 bg-background/40 backdrop-blur-[1px] flex items-center justify-center p-8 text-center">
            <div className="bg-white/90 p-6 rounded-2xl shadow-xl border border-primary/10 space-y-3 animate-in zoom-in duration-500">
               <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary">
                 <AlertCircle className="w-6 h-6" />
               </div>
               <h3 className="text-sm font-black text-foreground">المساعد الذكي في استراحة</h3>
               <p className="text-[10px] font-bold text-muted-foreground leading-relaxed">
                 تلقى المساعد الكثير من الطلبات وهو الآن يرتاح قليلاً. يمكنكِ مراسلة الشيف مباشرة عبر واتساب.
               </p>
               <Button 
                onClick={() => window.open('https://wa.me/9647767060752', '_blank')}
                className="bg-[#25D366] text-white text-[10px] font-black rounded-md h-10 w-full"
               >
                 واتساب الشيف
               </Button>
            </div>
          </div>
        )}

        {/* Geometric Background Pattern */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.06] z-0 overflow-hidden">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="thin-line-pattern-ai" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
                <path d="M40 0 L80 80 L0 80 Z" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-primary" />
                <circle cx="40" cy="40" r="30" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-accent" />
                <path d="M0 0 L80 80 M80 0 L0 80" stroke="currentColor" strokeWidth="0.2" fill="none" className="text-muted-foreground" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#thin-line-pattern-ai)" />
          </svg>
        </div>

        {messages.map((msg, index) => (
          <React.Fragment key={msg.id}>
            <div 
              className={cn(
                "flex w-full animate-in fade-in slide-in-from-bottom-2 duration-300 relative z-10",
                msg.sender === 'ai' ? "justify-start" : "justify-end"
              )}
            >
              <div className={cn(
                "p-3 rounded-xl text-xs font-bold leading-relaxed shadow-sm relative max-w-[85%] break-words whitespace-pre-wrap",
                msg.sender === 'ai' 
                  ? "bg-white text-foreground border border-border/10 rounded-br-none text-right" 
                  : "bg-accent text-white rounded-bl-none text-right"
              )}>
                {renderText(msg.text)}
                <span className={cn(
                  "text-[8px] opacity-60 mt-1 block",
                  msg.sender === 'ai' ? "text-right" : "text-left"
                )}>
                  {mounted ? msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                </span>
              </div>
            </div>

            {/* عرض أزرار الأسئلة الشائعة تحت رسالة الترحيب الأولى من جهة المساعد (اليمين) */}
            {index === 0 && msg.sender === 'ai' && activeFaqs.length > 0 && messages.length === 1 && !isLoading && (
              <div className="flex w-full justify-start animate-in fade-in slide-in-from-top-2 duration-500 delay-300 relative z-10">
                <div className="flex flex-col gap-2 w-full max-w-[85%] items-start">
                  {activeFaqs.map((faq) => (
                    <button
                      key={faq.id}
                      onClick={() => handleSend(faq.question)}
                      className="px-4 py-2.5 rounded-md bg-white/90 backdrop-blur-sm border border-primary/20 text-primary text-[10px] font-black hover:bg-primary/10 transition-all shadow-sm active:scale-95 text-right flex items-center justify-start gap-3 w-full"
                    >
                      <HelpCircle className="w-3.5 h-3.5 shrink-0 opacity-60" />
                      <span className="flex-grow">{faq.question}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </React.Fragment>
        ))}
        {isLoading && (
          <div className="flex w-full justify-start animate-in fade-in duration-300 relative z-10">
            <div className="bg-white p-2.5 rounded-xl border border-border/10 rounded-br-none shadow-sm flex items-center gap-2">
              <Loader2 className="w-3 h-3 animate-spin text-primary/60" />
              <span className="text-[9px] font-black text-muted-foreground animate-pulse uppercase tracking-tighter">تفكر...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-3 border-t border-border/20 bg-white shadow-[0_-4px_12px_rgba(0,0,0,0.02)] shrink-0 z-20">
        <div className="relative flex items-center gap-2">
          {/* Toggle Bottom Nav Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleBottomNav}
            className="w-9 h-9 rounded-md text-primary shrink-0 active:scale-90 transition-all bg-secondary/10 hover:bg-secondary/20"
          >
            {isBottomNavVisible ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
          </Button>

          <input 
            type="text"
            disabled={aiSettings?.enabled === false}
            placeholder={language === 'ar' ? 'سولفي ويايه...' : 'Talk to me...'}
            className="flex-grow h-11 pl-11 pr-4 rounded-lg bg-secondary/10 border border-border/40 text-xs font-bold focus:ring-2 focus:ring-primary/10 transition-all outline-none text-right disabled:opacity-50"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            dir="rtl"
          />
          <Button 
            size="icon"
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading || aiSettings?.enabled === false}
            className="absolute left-1.5 w-8 h-8 rounded-md bg-primary hover:bg-accent text-white shadow-md active:scale-90 transition-all disabled:opacity-50"
          >
            <SendHorizontal className={cn("w-4 h-4", language === 'ar' && "rotate-180")} />
          </Button>
        </div>
        <p className="text-[8px] text-center text-muted-foreground mt-2 font-medium opacity-50">
          {language === 'ar' 
            ? 'المساعد الذكي قد يخطئ، للحالات المستعجلة تواصلي واتساب' 
            : 'AI can make mistakes, for urgent matters use WhatsApp'}
        </p>
      </div>
    </div>
  );
}
