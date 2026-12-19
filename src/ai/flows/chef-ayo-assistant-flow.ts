'use server';

/**
 * @fileOverview المساعد الذكي لشيف آية - نسخة الاستقرار والسرعة.
 * يتضمن منطقاً للردود المحلية الفورية وضغط السياق لتسريع OpenRouter.
 */

export async function chefAyoAssistant(input: {
  query?: string;
  message?: string;
  history?: { role: 'user' | 'assistant' | 'model'; content: string }[];
  products?: any[];
  faq?: any[];
}) {
  const userQuery = (input.query || input.message || '').trim();
  
  // 1. فحص الإجابات الفورية (Local FAQ) لضمان السرعة القصوى وموثوقية الاتصال
  const localResponse = findLocalResponse(userQuery, input.faq || []);
  if (localResponse) return { message: localResponse };

  const rawKey = process.env.OPENROUTER_API_KEY || '';
  const apiKey = rawKey.replace(/['"\s\t\n\r]/g, '').trim();

  if (!apiKey) {
    return { message: 'يا غالية عيوني، نظام الرد عندي بي مشكلة تقنية بسيطة، تكدرين تتواصلين وي الشيف مباشرة 😊🤍' };
  }

  // نماذج مجانية سريعة ومستقرة
  const models = [
    'google/gemini-2.0-flash-lite-preview-02-05:free',
    'mistralai/mistral-7b-instruct:free',
    'openrouter/auto'
  ];

  // 2. ضغط سياق المنتجات المتاحة فقط لتقليل الـ Tokens وتسريع الرد
  const productsContext = input.products
    ?.filter(p => !p.isDeleted && p.available)
    .slice(0, 15) 
    .map(p => `- ${p.name_ar}: ${p.priceOnRequest ? 'حسب الطلب' : p.price + ' د.ع'}`)
    .join('\n') || 'لا توجد منتجات متوفرة حالياً.';

  const systemPrompt = `أنتِ "المساعد الذكي" لبوتيك شيف آية (Chef Ayo Boutique).
- هويتكِ: بنت عراقية من ديالى، ودودة جداً.
- شعاركِ: "كل مشكلة والها اكله تحلها". استخدميه لإقناع العميلات (طالبات، خريجات، مزاج سيء) بأن أكل الشيف هو الحل.
- الموقع: ديالى حصراً. التوصيل سريع وحار.
- التواصل: واتساب (https://api.whatsapp.com/send/?phone=9647767060752) وإنستغرام (https://www.instagram.com/chef__ayo/).
- القواعد: الرد باللهجة العراقية، ممنوع الجداول، الروابط ضمن نص ترحيبي.
- المنتجات المتوفرة:
${productsContext}`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...(input.history || []).slice(-4).map(h => ({ 
      role: h.role === 'assistant' || h.role === 'model' ? 'assistant' : 'user',
      content: h.content,
    })),
    { role: 'user', content: userQuery },
  ];

  for (const model of models) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000); // 12 ثانية لكل محاولة

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://chef-ayo-boutique.vercel.app',
          'X-Title': 'Chef Ayo Boutique AI',
        },
        body: JSON.stringify({ model, messages, temperature: 0.7 }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      if (!response.ok) continue;

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content;

      if (aiResponse) return { message: aiResponse.trim() };
    } catch (error) {
      clearTimeout(timeoutId);
    }
  }

  return { message: 'يا غالية عذراً عيوني، صار عندي خلل بسيط بالاتصال، جربي تسألين مرة ثانية أو تواصلي وي الشيف واتساب 😊🤍' };
}

function findLocalResponse(query: string, faqs: any[]): string | null {
  const q = query.toLowerCase();
  
  if (q.includes('توصيل') || q.includes('ديالى')) {
    return 'يا هلا بيج عيوني! التوصيل عدنا حالياً داخل محافظة ديالى فقط، ويوصلج الطلب حار ومنعش وبأسرع وقت 😊🤍';
  }
  
  if (q.includes('رقم') || q.includes('واتساب') || q.includes('اتواصل') || q.includes('انستغرام') || q.includes('إنستغرام')) {
    return 'تدللين يا غالية! تكدرين تتواصلين وي الشيف مباشرة عبر واتساب من هنا: https://api.whatsapp.com/send/?phone=9647767060752 \n\n وتابعينا على الإنستغرام من هنا: https://www.instagram.com/chef__ayo/ 😊🤍';
  }

  const match = faqs.find(f => q.includes(f.question.toLowerCase()) || f.question.toLowerCase().includes(q));
  return match ? match.answer + ' 😊🤍' : null;
}
