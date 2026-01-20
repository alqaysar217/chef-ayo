'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating personalized weekly saving challenges based on user spending habits.
 *
 * It exports:
 * - `generatePersonalizedChallenge`: An async function that takes user spending data and returns a personalized saving challenge.
 * - `PersonalizedChallengeInput`: The input type for the `generatePersonalizedChallenge` function.
 * - `PersonalizedChallengeOutput`: The output type for the `generatePersonalizedChallenge` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedChallengeInputSchema = z.object({
  spendingData: z
    .string()
    .describe(
      'A JSON string containing the user\'s spending data, including categories and amounts spent.'
    ),
  userLevel: z.string().describe('The user level (e.g., Smart Saver).'),
  streakDays: z.number().describe('The number of consecutive days of no spending.'),
  totalSavedAmount: z.number().describe('The total amount the user has saved.'),
});
export type PersonalizedChallengeInput = z.infer<typeof PersonalizedChallengeInputSchema>;

const PersonalizedChallengeOutputSchema = z.object({
  challenge: z.string().describe('A personalized weekly saving challenge.'),
  rewardPoints: z.number().describe('The reward points for completing the challenge.'),
  estimatedSavings: z
    .number()
    .describe('The estimated amount the user will save by completing the challenge.'),
  insight: z.string().describe('A human-readable insight into the user\'s spending patterns.'),
});
export type PersonalizedChallengeOutput = z.infer<typeof PersonalizedChallengeOutputSchema>;

export async function generatePersonalizedChallenge(
  input: PersonalizedChallengeInput
): Promise<PersonalizedChallengeOutput> {
  return personalizedSavingsChallengeFlow(input);
}

const personalizedSavingsChallengePrompt = ai.definePrompt({
  name: 'personalizedSavingsChallengePrompt',
  input: {schema: PersonalizedChallengeInputSchema},
  output: {schema: PersonalizedChallengeOutputSchema},
  prompt: `أنت مدرب مالي شخصي يقدم تحديات توفير أسبوعية مخصصة للمستخدمين بناءً على عادات الإنفاق الخاصة بهم.
  يجب أن تكون جميع الردود باللغة العربية. العملة هي الريال اليمني (ر.ي).

  حلل بيانات الإنفاق للمستخدم وحدد المجالات التي يمكنهم فيها توفير المال. قم بإنشاء تحدي محدد وقابل للقياس وقابل للتحقيق وذو صلة ومحدد بوقت (SMART).

  ضع في اعتبارك مستوى المستخدم وأيام التحدي المتتالية وإجمالي المبلغ الذي تم توفيره عند إنشاء التحدي.

  قدم نقاط مكافأة ومبلغ توفير تقديري لإكمال التحدي.

  أيضًا، قدم رؤية سهلة الفهم حول أنماط إنفاق المستخدم. يجب أن تكون الرؤية واضحة وسهلة الفهم للمستخدمين غير المطلعين على الأمور المالية.

  مستوى المستخدم: {{{userLevel}}}
  أيام التحدي المتتالية: {{{streakDays}}}
  إجمالي المبلغ المدخر: {{{totalSavedAmount}}}
  بيانات الإنفاق: {{{spendingData}}}

  إليك مثال على ما يمثله مخطط الإخراج، بصيغة JSON:
  {
    "challenge": "قلل من إنفاقك على القهوة بنسبة 20٪ هذا الأسبوع.",
    "rewardPoints": 50,
    "estimatedSavings": 7500,
    "insight": "أنت تنفق مبلغًا كبيرًا من المال على القهوة كل أسبوع."
  }
  تأكد من اتباع مخطط الإخراج لتنسيق ردك بشكل صحيح.
  اجعل ردك موجزًا ومباشرًا. لا تبدأ بأي كلام حواري مثل "حسنًا ، إليك تحدي التوفير الأسبوعي". ببساطة قم بالرد بـ JSON يطابق مخطط الإخراج المطلوب.
  `,
});

const personalizedSavingsChallengeFlow = ai.defineFlow(
  {
    name: 'personalizedSavingsChallengeFlow',
    inputSchema: PersonalizedChallengeInputSchema,
    outputSchema: PersonalizedChallengeOutputSchema,
  },
  async input => {
    const {output} = await personalizedSavingsChallengePrompt(input);
    return output!;
  }
);
