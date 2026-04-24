import { vi } from 'vitest';
import { taskService } from './taskService';

describe('taskService', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    vi.restoreAllMocks();
    global.fetch = originalFetch;
  });

  it('throws a safe error when the API returns invalid task data', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [
        {
          id: '550e8400-e29b-41d4-a716-446655440000',
          title: 'Review case documents',
          description: 123,
          status: 'PENDING',
          dueDate: '2026-05-01T09:00:00.000Z',
          createdAt: '2026-04-20T10:00:00.000Z',
          updatedAt: '2026-04-20T10:00:00.000Z',
        },
      ],
    } as Response);

    await expect(taskService.getAll()).rejects.toThrow(
      'Received invalid task list from the server',
    );
  });
});
