'use server';

import { prioritizeTask, PrioritizeTaskInput, PrioritizeTaskOutput } from '@/ai/flows/ai-task-prioritization';
import { z } from 'zod';

const PrioritizeTaskFormSchema = z.object({
  taskTitle: z.string().min(1, 'عنوان المهمة مطلوب'),
  taskDescription: z.string().min(1, 'وصف المهمة مطلوب'),
  dueDate: z.date({ required_error: 'تاريخ الاستحقاق مطلوب' }),
  projectGoals: z.string().min(1, 'أهداف المشروع مطلوبة'),
  teamMemberAvailability: z.string().min(1, 'معلومات توفر الفريق مطلوبة'),
});

export type FormState = {
  message: string;
  result?: PrioritizeTaskOutput;
  errors?: {
    [key: string]: string[] | undefined;
  };
};

export async function getTaskPriority(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const rawFormData = {
    taskTitle: formData.get('taskTitle'),
    taskDescription: formData.get('taskDescription'),
    dueDate: formData.get('dueDate') ? new Date(formData.get('dueDate') as string) : undefined,
    projectGoals: formData.get('projectGoals'),
    teamMemberAvailability: formData.get('teamMemberAvailability'),
  };

  const validatedFields = PrioritizeTaskFormSchema.safeParse(rawFormData);

  if (!validatedFields.success) {
    return {
      message: 'فشلت عملية التحقق من الحقول. يرجى مراجعة الأخطاء أدناه.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const input: PrioritizeTaskInput = {
      ...validatedFields.data,
      dueDate: validatedFields.data.dueDate.toISOString().split('T')[0],
    };

    const result = await prioritizeTask(input);

    return {
      message: 'تم تحديد الأولوية بنجاح!',
      result,
    };
  } catch (error) {
    console.error(error);
    return {
      message: 'حدث خطأ غير متوقع أثناء الاتصال بالذكاء الاصطناعي. يرجى المحاولة مرة أخرى.',
    };
  }
}
