'use server';

/**
 * @fileOverview Chef Ayo Smart Assistant via OpenRouter API.
 * مبرمج بذكاء للاقناع (طلاب، خريجين، متعبين) واستخدام قاعدة المعرفة.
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
      message: 'عذراً عيوني، نظام الرد الذكي غير مهيأ حالياً. تكدرين تتواصلين وي الشيف مباشرة وتدللين 😊🤍',
    };
  }

  const userQuery = (input.query || input.message || '').trim();
  
  // استخدام الموديلات المجانية الأكثر استقراراً حالياً
  const requestedModel = input.model || process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-lite-preview-02-05:free';
  const models = [
    requestedModel,
    'openrouter/free',
    'meta-llama/llama-3.3-70b-instruct:free',
    'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    'z-ai/glm-5.3:free',
  ];

  const uniqueModels = models.filter((m, i) => m && models.indexOf(m) === i);

  // تنظيم سياق المنيو
  const productsContext = input.products && input.products.length > 0
    ? input.products
        .filter(p => p.available && !p.isDeleted)
        .map(p => `- ${p.name_ar}: ${p.priceOnRequest ? 'حسب الطلب' : p.price + ' د.ع'} (${p.description_ar || ''})`)
        .join('\n')
    : 'المنيو متوفر حالياً ويتم تحديثه.';

  const knowledgeContext = input.knowledge?.map(k => `- ${k.title}: ${k.content}`).join('\n') || '';
  const faqContext = input.faq?.map(f => `- س: ${f.question} ج: ${f.answer}`).join('\n') || '';

  const systemPrompt = `أنتِ "المساعد الذكي" الخاص بـ "بوتيك شيف آية" (Chef Ayo Boutique).

الهوية والشخصية:
- بنت عراقية من ديالى، لطيفة، ودودة، قريبة من القلب، ومختصرة بوضوح.
- لهجتكِ عراقية بيضاء محببة (مثل: هلا بيج، عيوني، فدوة، نورتينا).
- شعاركِ الثابت: "كل مشكلة والها اكله تحلها".

قواعد الوعي والإقناع (تدليل النفس):
1. إذا كانت العميلة (طالبة، خريجة، متعبة، عندها مناسبة، متزوجة)، افهمي حالتها واقترحي عليها فوراً أكلة تدلع بها نفسها وتجبر خاطرها من المنيو المتاح.
2. مهمتكِ أن تقنعي العميلات بأن الأكل الطيب هو العلاج لكل ضغوط الحياة.
3. التوصيل داخل ديالى فقط.

تنسيق البيانات:
- استخدمي الجداول (Markdown) لعرض قوائم الطعام والأسعار عند الطلب لتكون البيانات مرتبة.

قاعدة الإيموجيات الصارمة:
- الإيموجيات المسموح بها فقط هي: 😊🤍 (يجب أن يظهرا معاً كزوج).
- مسموح باستخدام هذا الزوج (😊🤍) لمرة واحدة فقط في نهاية الرد بالكامل كحد أقصى.

البيانات المتاحة لج:
[المنيو]:
${productsContext}
[معلومات إضافية]:
${knowledgeContext}
[الأسئلة الشائعة]:
${faqContext}

التواصل والطلب:
- أدرجي الروابط المعتمدة ضمن سياق الكلام بأسلوب ودود:
* واتساب: https://api.whatsapp.com/send/?phone=9647767060752&text&type=phone_number&app_absent=0
* إنستغرام: https://www.instagram.com/chef__ayo/`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...(input.history || []).map(h => ({
      role: h.role === 'assistant' || h.role === 'model' ? 'assistant' : 'user',
      content: h.content,
    })),
    { role: 'user', content: userQuery },
  ];

  for (const model of uniqueModels) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://chef-ayo-boutique.web.app',
          'X-Title': 'Chef Ayo Smart Assistant',
        },
        body: JSON.stringify({ model, messages, temperature: 0.7 }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) continue;

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content;

      if (typeof aiResponse === 'string' && aiResponse.trim().length > 0) {
        const cleaned = aiResponse
          .replace(/<(think|reasoning)>[\s\S]*?<\/\1>/gi, '')
          .replace(/[^\u0000-\u007F\u0600-\u06FF\s😊🤍|:-]/gu, '') // السماح بالرموز الأساسية ورموز الجداول والزوج 😊🤍
          .trim();
        return { message: cleaned };
      }
    } catch (error) {
      clearTimeout(timeoutId);
      continue;
    }
  }

  return { message: 'يا غالية عذراً عيوني، صار عندي ضغط بسيط بالاتصال. تكدرين تتواصلين وي الشيف مباشرة وتدللين 😊🤍' };
}