
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { SendHorizontal, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { chefAyoAssistant } from '@/ai/flows/chef-ayo-assistant-flow';

interface Message {
  id: string;
  text: string;
  sender: 'ai' | 'user';
  timestamp: Date;
}

export default function AIAssistantPage() {
  const { language, isBottomNavVisible, toggleBottomNav } = useApp();
  const [mounted, setMounted] = useState(false);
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
    setMounted(true);
  }, []);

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
    <div className={cn(
      "fixed inset-x-0 top-16 z-30 flex flex-col bg-background transition-all duration-300 max-w-[450px] mx-auto",
      isBottomNavVisible ? "bottom-[72px]" : "bottom-0"
    )}>
      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-grow overflow-y-auto p-4 space-y-4 no-scrollbar bg-[#f0f2f5]/30 relative"
      >
        {/* Geometric Background Pattern */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.06] z-0 overflow-hidden">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="thin-line-pattern-ai" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
                {/* Thin Triangles */}
                <path d="M40 0 L80 80 L0 80 Z" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-primary" />
                <path d="M20 20 L60 20 L40 60 Z" stroke="currentColor" strokeWidth="0.4" fill="none" className="text-primary" />
                
                {/* Thin Circles */}
                <circle cx="40" cy="40" r="30" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-accent" />
                <circle cx="40" cy="40" r="10" stroke="currentColor" strokeWidth="0.3" fill="none" className="text-accent" />
                
                {/* Intersecting Thin Lines */}
                <path d="M0 0 L80 80 M80 0 L0 80" stroke="currentColor" strokeWidth="0.2" fill="none" className="text-muted-foreground" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#thin-line-pattern-ai)" />
          </svg>
        </div>

        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={cn(
              "flex flex-col max-w-[85%] animate-in fade-in slide-in-from-bottom-2 duration-300 relative z-10",
              msg.sender === 'ai' ? "mr-0 ml-auto items-end" : "ml-0 mr-auto items-start"
            )}
          >
            <div className={cn(
              "p-3 rounded-xl text-xs font-bold leading-relaxed shadow-sm relative",
              msg.sender === 'ai' 
                ? "bg-white text-foreground border border-border/10 rounded-br-none" 
                : "bg-accent text-white rounded-bl-none"
            )}>
              {msg.text}
              <span className={cn(
                "text-[8px] opacity-60 mt-1 block",
                msg.sender === 'ai' ? "text-right" : "text-left"
              )}>
                {mounted ? msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
              </span>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex flex-col max-w-[85%] mr-0 ml-auto items-end animate-in fade-in duration-300 relative z-10">
            <div className="bg-white p-2.5 rounded-xl border border-border/10 rounded-br-none shadow-sm flex items-center gap-2">
              <Loader2 className="w-3 h-3 animate-spin text-primary/60" />
              <span className="text-[9px] font-black text-muted-foreground animate-pulse uppercase">يفكر...</span>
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
            placeholder={language === 'ar' ? 'اكتبي ما تشعرين به...' : 'How are you feeling?'}
            className="flex-grow h-11 pl-11 pr-4 rounded-lg bg-secondary/10 border border-border/20 text-xs font-bold focus:ring-2 focus:ring-primary/10 transition-all outline-none"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <Button 
            size="icon"
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute left-1.5 w-8 h-8 rounded-md bg-primary hover:bg-accent text-white shadow-md active:scale-90 transition-all disabled:opacity-50"
          >
            <SendHorizontal className={cn("w-4 h-4", language === 'ar' && "rotate-180")} />
          </Button>
        </div>
        <p className="text-[8px] text-center text-muted-foreground mt-2 font-medium opacity-50">
          {language === 'ar' 
            ? 'المساعد الذكي قد يخطئ، للحالات الطارئة تواصلي عبر واتساب' 
            : 'AI can make mistakes, for emergencies use WhatsApp'}
        </p>
      </div>
    </div>
  );
}
