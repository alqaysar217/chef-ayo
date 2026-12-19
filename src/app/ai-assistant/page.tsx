'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { useFirestore, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { SendHorizontal, Loader2, ChevronDown, ChevronUp, AlertCircle, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { chefAyoAssistant } from '@/ai/flows/chef-ayo-assistant-flow';
import { MessageFormatter } from '@/components/chat/MessageFormatter';
import { getFromCache, saveToCache } from '@/lib/cache';

interface Message {
  id: string;
  text: string;
  sender: 'ai' | 'user';
  timestamp: Date;
}

export default function AIAssistantPage() {
  const { isBottomNavVisible, toggleBottomNav } = useApp();
  const firestore = useFirestore();
  const [mounted, setMounted] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // إعدادات المساعد من Firestore
  const settingsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'settings', 'ai_config');
  }, [firestore]);
  
  const cachedSettings = useMemo(() => getFromCache('ai_config'), []);
  const { data: dbSettings, isLoading: isSettingsLoading } = useDoc(settingsRef);
  const aiSettings = dbSettings || cachedSettings;

  useEffect(() => {
    if (dbSettings) saveToCache('ai_config', dbSettings);
  }, [dbSettings]);

  // جلب البيانات للسياق
  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'products');
  }, [firestore]);
  const { data: productsData } = useCollection(productsQuery);

  const knowledgeQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'knowledge_base');
  }, [firestore]);
  const { data: knowledgeData } = useCollection(knowledgeQuery);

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
  }, []);

  useEffect(() => {
    if (mounted && !isSettingsLoading && messages.length === 0) {
      setMessages([
        {
          id: '1',
          text: 'هلا بيج عيوني بمطبخ شيف آية.. صفِ لي مشكلتج أو مزاجج اليوم واني اقترحلج وجبة تناسب ذوقج وتجبر خاطرج، لأن عيوني كل مشكلة والها اكله تحلها 😊🤍',
          sender: 'ai',
          timestamp: new Date()
        }
      ]);
    }
  }, [mounted, isSettingsLoading, messages.length]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (customInput?: string) => {
    const textToSend = (customInput || input).trim();
    if (!textToSend || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: textToSend,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await chefAyoAssistant({ 
        query: textToSend,
        history: messages.slice(-6).map(m => ({
          role: m.sender === 'ai' ? 'assistant' : 'user',
          content: m.text
        })),
        products: productsData,
        knowledge: knowledgeData,
        faq: activeFaqs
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
        text: 'يا غالية عذراً عيوني، صار عندي ضغط بسيط بالاتصال. تكدرين تتواصلين وي الشيف مباشرة وتدللين 😊🤍',
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!mounted) return null;

  const whatsappLink = 'https://api.whatsapp.com/send/?phone=9647767060752&text&type=phone_number&app_absent=0';

  return (
    <div className={cn(
      "fixed inset-x-0 top-16 z-30 flex flex-col bg-background transition-all duration-300 max-w-[450px] mx-auto shadow-2xl",
      isBottomNavVisible ? "bottom-[72px]" : "bottom-0"
    )}>
      <div 
        ref={scrollRef}
        className="flex-grow overflow-y-auto p-4 space-y-5 no-scrollbar bg-[#fcfaf7] relative flex flex-col"
      >
        {aiSettings && aiSettings.enabled === false && (
          <div className="absolute inset-0 z-20 bg-background/40 backdrop-blur-[1px] flex items-center justify-center p-8 text-center">
            <div className="bg-white/95 p-6 rounded-xl shadow-2xl border border-primary/10 space-y-4 animate-in zoom-in duration-500">
               <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary">
                 <AlertCircle className="w-7 h-7" />
               </div>
               <div className="space-y-1">
                <h3 className="text-sm font-black text-foreground">المساعد الذكي في استراحة</h3>
                <p className="text-[10px] font-bold text-muted-foreground leading-relaxed">
                  نظام الرد الذكي غير مفعل حالياً من قبل الإدارة.
                </p>
               </div>
               <Button 
                onClick={() => window.open(whatsappLink, '_blank')}
                className="bg-[#25D366] hover:bg-[#1fb355] text-white text-[11px] font-black rounded-md h-12 w-full shadow-lg gap-2"
               >
                 <SendHorizontal className="w-4 h-4 rotate-180" />
                 واتساب الشيف
               </Button>
            </div>
          </div>
        )}

        {messages.map((msg, index) => {
          const isAI = msg.sender === 'ai';
          return (
            <React.Fragment key={msg.id}>
              <div 
                className={cn(
                  "flex w-full animate-in fade-in slide-in-from-bottom-2 duration-300",
                  isAI ? "justify-start" : "justify-end"
                )}
              >
                <div className={cn(
                  "p-3.5 rounded-xl text-[12px] leading-relaxed shadow-sm relative max-w-[85%] break-words overflow-hidden",
                  isAI 
                    ? "bg-white text-foreground border border-border/20 rounded-br-none text-right" 
                    : "bg-primary text-white rounded-bl-none text-right font-bold"
                )}>
                  <MessageFormatter text={msg.text} isAI={isAI} />
                  <span className={cn(
                    "text-[8px] opacity-30 mt-2 block font-black",
                    isAI ? "text-right" : "text-left"
                  )}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>

              {isAI && index === 0 && messages.length === 1 && activeFaqs.length > 0 && (
                <div className="flex flex-col gap-2 mt-2 animate-in fade-in slide-in-from-bottom-2 duration-700">
                  <div className="flex items-center gap-2 px-1">
                    <HelpCircle className="w-3 h-3 text-primary/40" />
                    <p className="text-[9px] font-black text-muted-foreground/60 uppercase tracking-[0.2em]">أسئلة شائعة:</p>
                  </div>
                  <div className="flex flex-col gap-2 items-start w-full px-1">
                    {activeFaqs.slice(0, 4).map((faq) => (
                      <button
                        key={faq.id}
                        onClick={() => handleSend(faq.question)}
                        className="bg-white border border-border/40 px-4 py-3 rounded-md text-[11px] font-black text-[#403332] hover:bg-primary/5 active:scale-[0.98] transition-all text-right shadow-sm w-full border-r-4 border-r-primary/20"
                      >
                        {faq.question}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}
        
        {isLoading && (
          <div className="flex justify-start animate-in slide-in-from-left-2 duration-300">
            <div className="bg-white p-3 rounded-xl border border-border/10 rounded-br-none shadow-sm flex items-center gap-3">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce duration-700" />
                <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce duration-700 delay-150" />
                <span className="w-1.5 h-1.5 bg-primary/80 rounded-full animate-bounce duration-700 delay-300" />
              </div>
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">تفكّر...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-border/20 bg-white shadow-[0_-4px_12px_rgba(0,0,0,0.03)] shrink-0 z-20">
        <div className="relative flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleBottomNav}
            className="w-11 h-11 rounded-md text-primary shrink-0 active:scale-90 transition-all bg-secondary/10 hover:bg-primary/5"
          >
            {isBottomNavVisible ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
          </Button>

          <input 
            type="text"
            disabled={aiSettings?.enabled === false}
            placeholder='سولفي ويايه...'
            className="flex-grow h-11 pl-11 pr-4 rounded-lg bg-secondary/10 border border-border/40 text-[12px] font-bold focus:ring-2 focus:ring-primary/10 transition-all outline-none text-right"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            dir="rtl"
          />
          <Button 
            size="icon"
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading || aiSettings?.enabled === false}
            className="absolute left-1.5 w-8 h-8 rounded-md bg-primary text-white shadow-lg active:scale-90 transition-all"
          >
            <SendHorizontal className="w-4 h-4 rotate-180" />
          </Button>
        </div>
        <p className="text-[7px] text-center text-muted-foreground mt-2 font-black uppercase tracking-[0.1em] opacity-60">
          المساعد الذكي لشيف آية - قد يرتكب النظام أخطاءً، يرجى التأكيد عبر واتساب عند الحاجة
        </p>
      </div>
    </div>
  );
}
