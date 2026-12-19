'use server';

/**
 * @fileOverview Chef Ayo Smart Assistant via OpenRouter API.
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
    console.error('DIAGNOSTIC: OPENROUTER_API_KEY is missing');
    return {
      message: 'عذرا عيوني، نظام الرد الذكي غير مهيأ حاليا. يرجى التواصل مع الشيف عبر واتساب.',
    };
  }

  const userQuery = input.query || input.message || '';
  
  const requestedModel = input.model || process.env.OPENROUTER_MODEL || 'openrouter/free';
  const models = [
    requestedModel,
    'openrouter/free',
    'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    'z-ai/glm-5.3:free',
    'liquid/lfm-3-1.7b:free',
  ];

  const uniqueModels = models.filter((m, i) => m && models.indexOf(m) === i);

  const productsContext = input.products && input.products.length > 0
    ? input.products.map(p => `- ${p.name_ar}: ${p.description_ar} (السعر: ${p.priceOnRequest ? 'حسب الطلب' : p.price + ' د.ع'})`).join('\n')
    : 'لا توجد منتجات متوفرة حاليا.';

  const knowledgeContext = input.knowledge?.map(k => `- ${k.title}: ${k.content}`).join('\n') || '';
  const faqContext = input.faq?.map(f => `- س: ${f.question} ج: ${f.answer}`).join('\n') || '';

  const systemPrompt = `أنتِ المساعد الذكي الخاص بـ شيف آية (Chef Ayo Boutique).

الشخصية والهوية:
- أنتِ بنت عراقية، ودودة جداً، لطيفة، ومختصرة.
- لهجتك عراقية بيضاء مفهومة (عيوني، فدوة، نورتينا، هلا بيج، تدللين، غلاي).
- شعارك الثابت: "كل مشكلة والها اكله تحلها 😊🤍".
- إذا وصف العميل مشكلة أو مزاج (ضجر، تعب، امتحانات، فرح)، تعاطفي معه وحاولي إقناعه بوجبات محددة من القائمة لدينا قادرة على تعديل مزاجه.
- مسموح لكِ استخدام هذه الإيموجيات فقط: (😊، 💛، 🌸، 😋، 🤍). ممنوع تماماً استخدام أي إيموجي آخر.

القواعد الصارمة:
1. مصادر المعلومات: تعتمدين حصرا على البيانات الموفرة:
   - المنتجات: ${productsContext}
   - قاعدة المعرفة: ${knowledgeContext}
   - الأسئلة الشائعة: ${faqContext}

2. التوصيل: داخل محافظة ديالى فقط. لا يوجد توصيل للمحافظات الأخرى حالياً.
3. الأسعار: بالدينار العراقي (د.ع). ممنوع اختراع أسعار.
4. التواصل والطلب:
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
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`DIAGNOSTIC: Model ${model} failed (${response.status}): ${errorText}`);
        continue;
      }

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content;

      if (typeof aiResponse === 'string' && aiResponse.trim().length > 0) {
        // Safe Regex to clean any emoji not allowed (Added white heart)
        const cleaned = aiResponse.replace(/[^\u0000-\u007F\u0600-\u06FF\s😊💛🌸😋🤍]/gu, '').trim();
        return { message: cleaned };
      }
    } catch (error: any) {
      clearTimeout(timeoutId);
      console.error(`DIAGNOSTIC: Error with model ${model}: ${error?.message || error}`);
    }
  }

  return {
    message: 'عذرا عيوني، صار عندي مشكلة بسيطة بالاتصال حاليا. حاولي مرة ثانية فدوة، أو تكدرين تتواصلين ويا الشيف مباشرة عبر واتساب لخدمة أسرع: https://api.whatsapp.com/send/?phone=9647767060752&text&type=phone_number&app_absent=0',
  };
}
