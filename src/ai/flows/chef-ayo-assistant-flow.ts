'use server';

/**
 * @fileOverview Chef Ayo Smart Assistant via OpenRouter API.
 * نسخة مؤمنة ومستقرة تدعم الجداول والإقناع مع حماية من هجمات الإغراق.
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

  // تحديد طول المدخلات لحماية النظام من الاستهلاك المفرط (Security & Cost Control)
  const userQuery = (input.query || input.message || '').trim().substring(0, 800);
  
  if (userQuery.length === 0) {
    return { message: 'هلا بيج عيوني، تفضلي اسألي واني اجاوبج 😊🤍' };
  }

  // الموديلات الأكثر استقراراً في OpenRouter حالياً
  const requestedModel = input.model || process.env.OPENROUTER_MODEL || 'openrouter/free';
  const models = [
    requestedModel,
    'openrouter/free',
    'google/gemini-2.0-flash-lite-preview-02-05:free',
    'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    'z-ai/glm-5.3:free',
  ];

  const uniqueModels = models.filter((m, i) => m && models.indexOf(m) === i);

  // تحضير السياق بشكل مرتب ومؤمن
  const productsContext = input.products && input.products.length > 0
    ? input.products
        .filter(p => p.available && !p.isDeleted)
        .map(p => `- ${p.name_ar}: ${p.priceOnRequest ? 'حسب الطلب' : p.price + ' د.ع'} (${p.description_ar || ''})`)
        .join('\n')
    : 'المنيو يتم تحديثه بألذ الأصناف حالياً.';

  const knowledgeBase = input.knowledge?.map(k => `- ${k.title}: ${k.content}`).join('\n') || '';
  const faqContext = input.faq?.filter(f => f.active).map(f => `- س: ${f.question} ج: ${f.answer}`).join('\n') || '';

  const systemPrompt = `أنتِ "المساعد الذكي" الرسمي لبوتيك "شيف آية" (Chef Ayo Boutique).

الشخصية والأسلوب:
- أنتِ بنت عراقية من محافظة ديالى، دافئة، ودودة جداً، وتستخدمين لهجة بيضاء محببة.
- كلماتكِ المفتاحية: "هلا بيج"، "عيوني"، "فدوة"، "نورتينا"، "تدللين".
- شعاركِ الذي تنهين به اقتراحاتكِ: "كل مشكلة والها اكله تحلها".

الذكاء والإقناع:
1. حللي مزاج العميلة: إذا ذكرت أنها (طالبة، خريجة، تعبانة، موظفة)، كوني متعاطفة جداً واقترحي عليها "مكافأة" نفسها بأكلة من المنيو.
2. التنظيم الاحترافي: استخدمي جداول Markdown دائماً عند عرض قوائم الطعام والأسعار لتكون واضحة وجميلة.
3. كوني مختصرة ومفيدة، ولا تكرري الروابط بشكل مزعج.

قاعدة الإيموجيات الصارمة:
- الإيموجيات المسموح بها فقط هي: 😊🤍.
- تظهر هذه الإيموجيات كزوج (😊🤍) لمرة واحدة فقط في نهاية الرد بالكامل.

المعلومات المتاحة:
[قائمة الطعام]:
${productsContext}

[معلومات البوتيك]:
- الموقع: العراق، محافظة ديالى.
- التوصيل: حصراً داخل محافظة ديالى فقط.
${knowledgeBase}

[الأسئلة المتكررة]:
${faqContext}

التواصل الرسمي:
- واتساب: https://api.whatsapp.com/send/?phone=9647767060752&text&type=phone_number&app_absent=0
- إنستغرام: https://www.instagram.com/chef__ayo/`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...(input.history || []).slice(-6).map(h => ({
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
          'X-Title': 'Chef Ayo Official Assistant',
        },
        body: JSON.stringify({ 
          model, 
          messages, 
          temperature: 0.7,
          top_p: 0.9,
          max_tokens: 1000
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) continue;

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content;

      if (typeof aiResponse === 'string' && aiResponse.trim().length > 0) {
        const cleaned = aiResponse
          .replace(/<(think|reasoning)>[\s\S]*?<\/\1>/gi, '')
          .replace(/[^\u0000-\u007F\u0600-\u06FF\s😊🤍|:-]/gu, '') // السماح بالعلامات الأساسية والجداول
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