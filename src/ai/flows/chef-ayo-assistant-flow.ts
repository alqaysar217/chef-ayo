
'use server';

/**
 * @fileOverview Chef Ayo Smart Assistant with Enhanced Stability and Fallback Logic.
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

  // ترتيب الموديلات حسب السرعة والاستقرار لضمان الاستجابة
  const models = [
    'google/gemini-2.0-flash-lite-preview-02-05:free',
    'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    'z-ai/glm-5.3:free',
    'openrouter/free'
  ];

  // تبسيط البيانات المرسلة للسرعة القصوى
  const productsContext = input.products && input.products.length > 0
    ? input.products
        .filter(p => p.available && !p.isDeleted)
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .slice(0, 50) 
        .map(p => `- ${p.name_ar}: ${p.priceOnRequest ? 'حسب الطلب' : p.price + ' د.ع'}`)
        .join('\n')
    : 'القائمة متوفرة في قسم المنيو.';

  const systemPrompt = `أنتِ "المساعد الذكي" لبوتيك "شيف آية" (Chef Ayo Boutique) في ديالى.

شخصيتكِ: مضيفة ودودة بلهجة عراقية بيضاء (نورتينا، عيوني، تدللين).
شعاركِ: "كل مشكلة والها اكله تحلها" (يُذكر فقط عند اقتراح أكلة محددة).

فهم الطلبات:
- عند السؤال عن (الوجبات، المنيو، القائمة، الأكلات): اعرضي الأصناف في "جدول Markdown" مرتب (الصنف | السعر).
- اللغة: العربية فقط.
- الإيموجي: الزوج (😊🤍) لمرة واحدة في نهاية الرد.
- التوصيل: داخل ديالى حصراً.
- الطلب: عبر واتساب: https://wa.me/9647767060752

المعلومات المتاحة:
${productsContext}

أجيبي باختصار وذكاء.`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...(input.history || []).slice(-4).map(h => ({
      role: h.role === 'assistant' || h.role === 'model' ? 'assistant' : 'user',
      content: h.content,
    })),
    { role: 'user', content: userQuery },
  ];

  // محاولة الاتصال بالنماذج المتاحة بالتتابع (Fallback logic)
  for (const model of models) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000); // مهلة 12 ثانية لكل محاولة

      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
          'X-Title': 'Chef Ayo Boutique',
        },
        body: JSON.stringify({ model, messages, temperature: 0.6 }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      if (!response.ok) continue;

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content;

      if (aiResponse) {
        const cleaned = aiResponse
          .replace(/<(think|reasoning)>[\s\S]*?<\/\1>/gi, '')
          .replace(/[^\u0000-\u007F\u0600-\u06FF\s😊🤍|:.-]/gu, '')
          .trim();
        return { message: cleaned };
      }
    } catch (error) {
      continue; // الانتقال للموديل التالي في حال حدوث خطأ أو انتهاء المهلة
    }
  }

  return { message: 'يا غالية عيوني، صار عندي ضغط بسيط بالاتصال. تكدرين تتواصلين وي الشيف مباشرة وتدللين 😊🤍' };
}
