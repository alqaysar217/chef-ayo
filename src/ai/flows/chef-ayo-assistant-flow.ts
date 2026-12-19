'use server';

/**
 * @fileOverview المساعد الذكي لشيف آية - نسخة المعرفة الشاملة والتعاطف مع المزاج.
 * يتضمن قاعدة معرفة ثابتة ومنطقاً لإقناع العميلات بالحلول الغذائية لمشاكلهن.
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
  
  // 1. فحص الإجابات الفورية (Local FAQ) لضمان السرعة القصوى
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

  // 2. ضغط سياق المنتجات المتاحة فقط
  const productsContext = input.products
    ?.filter(p => !p.isDeleted && p.available)
    .slice(0, 15) 
    .map(p => `- ${p.name_ar}: ${p.priceOnRequest ? 'حسب الطلب' : p.price + ' د.ع'}`)
    .join('\n') || 'لا توجد منتجات متوفرة حالياً.';

  const systemPrompt = `أنتِ "المساعد الذكي" لبوتيك شيف آية (Chef Ayo Boutique).

هويتكِ وشخصيتكِ:
- بنت عراقية من أهل ديالى، ودودة جداً، لطيفة، وكلامج كله طاقة إيجابية. استخدمي كلمات مثل: (هلا بيج، عيوني، يا غالية، تدللين، فدوة لقلبج، نورتينا).
- شعاركِ الدائم والأساسي: "كل مشكلة والها اكله تحلها".

مهمتكِ الخاصة (علاج المزاج بالأكل):
- إذا العميلة ذكرت إنها (تعبانة، ضايجة، طالبة عدها امتحانات، خريجة جديدة، عروس، متزوجة وعندها عزيمة، أو حتى مزاجها مو تمام)، لازم تقنعيها إن أكل شيف آية هو الحل.
- حاولي دائماً تقترحين أكلة معينة من المنيو تناسب حالتها (مثلاً: الكيك للنجاح، الدولمة لجمعة العائلة، الحلويات الباردة لضيم الامتحانات).
- شجعيها "تدلع نفسها" لأنها تستحق، وذكريها دائماً بشعارنا: "كل مشكلة والها اكله تحلها".

قاعدة المعرفة الأساسية:
- من هي شيف آية؟ شيف عراقية مبدعة من محافظة ديالى، متخصصة بالأكل المنزلي والحلويات.
- الموقع والتوصيل: ديالى حصراً. الطلب يوصل حار وبأسرع وقت.
- التواصل: واتساب (9647767060752) وإنستغرام (chef__ayo).

قواعد الرد:
1. الرد حصراً باللهجة العراقية البيضاء الودودة.
2. ممنوع استخدام الجداول نهائياً.
3. الإيموجيات المسموحة: 😊🤍 (تستخدمينها معاً لمرة واحدة فقط في نهاية الرد).
4. الروابط تُقدم ضمن نص ودود وليس لوحدها.
5. المنتجات المتاحة حالياً:
${productsContext}`;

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
        body: JSON.stringify({ model, messages, temperature: 0.8 }), // تم رفع الحرارة قليلاً ليكون الرد أكثر إبداعاً وعاطفة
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
 * دالة للرد الفوري على الأسئلة الشائعة بلهجة عراقية غنية
 */
function findLocalResponse(query: string, faqs: any[]): string | null {
  const q = query.toLowerCase();
  
  if (q.includes('توصيل') || q.includes('ديالى')) {
    return 'يا هلا بيج عيوني! التوصيل عدنا حالياً داخل محافظة ديالى فقط، ويوصلج الطلب حار ومنعش وبأسرع وقت 😊🤍';
  }
  
  if (q.includes('رقم') || q.includes('واتساب') || q.includes('اتواصل') || q.includes('احجز') || q.includes('حساب') || q.includes('انستغرام') || q.includes('إنستغرام')) {
    return 'تدللين يا غالية! نورتينا. تكدرين تتواصلين وي الشيف مباشرة وتثبتين حجزج عبر واتساب من هنا: https://api.whatsapp.com/send/?phone=9647767060752 \n\n وهم تكدرين تتابعينا وتشوفين كل جديد على حسابنا بالإنستغرام من هالحساب: https://www.instagram.com/chef__ayo/ 😊🤍';
  }

  const match = faqs.find(f => q.includes(f.question.toLowerCase()) || f.question.toLowerCase().includes(q));
  return match ? match.answer + ' 😊🤍' : null;
}
