'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { SendHorizontal, Bot, User, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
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
        className="flex-grow overflow-y-auto p-4 space-y-4 no-scrollbar bg-[#f0f2f5]/30"
      >
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={cn(
              "flex items-end gap-2 max-w-[88%] animate-in fade-in slide-in-from-bottom-2 duration-300",
              msg.sender === 'user' ? "mr-0 ml-auto flex-row-reverse" : "mr-auto ml-0"
            )}
          >
            <div className={cn(
              "w-7 h-7 rounded-full flex items-center justify-center shrink-0 border border-border/10 shadow-sm",
              msg.sender === 'user' ? "bg-accent text-white" : "bg-white text-primary"
            )}>
              {msg.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className={cn("w-3.5 h-3.5", !isLoading && "animate-pulse")} />}
            </div>
            <div className={cn(
              "p-3 rounded-xl text-xs font-bold leading-relaxed shadow-sm relative",
              msg.sender === 'user' 
                ? "bg-accent text-white rounded-br-none" 
                : "bg-white text-foreground border border-border/10 rounded-bl-none"
            )}>
              {msg.text}
              <span className={cn(
                "text-[8px] opacity-60 mt-1 block",
                msg.sender === 'user' ? "text-right" : "text-left"
              )}>
                {mounted ? msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
              </span>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-end gap-2 max-w-[85%] mr-auto ml-0 animate-in fade-in duration-300">
            <div className="w-7 h-7 rounded-full bg-white text-primary flex items-center justify-center shrink-0 border border-border/10">
              <Bot className="w-3.5 h-3.5 animate-pulse" />
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-border/10 rounded-bl-none shadow-sm flex items-center gap-2">
              <Loader2 className="w-3 h-3 animate-spin text-primary/60" />
              <span className="text-[9px] font-black text-muted-foreground animate-pulse uppercase">يفكر...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-3 border-t border-border/20 bg-white shadow-[0_-4px_12px_rgba(0,0,0,0.02)] shrink-0">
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
