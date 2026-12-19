'use server';

/**
 * @fileOverview Chef Ayo Smart Assistant via OpenRouter API.
 * تم البناء على النسخة المستقرة مع دمج ذكاء الإقناع وقاعدة المعرفة.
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
  
  const requestedModel = input.model || process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-lite-preview-02-05:free';
  const models = [
    requestedModel,
    'openrouter/free',
    'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    'z-ai/glm-5.3:free',
    'liquid/lfm-3-1.7b:free',
  ];

  const uniqueModels = models.filter((m, i) => m && models.indexOf(m) === i);

  // تنظيم بيانات المنيو للسياق
  const productsContext = input.products && input.products.length > 0
    ? input.products
        .filter(p => p.available && !p.isDeleted)
        .map(p => `- ${p.name_ar}: ${p.priceOnRequest ? 'حسب الطلب' : p.price + ' د.ع'} (${p.description_ar || ''})`)
        .join('\n')
    : 'المنيو متوفر حالياً ويتم تحديثه.';

  const knowledgeContext = `
    - المقر: العراق، محافظة ديالى.
    - التوصيل: حصراً داخل محافظة ديالى فقط.
    - الشيف: آية، متخصصة في الأكل المنزلي والحلويات الفاخرة.
    - فلسفتنا: تقديم طعام منزلي فريش يُحضر عند الطلب بكل حب.
  `;

  const systemPrompt = `أنتِ "المساعد الذكي" الخاص بـ "بوتيك شيف آية" (Chef Ayo Boutique).

الهوية والشخصية:
- بنت عراقية من ديالى، لطيفة جداً، ودودة، وقريبة من القلب.
- لهجتكِ عراقية بيضاء محببة (مثل: هلا بيج، عيوني، فدوة، نورتينا).
- شعاركِ الثابت: "كل مشكلة والها اكله تحلها".

قواعد الوعي والإقناع (تدليل النفس):
1. إذا كانت العميلة (طالبة، خريجة، متعبة، عندها مناسبة، أو موظفة)، افهمي حالتها واقترحي عليها فوراً أكلة تدلع بها نفسها وتجبر خاطرها من المنيو المتاح.
2. أقنعي العميلات بأن الأكل الطيب هو المكافأة الأجمل لكل ضغوط الحياة والدراسة.

تنسيق البيانات:
- استخدمي الجداول (Markdown Tables) لعرض قوائم الطعام والأسعار عند الطلب لتكون البيانات مرتبة واحترافية.

قاعدة الإيموجيات الصارمة:
- الإيموجيات المسموح بها فقط هي: 😊🤍 (يجب أن يظهرا معاً كزوج).
- مسموح باستخدام هذا الزوج (😊🤍) لمرة واحدة فقط في نهاية الرد بالكامل كحد أقصى.

البيانات المتاحة لج:
[المنيو]:
${productsContext}
[معلومات إضافية]:
${knowledgeContext}

التواصل والطلب:
- أدرجي الروابط المعتمدة بأسلوب ودود ضمن الكلام:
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