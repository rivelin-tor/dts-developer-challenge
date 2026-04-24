import { TASK_STATUS } from '@hmcts-task-manager/contracts';
import { taskSchema } from './task';

describe('taskSchema', () => {
  it('accepts a null description from the API', () => {
    const parsedTask = taskSchema.parse({
      id: '550e8400-e29b-41d4-a716-446655440000',
      title: 'Review case documents',
      description: null,
      status: TASK_STATUS.PENDING,
      dueDate: '2026-05-01T09:00:00.000Z',
      createdAt: '2026-04-20T10:00:00.000Z',
      updatedAt: '2026-04-20T10:00:00.000Z',
    });

    expect(parsedTask.description).toBeNull();
  });
});
