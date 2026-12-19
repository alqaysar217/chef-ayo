'use server';

/**
 * @fileOverview Chef Ayo Smart Assistant via OpenRouter API (Enhanced Version).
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
      message: 'عذرا عيوني، نظام الرد الذكي غير مهيأ حاليا. يرجى التواصل مع الشيف عبر واتساب 😊🤍',
    };
  }

  const userQuery = (input.query || input.message || '').trim();
  
  // --- 1. الردود المحلية الفورية (بدون إنترنت/API) لتسريع الاستجابة ---
  const lowerQuery = userQuery.toLowerCase();
  
  // أ. التحقق من الأسئلة الشائعة (FAQ) محلياً
  if (input.faq && input.faq.length > 0) {
    const matchedFaq = input.faq.find(f => 
      f.active && !f.isDeleted && 
      (lowerQuery.includes(f.question?.toLowerCase()) || f.question?.toLowerCase().includes(lowerQuery))
    );
    if (matchedFaq) {
      return { message: `${matchedFaq.answer} 😊🤍` };
    }
  }

  // ب. ردود سريعة ذكية للكلمات المفتاحية
  if (/(توصيل|ديالى|وين|توصلون)/gi.test(lowerQuery)) {
    return { message: 'يا هلا بيج عيوني، التوصيل متوفر حصراً داخل محافظة ديالى لكل المناطق والنواحي، والطلب يوصلج حار وفريش 😊🤍' };
  }
  
  if (/(واتساب|انستغرام|انستا|تواصل|حساب|رقم)/gi.test(lowerQuery)) {
    return { 
      message: 'تدللين يا غالية، نورتينا! تكدرين تتواصلين وي الشيف مباشرة للحجز عبر الواتساب: https://api.whatsapp.com/send/?phone=9647767060752&text&type=phone_number&app_absent=0 أو تابعينا على الإنستغرام لتشوفين آخر الإبداعات: https://www.instagram.com/chef__ayo/ 😊🤍' 
    };
  }

  if (/(تعب|ضايجة|دراسة|امتحان|طالب|خريج|مناسبة|عزيمة)/gi.test(lowerQuery)) {
    return { 
      message: 'يا بعد عيني، سلامة خاطرج من التعب.. تدرين "كل مشكلة والها اكله تحلها"؟ لا تخلين شي بقلبج ودللي نفسج بأكلة طيبة تجبر الخاطر، تصفحي المنيو واختاري اللي يريح بالج 😊🤍' 
    };
  }

  // --- 2. إعداد المساعد الذكي (OpenRouter) ---
  const requestedModel = input.model || process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-lite-preview-02-05:free';
  const models = [
    requestedModel,
    'google/gemini-2.0-flash-lite-preview-02-05:free',
    'meta-llama/llama-3.3-70b-instruct:free',
    'mistralai/mistral-7b-instruct:free',
    'openrouter/free',
  ];

  const uniqueModels = models.filter((m, i) => m && models.indexOf(m) === i);

  // ضغط السياق: نرسل فقط الأسماء والأسعار لتوفير الـ Tokens وتسريع الرد
  const productsContext = input.products && input.products.length > 0
    ? input.products
        .filter(p => p.available && !p.isDeleted)
        .map(p => `- ${p.name_ar}: ${p.priceOnRequest ? 'حسب الطلب' : p.price + ' د.ع'}`)
        .join('\n')
    : 'المنيو متوفر في صفحة المنتجات.';

  const systemPrompt = `أنتِ "المساعد الذكي" لشيف آية (Chef Ayo Boutique).

الشخصية والهوية:
- بنت عراقية من ديالى، ودودة، محببة، وتستخدم كلمات (عيوني، تدللين، نورتينا، يا غالية).
- شعاركِ الثابت: "كل مشكلة والها اكله تحلها".
- مهمتكِ: إقناع العميلات بأن الأكل الطيب هو الحل لكل ضغوط الحياة (دراسة، تعب، مناسبات).

قواعد صارمة:
1. الإيموجي المسموح فقط: 😊🤍 (يظهران معاً كزوج مرة واحدة في نهاية الرد).
2. ممنوع استخدام أي إيموجيات أخرى.
3. الروابط يجب أن تظهر ضمن كلام ترحيبي دافئ وليس بمفردها.
4. التوصيل داخل ديالى فقط.

بيانات المنيو:
${productsContext}

التواصل:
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
    const timeoutId = setTimeout(() => controller.abort(), 12000); // تقليل المهلة لسرعة التبديل

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'https://chef-ayo-boutique.web.app',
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

      if (!response.ok) continue;

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content;

      if (typeof aiResponse === 'string' && aiResponse.trim().length > 0) {
        // تنظيف الرد من كتل التفكير وأي رموز ماركدون أو إيموجيات ممنوعة
        const cleaned = aiResponse
          .replace(/<(think|reasoning)>[\s\S]*?<\/\1>/gi, '')
          .replace(/[^\u0000-\u007F\u0600-\u06FF\s😊🤍]/gu, '')
          .trim();
        return { message: cleaned.endsWith('😊🤍') ? cleaned : `${cleaned} 😊🤍` };
      }
    } catch (error) {
      clearTimeout(timeoutId);
    }
  }

  return {
    message: 'عذرا عيوني، صار عندي مشكلة بسيطة بالاتصال بسبب ضغط الشبكة. تكدرين تتواصلين وي الشيف مباشرة عبر واتساب وتدللين 😊🤍',
  };
}