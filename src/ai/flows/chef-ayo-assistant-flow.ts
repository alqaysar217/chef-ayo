'use server';

/**
 * @fileOverview Chef Ayo Smart Assistant via OpenRouter API.
 * نسخة مطورة مبنية على المنطق المستقر مع ذكاء الجداول والإقناع.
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
  
  // اختيار الموديلات الأكثر استقراراً بناءً على تقارير الفحص
  const requestedModel = input.model || process.env.OPENROUTER_MODEL || 'openrouter/free';
  const models = [
    requestedModel,
    'openrouter/free',
    'google/gemini-2.0-flash-lite-preview-02-05:free',
    'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    'z-ai/glm-5.3:free',
    'liquid/lfm-3-1.7b:free',
  ];

  const uniqueModels = models.filter((m, i) => m && models.indexOf(m) === i);

  // تحضير سياق المنتجات والمنيو بشكل مرتب
  const productsContext = input.products && input.products.length > 0
    ? input.products
        .filter(p => p.available && !p.isDeleted)
        .map(p => `- ${p.name_ar}: ${p.priceOnRequest ? 'حسب الطلب' : p.price + ' د.ع'} (${p.description_ar || ''})`)
        .join('\n')
    : 'المنيو متوفر حالياً ويتم تحديثه بألذ الأصناف.';

  // دمج قاعدة المعرفة والأسئلة الشائعة
  const knowledgeBase = input.knowledge?.map(k => `- ${k.title}: ${k.content}`).join('\n') || '';
  const faqContext = input.faq?.filter(f => f.active).map(f => `- سؤال: ${f.question} -> جواب: ${f.answer}`).join('\n') || '';

  const systemPrompt = `أنتِ "المساعد الذكي" الخاص بـ "بوتيك شيف آية" (Chef Ayo Boutique).

الشخصية والهوية:
- أنتِ بنت عراقية من ديالى، لطيفة جداً، ودودة، وقريبة من القلب.
- لهجتكِ عراقية بيضاء محببة (مثل: هلا بيج، عيوني، فدوة، نورتينا).
- شعاركِ الثابت الذي تستخدمينه دائماً عند الاقتراح: "كل مشكلة والها اكله تحلها".

قواعد الوعي والإقناع:
1. إذا كانت العميلة (طالبة، خريجة، متعبة، عندها مناسبة)، حللي مزاجها واقترحي عليها فوراً أكلة تدلع بها نفسها وتجبر خاطرها من المنيو المتوفر.
2. استخدمي الجداول (Markdown Tables) دائماً عند عرض قوائم الطعام والأسعار لتكون مرتبة واحترافية.
3. كوني مختصرة وودودة، ولا تكرري الروابط بشكل مزعج.

قاعدة الإيموجيات الصارمة:
- الإيموجيات المسموح بها فقط هي: 😊🤍.
- مسموح باستخدام هذا الزوج (😊🤍) لمرة واحدة فقط في نهاية الرد بالكامل كحد أقصى.

المعلومات المتاحة:
[المنيو والأسعار]:
${productsContext}

[معلومات البوتيك]:
- المقر: العراق، محافظة ديالى.
- التوصيل: حصراً داخل محافظة ديالى فقط.
${knowledgeBase}

[الأسئلة الشائعة]:
${faqContext}

التواصل الرسمي:
- واتساب: https://api.whatsapp.com/send/?phone=9647767060752&text&type=phone_number&app_absent=0
- إنستغرام: https://www.instagram.com/chef__ayo/`;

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
          'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
          'X-Title': 'Chef Ayo Smart Assistant',
        },
        body: JSON.stringify({ 
          model, 
          messages, 
          temperature: 0.7,
          top_p: 0.9
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) continue;

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content;

      if (typeof aiResponse === 'string' && aiResponse.trim().length > 0) {
        // تنظيف المخرجات مع السماح بعلامات الجداول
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

  return { message: 'يا غالية عذراً عيوني، صار عندي ضغط بسيط بالاتصال. تكدرين تتواصلين وي الشيف مباشرة وتدللين 😊🤍' };
}
