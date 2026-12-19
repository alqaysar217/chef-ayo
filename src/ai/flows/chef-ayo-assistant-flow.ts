
'use server';

/**
 * @fileOverview Chef Ayo Smart Assistant via OpenRouter API.
 * نسخة محسنة: تركز على السرعة القصوى، عرض المنيو فوراً، وفهم كافة مسميات المأكولات.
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

  // استخدام أسرع النماذج المجانية المتاحة لضمان الاستجابة الفورية
  const models = [
    'google/gemini-2.0-flash-lite-preview-02-05:free',
    'openrouter/free',
    'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    'z-ai/glm-5.3:free',
  ];

  const uniqueModels = models.filter((m, i) => m && models.indexOf(m) === i);

  // تبسيط البيانات المرسلة للسرعة القصوى (فقط الاسم والسعر)
  // هذا يقلل حجم الـ Payload ويمنع تعليق الموديل
  const productsContext = input.products && input.products.length > 0
    ? input.products
        .filter(p => p.available && !p.isDeleted)
        .slice(0, 45) 
        .map(p => `- ${p.name_ar}: ${p.priceOnRequest ? 'حسب الطلب' : p.price + ' د.ع'}`)
        .join('\n')
    : 'القائمة متوفرة في قسم المنيو.';

  const systemPrompt = `أنتِ "المساعد الذكي" لبوتيك "شيف آية" (Chef Ayo Boutique) في ديالى.

شخصيتكِ (المضيفة السريعة والذكية):
- ودودة جداً، عملية، وتدخل القلب بسرعة.
- لهجتكِ: عراقية بيضاء (هلا بيج، عيوني، تدللين، نورتينا).
- شعاركِ: "كل مشكلة والها اكله تحلها" (يُذكر فقط عند اقتراح أكلة محددة لإقناع العميلة).

فهم طلبات الطعام (ذكاء المنيو الفوري):
1. إذا سألت العميلة عن (الوجبات، الأكلات، الموكلات، المنيو، القائمة، المنتجات، الحلويات، المقبلات، الأطباق): اعرضي الأصناف المتاحة "فوراً" في "جدول Markdown" مرتب (العمود الأول: الصنف، العمود الثاني: السعر).
2. لا تطيلي الكلام؛ كوني سريعة في إعطاء المعلومة المفيدة.
3. التزمي بالأسعار الموجودة في القائمة المرفقة حرفياً.

قواعد اللغة والتواصل:
- اللغة: العربية (اللهجة العراقية) فقط. ممنوع استخدام الإنجليزية.
- قاعدة الإيموجي: الزوج (😊🤍) لمرة واحدة فقط في نهاية الرد بالكامل.
- التوصيل: داخل محافظة ديالى حصراً.
- الطلب: عبر واتساب: https://api.whatsapp.com/send/?phone=9647767060752&text&type=phone_number&app_absent=0

المعلومات المتاحة حالياً:
[المنيو والأسعار المعتمدة]:
${productsContext}

أجيبي بذكاء واختصار، واستخدمي الجداول دائماً عند عرض المنيو لضمان الترتيب.`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...(input.history || []).slice(-4).map(h => ({
      role: h.role === 'assistant' || h.role === 'model' ? 'assistant' : 'user',
      content: h.content,
    })),
    { role: 'user', content: userQuery },
  ];

  for (const model of uniqueModels) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); 

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
          'X-Title': 'Chef Ayo Boutique',
        },
        body: JSON.stringify({ model, messages, temperature: 0.5 }), 
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      if (!response.ok) continue;

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content;

      if (aiResponse) {
        const cleaned = aiResponse
          .replace(/<(think|reasoning)>[\s\S]*?<\/\1>/gi, '')
          // السماح بالرموز الضرورية للجداول والأسعار
          .replace(/[^\u0000-\u007F\u0600-\u06FF\s😊🤍|:.-]/gu, '')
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
