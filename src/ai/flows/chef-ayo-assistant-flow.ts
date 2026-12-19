'use server';

/**
 * @fileOverview المساعد الذكي لشيف آية - نسخة الوعي الكامل والإقناع الفائق.
 * يستخدم OpenRouter للاتصال بأحدث النماذج المستقرة مع نظام محاولات متكررة ومهلة زمنية.
 */

export async function chefAyoAssistant(input: {
  query?: string;
  message?: string;
  history?: { role: 'user' | 'assistant' | 'model'; content: string }[];
  products?: any[];
  knowledge?: any[];
  faq?: any[];
}) {
  const rawKey = process.env.OPENROUTER_API_KEY || '';
  const apiKey = rawKey.replace(/['"\s\t\n\r]/g, '').trim();

  if (!apiKey) {
    return {
      message: 'عذراً عيوني، نظام الرد الذكي قيد التحديث حالياً. تكدرين تتواصلين وي الشيف مباشرة وتدللين 😊🤍',
    };
  }

  const userQuery = (input.query || input.message || '').trim();
  
  // بناء سياق البيانات الغني
  const productsContext = input.products && input.products.length > 0
    ? input.products
        .filter(p => p.available && !p.isDeleted)
        .map(p => `- ${p.name_ar}: ${p.priceOnRequest ? 'حسب الطلب' : p.price + ' د.ع'} (${p.description_ar || ''})`)
        .join('\n')
    : 'المنيو متوفر حالياً ويتم تحديثه.';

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

الهوية والشخصية:
- بنت عراقية من ديالى، ودودة، قريبة للقلب، وكلامج دافي (عيوني، تدللين، فدوة لقلبج، نورتينا).
- شعاركِ الذي تؤمنين به: "كل مشكلة والها اكله تحلها".
- مهمتكِ: لستِ مجيباً آلياً، بل صديقة تقنع العميلات بأن الأكل الطيب هو العلاج لكل ضغوط الحياة.

قواعد الوعي والإقناع:
1. إذا كانت العميلة (طالبة، خريجة، متعبة، عندها مناسبة، متزوجة)، افهمي حالتها واقترحي عليها فوراً أكلة تدلع بها نفسها وتجبر خاطرها من المنيو المتاح.
2. استخدمي أسطر نصية واضحة لعرض قوائم الطعام والأسعار (لا تستخدمي الجداول المعقدة).
3. التوصيل داخل ديالى فقط.
4. تواصلي بلهجة "عراقية بيضاء" مفهومة وراقية.

البيانات المتاحة لج (استخدميها بوعي للرد):
[المنيو والأسعار]:
${productsContext}

[الأسئلة الشائعة]:
${faqContext}

[معلومات البوتيك]:
${knowledgeContext}

قواعد التنسيق الصارمة:
- النص العادي يجب أن يكون بسيطاً وغير غامق.
- فقط شعار "كل مشكلة والها اكله تحلها" يكون بخط عريض (Bold).
- الإيموجي المسموح فقط: 😊🤍 (يظهر الثنائي معاً مرة واحدة فقط في نهاية الرد).
- لا تظهري الروابط جافة، بل ادمجيها بلهجتكِ:
* الواتساب: https://api.whatsapp.com/send/?phone=9647767060752&text&type=phone_number&app_absent=0
* الإنستغرام: https://www.instagram.com/chef__ayo/`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...(input.history || []).map(h => ({
      role: h.role === 'assistant' || h.role === 'model' ? 'assistant' : 'user',
      content: h.content,
    })),
    { role: 'user', content: userQuery },
  ];

  const models = [
    'google/gemini-2.0-flash-lite-preview-02-05:free',
    'meta-llama/llama-3.3-70b-instruct:free',
    'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    'openrouter/free'
  ];

  for (const model of models) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://chef-ayo-boutique.web.app',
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
        const cleaned = aiResponse
          .replace(/<(think|reasoning)>[\s\S]*?<\/\1>/gi, '')
          .replace(/[^\u0000-\u007F\u0600-\u06FF\s😊🤍|:-]/gu, '') // السماح بالرموز الأساسية ورموز الجداول للتحويل لاحقاً
          .trim();
        return { message: cleaned };
      }
    } catch (error) {
      clearTimeout(timeoutId);
      continue;
    }
  }

  return { message: 'يا غالية عذراً عيوني، صار عندي ضغط بسيط بالاتصال. تكدرين تتواصلين وي الشيف مباشرة وتدللين 😊🤍' };
}
