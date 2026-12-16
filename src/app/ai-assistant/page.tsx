'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Sparkles, Send, ArrowRight, ArrowLeft, Bot, User, Loader2, MessageCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { chefAyoAssistant } from '@/ai/flows/chef-ayo-assistant-flow';

interface Message {
  id: string;
  text: string;
  sender: 'ai' | 'user';
  timestamp: Date;
}

export default function AIAssistantPage() {
  const { t, language } = useApp();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: language === 'ar' 
        ? 'أهلاً بكِ في مطبخ شيف آية! 😋 أنا مساعدكِ الذكي، كيف يمكنني مساعدتكِ اليوم؟ هل تبحثين عن وجبة تناسب مزاجكِ أم لديكِ استفسار؟' 
        : 'Welcome to Chef Ayo\'s kitchen! 😋 I am your AI assistant. How can I help you today? Looking for a meal to match your mood or have a question?',
      sender: 'ai',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await chefAyoAssistant({ query: input });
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
          ? 'عذراً، حدث خطأ ما. يرجى المحاولة مرة أخرى.' 
          : 'Sorry, something went wrong. Please try again.',
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-136px)] bg-background">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border/30 flex items-center gap-3 bg-white/50 backdrop-blur-md sticky top-0 z-10">
        <button 
          onClick={() => router.back()} 
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-secondary/30 transition-all active:scale-90 text-foreground/70"
        >
          {language === 'ar' ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <Sparkles className="w-4 h-4 fill-current" />
          </div>
          <h1 className="text-sm font-black text-foreground uppercase tracking-tight">
            {t('navAI')}
          </h1>
        </div>
      </div>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-grow overflow-y-auto p-4 space-y-4 no-scrollbar"
      >
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={cn(
              "flex items-end gap-2 max-w-[85%]",
              msg.sender === 'user' ? "mr-0 ml-auto flex-row-reverse" : "mr-auto ml-0"
            )}
          >
            <div className={cn(
              "w-7 h-7 rounded-full flex items-center justify-center shrink-0 border border-border/20 shadow-sm",
              msg.sender === 'user' ? "bg-accent text-white" : "bg-white text-primary"
            )}>
              {msg.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
            </div>
            <div className={cn(
              "p-3 rounded-2xl text-xs font-bold leading-relaxed shadow-sm",
              msg.sender === 'user' 
                ? "bg-accent text-white rounded-br-none" 
                : "bg-white text-foreground border border-border/20 rounded-bl-none"
            )}>
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-end gap-2 max-w-[85%] mr-auto ml-0">
            <div className="w-7 h-7 rounded-full bg-white text-primary flex items-center justify-center shrink-0 border border-border/20">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="bg-white p-3 rounded-2xl border border-border/20 rounded-bl-none shadow-sm flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-primary/60" />
              <span className="text-[10px] font-black text-muted-foreground animate-pulse uppercase">يفكر...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-border/30 bg-white shadow-[0_-4px_12px_rgba(0,0,0,0.02)]">
        <div className="relative flex items-center gap-2">
          <input 
            type="text"
            placeholder={language === 'ar' ? 'اكتبي ما تشعرين به أو أي استفسار...' : 'Describe your mood or ask anything...'}
            className="flex-grow h-12 pl-4 pr-12 rounded-xl bg-secondary/5 border border-border/40 text-xs font-bold focus:ring-2 focus:ring-primary/20 transition-all outline-none"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <Button 
            size="icon"
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute left-1.5 w-9 h-9 rounded-lg bg-primary hover:bg-accent text-white shadow-md active:scale-90 transition-all disabled:opacity-50"
          >
            <Send className={cn("w-4 h-4", language === 'ar' && "rotate-180")} />
          </Button>
        </div>
        <p className="text-[9px] text-center text-muted-foreground mt-3 font-medium opacity-60">
          {language === 'ar' 
            ? 'المساعد الذكي قد يخطئ، للحالات الطارئة تواصلي معنا عبر واتساب' 
            : 'AI can make mistakes, for emergencies contact us via WhatsApp'}
        </p>
      </div>
    </div>
  );
}
