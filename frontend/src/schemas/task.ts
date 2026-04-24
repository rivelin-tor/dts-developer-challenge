import { z } from 'zod';
import { TASK_STATUSES } from '@hmcts-task-manager/contracts';

export const taskStatusSchema = z.enum(TASK_STATUSES);

export const taskSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1),
  description: z.string().trim().min(1).nullable().optional(),
  status: taskStatusSchema,
  dueDate: z.string().datetime({ offset: true }),
  completedAt: z.string().datetime({ offset: true }).nullable().optional(),
  createdAt: z.string().datetime({ offset: true }),
  updatedAt: z.string().datetime({ offset: true }),
});

export const tasksSchema = z.array(taskSchema);

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().trim().min(1).optional(),
  status: taskStatusSchema,
  dueDate: z.string().datetime({ offset: true }),
});

export const updateTaskStatusSchema = z.object({
  status: taskStatusSchema,
});

export const createTaskFormSchema = z
  .object({
    title: z.string().trim().min(1, 'Title is required'),
    description: z.string(),
    status: taskStatusSchema,
    dueDate: z
      .string()
      .min(1, 'Due date is required')
      .refine((value) => !Number.isNaN(new Date(value).valueOf()), {
        message: 'Due date must be valid',
      }),
  })
  .transform(({ title, description, status, dueDate }) => ({
    title: title.trim(),
    description: description.trim() || undefined,
    status,
    dueDate: new Date(dueDate).toISOString(),
  }));
