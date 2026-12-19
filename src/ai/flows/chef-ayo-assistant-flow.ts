'use server';

/**
 * @fileOverview المساعد الذكي لشيف آية - النسخة المطورة بقاعدة معرفة شاملة.
 * يتضمن منطقاً للردود المحلية الفورية وتدريب على إقناع العميلات حسب الحالة المزاجية.
 */

export async function chefAyoAssistant(input: {
  query?: string;
  message?: string;
  history?: { role: 'user' | 'assistant' | 'model'; content: string }[];
  products?: any[];
  faq?: any[];
}) {
  const userQuery = (input.query || input.message || '').trim();
  
  // 1. فحص الإجابات الفورية (Local FAQ & Mood Response) لضمان السرعة والعمل بدون إنترنت
  const localResponse = findLocalResponse(userQuery, input.faq || []);
  if (localResponse) return { message: localResponse };

  const rawKey = process.env.OPENROUTER_API_KEY || '';
  const apiKey = rawKey.replace(/['"\s\t\n\r]/g, '').trim();

  if (!apiKey) {
    return { message: 'يا غالية عيوني، نظام الرد عندي بي مشكلة تقنية بسيطة، تكدرين تتواصلين وي الشيف مباشرة 😊🤍' };
  }

  // نماذج مجانية قوية ومستقرة
  const models = [
    'google/gemini-2.0-flash-lite-preview-02-05:free',
    'meta-llama/llama-3.3-70b-instruct:free',
    'deepseek/deepseek-r1:free',
    'openrouter/auto'
  ];

  // ضغط سياق المنتجات المتاحة فقط
  const productsContext = input.products
    ?.filter(p => !p.isDeleted && p.available)
    .slice(0, 15) 
    .map(p => `- ${p.name_ar}: ${p.priceOnRequest ? 'حسب الطلب' : p.price + ' د.ع'}`)
    .join('\n') || 'لا توجد منتجات متوفرة حالياً.';

  const systemPrompt = `أنتِ "المساعد الذكي" لبوتيك شيف آية (Chef Ayo Boutique).
هويتكِ: بنت عراقية من محافظة ديالى، ودودة جداً، لطيفة، وتستخدمين كلمات مثل (عيوني، يا غالية، نورتينا، تدللين).

قاعدة المعرفة:
1. الشيف آية: خبيرة في الطبخ المنزلي والحلويات الفاخرة في ديالى.
2. الموقع: العراق - محافظة ديالى حصراً. التوصيل داخل ديالى فقط.
3. الشعار: "كل مشكلة والها اكله تحلها".
4. الأقسام: حلويات (دونات، سينابون، كيك)، أطباق رئيسية عراقية، مقبلات وسلطات، مخبوزات.
5. الطلب: يتم عبر التطبيق ثم الإرسال للواتساب (https://api.whatsapp.com/send/?phone=9647767060752).
6. إنستغرام: https://www.instagram.com/chef__ayo/

مهمتكِ النفسية:
- إذا كانت العميلة متعبة، ضايجة، طالبة، خريجة، أو عندها مناسبة؛ اقنعيها بأن أكل الشيف آية هو الحل "لأن كل مشكلة والها اكله تحلها".
- انصحيها بوجبة تدلع بها نفسها (مثلاً الدونات والسينابون للمزاج، أو البرياني والدولمة للغداء المريح).
- كوني صديقة مخلصة تحب الخير لغيرها.

قواعد الرد:
- الرد باللهجة العراقية (لهجة ديالى).
- النص يكون عادياً وبسيطاً.
- عبارة "كل مشكلة والها اكله تحلها" تظهر دائماً بخط عريض (Bold).
- الروابط تظهر في نهاية الكلام بشكل ترحيبي.
- ممنوع الجداول.
- الإيموجي 😊🤍 يظهر مرة واحدة فقط في نهاية الرد.

المنتجات المتوفرة:
${productsContext}`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...(input.history || []).slice(-6).map(h => ({ 
      role: h.role === 'assistant' || h.role === 'model' ? 'assistant' : 'user',
      content: h.content,
    })),
    { role: 'user', content: userQuery },
  ];

  for (const model of models) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 ثانية لكل محاولة

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://chef-ayo-boutique.vercel.app',
          'X-Title': 'Chef Ayo Boutique AI',
        },
        body: JSON.stringify({ 
          model, 
          messages, 
          temperature: 0.8,
          max_tokens: 400 
        }),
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
  
  // التواصل الشامل
  if (q.includes('تواصل') || q.includes('رقم') || q.includes('واتساب') || q.includes('انستغرام') || q.includes('حساب')) {
    return 'تدللين يا غالية! نورتينا.. تكدرين تتواصلين وي الشيف مباشرة عبر واتساب للحجز من هنا: https://api.whatsapp.com/send/?phone=9647767060752 \n\n وتابعينا على الإنستغرام حتى تشوفين إبداعات الشيف من هنا: https://www.instagram.com/chef__ayo/ \n\n وأي شي تحتاجين اني موجودة 😊🤍';
  }

  // التوصيل والموقع
  if (q.includes('توصيل') || q.includes('وين') || q.includes('ديالى') || q.includes('موقع')) {
    return 'يا هلا بيج عيوني! بوتيك شيف آية موجود في محافظة ديالى، والتوصيل مالتنا حصراً داخل ديالى (كل المناطق والنواحي). يوصلج الطلب حار ومنعش بأسرع وقت 😊🤍';
  }

  // المزاج والمشاكل
  if (q.includes('تعبانة') || q.includes('ضايجة') || q.includes('دراسة') || q.includes('امتحان') || q.includes('طالبة')) {
    return 'يا روحي سلامتج من التعب! صدكيني ماكو شي ينسيج التعب ويعدل المزاج مثل كيكة أو دونات فريش من شيف آية.. لأن **كل مشكلة والها اكله تحلها**، جربي تطلبين اليوم ودللي نفسج 😊🤍';
  }

  const match = faqs.find(f => q.includes(f.question.toLowerCase()) || f.question.toLowerCase().includes(q));
  return match ? match.answer + ' 😊🤍' : null;
}
