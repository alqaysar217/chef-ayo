'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const EmptyInputSchema = z.object({
  query: z.string(),
});

const EmptyOutputSchema = z.object({
  message: z.string(),
});

export async function smartSearch(input: { query: string }) {
  return { message: "AI Flow Reset" };
}