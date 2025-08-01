// This is an AI task prioritization agent.
//
// - prioritizeTask - A function that handles the task prioritization process.
// - PrioritizeTaskInput - The input type for the prioritizeTask function.
// - PrioritizeTaskOutput - The return type for the prioritizeTask function.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const PrioritizeTaskInputSchema = z.object({
  taskTitle: z.string().describe('The title of the task.'),
  taskDescription: z.string().describe('A detailed description of the task.'),
  dueDate: z.string().describe('The due date of the task (YYYY-MM-DD).'),
  projectGoals: z.string().describe('The overall goals of the project.'),
  teamMemberAvailability: z
    .string()
    .describe('Information about the team members and their availability.'),
});

export type PrioritizeTaskInput = z.infer<typeof PrioritizeTaskInputSchema>;

const PrioritizeTaskOutputSchema = z.object({
  priority: z
    .enum(['low', 'medium', 'high', 'urgent'])
    .describe(
      'The suggested priority for the task, based on the provided information.'
    ),
  reasoning: z
    .string()
    .describe(
      'The reasoning behind the assigned priority, explaining how the due date, project goals, and team member availability were considered.'
    ),
});

export type PrioritizeTaskOutput = z.infer<typeof PrioritizeTaskOutputSchema>;

export async function prioritizeTask(input: PrioritizeTaskInput): Promise<PrioritizeTaskOutput> {
  return prioritizeTaskFlow(input);
}

const prompt = ai.definePrompt({
  name: 'prioritizeTaskPrompt',
  input: {schema: PrioritizeTaskInputSchema},
  output: {schema: PrioritizeTaskOutputSchema},
  prompt: `You are an AI assistant helping project managers prioritize tasks.

  Based on the following information, determine the appropriate priority for the task:

  Task Title: {{{taskTitle}}}
  Task Description: {{{taskDescription}}}
  Due Date: {{{dueDate}}}
  Project Goals: {{{projectGoals}}}
  Team Member Availability: {{{teamMemberAvailability}}}

  Consider the urgency of the task, its impact on the project goals, and the availability of team members to complete it.

  Provide a priority level and a clear explanation of your reasoning.

  The priority should be one of the following: low, medium, high, urgent.
  `,
});

const prioritizeTaskFlow = ai.defineFlow(
  {
    name: 'prioritizeTaskFlow',
    inputSchema: PrioritizeTaskInputSchema,
    outputSchema: PrioritizeTaskOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
