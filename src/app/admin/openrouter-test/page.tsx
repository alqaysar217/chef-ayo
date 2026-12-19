'use client';

import React, { useState } from 'react';
import { 
  Zap, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  ShieldCheck, 
  Play,
  Key,
  MessageSquare,
  History,
  Timer,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface TestResult {
  model: string;
  ok: boolean;
  status: string | number;
  latencyMs: number;
  reply?: string;
  error?: string;
  hasEmojiPair?: boolean;
}

export default function OpenRouterTestPage() {
  const [apiKey, setApiKey] = useState('');
  const [testPrompt, setTestPrompt] = useState('هلا بيج عيوني، اني طالبة وتعبانة من الدراسة، شنو تنصحيني آكل من بوتيك شيف آية؟ 😊🤍');
  const [models, setModels] = useState([
    'openrouter/free',
    'google/gemini-2.0-flash-lite-preview-02-05:free',
    'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    'z-ai/glm-5.3:free',
    'liquid/lfm-3-1.7b:free'
  ]);
  const [newModel, setNewModel] = useState('');
  const [results, setResults] = useState<TestResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleAddModel = () => {
    if (newModel && !models.includes(newModel)) {
      setModels([...models, newModel]);
      setNewModel('');
    }
  };

  const handleRemoveModel = (m: string) => {
    setModels(models.filter(item => item !== m));
  };

  const runStabilityTest = async () => {
    if (!apiKey) return;
    setIsLoading(true);
    setResults([]);

    try {
      const response = await fetch('/api/test-openrouter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey, models, prompt: testPrompt }),
      });

      const data = await response.json();
      if (data.results) {
        // ترتيب النتائج: الناجحة أولاً من الأسرع للأبطأ، ثم الفاشلة
        const sorted = [...data.results].sort((a: TestResult, b: TestResult) => {
          if (a.ok && !b.ok) return -1;
          if (!a.ok && b.ok) return 1;
          if (a.ok && b.ok) return a.latencyMs - b.latencyMs;
          return 0;
        });
        setResults(sorted);
      }
    } catch (e) {
      console.error("Test failed", e);
    } finally {
      setIsLoading(false);
    }
  };

  const stableResults = results.filter(r => r.ok);
  const bestModel = stableResults.length > 0 ? stableResults[0] : null;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20 relative z-10" dir="rtl">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-primary/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-sm">
            <Zap className="w-6 h-6" />
          </div>
          <div className="text-right">
            <h1 className="text-2xl font-black text-foreground tracking-tight">مختبر نماذج OpenRouter</h1>
            <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] opacity-60">فحص استقرار وسرعة الردود المجانية</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Settings Card */}
        <Card className="border-none shadow-sm bg-white/80 backdrop-blur-sm ring-1 ring-border/20 overflow-hidden">
          <CardHeader className="bg-primary/5 py-3 border-b border-border/10">
            <CardTitle className="text-[11px] font-black uppercase tracking-widest flex items-center gap-2">
              <Key className="w-4 h-4 text-primary" />
              إعدادات الفحص
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">OpenRouter API Key (مؤقت)</label>
              <Input 
                type="password"
                placeholder="sk-or-v1-..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="h-12 bg-white border-border/40 font-mono text-[12px] text-left"
                dir="ltr"
              />
              <p className="text-[9px] text-muted-foreground/60 italic">لن يتم حفظ المفتاح في السيرفر أو المتصفح.</p>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">رسالة الاختبار</label>
              <Input 
                value={testPrompt}
                onChange={(e) => setTestPrompt(e.target.value)}
                className="h-12 bg-white border-border/40 text-[12px] font-bold text-right"
              />
            </div>
            <Button 
              onClick={runStabilityTest}
              disabled={isLoading || !apiKey}
              className="w-full h-14 bg-primary hover:bg-accent text-white font-black shadow-lg shadow-primary/20 gap-3"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  <span>بدء اختبار الاستقرار</span>
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Models Manager */}
        <Card className="border-none shadow-sm bg-white/80 backdrop-blur-sm ring-1 ring-border/20 overflow-hidden">
          <CardHeader className="bg-primary/5 py-3 border-b border-border/10">
            <CardTitle className="text-[11px] font-black uppercase tracking-widest flex items-center gap-2">
              <History className="w-4 h-4 text-primary" />
              قائمة النماذج المراد فحصها
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="flex gap-2">
              <Input 
                placeholder="أضفي موديل جديد (مثلاً: anthropic/claude-3)..."
                value={newModel}
                onChange={(e) => setNewModel(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddModel()}
                className="h-11 bg-white border-border/40 text-[11px] font-mono text-left"
                dir="ltr"
              />
              <Button onClick={handleAddModel} size="icon" variant="outline" className="h-11 w-11 shrink-0">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-2 max-h-[160px] overflow-y-auto custom-scrollbar">
              {models.map((m) => (
                <div key={m} className="flex items-center justify-between p-2.5 bg-secondary/10 rounded-md border border-border/30 group">
                  <span className="text-[10px] font-mono truncate text-left dir-ltr">{m}</span>
                  <button onClick={() => handleRemoveModel(m)} className="text-muted-foreground/40 hover:text-destructive transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {results.length > 0 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-700">
          {/* Summary Box */}
          <div className={cn(
            "p-5 rounded-2xl flex items-center justify-between shadow-sm border",
            stableResults.length > 0 ? "bg-emerald-50 border-emerald-200 text-emerald-900" : "bg-rose-50 border-rose-200 text-rose-900"
          )}>
            <div className="flex items-center gap-4">
              <div className={cn(
                "w-14 h-14 rounded-full flex items-center justify-center text-white shadow-xl",
                stableResults.length > 0 ? "bg-emerald-500 shadow-emerald-200" : "bg-rose-500 shadow-rose-200"
              )}>
                {stableResults.length > 0 ? <ShieldCheck className="w-7 h-7" /> : <AlertCircle className="w-7 h-7" />}
              </div>
              <div className="space-y-0.5">
                <h3 className="font-black text-sm uppercase">تقرير الاستقرار</h3>
                <p className="text-[11px] font-bold opacity-80">
                  {stableResults.length} موديلات استجابت بنجاح من أصل {results.length}.
                </p>
              </div>
            </div>
            {bestModel && (
              <div className="text-left border-r border-emerald-200 pr-6 hidden sm:block">
                <p className="text-[10px] font-black uppercase text-emerald-600 tracking-tighter">الأسرع والأكثر ثباتاً</p>
                <p className="font-mono text-[11px] font-black">{bestModel.model.split('/').pop()}</p>
              </div>
            )}
          </div>

          {/* Detailed Results */}
          <div className="grid grid-cols-1 gap-4">
            {results.map((res, i) => (
              <Card key={i} className={cn(
                "border-none shadow-sm transition-all overflow-hidden bg-white/90 ring-1",
                res.ok ? "ring-emerald-500/20" : "ring-rose-500/20"
              )}>
                <CardContent className="p-0 flex flex-col md:flex-row">
                  <div className={cn(
                    "md:w-1/3 p-5 flex flex-col justify-center gap-3",
                    res.ok ? "bg-emerald-50/30" : "bg-rose-50/30"
                  )}>
                    <div className="flex items-center gap-3">
                      {res.ok ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <h4 className="text-[11px] font-black font-mono truncate text-left" dir="ltr">{res.model.split('/').pop()}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={cn(
                            "text-[9px] font-black uppercase tracking-tighter px-2 py-0.5 rounded text-white",
                            res.ok ? "bg-emerald-500" : "bg-rose-500"
                          )}>
                            HTTP {res.status}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 border-t border-border/10 pt-3">
                      <div className="flex items-center gap-1.5">
                        <Timer className="w-3.5 h-3.5 text-muted-foreground/60" />
                        <span className="text-[10px] font-black">{res.latencyMs}ms</span>
                      </div>
                      {res.ok && res.hasEmojiPair && (
                        <div className="flex items-center gap-1.5 text-primary">
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span className="text-[10px] font-black">😊🤍 OK</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex-grow p-5 text-right bg-white">
                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-2 border-b border-border/10 pb-1 flex items-center justify-between">
                      <span>معاينة المخرجات</span>
                      {res.ok && <span className="text-emerald-500 font-black">مستقر</span>}
                    </p>
                    <div className="text-[12px] font-bold text-foreground/80 leading-relaxed italic line-clamp-4">
                      {res.ok ? `"${res.reply}"` : (
                        <span className="text-rose-500 non-italic font-bold">
                          خطأ: {res.error}
                        </span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="pt-10 text-center opacity-30">
        <p className="text-[9px] font-black uppercase tracking-[0.4em]">
          Stability Lab v1.1 - OpenRouter Monitor
        </p>
      </div>
    </div>
  );
}
