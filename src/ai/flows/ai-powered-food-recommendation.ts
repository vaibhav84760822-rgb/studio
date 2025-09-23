// 'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting additional food items to the user based on their current order.
 *
 * - getFoodRecommendation - A function that handles the food recommendation process.
 * - FoodRecommendationInput - The input type for the getFoodRecommendation function.
 * - FoodRecommendationOutput - The return type for the getFoodRecommendation function.
 */

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FoodItemSchema = z.object({
  name: z.string().describe('The name of the food item.'),
  description: z.string().describe('A brief description of the food item.'),
  price: z.number().describe('The price of the food item.'),
});

export type FoodItem = z.infer<typeof FoodItemSchema>;

const FoodRecommendationInputSchema = z.object({
  currentOrder: z
    .array(FoodItemSchema)
    .describe('The list of food items currently in the user\'s order.'),
});

export type FoodRecommendationInput = z.infer<typeof FoodRecommendationInputSchema>;

const FoodRecommendationOutputSchema = z.object({
  recommendedItems: z
    .array(FoodItemSchema)
    .describe('A list of food items recommended to the user.'),
  reason: z
    .string()
    .describe('Reasoning behind why each item was suggested in the list of recommended food items.'),
});

export type FoodRecommendationOutput = z.infer<typeof FoodRecommendationOutputSchema>;

export async function getFoodRecommendation(input: FoodRecommendationInput): Promise<FoodRecommendationOutput> {
  return foodRecommendationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'foodRecommendationPrompt',
  input: {schema: FoodRecommendationInputSchema},
  output: {schema: FoodRecommendationOutputSchema},
  prompt: `You are a helpful food recommendation AI. You will receive the user's current order, and your job is to suggest additional items that the user might want to add to their order to increase their order value, and suggest food items that complement the order.

Current order:
{{#each currentOrder}}
- {{name}} ({{description}}, Price: {{price}})
{{/each}}

Suggest some additional items that the user might want to add to their order, and reason for each item.
`,
});

const foodRecommendationFlow = ai.defineFlow(
  {
    name: 'foodRecommendationFlow',
    inputSchema: FoodRecommendationInputSchema,
    outputSchema: FoodRecommendationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
