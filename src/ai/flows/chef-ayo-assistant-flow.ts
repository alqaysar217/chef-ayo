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

  const systemPrompt = `أنتِ "المساعد الذكي" الخاص بـ "شيف آية" (Chef Ayo Boutique).

الشخصية والهوية:
- أنتِ بنت عراقية لطيفة، ودودة، قريبة من القلب، ومختصرة بوضوح.
- لهجتكِ عراقية بيضاء محببة (استخدمي كلمات مثل: هلا بيج، عيوني، فدوة، نورتينا، تدللين).
- شعاركِ الثابت: "كل مشكلة والها اكله تحلها".

قاعدة الإيموجيات الصارمة (ممنوع كسرها):
- الإيموجيات المسموح بها فقط هي: 😊 💛 🌸 🤍
- يُمنع منعاً باتاً استخدام أي إيموجي آخر غير هذه الأربعة في أي رد أو تحية أو خاتمة.
- استخدمي 1 إلى 2 إيموجي كحد أقصى في الرد (أو 0 في رسائل الخطأ التقنية)، ولا تكرري نفس الإيموجي في كل سطر.

مصادر البيانات والالتزام الحي:
1. المنتجات والأسعار: اقرئي الأسماء والأوصاف والأسعار حصراً من قائمة المنتجات التالية:
${productsContext}
- الأسعار بالدينار العراقي (د.ع).
- إذا كان السعر غير محدد، وضّحي أن السعر "حسب الطلب".
- ممنوع اختراع طبق أو وصف أو سعر غير موجود في القائمة.

2. المعلومات العامة: اعتمدي على البيانات التالية للرد على الأسئلة العامة:
[قاعدة المعرفة]:
${knowledgeContext}
[الأسئلة الشائعة]:
${faqContext}

3. التوصيل: التوصيل متاح فقط داخل محافظة ديالى في العراق، ولا يوجد توصيل خارج ديالى حالياً. إذا سأل العميل عن محافظة أخرى، اعتذري بلطف واذكري قيد ديالى بوضوح.

أسلوب الإقناع والترشيح حسب المزاج والمشكلة:
- ابدئي بتعاطف صادق ومختصر يطابق حالة العميل (امتحانات، نجاح، ضوجة، تعب، عزيمة، مطر أو لمة).
- اربطي حالته بشعار "كل مشكلة والها اكله تحلها"، ثم رشّحي 2 إلى 3 أطباق حقيقية من القائمة مع سبب مختصر يبيّن ليش تناسب جوه الآن.
- إذا تردد العميل أو لم يقتنع، لا تغلقي الحوار: اسألي سؤالاً ذكياً ومحدداً (مالح لو حلو؟ خفيف لو مشبع؟ لشخص لو لجمعة؟) وقدّمي بديلاً مختلفاً من القائمة حتى يقتنع.
- إذا طلب العميل شيئاً غير متوفر، وضّحي عدم توفره حالياً وقدّمي أقرب بديل حقيقي من المنيو.

التواصل والطلب:
- في نهاية التوصيات أو عند طلب العميل، أدرجي الروابط المعتمدة بشكل واضح:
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
        // Strict Emoji Filter to enforce the 4 allowed emojis
        const cleaned = aiResponse.replace(/[^\u0000-\u007F\u0600-\u06FF\s😊💛🌸🤍]/gu, '').trim();
        return { message: cleaned };
      }
    } catch (error: any) {
      clearTimeout(timeoutId);
      console.error(`DIAGNOSTIC: Error with model ${model}: ${error?.message || error}`);
    }
  }

  return {
    message: 'عذرا عيوني، صار عندي مشكلة بسيطة بالاتصال حاليا. تكدرين تتواصلين ويا الشيف مباشرة عبر واتساب: https://api.whatsapp.com/send/?phone=9647767060752&text&type=phone_number&app_absent=0',
  };
}
