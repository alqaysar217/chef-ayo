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
  prompt: `You are a personal finance coach who provides personalized weekly saving challenges to users based on their spending habits.

  Analyze the user's spending data and identify areas where they can save money. Create a challenge that is specific, measurable, achievable, relevant, and time-bound (SMART).

  Consider the user's level, streak days, and total saved amount when creating the challenge.

  Provide reward points and an estimated savings amount for completing the challenge.

  Also, provide a human-readable insight into the user's spending patterns. The insight should be clear and easy to understand for users who are not familiar with finance.

  User Level: {{{userLevel}}}
  Streak Days: {{{streakDays}}}
  Total Saved Amount: {{{totalSavedAmount}}}
  Spending Data: {{{spendingData}}}

  Here is an example of what the output schema represents, in JSON form:
  {
    "challenge": "Reduce your coffee spending by 20% this week.",
    "rewardPoints": 50,
    "estimatedSavings": 15,
    "insight": "You spend a significant amount of money on coffee each week."
  }
  Make sure you follow the output schema to correctly format your response.
  Keep your response brief and to the point. Do not start with any conversational fluff like "Okay, here is your weekly saving challenge". Simply respond with JSON matching the required output schema.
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
