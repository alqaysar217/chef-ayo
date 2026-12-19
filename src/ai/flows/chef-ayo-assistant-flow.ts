'use server';

/**
 * @fileOverview المساعد الذكي لشيف آية - نسخة محسنة، ودودة، ومستقرة جداً.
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
  
  // 1. فحص الإجابات الفورية للأسئلة الشائعة (Local FAQ Matching) بلهجة عراقية دافئة
  const localResponse = findLocalResponse(userQuery, input.faq || []);
  if (localResponse) return { message: localResponse };

  const rawKey = process.env.OPENROUTER_API_KEY || '';
  const apiKey = rawKey.replace(/['"\s\t\n\r]/g, '').trim();

  if (!apiKey) {
    return { message: 'يا غالية عيوني، نظام الرد عندي بي مشكلة تقنية بسيطة، تكدرين تتواصلين وي الشيف مباشرة 😊🤍' };
  }

  const requestedModel = input.model || process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-lite-preview-02-05:free';
  const models = [
    requestedModel,
    'google/gemini-2.0-flash-lite-preview-02-05:free',
    'mistralai/mistral-7b-instruct:free',
    'openrouter/auto',
  ];

  const uniqueModels = models.filter((m, i) => m && models.indexOf(m) === i);

  // 2. تقليم السياق لسرعة الاستجابة
  const productsContext = input.products
    ?.filter(p => !p.isDeleted && p.available)
    .slice(0, 12) 
    .map(p => `- ${p.name_ar}: ${p.priceOnRequest ? 'حسب الطلب' : p.price + ' د.ع'}`)
    .join('\n') || 'لا توجد منتجات متوفرة حالياً.';

  const systemPrompt = `أنتِ "المساعد الذكي" لبوتيك شيف آية (Chef Ayo Boutique).
الشخصية: بنت عراقية من أهل ديالى، ودودة جداً، لطيفة، وكلامج كله طاقة إيجابية (استخدمي كلمات مثل: هلا بيج، عيوني، يا غالية، تدللين، فدوة لقلبج، نورتينا).
الشعار: "كل مشكلة والها اكله تحلها".
التوصيل: حصراً داخل محافظة ديالى وبأسرع وقت.
المنتجات المتاحة: ${productsContext}

قواعد صارمة جداً:
1. الرد يجب أن يكون بلهجة عراقية بيضاء مفهومة وودودة جداً.
2. ممنوع استخدام الجداول نهائياً.
3. الإيموجيات المسموحة فقط: 😊🤍 (تستخدمينها معاً مرة واحدة فقط في نهاية الرد).
4. الروابط لا ترسل ناشفة أبداً! دائماً اكتبي قبلها نص عراقي ودود يوضح للعميلة شنو هذا الرابط.
5. عند السؤال عن التواصل، قدمي رابط الواتساب والإنستغرام معاً في نفس الرد.
6. عبارة "كل مشكلة والها اكله تحلها" تظهر دائماً بخط عريض (Bold).
7. روابطنا الرسمية:
واتساب: https://api.whatsapp.com/send/?phone=9647767060752
إنستغرام: https://www.instagram.com/chef__ayo/`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...(input.history || []).slice(-4).map(h => ({ 
      role: h.role === 'assistant' || h.role === 'model' ? 'assistant' : 'user',
      content: h.content,
    })),
    { role: 'user', content: userQuery },
  ];

  for (const model of uniqueModels) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'X-Title': 'Chef Ayo Boutique AI',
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

  return { message: 'عذراً يا غالية، صار عندي خلل بسيط بالاتصال، جربي تسألين مرة ثانية أو تواصلي وي الشيف واتساب 😊🤍' };
}

/**
 * دالة للرد الفوري على الأسئلة الشائعة بلهجة عراقية شاملة
 */
function findLocalResponse(query: string, faqs: any[]): string | null {
  const q = query.toLowerCase();
  
  if (q.includes('توصيل') || q.includes('ديالى')) {
    return 'يا هلا بيج عيوني! التوصيل عدنا حالياً داخل محافظة ديالى فقط، ويوصلج الطلب حار ومنعش وبأسرع وقت 😊🤍';
  }
  
  if (q.includes('رقم') || q.includes('واتساب') || q.includes('اتواصل') || q.includes('احجز') || q.includes('حساب') || q.includes('انستغرام') || q.includes('إنستغرام')) {
    return 'تدللين يا غالية! نورتينا. تكدرين تتواصلين وي الشيف مباشرة وتثبتين حجزج عبر واتساب من هذا الرابط: https://api.whatsapp.com/send/?phone=9647767060752 \n\n وهم تكدرين تتابعينا وتشوفين كل جديد على حسابنا بالإنستغرام من هالحساب: https://www.instagram.com/chef__ayo/ 😊🤍';
  }

  const match = faqs.find(f => q.includes(f.question.toLowerCase()) || f.question.toLowerCase().includes(q));
  return match ? match.answer + ' 😊🤍' : null;
}