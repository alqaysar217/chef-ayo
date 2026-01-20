'use server';

/**
 * @fileOverview Analyzes user spending habits to provide personalized insights.
 *
 * - analyzeSpendingHabits - A function that analyzes spending habits and returns insights.
 * - SpendingHabitsInput - The input type for the analyzeSpendingHabits function.
 * - SpendingHabitsOutput - The return type for the analyzeSpendingHabits function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SpendingHabitsInputSchema = z.object({
  spendingData: z.string().describe('A JSON string containing an array of spending records. Each record should have amount and category fields.'),
});
export type SpendingHabitsInput = z.infer<typeof SpendingHabitsInputSchema>;

const SpendingHabitsOutputSchema = z.object({
  insights: z.array(z.string()).describe('An array of insights about the user\'s spending habits.'),
});
export type SpendingHabitsOutput = z.infer<typeof SpendingHabitsOutputSchema>;

export async function analyzeSpendingHabits(input: SpendingHabitsInput): Promise<SpendingHabitsOutput> {
  return analyzeSpendingHabitsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'spendingHabitsPrompt',
  input: {schema: SpendingHabitsInputSchema},
  output: {schema: SpendingHabitsOutputSchema},
  prompt: `You are a personal finance advisor. Analyze the following spending data and provide a list of insights about the user's spending habits.

Spending Data:
{{spendingData}}

Provide insights such as:
* You spend more on weekends.
* Coffee is your top expense.
* You are spending a lot on food deliveries.
* You are saving money by cooking at home.

Format your response as a JSON array of strings. Do not include any intro or conclusion.
`, // Ensure output is a JSON array
});

const analyzeSpendingHabitsFlow = ai.defineFlow(
  {
    name: 'analyzeSpendingHabitsFlow',
    inputSchema: SpendingHabitsInputSchema,
    outputSchema: SpendingHabitsOutputSchema,
  },
  async input => {
    try {
      // Attempt to parse the spending data.  If it's not valid JSON, return an error.
      JSON.parse(input.spendingData);
    } catch (e: any) {
      throw new Error(`Invalid spending data provided: ${e.message}`);
    }
    const {output} = await prompt(input);
    return output!;
  }
);
