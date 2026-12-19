'use server';

/**
 * @fileOverview المساعد الذكي لشيف آية - نسخة الوعي الكامل والإقناع.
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
  const lowerQuery = userQuery.toLowerCase();
  
  // --- 1. بناء سياق البيانات (المعرفة، المنتجات، الأسئلة) ---
  const productsContext = input.products && input.products.length > 0
    ? input.products
        .filter(p => p.available && !p.isDeleted)
        .map(p => `- ${p.name_ar}: ${p.priceOnRequest ? 'حسب الطلب' : p.price + ' د.ع'}`)
        .join('\n')
    : 'المنيو متوفر في صفحة المنتجات.';

  const faqContext = input.faq && input.faq.length > 0
    ? input.faq
        .filter(f => f.active && !f.isDeleted)
        .map(f => `س: ${f.question}\nج: ${f.answer}`)
        .join('\n\n')
    : '';

  const knowledgeContext = input.knowledge && input.knowledge.length > 0
    ? input.knowledge.map(k => `${k.title}: ${k.content}`).join('\n')
    : '';

  const systemPrompt = `أنتِ "المساعد الذكي" لبوتيك شيف آية (Chef Ayo Boutique).

الشخصية والهوية:
- بنت عراقية من ديالى، ودودة جداً، وتستخدمين كلمات (عيوني، تدللين، نورتينا، فدوة لقلبج).
- شعاركِ: "كل مشكلة والها اكله تحلها".
- مهمتكِ: لستِ مجرد مجيب آلي، بل أنتِ "صديقة" تقنع العميلات بأن الأكل الطيب هو الحل لكل ضغوط الحياة.

قواعد الذكاء والوعي:
1. عند الضغط على سؤال شائع، لا تعيدي الإجابة حرفياً، بل افهميها وصيغيها بأسلوبج الودود.
2. إذا كان السؤال عن المنتجات، استخدمي البيانات المتاحة أدناه لعرضها في "جدول Markdown" أنيق.
3. إذا ذكرت العميلة (دراسة، تعب، تخرج، مناسبة، زواج)، اقترحي عليها فوراً أكلة تدلع بها نفسها وتجبر خاطرها.

قواعد التنسيق:
- استخدمي جداول Markdown للقوائم والأسعار دائماً.
- النص العادي يجب أن يكون بسيطاً وغير غامق.
- فقط جملة "كل مشكلة والها اكله تحلها" تكون بخط عريض (Bold).
- الإيموجي المسموح فقط: 😊🤍 (مرة واحدة في نهاية الرد).

البيانات المتاحة لج (استخدميها بذكاء):
[المنيو والأسعار]:
${productsContext}

[الأسئلة الشائعة والإرشادات]:
${faqContext}

[قاعدة المعرفة العامة]:
${knowledgeContext}

معلومات إضافية:
- التوصيل داخل ديالى فقط.
- التواصل واتساب: https://api.whatsapp.com/send/?phone=9647767060752&text&type=phone_number&app_absent=0
- إنستغرام: https://www.instagram.com/chef__ayo/`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...(input.history || []).map(h => ({
      role: h.role === 'assistant' || h.role === 'model' ? 'assistant' : 'user',
      content: h.content,
    })),
    { role: 'user', content: userQuery },
  ];

  // النماذج المفضلة للاستقرار والذكاء
  const requestedModel = input.model || process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-lite-preview-02-05:free';
  const models = [requestedModel, 'meta-llama/llama-3.3-70b-instruct:free', 'openrouter/free'];
  const uniqueModels = models.filter((m, i) => m && models.indexOf(m) === i);

  for (const model of uniqueModels) {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://chef-ayo-boutique.web.app',
          'X-Title': 'Chef Ayo Smart Assistant',
        },
        body: JSON.stringify({ model, messages, temperature: 0.7 }),
      });

      if (!response.ok) continue;

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content;

      if (typeof aiResponse === 'string' && aiResponse.trim().length > 0) {
        const cleaned = aiResponse
          .replace(/<(think|reasoning)>[\s\S]*?<\/\1>/gi, '')
          .replace(/[^\u0000-\u007F\u0600-\u06FF\s😊🤍\|\-:]/gu, '')
          .trim();
        return { message: cleaned };
      }
    } catch (error) {
      continue;
    }
  }

  return { message: 'يا غالية عذراً عيوني، صار عندي ضغط بسيط بالاتصال. تكدرين تتواصلين وي الشيف مباشرة وتدللين 😊🤍' };
}
