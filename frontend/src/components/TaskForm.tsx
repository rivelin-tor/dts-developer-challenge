import { useState, type SyntheticEvent } from 'react';
import {
  DEFAULT_TASK_STATUS,
  type TaskStatus,
} from '@hmcts-task-manager/contracts';
import { type CreateTaskPayload } from '../types/task';
import { TASK_STATUS_OPTIONS } from '../constants/taskStatus';
import { createTaskFormSchema } from '../schemas/task';
import './TaskForm.css';

interface TaskFormProps {
  onSubmit: (payload: CreateTaskPayload) => Promise<void>;
  onCancel: () => void;
}

type FormField = 'title' | 'description' | 'status' | 'dueDate';
type FormErrors = Partial<Record<FormField, string>>;

function TaskForm({ onSubmit, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>(DEFAULT_TASK_STATUS);
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = createTaskFormSchema.safeParse({ title, description, status, dueDate });

    if (!parsed.success) {
      const { fieldErrors: errors } = parsed.error.flatten();
      setFieldErrors({
        title: errors.title?.[0],
        description: errors.description?.[0],
        status: errors.status?.[0],
        dueDate: errors.dueDate?.[0],
      });
      return;
    }

    setIsPending(true);
    try {
      await onSubmit(parsed.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create task');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="task-form" data-testid="task-form">
      <h2>New Task</h2>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="title">Title *</label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Review case documents"
          aria-invalid={Boolean(fieldErrors.title)}
          disabled={isPending}
          required
        />
        {fieldErrors.title && <div className="field-error">{fieldErrors.title}</div>}
      </div>

      <div className="form-group">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional details about the task"
          rows={3}
          aria-invalid={Boolean(fieldErrors.description)}
          disabled={isPending}
        />
        {fieldErrors.description && (
          <div className="field-error">{fieldErrors.description}</div>
        )}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="status">Status</label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as TaskStatus)}
            aria-invalid={Boolean(fieldErrors.status)}
            disabled={isPending}
          >
            {TASK_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {fieldErrors.status && <div className="field-error">{fieldErrors.status}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="dueDate">Due Date *</label>
          <input
            id="dueDate"
            type="datetime-local"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            aria-invalid={Boolean(fieldErrors.dueDate)}
            disabled={isPending}
            required
          />
          {fieldErrors.dueDate && (
            <div className="field-error">{fieldErrors.dueDate}</div>
          )}
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={isPending}>
          {isPending ? 'Creating...' : 'Create Task'}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={isPending}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default TaskForm;
