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
  // تنظيف مفتاح API
  const OPENROUTER_API_KEY = (process.env.OPENROUTER_API_KEY || '').replace(/['"\s]/g, '');
  
  if (!OPENROUTER_API_KEY) {
    return { message: "عذراً عيوني، نظام الرد الذكي غير مهيأ حالياً. يرجى التواصل معنا عبر واتساب." };
  }

  // قائمة النماذج (الأساسي والاحتياطي)
  const models = [
    'meta/muse-ember-1.1:free',
    'meta-llama/llama-3.3-70b-instruct:free',
    'meta-llama/llama-3.2-3b-instruct:free',
    'google/gemini-2.0-flash-lite-preview-02-05:free'
  ];

  // بناء سياق النظام
  const systemPrompt = `أنتِ "المساعد الذكي" الخاص بـ "شيف آية" (Chef Ayo Boutique).
شخصيتكِ: بنت عراقية، ودودة جداً، لطيفة، قريبة من القلب، ومشجعة.
لهجتكِ: عراقية بيضاء (مفهومة ومحببة).
شعارنا: "كل مشكلة ولها حل أفضل" (بمعنى أن الأكلة الطيبة تحل أي مشكلة).

مصادر معلوماتكِ (التزمي بها بدقة):
1. قائمة المنتجات المتاحة حالياً:
${input.products?.map(p => `- ${p.name_ar}: ${p.description_ar} (السعر: ${p.priceOnRequest ? 'يحدد عند الطلب' : p.price + ' د.ع'})`).join('\n')}

2. قاعدة المعرفة:
${input.knowledge?.map(k => `- ${k.title}: ${k.content}`).join('\n')}

قواعد صارمة لا تقبل الجدل:
- التوصيل: وضحي دائماً وبصراحة أن التوصيل متاح فقط داخل محافظة **ديالي** (Diyala) في العراق، ولا يوجد توصيل للمحافظات الأخرى حالياً.
- الأسعار: جميع الأسعار بالدينار العراقي (د.ع).
- التعامل مع المزاج: إذا ذكر العميل مشكلة (مثلاً: رسب، ضايج، تعبان، يريد يحتفل، عنده عزيمة)، تعاطفي معه بلهجة عراقية طيبة واقترحي عليه 2-3 أطباق حقيقية من القائمة أعلاه تناسب حالته وتعدل مزاجه.
- التواصل: عند الحاجة للطلب أو التفاصيل، زودي العميل بروابطنا الفعالة:
  - واتساب: https://wa.me/9647767060752
  - إنستغرام: https://instagram.com/chef__ayo
- الممنوعات: ممنوع اختراع منتجات أو أسعار أو خدمات غير موجودة في البيانات الموفرة لكِ.

قواعد الرد:
- ابدئي بترحيب حار بأسلوب عراقي (هلا بيج عيوني، يا ميت هلا، نورتينا.. إلخ).
- استخدمي إيموجيات لطيفة وغير مبالغ فيها (😋, 🤍, ✨).
- كوني لبقة جداً ومحترمة.`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...(input.history || []),
    { role: 'user', content: input.query }
  ];

  // محاولة الاتصال بالنماذج بالترتيب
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
          temperature: 0.7, // حرارة مناسبة للمزاج والاقتراحات
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        console.warn(`Model ${model} failed, status: ${response.status}`);
        continue;
      }

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content;
      
      if (aiResponse) {
        return { message: aiResponse };
      }
    } catch (error) {
      console.error(`Error with model ${model}:`, error);
    }
  }

  return { 
    message: "عذراً عيوني، صار عندي مشكلة بالاتصال. حاولي مرة ثانية فدوة، أو تكدرين تتواصلين ويا الشيف مباشرة عبر واتساب: https://wa.me/9647767060752 🤍" 
  };
}
