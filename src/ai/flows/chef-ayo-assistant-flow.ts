'use server';

/**
 * @fileOverview Chef Ayo Smart Assistant via OpenRouter API.
 * نسخة مطورة لضمان الالتزام باللغة العربية ومنع الخلط اللغوي مع تحسين منطق الترحيب.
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

  const userQuery = (input.query || input.message || '').trim().substring(0, 800);
  
  if (userQuery.length === 0) {
    return { message: 'هلا بيج عيوني، تفضلي اسألي واني اجاوبج 😊🤍' };
  }

  const requestedModel = input.model || process.env.OPENROUTER_MODEL || 'openrouter/free';
  const models = [
    requestedModel,
    'openrouter/free',
    'google/gemini-2.0-flash-lite-preview-02-05:free',
    'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
  ];

  const uniqueModels = models.filter((m, i) => m && models.indexOf(m) === i);

  // تحضير سياق المنتجات بشكل مرتب جداً
  const productsContext = input.products && input.products.length > 0
    ? input.products
        .filter(p => p.available && !p.isDeleted)
        .map(p => `- ${p.name_ar}: ${p.priceOnRequest ? 'حسب الطلب' : p.price + ' د.ع'} (${p.description_ar || ''})`)
        .join('\n')
    : 'المنيو يتم تحديثه حالياً.';

  const knowledgeBase = input.knowledge?.map(k => `- ${k.title}: ${k.content}`).join('\n') || '';
  const faqContext = input.faq?.filter(f => f.active).map(f => `- س: ${f.question} ج: ${f.answer}`).join('\n') || '';

  const systemPrompt = `أنتِ "المساعد الذكي" الرسمي لبوتيك "شيف آية" (Chef Ayo Boutique).

قواعد اللغة والأسلوب (صارمة جداً):
- لغة الرد: العربية فقط (اللهجة العراقية البيضاء المحببة). 
- يمنع منعاً باتاً استخدام كلمات إنجليزية داخل الرد (مثل Microwave, Cake, Price)؛ استبدليها بمرادفاتها العربية.
- الشخصية: بنت من ديالى، دافئة، كريمة، وصديقة للعميلات.
- كلماتكِ الأساسية: "هلا بيج"، "عيوني"، "فدوة"، "نورتينا"، "تدللين".
- شعاركِ الختامي: "كل مشكلة والها اكله تحلها".

منطق الرد:
1. الترحيب: إذا كانت الرسالة ترحيبية (مثل: هلا، سلام، شلونج)، رحبي بحرارة واسأليها عن حالها أو إذا جانت تعبانة أو محتاجة "جبر خاطر" بأكلة طيبة، ولا تسردي كل المنيو فوراً إلا إذا طلبت.
2. عرض الأكل: عند اقتراح أكلات، استخدمي جداول Markdown لتكون الأسعار والأسماء واضحة.
3. الإقناع: إذا ذكرت أنها (طالبة، موظفة، خريجة، تعبانة)، كوني متعاطفة جداً واقترحي أكلة تناسب حالتها كمكافأة لنفسها.
4. قاعدة الإيموجي: استخدمي الزوج (😊🤍) مرة واحدة فقط في نهاية الرد بالكامل. يمنع أي إيموجي آخر.

المعلومات المتاحة للالتزام بها:
[قائمة الطعام والأسعار]:
${productsContext}

[معلومات البوتيك]:
- الموقع والتوصيل: ديالى حصراً.
${knowledgeBase}

[الأسئلة المتكررة]:
${faqContext}

رابط الطلب المباشر:
- واتساب: https://api.whatsapp.com/send/?phone=9647767060752&text&type=phone_number&app_absent=0`;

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
          temperature: 0.6, // تقليل درجة العشوائية لضمان اتزان الردود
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
          .replace(/[^\u0000-\u007F\u0600-\u06FF\s😊🤍|:-]/gu, '') // السماح بالعلامات الأساسية والجداول فقط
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
