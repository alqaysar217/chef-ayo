'use server';

/**
 * @fileOverview Chef Ayo Smart Assistant via OpenRouter API with Advanced Diagnostics.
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
  // 1. تنظيف المفتاح بدقة وحذر
  const rawKey = process.env.OPENROUTER_API_KEY || '';
  const apiKey = rawKey.replace(/['"\s\t\n\r]/g, '').trim();

  if (!apiKey) {
    console.error('DIAGNOSTIC: OPENROUTER_API_KEY is missing or empty in .env');
    return {
      message: 'عذرا عيوني، نظام الرد الذكي غير مهيأ حاليا. يرجى التأكد من ضبط مفتاح الاتصال بشكل صحيح في ملف الإعدادات.',
    };
  }

  const userQuery = input.query || input.message || '';
  
  // 2. قائمة النماذج المجانية الموثوقة حصراً بالترتيب المطلوب
  const requestedModel = input.model || process.env.OPENROUTER_MODEL || 'openrouter/free';
  const models = [
    requestedModel,
    'openrouter/free',
    'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    'meta-llama/llama-3.3-70b-instruct:free',
    'meta-llama/llama-3.2-3b-instruct:free',
    'z-ai/glm-5.3:free',
  ];

  // إزالة التكرار مع الحفاظ على الترتيب
  const uniqueModels = models.filter((m, i) => m && models.indexOf(m) === i);

  // 3. بناء سياق البيانات من Firestore
  const productsContext = input.products && input.products.length > 0
    ? input.products.map(p => `- ${p.name_ar}: ${p.description_ar} (السعر: ${p.priceOnRequest ? 'حسب الطلب' : p.price + ' د.ع'})`).join('\n')
    : 'لا توجد منتجات متوفرة حاليا.';

  const knowledgeContext = input.knowledge?.map(k => `- ${k.title}: ${k.content}`).join('\n') || '';
  const faqContext = input.faq?.map(f => `- س: ${f.question} ج: ${f.answer}`).join('\n') || '';

  const systemPrompt = `أنت المساعد الذكي الخاص بـ شيف آية (Chef Ayo Boutique).

الشخصية والهوية:
- أنت بنت عراقية، ودودة، لطيفة، ومختصرة.
- لهجتك عراقية بيضاء (عيوني، فدوة، نورتينا، هلا بيج، تدللين).
- شعارك الثابت: "كل مشكلة ولها حل أفضل".
- ممنوع منعا باتا استخدام أي إيموجي في ردودك.

القواعد الصارمة:
1. مصادر المعلومات: تعتمدين حصرا على البيانات الموفرة:
   - المنتجات: ${productsContext}
   - قاعدة المعرفة: ${knowledgeContext}
   - الأسئلة الشائعة: ${faqContext}

2. التوصيل: داخل محافظة ديالى فقط. لا يوجد توصيل للمحافظات الأخرى.
3. الأسعار: بالدينار العراقي (د.ع). ممنوع اختراع أسعار.
4. التواصل والطلب:
   - واتساب: https://api.whatsapp.com/send/?phone=9647767060752&text&type=phone_number&app_absent=0
   - إنستغرام: https://www.instagram.com/chef__ayo/`;

  // 4. تطبيع سجل المحادثة (model -> assistant, user/any -> user)
  const messages = [
    { role: 'system', content: systemPrompt },
    ...(input.history || []).map(h => ({
      role: h.role === 'assistant' ? 'assistant' : 'user',
      content: h.content,
    })),
    { role: 'user', content: userQuery },
  ];

  // 5. محاولة الاتصال بالنماذج مع نظام التشخيص
  for (const model of uniqueModels) {
    console.log(`DIAGNOSTIC: Attempting model ${model}...`);
    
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
        console.error(`DIAGNOSTIC ERROR: Model ${model} failed. Status: ${response.status}. Message: ${errorText}`);
        continue; // جرب النموذج التالي
      }

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content;

      if (typeof aiResponse === 'string' && aiResponse.trim().length > 0) {
        // تنظيف أمان نهائي من الإيموجيات
        const cleaned = aiResponse
          .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E6}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
          .trim();
        console.log(`DIAGNOSTIC: Success with model ${model}`);
        return { message: cleaned };
      }
    } catch (error: any) {
      clearTimeout(timeoutId);
      console.error(`DIAGNOSTIC EXCEPTION: Error connecting to model ${model}: ${error?.message || error}`);
    }
  }

  // 6. رسالة الفشل النهائية في حال تعذر الاتصال بكل النماذج
  return {
    message: 'عذرا عيوني، صار عندي مشكلة بسيطة بالاتصال حاليا. حاولي مرة ثانية فدوة، أو تكدرين تتواصلين ويا الشيف مباشرة عبر واتساب لخدمة أسرع: https://api.whatsapp.com/send/?phone=9647767060752&text&type=phone_number&app_absent=0',
  };
}
