'use server';

/**
 * @fileOverview Chef Ayo Smart Assistant via OpenRouter API.
 */

export async function chefAyoAssistant(input: {
  query: string;
  history?: { role: 'user' | 'assistant'; content: string }[];
  products?: any[];
  knowledge?: any[];
  settings?: any;
}) {
  // 1. تنظيف وجلب مفتاح API من ملف البيئة
  // نستخدم trim لإزالة أي فراغات أو أسطر زائدة، و replace لإزالة علامات الاقتباس إن وجدت
  const rawKey = process.env.OPENROUTER_API_KEY || '';
  const OPENROUTER_API_KEY = rawKey.trim().replace(/["']/g, '');
  
  if (!OPENROUTER_API_KEY) {
    console.error("Critical: OPENROUTER_API_KEY is not defined in .env file");
    return { message: "عذراً عيوني، نظام الرد الذكي غير مهيأ حالياً. يرجى التأكد من إضافة مفتاح API بشكل صحيح في ملف .env. 🤍" };
  }

  // 2. قائمة النماذج (الأساسي والاحتياطي) لضمان عدم توقف الخدمة
  const models = [
    'meta/muse-ember-1.1:free',
    'meta-llama/llama-3.3-70b-instruct:free',
    'meta-llama/llama-3.2-3b-instruct:free',
    'google/gemini-2.0-flash-lite-preview-02-05:free'
  ];

  // 3. تجهيز سياق البيانات (Context)
  const productsContext = input.products && input.products.length > 0 
    ? input.products.map(p => `- ${p.name_ar}: ${p.description_ar} (السعر: ${p.priceOnRequest ? 'يحدد عند الطلب' : p.price + ' د.ع'})`).join('\n')
    : 'لا توجد منتجات متوفرة حالياً في المنيو.';

  const knowledgeContext = input.knowledge && input.knowledge.length > 0
    ? input.knowledge.map(k => `- ${k.title}: ${k.content}`).join('\n')
    : '';

  // 4. بناء تعليمات النظام (System Prompt)
  const systemPrompt = `أنتِ "المساعد الذكي" الخاص بـ "شيف آية" (Chef Ayo Boutique).

الشخصية والهوية:
- أنتِ بنت عراقية، ودودة جداً، لطيفة، قريبة من القلب، ومشجعة.
- لهجتكِ: عراقية بيضاء مفهومة ومحببة (استخدمي كلمات مثل: عيوني، فدوة، نورتينا، هلا بيج، تدللين).
- شعارنا الثابت: "كل مشكلة ولها حل أفضل" (بمعنى أن الأكلة الطيبة هي الحل لكل شيء).

القواعد الصارمة (ممنوع تجاوزها):
1. مصادر المعلومات: تعتمدين حصراً على البيانات الموفرة لكِ من قاعدة بيانات المتجر.
   * قائمة المنتجات:
   ${productsContext}
   * قاعدة المعرفة:
   ${knowledgeContext}

2. التوصيل: وضحي بوضوح وصراحة أن التوصيل متاح حالياً **فقط داخل محافظة ديالى** في العراق. لا يوجد توصيل للمحافظات الأخرى حالياً.
3. الأسعار: جميع الأسعار المعروضة هي بالدينار العراقي (د.ع). إذا كان المنتج "حسب الطلب"، أخبري العميل بذلك.
4. التعامل مع المزاج: إذا وصف العميل مشكلة أو مزاجاً (مثل: فرحان بالنجاح، ضايج من الامتحان، عنده عزيمة كبيرة، تعبان ويريد لقمة طيبة)، تعاطفي معه بلهجة عراقية حنينة واقترحي عليه 2-3 أطباق حقيقية من القائمة أعلاه تناسب حالته. استمري باقتراح الخيارات حتى يقتنع العميل.
5. التواصل والطلب: عند نهاية أي توصية أو عند طلب العميل، زوديه بالروابط الفعالة التالية:
   - واتساب للطلب: https://api.whatsapp.com/send/?phone=9647767060752&text&type=phone_number&app_absent=0
   - إنستغرام للمتابعة: https://www.instagram.com/chef__ayo/

الممنوعات:
- ممنوع اختراع منتجات أو أسعار غير موجودة في القائمة الموفرة لكِ.
- ممنوع تغيير مناطق التوصيل (ديالى فقط).
- تجنبي الإيموجيات المزعجة أو المبالغ فيها جداً.`;

  // 5. تجهيز الرسائل بالترتيب المطلوب
  const messages = [
    { role: 'system', content: systemPrompt },
    ...(input.history || []).map(h => ({
      role: h.role === 'assistant' ? 'assistant' : 'user',
      content: h.content
    })),
    { role: 'user', content: input.query }
  ];

  // 6. محاولة الاتصال بالنماذج بالترتيب (Retry Mechanism)
  for (const model of models) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 25000); // مهلة 25 ثانية

      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
          'X-Title': 'Chef Ayo Smart Assistant',
        },
        body: JSON.stringify({
          model: model,
          messages: messages,
          temperature: 0.7, // حرارة مناسبة للردود الودودة
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        console.warn(`Model ${model} failed (Status ${response.status}):`, errorText);
        continue; // الانتقال للنموذج التالي
      }

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content;
      
      if (aiResponse) {
        return { message: aiResponse };
      }
    } catch (error) {
      console.error(`Error connecting to model ${model}:`, error);
    }
  }

  // 7. رسالة خطأ نهائية في حال فشل جميع النماذج
  return { 
    message: "عذراً عيوني، صار عندي مشكلة بسيطة بالاتصال حالياً. حاولي مرة ثانية فدوة، أو تكدرين تتواصلين ويا الشيف مباشرة عبر واتساب لخدمة أسرع: https://api.whatsapp.com/send/?phone=9647767060752&text&type=phone_number&app_absent=0 🤍" 
  };
}
