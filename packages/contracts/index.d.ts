export declare const TASK_STATUS: {
  readonly PENDING: 'PENDING';
  readonly IN_PROGRESS: 'IN_PROGRESS';
  readonly COMPLETED: 'COMPLETED';
};

export declare const TASK_STATUSES: readonly [
  typeof TASK_STATUS.PENDING,
  typeof TASK_STATUS.IN_PROGRESS,
  typeof TASK_STATUS.COMPLETED,
];

export declare const DEFAULT_TASK_STATUS: typeof TASK_STATUS.PENDING;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export interface Task {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  dueDate: string;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  status: TaskStatus;
  dueDate: string;
}

export interface UpdateTaskStatusInput {
  status: TaskStatus;
}
