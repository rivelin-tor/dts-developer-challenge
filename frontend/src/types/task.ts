import type {
  CreateTaskInput,
  TaskStatus,
  UpdateTaskStatusInput,
} from '@hmcts-task-manager/contracts';

export type Task = {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  dueDate: string;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateTaskPayload = CreateTaskInput;
export type UpdateTaskStatusPayload = UpdateTaskStatusInput;
export type { TaskStatus };
