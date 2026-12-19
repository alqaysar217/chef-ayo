'use server';

/**
 * @fileOverview المساعد الذكي لشيف آية - نسخة محسنة وسريعة جداً.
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
  const userQuery = (input.query || input.message || '').trim();
  
  // 1. فحص الإجابات الفورية للأسئلة الشائعة (Local FAQ Matching) لتجنب تأخير الذكاء الاصطناعي
  const localResponse = findLocalResponse(userQuery, input.faq || []);
  if (localResponse) return { message: localResponse };

  const rawKey = process.env.OPENROUTER_API_KEY || '';
  const apiKey = rawKey.replace(/['"\s\t\n\r]/g, '').trim();

  if (!apiKey) {
    return { message: 'عذرا عيوني، نظام الرد الذكي غير مهيأ حاليا 😊🤍' };
  }

  const requestedModel = input.model || process.env.OPENROUTER_MODEL || 'openrouter/free';
  const models = [
    requestedModel,
    'openrouter/free',
    'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    'z-ai/glm-5.3:free',
    'liquid/lfm-3-1.7b:free',
  ];

  const uniqueModels = models.filter((m, i) => m && models.indexOf(m) === i);

  // 2. تقليم السياق (Context Pruning): إرسال البيانات الأساسية فقط لتسريع الاستجابة
  const productsContext = input.products
    ?.filter(p => !p.isDeleted && p.available)
    .slice(0, 15) // إرسال أهم 15 منتج فقط لتقليل الـ tokens
    .map(p => `- ${p.name_ar}: ${p.priceOnRequest ? 'حسب الطلب' : p.price + ' د.ع'}`)
    .join('\n') || 'لا توجد منتجات متوفرة حالياً.';

  const systemPrompt = `أنتِ "المساعد الذكي" لشيف آية (Chef Ayo Boutique).
الشخصية: بنت عراقية ودودة بلهجة بيضاء محببة (هلا بيج، عيوني، فدوة).
الشعار: "كل مشكلة والها اكله تحلها".
التوصيل: داخل محافظة ديالى فقط.
المنتجات: ${productsContext}

قواعد صارمة:
- لا تستخدمي الجداول نهائياً.
- الإيموجيات المسموحة فقط: 😋 أو 🤍 (بحد أقصى مرة واحدة في الرد، وحسب الموقف).
- إذا كان هناك غضب أو شكوى، لا تستخدمي أي إيموجي.
- الرد يجب أن يكون كاملاً بنصوص توضيحية قبل الروابط.
- روابطنا: واتساب (https://api.whatsapp.com/send/?phone=9647767060752) إنستغرام (https://www.instagram.com/chef__ayo/)`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...(input.history || []).slice(-4).map(h => ({ // إرسال آخر 4 رسائل فقط للحفاظ على السرعة
      role: h.role === 'assistant' || h.role === 'model' ? 'assistant' : 'user',
      content: h.content,
    })),
    { role: 'user', content: userQuery },
  ];

  for (const model of uniqueModels) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000); // تقليل المهلة لـ 12 ثانية للانتقال السريع للبديل

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'X-Title': 'Chef Ayo Assistant Fast',
        },
        body: JSON.stringify({ model, messages, temperature: 0.7 }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      if (!response.ok) continue;

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content;

      if (typeof aiResponse === 'string' && aiResponse.trim().length > 0) {
        return { message: aiResponse.trim() };
      }
    } catch (error) {
      clearTimeout(timeoutId);
    }
  }

  return { message: 'عذرا عيوني، صار عندي مشكلة بسيطة بالاتصال 😊🤍' };
}

/**
 * دالة للرد الفوري على الأسئلة الشائعة الثابتة
 */
function findLocalResponse(query: string, faqs: any[]): string | null {
  const q = query.toLowerCase();
  
  if (q.includes('توصيل') || q.includes('ديالى')) {
    return 'عيوني التوصيل عدنا حالياً داخل محافظة ديالى فقط، وبأسرع وقت يوصلج الطلب حار ولذيذ 😊🤍';
  }
  
  if (q.includes('رقم') || q.includes('واتساب') || q.includes('اتواصل')) {
    return 'نورتينا عيوني! تكدرين تتواصلين وي الشيف مباشرة للطلب والاستفسار عبر واتساب من هنا: https://api.whatsapp.com/send/?phone=9647767060752 😊🤍';
  }

  // مطابقة مع الأسئلة الشائعة من قاعدة البيانات
  const match = faqs.find(f => q.includes(f.question.toLowerCase()) || f.question.toLowerCase().includes(q));
  return match ? match.answer : null;
}
