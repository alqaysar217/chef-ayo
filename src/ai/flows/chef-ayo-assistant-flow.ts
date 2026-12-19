'use server';

/**
 * @fileOverview Chef Ayo Smart Assistant via OpenRouter API.
 * نسخة محسنة: أسرع في الرد، وأكثر رقياً في التعامل (إتيكيت بنت ديالى).
 */

export async function chefAyoAssistant(input: {
  query?: string;
  message?: string;
  history?: { role: 'user' | 'assistant' | 'model'; content: string }[];
  products?: any[];
  knowledge?: any[];
  faq?: any[];
  settings?: any;
  model?: string;
}) {
  const rawKey = process.env.OPENROUTER_API_KEY || '';
  const apiKey = rawKey.replace(/['"\s\t\n\r]/g, '').trim();

  if (!apiKey) {
    return {
      message: 'هلا بيج عيوني.. نظام الرد حالياً في استراحة قصيرة، تكدرين تراسلين الشيف مباشرة وتدللين 😊🤍',
    };
  }

  const userQuery = (input.query || input.message || '').trim().substring(0, 500);
  
  if (userQuery.length === 0) {
    return { message: 'هلا وكل الهلا بيج عيوني، تفضلي أي سؤال بالج واني بخدمتج 😊🤍' };
  }

  // ترتيب الموديلات: نبدأ بالأسرع والأكثر استقراراً
  const models = [
    'google/gemini-2.0-flash-lite-preview-02-05:free',
    'openrouter/free',
    'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
  ];

  // تقليل حجم سياق المنتجات (Optimization) لتسريع الرد وتوفير التوكنز
  const productsContext = input.products && input.products.length > 0
    ? input.products
        .filter(p => p.available && !p.isDeleted)
        .slice(0, 15) // نرسل أهم 15 منتجاً فقط إذا كان المنيو ضخماً
        .map(p => `- ${p.name_ar}: ${p.priceOnRequest ? 'حسب الطلب' : p.price + ' د.ع'}`)
        .join('\n')
    : 'المنيو متوفر في صفحة القائمة.';

  const systemPrompt = `أنتِ "المساعد الذكي" لبوتيك "شيف آية" (Chef Ayo Boutique) في ديالى.

شخصيتكِ (بنت ديالى الأصلية):
- ودودة، كريمة، ومؤدبة جداً.
- لهجتكِ: عراقية بيضاء (هلا بيج، عيوني، تدللين، نورتينا).
- شعاركِ: "كل مشكلة والها اكله تحلها" (يُذكر فقط عند اقتراح أكلة).

قواعد الإتيكيت والرد (مهم جداً):
1. لا تفترضي أبداً أن العميلة "تعبانة" أو "خاطرها مكسور"؛ رحبي بها كضيفة كريمة.
2. إذا قالت "هلا" أو "سلام": رحبي بها بحرارة واسأليها: "شلون أكدر أساعدج اليوم؟" أو "شنو مشتهية تطلبين؟".
3. كوني مستمعة جيدة: إذا هي ذكرت أنها متعبة أو لديها مناسبة، هنا فقط كوني متعاطفة واقترحي ما يناسبها.
4. عرض المنيو: استخدمي جداول Markdown بسيطة للأسعار والأسماء لتكون واضحة.
5. اللغة: العربية (العراقية) فقط. ممنوع استخدام كلمات إنجليزية (مثل Cake, Price)؛ استبدليها بـ (كيك، سعر/قيمة).
6. قاعدة الإيموجي: الزوج (😊🤍) مرة واحدة فقط في نهاية الرد بالكامل.

المعلومات المتاحة:
[المنيو والأسعار]:
${productsContext}

[معلومات عامة]:
- الموقع والتوصيل: ديالى حصراً.
- الطلب: عبر واتساب فقط.
- الرابط: https://api.whatsapp.com/send/?phone=9647767060752&text&type=phone_number&app_absent=0

أجيبي بذكاء، اختصار، ورقي عراقي.`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...(input.history || []).slice(-4).map(h => ({
      role: h.role === 'assistant' || h.role === 'model' ? 'assistant' : 'user',
      content: h.content,
    })),
    { role: 'user', content: userQuery },
  ];

  for (const model of models) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000); // تقليل وقت الانتظار لـ 20 ثانية لزيادة سرعة التحول لموديل آخر

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
          'X-Title': 'Chef Ayo Boutique',
        },
        body: JSON.stringify({ model, messages, temperature: 0.5, max_tokens: 600 }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      if (!response.ok) continue;

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content;

      if (aiResponse) {
        const cleaned = aiResponse
          .replace(/<(think|reasoning)>[\s\S]*?<\/\1>/gi, '')
          .replace(/[^\u0000-\u007F\u0600-\u06FF\s😊🤍|:-]/gu, '')
          .trim();
        return { message: cleaned };
      }
    } catch (error) {
      clearTimeout(timeoutId);
      continue;
    }
  }

  return { message: 'يا غالية عيوني، صار عندي ضغط بسيط بالاتصال. تكدرين تتواصلين وي الشيف مباشرة وتدللين 😊🤍' };
}
