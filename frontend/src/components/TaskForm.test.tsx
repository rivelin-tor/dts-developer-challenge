import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { TASK_STATUS } from '@hmcts-task-manager/contracts';
import { vi } from 'vitest';
import TaskForm from './TaskForm';

function createDeferredPromise<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;

  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

describe('TaskForm', () => {
  it('shows schema validation errors before submit', async () => {
    const onSubmit = vi.fn();
    render(<TaskForm onSubmit={onSubmit} onCancel={vi.fn()} />);

    fireEvent.submit(screen.getByTestId('task-form'));

    expect(await screen.findByText('Title is required')).toBeInTheDocument();
    expect(screen.getByText('Due date is required')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits an ISO payload and shows pending state', async () => {
    const deferred = createDeferredPromise<void>();
    const onSubmit = vi.fn(() => deferred.promise);

    render(<TaskForm onSubmit={onSubmit} onCancel={vi.fn()} />);

    fireEvent.change(screen.getByLabelText('Title *'), {
      target: { value: 'Review case documents' },
    });
    fireEvent.change(screen.getByLabelText('Description'), {
      target: { value: 'Review and summarise' },
    });
    fireEvent.change(screen.getByLabelText('Status'), {
      target: { value: TASK_STATUS.IN_PROGRESS },
    });
    fireEvent.change(screen.getByLabelText('Due Date *'), {
      target: { value: '2026-05-01T09:00' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Create Task' }));

    expect(await screen.findByRole('button', { name: 'Creating...' })).toBeDisabled();

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        title: 'Review case documents',
        description: 'Review and summarise',
        status: TASK_STATUS.IN_PROGRESS,
        dueDate: new Date('2026-05-01T09:00').toISOString(),
      });
    });

    deferred.resolve();
  });
});
