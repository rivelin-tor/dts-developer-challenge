import React from 'react';
import { render, screen, waitFor, fireEvent, within } from '@testing-library/react';
import { TASK_STATUS } from '@hmcts-task-manager/contracts';
import { vi } from 'vitest';
import App from './App';
import { taskService } from './services/taskService';
import { type Task } from './types/task';

vi.mock('./services/taskService', () => ({
  taskService: {
    create: vi.fn(),
    delete: vi.fn(),
    getAll: vi.fn(),
    getById: vi.fn(),
    updateStatus: vi.fn(),
  },
}));

const mockTasks: Task[] = [
  {
    id: '1',
    title: 'Review case documents',
    description: 'Review for case #1234',
    status: TASK_STATUS.PENDING,
    dueDate: '2026-05-01T09:00:00.000Z',
    completedAt: null,
    createdAt: '2026-04-20T10:00:00.000Z',
    updatedAt: '2026-04-20T10:00:00.000Z',
  },
  {
    id: '2',
    title: 'Prepare hearing notes',
    status: TASK_STATUS.IN_PROGRESS,
    dueDate: '2026-04-25T14:00:00.000Z',
    completedAt: null,
    createdAt: '2026-04-19T08:00:00.000Z',
    updatedAt: '2026-04-21T11:00:00.000Z',
  },
];

const mockedService = vi.mocked(taskService);

function getTaskCard(title: string): HTMLElement {
  return screen.getByText(title).closest('[data-testid="task-card"]') as HTMLElement;
}

function createDeferredPromise<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;

  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

beforeEach(() => {
  vi.clearAllMocks();
  mockedService.getAll.mockResolvedValue(mockTasks);
});

describe('App', () => {
  it('renders the header and new task button', async () => {
    render(<App />);

    expect(screen.getByText('HMCTS Task Manager')).toBeInTheDocument();
    expect(screen.getByText('+ New Task')).toBeInTheDocument();

    expect(await screen.findByText('Review case documents')).toBeInTheDocument();
  });

  it('loads and displays tasks on mount', async () => {
    const deferred = createDeferredPromise<Task[]>();
    mockedService.getAll.mockReturnValueOnce(deferred.promise);

    render(<App />);

    expect(screen.getByText('Loading tasks...')).toBeInTheDocument();

    deferred.resolve(mockTasks);

    expect(await screen.findByText('Review case documents')).toBeInTheDocument();
    expect(screen.getByText('Prepare hearing notes')).toBeInTheDocument();

    expect(mockedService.getAll).toHaveBeenCalledTimes(1);
  });

  it('shows error state when fetch fails', async () => {
    mockedService.getAll.mockRejectedValueOnce(new Error('Network error'));

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument();
    });
  });

  it('shows loading state when retrying after a failed fetch', async () => {
    const deferred = createDeferredPromise<Task[]>();
    mockedService.getAll
      .mockRejectedValueOnce(new Error('Network error'))
      .mockReturnValueOnce(deferred.promise);

    render(<App />);

    expect(await screen.findByText('Network error')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(screen.getByText('Loading tasks...')).toBeInTheDocument();

    deferred.resolve(mockTasks);

    expect(await screen.findByText('Review case documents')).toBeInTheDocument();
    expect(screen.queryByText('Network error')).not.toBeInTheDocument();
  });

  it('toggles the task form when clicking New Task', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Review case documents')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('+ New Task'));
    expect(screen.getByTestId('task-form')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Close'));
    expect(screen.queryByTestId('task-form')).not.toBeInTheDocument();
  });

  it('filters tasks by status', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByTestId('task-card')).toHaveLength(2);
    });

    const pendingTab = screen.getByRole('tab', { name: /Pending/i });
    fireEvent.click(pendingTab);

    await waitFor(() => {
      expect(screen.getAllByTestId('task-card')).toHaveLength(1);
      expect(screen.getByText('Review case documents')).toBeInTheDocument();
    });
  });

  it('shows empty state for filtered view with no matches', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByTestId('task-card')).toHaveLength(2);
    });

    fireEvent.click(screen.getByText('Completed'));

    expect(screen.getByTestId('empty-state')).toBeInTheDocument();
  });

  it('calls delete with confirmation', async () => {
    mockedService.delete.mockResolvedValue();
    window.confirm = vi.fn(() => true);

    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByTestId('task-card')).toHaveLength(2);
    });

    const reviewTaskCard = getTaskCard('Review case documents');
    fireEvent.click(within(reviewTaskCard).getByTestId('delete-btn'));

    expect(window.confirm).toHaveBeenCalled();
    await waitFor(() => {
      expect(mockedService.delete).toHaveBeenCalledWith('1');
    });
  });

  it('does not delete when confirmation is cancelled', async () => {
    window.confirm = vi.fn(() => false);

    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByTestId('task-card')).toHaveLength(2);
    });

    const reviewTaskCard = getTaskCard('Review case documents');
    fireEvent.click(within(reviewTaskCard).getByTestId('delete-btn'));

    expect(window.confirm).toHaveBeenCalled();
    expect(mockedService.delete).not.toHaveBeenCalled();
  });

  it('advances task status when clicking the status button', async () => {
    mockedService.updateStatus.mockResolvedValue({
      ...mockTasks[0],
      status: TASK_STATUS.IN_PROGRESS,
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByTestId('task-card')).toHaveLength(2);
    });

    const reviewTaskCard = getTaskCard('Review case documents');
    fireEvent.click(within(reviewTaskCard).getByTestId('advance-status-btn'));

    await waitFor(() => {
      expect(mockedService.updateStatus).toHaveBeenCalledWith('1', {
        status: TASK_STATUS.IN_PROGRESS,
      });
    });
  });

  it('shows a pending state while updating task status', async () => {
    const deferred = createDeferredPromise<(typeof mockTasks)[number]>();
    mockedService.updateStatus.mockReturnValue(deferred.promise);

    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByTestId('task-card')).toHaveLength(2);
    });

    const reviewTaskCard = getTaskCard('Review case documents');
    fireEvent.click(within(reviewTaskCard).getByTestId('advance-status-btn'));

    expect(await screen.findByRole('button', { name: 'Updating...' })).toBeDisabled();

    deferred.resolve({
      ...mockTasks[0],
      status: TASK_STATUS.IN_PROGRESS,
    });

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Updating...' })).not.toBeInTheDocument();
    });
  });

  it('shows a pending state while deleting a task', async () => {
    const deferred = createDeferredPromise<void>();
    mockedService.delete.mockReturnValue(deferred.promise);
    window.confirm = vi.fn(() => true);

    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByTestId('task-card')).toHaveLength(2);
    });

    const reviewTaskCard = getTaskCard('Review case documents');
    fireEvent.click(within(reviewTaskCard).getByTestId('delete-btn'));

    expect(await screen.findByRole('button', { name: 'Deleting...' })).toBeDisabled();

    deferred.resolve();

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Deleting...' })).not.toBeInTheDocument();
    });
  });
});
