import { TASK_STATUS, type TaskStatus } from '@hmcts-task-manager/contracts';

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  [TASK_STATUS.PENDING]: 'Pending',
  [TASK_STATUS.IN_PROGRESS]: 'In Progress',
  [TASK_STATUS.COMPLETED]: 'Completed',
};

export const TASK_STATUS_OPTIONS: ReadonlyArray<{
  value: TaskStatus;
  label: string;
}> = [
  { value: TASK_STATUS.PENDING, label: TASK_STATUS_LABELS[TASK_STATUS.PENDING] },
  {
    value: TASK_STATUS.IN_PROGRESS,
    label: TASK_STATUS_LABELS[TASK_STATUS.IN_PROGRESS],
  },
  {
    value: TASK_STATUS.COMPLETED,
    label: TASK_STATUS_LABELS[TASK_STATUS.COMPLETED],
  },
];

export const TASK_STATUS_FLOW: Record<TaskStatus, TaskStatus | null> = {
  [TASK_STATUS.PENDING]: TASK_STATUS.IN_PROGRESS,
  [TASK_STATUS.IN_PROGRESS]: TASK_STATUS.COMPLETED,
  [TASK_STATUS.COMPLETED]: null,
};

export const TASK_FILTER_OPTIONS: ReadonlyArray<{
  value: TaskStatus | 'ALL';
  label: string;
}> = [
  { value: 'ALL', label: 'All' },
  ...TASK_STATUS_OPTIONS,
];
