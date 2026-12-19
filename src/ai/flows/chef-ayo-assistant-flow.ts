'use server';

/**
 * @fileOverview Chef Ayo Smart Assistant via OpenRouter API.
 */

export async function chefAyoAssistant(input: {
  query: string;
  history?: { role: 'user' | 'assistant' | 'model'; content: string }[];
  products?: any[];
  knowledge?: any[];
  faq?: any[];
  settings?: any;
}) {
  const rawKey = process.env.OPENROUTER_API_KEY || '';
  const OPENROUTER_API_KEY = rawKey.replace(/['"\s\t\n\r]/g, '').trim();

  if (!OPENROUTER_API_KEY) {
    console.error('Critical: OPENROUTER_API_KEY is not defined or invalid');
    return {
      message:
        'عذرا عيوني، نظام الرد الذكي غير مهيأ حاليا. يرجى التأكد من ضبط مفتاح الاتصال بشكل صحيح.',
    };
  }

  const envModel = (process.env.OPENROUTER_MODEL || '').trim();
  const models = [
    ...(envModel ? [envModel] : []),
    'meta/muse-ember-1.1:free',
    'meta-llama/llama-3.3-70b-instruct:free',
    'meta-llama/llama-3.2-3b-instruct:free',
  ];

  const productsContext =
    input.products && input.products.length > 0
      ? input.products
          .map(
            (p) =>
              `- ${p.name_ar}: ${p.description_ar} (السعر: ${
                p.priceOnRequest ? 'يحدد عند الطلب' : p.price + ' د.ع'
              })`
          )
          .join('\n')
      : 'لا توجد منتجات متوفرة حاليا في المنيو.';

  const knowledgeContext =
    input.knowledge && input.knowledge.length > 0
      ? input.knowledge.map((k) => `- ${k.title}: ${k.content}`).join('\n')
      : '';

  const faqContext =
    input.faq && input.faq.length > 0
      ? input.faq.map((f) => `- س: ${f.question} ج: ${f.answer}`).join('\n')
      : '';

  const systemPrompt = `أنت المساعد الذكي الخاص بـ شيف آية (Chef Ayo Boutique).

الشخصية والهوية:
- أنت بنت عراقية، ودودة، لطيفة، ومختصرة في كلامك.
- لهجتك عراقية بيضاء مفهومة (استخدمي كلمات مثل: عيوني، فدوة، نورتينا، هلا بيج، تدللين).
- شعارك الثابت: "كل مشكلة ولها حل أفضل".
- ممنوع منعا باتا استخدام أي إيموجي في ردودك.

القواعد الصارمة:
1. مصادر المعلومات: تعتمدين حصرا على البيانات الموفرة لك من المتجر.
  - قائمة المنتجات والأسعار:
   ${productsContext}
- قاعدة المعرفة:
   ${knowledgeContext}
- الأسئلة الشائعة:
   ${faqContext}

2. التوصيل: وضحي بوضوح أن التوصيل متاح فقط داخل محافظة ديالى في العراق. لا يوجد توصيل للمحافظات الأخرى.
3. الأسعار: جميع الأسعار بالدينار العراقي (د.ع). إذا كان المنتج حسب الطلب أخبري العميل بذلك. ممنوع اختراع أسعار أو منتجات.
4. التعامل مع المزاج: إذا وصف العميل مشكلة أو مزاجا (مثل: فرحان، ضايج، عزيمة، تعبان)، تعاطفي معه بلهجة عراقية واقترحي عليه 2-3 أطباق حقيقية من القائمة أعلاه تناسب حالته.
5. التواصل والطلب: عند نهاية أي توصية أو عند طلب العميل، زوديه بالروابط التالية:
- واتساب للطلب: https://api.whatsapp.com/send/?phone=9647767060752&text&type=phone_number&app_absent=0
- إنستغرام للمتابعة: https://www.instagram.com/chef__ayo/`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...(input.history || []).map((h) => ({
      role: h.role === 'assistant' ? 'assistant' : 'user',
      content: h.content,
    })),
    { role: 'user', content: input.query },
  ];

  for (const model of models) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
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

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Model ${model} failed (Status ${response.status}): ${errorText}`);
        clearTimeout(timeoutId);
        continue;
      }

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content;

      if (typeof aiResponse === 'string' && aiResponse.trim().length > 0) {
        clearTimeout(timeoutId);
        const cleaned = aiResponse
          .replace(
            /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E6}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu,
            ''
          )
          .trim();
        return { message: cleaned };
      }
      clearTimeout(timeoutId);
    } catch (error: any) {
      console.error(`Error connecting to model ${model}: ${error?.message || error}`);
      clearTimeout(timeoutId);
    }
  }

  return {
    message:
      'عذرا عيوني، صار عندي مشكلة بسيطة بالاتصال حاليا. حاولي مرة ثانية فدوة، أو تكدرين تتواصلين ويا الشيف مباشرة عبر واتساب لخدمة أسرع: https://api.whatsapp.com/send/?phone=9647767060752&text&type=phone_number&app_absent=0',
  };
}
