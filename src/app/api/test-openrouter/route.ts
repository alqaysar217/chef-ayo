import { NextResponse } from 'next/server';

/**
 * @fileOverview Endpoint مؤمن لفحص استقرار نماذج OpenRouter.
 */

export async function POST(request: Request) {
  try {
    // محاولة الحصول على البيانات مع تأمين إضافي
    const body = await request.json().catch(() => ({}));
    const { apiKey: rawApiKey, models, prompt: rawPrompt } = body;
    
    // تنظيف المدخلات
    const apiKey = (rawApiKey || '').replace(/['"\s\t\n\r]/g, '').trim();
    const testPrompt = (rawPrompt || 'هلا بيج عيوني، شنو تنصحيني آكل؟ 😊🤍').trim().substring(0, 200);

    if (!apiKey) {
      return NextResponse.json({ error: 'API Key is required' }, { status: 400 });
    }

    if (!models || !Array.isArray(models)) {
      return NextResponse.json({ error: 'Models list is required' }, { status: 400 });
    }

    const testResults = await Promise.all(models.map(async (model: string) => {
      const startTime = Date.now();
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // مهلة 15 ثانية للفحص

      try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
            'X-Title': 'Chef Ayo Security Tester',
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: testPrompt }],
            temperature: 0.5,
            max_tokens: 300
          }),
          signal: controller.signal,
        });

        const latencyMs = Date.now() - startTime;
        clearTimeout(timeoutId);

        if (!response.ok) {
          return { model, ok: false, status: response.status, latencyMs, error: 'Failed' };
        }

        const data = await response.json();
        const rawReply = data.choices?.[0]?.message?.content || '';
        const reply = rawReply.replace(/<(think|reasoning)>[\s\S]*?<\/\1>/gi, '').trim();
        const hasEmojiPair = /😊🤍/.test(reply);

        return { model, ok: true, status: 200, latencyMs, reply: reply.substring(0, 100) + '...', hasEmojiPair };
      } catch (err: any) {
        clearTimeout(timeoutId);
        return { model, ok: false, status: 'ERR', latencyMs: Date.now() - startTime, error: 'Timeout/Error' };
      }
    }));

    return NextResponse.json({ results: testResults });
  } catch (error: any) {
    return NextResponse.json({ error: 'Security violation or server error' }, { status: 500 });
  }
}