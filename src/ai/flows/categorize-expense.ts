// src/ai/flows/categorize-expense.ts
'use server';

/**
 * @fileOverview A flow to categorize expenses using AI.
 *
 * - categorizeExpense - A function that categorizes an expense based on user input and past history.
 * - CategorizeExpenseInput - The input type for the categorizeExpense function.
 * - CategorizeExpenseOutput - The return type for the categorizeExpense function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CategorizeExpenseInputSchema = z.object({
  description: z.string().describe('The description of the expense.'),
  amount: z.number().describe('The amount of the expense.'),
  pastHistory: z.string().optional().describe('The user\'s past expense history as a string.'),
});
export type CategorizeExpenseInput = z.infer<typeof CategorizeExpenseInputSchema>;

const CategorizeExpenseOutputSchema = z.object({
  category: z.string().describe('The predicted category of the expense.'),
  confidence: z.number().describe('The confidence level of the categorization (0-1).'),
});
export type CategorizeExpenseOutput = z.infer<typeof CategorizeExpenseOutputSchema>;

export async function categorizeExpense(input: CategorizeExpenseInput): Promise<CategorizeExpenseOutput> {
  return categorizeExpenseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'categorizeExpensePrompt',
  input: {schema: CategorizeExpenseInputSchema},
  output: {schema: CategorizeExpenseOutputSchema},
  prompt: `You are an AI assistant that categorizes user expenses.

  Based on the description of the expense, amount, and the user\'s past expense history, predict the most likely category for the expense.

  Description: {{{description}}}
  Amount: {{{amount}}}
  Past History: {{{pastHistory}}}

  Return the category and a confidence level (0-1) for your prediction.
  Possible categories are: Food, Transport, Coffee, Fun, Groceries, Utilities, Rent, Salary, Shopping, Entertainment, Bills, Others.
  Ensure that the category is one of the above possible categories.
  If no past history is available, make your best guess based on the description and amount.
  Make sure to always return a category.
  If there is no Past History make sure to ignore it when predicting the category.`,
});

const categorizeExpenseFlow = ai.defineFlow(
  {
    name: 'categorizeExpenseFlow',
    inputSchema: CategorizeExpenseInputSchema,
    outputSchema: CategorizeExpenseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
