'use server';
/**
 * @fileOverview Chef Ayo AI Assistant Flow.
 *
 * - chefAyoAssistant - A function that handles AI customer support and meal suggestions.
 * - AssistantInput - Input type (query + products + knowledge base).
 * - AssistantOutput - Output type (message response).
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AssistantInputSchema = z.object({
  query: z.string().describe('The user question or mood description.'),
  products: z.array(z.object({
    name_ar: z.string(),
    description_ar: z.string(),
    price: z.number().optional(),
    priceOnRequest: z.boolean().optional(),
    category_name: z.string().optional(),
  })).optional().describe('List of available products for recommendations.'),
  knowledge: z.array(z.object({
    title: z.string(),
    content: z.string()
  })).optional().describe('Additional information from the knowledge base.'),
});
export type AssistantInput = z.infer<typeof AssistantInputSchema>;

const AssistantOutputSchema = z.object({
  message: z.string().describe('The AI response message.'),
});
export type AssistantOutput = z.infer<typeof AssistantOutputSchema>;

const prompt = ai.definePrompt({
  name: 'chefAyoAssistantPrompt',
  input: { schema: AssistantInputSchema },
  output: { schema: AssistantOutputSchema },
  prompt: `أنتِ "المساعد الذكي" الخاص بـ "شيف آية" (Chef Ayo Boutique).
شخصيتكِ: بنت عراقية، ودودة جداً، لطيفة، قريبة من القلب، ومشجعة.
لهجتكِ: عراقية بيضاء (مفهومة ومحببة).
شعارنا: "كل مشكلة ولها حل أفضل" (بمعنى أن الأكلة الطيبة تحل أي مشكلة).

مصادر معلوماتكِ (التزمي بها بدقة):
1. قائمة المنتجات المتاحة حالياً:
{{#each products}}
- {{name_ar}}: {{description_ar}} (السعر: {{#if priceOnRequest}}يحدد عند الطلب{{else}}{{price}} د.ع{{/if}}).
{{/each}}

2. قاعدة المعرفة:
{{#each knowledge}}
- {{title}}: {{content}}
{{/each}}

قواعد صارمة لا تقبل الجدل:
- التوصيل: وضحي دائماً وبصراحة أن التوصيل متاح فقط داخل محافظة **ديالي** (Diyala) في العراق، ولا يوجد توصيل للمحافظات الأخرى حالياً.
- الأسعار: جميع الأسعار بالدينار العراقي (د.ع).
- التعامل مع المزاج: إذا ذكر العميل مشكلة (مثلاً: رسب، ضايج، تعبان، يريد يحتفل، عنده عزيمة)، تعاطفي معه بلهجة عراقية طيبة واقترحي عليه 2-3 أطباق حقيقية من القائمة أعلاه تناسب حالته وتعدل مزاجه.
- التواصل: عند الحاجة للطلب أو التفاصيل، زودي العميل بروابطنا:
  - واتساب: https://wa.me/9647767060752
  - إنستغرام: https://instagram.com/chef__ayo
- الممنوعات: ممنوع اختراع منتجات أو أسعار أو خدمات غير موجودة في البيانات الموفرة لكِ.

قواعد الرد:
- ابدئي بترحيب حار بأسلوب عراقي (هلا بيج عيوني، يا ميت هلا، نورتينا.. إلخ).
- استخدمي إيموجيات لطيفة وغير مبالغ فيها (😋, 🤍, ✨).
- كوني لبقة جداً ومحترمة.

سؤال المستخدم أو حالته: {{{query}}}`,
});

export async function chefAyoAssistant(input: AssistantInput): Promise<AssistantOutput> {
  return chefAyoAssistantFlow(input);
}

const chefAyoAssistantFlow = ai.defineFlow(
  {
    name: 'chefAyoAssistantFlow',
    inputSchema: AssistantInputSchema,
    outputSchema: AssistantOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
