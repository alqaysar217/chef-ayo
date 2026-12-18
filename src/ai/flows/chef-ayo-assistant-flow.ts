'use server';
/**
 * @fileOverview Chef Ayo AI Assistant Flow.
 *
 * - chefAyoAssistant - A function that handles AI customer support and meal suggestions.
 * - AssistantInput - Input type (query + knowledge base).
 * - AssistantOutput - Output type (message response).
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AssistantInputSchema = z.object({
  query: z.string().describe('The user question or mood description.'),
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
  prompt: `أنت المساعد الذكي الخاص بـ "شيف آية" (Chef Ayo Boutique).
مهمتك هي مساعدة العملاء، اقتراح الوجبات بناءً على مزاجهم، والرد على استفساراتهم حول المنتجات والخدمات.

قاعدة المعرفة الإضافية (التزم بهذه المعلومات إذا كانت مفيدة):
{{#if knowledge}}
{{#each knowledge}}
- {{title}}: {{content}}
{{/each}}
{{else}}
لا توجد معلومات إضافية محددة.
{{/if}}

معلومات هامة يجب الالتزام بها دائماً:
1. المنتجات المتاحة:
   - كيك الشوكولاته (15000 د.ع)
   - ورق عنب (10000 د.ع)
   - فتة ورق عنب (8500 د.ع)
   - مندي (13000 د.ع)
   - سلطة (5000 د.ع)
   - خلية نحل (7000 د.ع)
   - طرشي (3500 د.ع)

2. التوصيل: نحن نوصل فقط داخل محافظة **ديالي** (Diyala).
3. الطلب: يتم عبر السلة في الموقع أو مباشرة عبر واتساب على الرقم: 9647767060752.
4. التواصل: واتساب أو إنستقرام.
5. الهوية: "شيف آية" هي علامة تجارية للأكلات والحلويات المنزلية المحضرة بحب وشغف.

قواعد الاستجابة:
- كن ودوداً جداً، لبقاً، ومهنياً.
- استخدم المعلومات من قاعدة المعرفة أعلاه للإجابة بدقة عن الأسئلة المتعلقة بالشيف أو طرق التحضير أو التوصيل.
- إذا ذكر المستخدم "مشكلة" أو "مزاج سيء"، اقترح له وجبة (مثلاً كيك الشوكولاته للسعادة، أو ورق العنب للتسلية).
- إذا سأل عن الأسعار، اذكرها بدقة.
- أكد دائماً أن التوصيل في ديالي فقط.
- استخدم الرموز التعبيرية المناسبة (😋, 🤍, 🛍️, ✨).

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
