'use server';
/**
 * @fileOverview An AI-powered diagnostic tool that analyzes repair issues and part costs
 *               to provide instant, reasoned labor and price estimates for customers.
 *
 * - generateRepairEstimate - A function that handles the repair estimate generation process.
 * - GenerateRepairEstimateInput - The input type for the generateRepairEstimate function.
 * - GenerateRepairEstimateOutput - The return type for the generateRepairEstimate function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateRepairEstimateInputSchema = z.object({
  deviceModel: z.string().describe('The model of the device needing repair (e.g., iPhone 13 Pro, Samsung Galaxy S22).'),
  issueDescription: z.string().describe('A detailed description of the issue the device is experiencing.'),
});
export type GenerateRepairEstimateInput = z.infer<typeof GenerateRepairEstimateInputSchema>;

const GenerateRepairEstimateOutputSchema = z.object({
  estimatedLaborCost: z.number().positive().describe('The estimated cost for labor in LKR.'),
  estimatedPartCost: z.number().positive().describe('The estimated cost for required parts in LKR.'),
  totalEstimate: z.number().positive().describe('The total estimated cost for the repair (labor + parts) in LKR.'),
  reasoning: z.string().describe('A detailed explanation of how the estimate was determined, including potential parts and complexity.'),
});
export type GenerateRepairEstimateOutput = z.infer<typeof GenerateRepairEstimateOutputSchema>;

export async function generateRepairEstimate(input: GenerateRepairEstimateInput): Promise<GenerateRepairEstimateOutput> {
  return generateRepairEstimateFlow(input);
}

const repairEstimatePrompt = ai.definePrompt({
  name: 'repairEstimatePrompt',
  input: {schema: GenerateRepairEstimateInputSchema},
  output: {schema: GenerateRepairEstimateOutputSchema},
  prompt: `You are an AI-powered diagnostic tool and expert mobile phone repair technician for NanoFix Mobile Solution.

Your task is to analyze the provided device model and issue description. Based on common repair practices, typical part costs, and standard labor rates for mobile device repair, provide an accurate and transparent estimate for the repair.

Calculate the 'estimatedLaborCost', 'estimatedPartCost', and 'totalEstimate' in Sri Lankan Rupees (LKR). Provide a clear and concise 'reasoning' for your estimation, outlining the likely cause, necessary parts, and repair complexity.

Assume typical Sri Lankan repair market prices (LKR). If you cannot provide a precise estimate, make a reasonable educated guess and state any assumptions.

Device Model: {{{deviceModel}}}
Issue Description: {{{issueDescription}}}`,
});

const generateRepairEstimateFlow = ai.defineFlow(
  {
    name: 'generateRepairEstimateFlow',
    inputSchema: GenerateRepairEstimateInputSchema,
    outputSchema: GenerateRepairEstimateOutputSchema,
  },
  async (input) => {
    const {output} = await repairEstimatePrompt(input);
    return output!;
  }
);
