import { NextResponse } from 'next/server';

/**
 * @fileOverview Endpoint لفحص استقرار وسرعة نماذج OpenRouter مع رؤوس الطلبات الصحيحة.
 */

export async function POST(request: Request) {
  try {
    const { apiKey: rawApiKey, models, prompt: rawPrompt } = await request.json();
    
    // تنظيف مفتاح الـ API من أي علامات اقتباس أو مسافات
    const apiKey = (rawApiKey || '').replace(/['"\s\t\n\r]/g, '').trim();
    const testPrompt = (rawPrompt || 'هلا بيج عيوني، اني طالبة وتعبانة من الدراسة، شنو تنصحيني آكل من بوتيك شيف آية؟ 😊🤍').trim();

    if (!apiKey) {
      return NextResponse.json({ error: 'API Key is required' }, { status: 400 });
    }

    if (!models || !Array.isArray(models)) {
      return NextResponse.json({ error: 'Models list is required' }, { status: 400 });
    }

    const testResults = await Promise.all(models.map(async (model: string) => {
      const startTime = Date.now();
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000); // مهلة 20 ثانية

      try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
            'X-Title': 'Chef Ayo Stability Tester',
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: testPrompt }],
            temperature: 0.7,
          }),
          signal: controller.signal,
        });

        const latencyMs = Date.now() - startTime;
        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorText = await response.text();
          return { 
            model, 
            ok: false, 
            status: response.status, 
            latencyMs, 
            error: `Error ${response.status}: ${errorText.substring(0, 100)}` 
          };
        }

        const data = await response.json();
        const rawReply = data.choices?.[0]?.message?.content || '';
        
        // تنظيف الرد من نصوص التفكير
        const reply = rawReply.replace(/<(think|reasoning)>[\s\S]*?<\/\1>/gi, '').trim();
        
        // التحقق من وجود زوج الإيموجي 😊🤍
        const hasEmojiPair = /😊🤍/.test(reply);

        return {
          model,
          ok: true,
          status: 200,
          latencyMs,
          reply,
          hasEmojiPair
        };
      } catch (err: any) {
        clearTimeout(timeoutId);
        const latencyMs = Date.now() - startTime;
        return {
          model,
          ok: false,
          status: err.name === 'AbortError' ? 'Timeout' : 'ERR',
          latencyMs,
          error: err.name === 'AbortError' ? 'انتهت مهلة الانتظار (20s)' : (err.message || 'خطأ غير معروف')
        };
      }
    }));

    return NextResponse.json({ results: testResults });
  } catch (error: any) {
    return NextResponse.json({ error: 'Server side error' }, { status: 500 });
  }
}
