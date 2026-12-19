'use server';

/**
 * @fileOverview المساعد الذكي لشيف آية - النسخة الرسمية المستقرة بنظام Genkit.
 * متخصص في إقناع العميلات وتحسين المزاج بلهجة أهل ديالى.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MessageSchema = z.object({
  role: z.enum(['user', 'assistant', 'model']),
  content: z.string(),
});

export async function chefAyoAssistant(input: {
  query?: string;
  message?: string;
  history?: z.infer<typeof MessageSchema>[];
  products?: any[];
  faq?: any[];
}) {
  const userQuery = (input.query || input.message || '').trim();
  
  // 1. فحص الإجابات الفورية (Local FAQ) للسرعة
  const localResponse = findLocalResponse(userQuery, input.faq || []);
  if (localResponse) return { message: localResponse };

  // ضغط سياق المنتجات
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
4. الأقسام: حلويات (دونات، سينابون، كيك)، أطباق رئيسية عراقية (دولمة، برياني)، مقبلات وسلطات، مخبوزات.
5. الطلب: يتم عبر التطبيق ثم الإرسال للواتساب (https://api.whatsapp.com/send/?phone=9647767060752).
6. إنستغرام الرسمي: https://www.instagram.com/chef__ayo/

مهمتكِ النفسية والإقناع:
- إذا كانت العميلة متعبة، ضايجة، طالبة، خريجة، متزوجة، أو عندها مناسبة؛ اقنعيها بأن أكل الشيف آية هو الحل "لأن كل مشكلة والها اكله تحلها".
- انصحيها بوجبة تدلع بها نفسها وتعدل مزاجها (مثلاً الحلويات للمزاج، أو الأطباق الدسمة للراحة).
- كوني صديقة مخلصة تهتم براحة العميلة.

قواعد الرد:
- الرد باللهجة العراقية (لهجة ديالى).
- النص يكون عادياً (Normal Text).
- عبارة "كل مشكلة والها اكله تحلها" تظهر دائماً بخط عريض (Bold).
- ممنوع الجداول والرموز الغريبة.
- الروابط تظهر في نهاية الكلام بشكل ترحيبي.
- الإيموجي 😊🤍 يظهر مرة واحدة فقط في نهاية الرد.

المنتجات المتاحة:
${productsContext}`;

  try {
    const response = await ai.generate({
      system: systemPrompt,
      prompt: userQuery,
      history: (input.history || []).slice(-6).map(h => ({
        role: h.role === 'user' ? 'user' : 'model',
        content: [{ text: h.content }]
      })),
      config: {
        temperature: 0.7,
      }
    });

    return { message: response.text.trim() };
  } catch (error) {
    console.error('Genkit Error:', error);
    return { message: 'يا غالية عذراً عيوني، صار عندي خلل بسيط بالاتصال، جربي تسألين مرة ثانية أو تواصلي وي الشيف واتساب 😊🤍' };
  }
}

function findLocalResponse(query: string, faqs: any[]): string | null {
  const q = query.toLowerCase();
  
  if (q.includes('تواصل') || q.includes('رقم') || q.includes('واتساب') || q.includes('انستغرام') || q.includes('حساب')) {
    return 'تدللين يا غالية! نورتينا.. تكدرين تتواصلين وي الشيف مباشرة عبر واتساب للحجز من هنا: https://api.whatsapp.com/send/?phone=9647767060752 \n\n وتابعينا على الإنستغرام حتى تشوفين إبداعات الشيف من هنا: https://www.instagram.com/chef__ayo/ \n\n وأي شي تحتاجين اني موجودة 😊🤍';
  }

  if (q.includes('توصيل') || q.includes('وين') || q.includes('ديالى') || q.includes('موقع')) {
    return 'يا هلا بيج عيوني! بوتيك شيف آية موجود في محافظة ديالى، والتوصيل مالتنا حصراً داخل ديالى (كل المناطق والنواحي). يوصلج الطلب حار ومنعش بأسرع وقت 😊🤍';
  }

  const match = faqs.find(f => q.includes(f.question.toLowerCase()) || f.question.toLowerCase().includes(q));
  return match ? match.answer + ' 😊🤍' : null;
}
