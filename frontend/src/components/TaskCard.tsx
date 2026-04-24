import { memo, useState } from 'react';
import { TASK_STATUS, type TaskStatus } from '@hmcts-task-manager/contracts';
import { type Task } from '../types/task';
import { TASK_STATUS_FLOW, TASK_STATUS_LABELS } from '../constants/taskStatus';
import './TaskCard.css';

interface TaskCardProps {
  task: Task;
  onStatusChange: (id: string, status: TaskStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function isOverdue(dueDate: string, status: TaskStatus): boolean {
  return status !== TASK_STATUS.COMPLETED && new Date(dueDate) < new Date();
}

function TaskCard({ task, onStatusChange, onDelete }: TaskCardProps) {
  const [isStatusPending, setIsStatusPending] = useState(false);
  const [isDeletePending, setIsDeletePending] = useState(false);
  const nextStatus = TASK_STATUS_FLOW[task.status];
  const overdue = isOverdue(task.dueDate, task.status);
  const isBusy = isStatusPending || isDeletePending;

  async function handleStatusClick() {
    if (!nextStatus) return;
    setIsStatusPending(true);
    try {
      await onStatusChange(task.id, nextStatus);
    } finally {
      setIsStatusPending(false);
    }
  }

  async function handleDeleteClick() {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    setIsDeletePending(true);
    try {
      await onDelete(task.id);
    } finally {
      setIsDeletePending(false);
    }
  }

  return (
    <div
      className={`task-card task-card--${task.status.toLowerCase()} ${overdue ? 'task-card--overdue' : ''}`}
      data-testid="task-card"
      aria-busy={isBusy}
    >
      <div className="task-card__header">
        <h3 className="task-card__title">{task.title}</h3>
        <span className={`status-badge status-badge--${task.status.toLowerCase()}`}>
          {TASK_STATUS_LABELS[task.status]}
        </span>
      </div>

      {task.description && (
        <p className="task-card__description">{task.description}</p>
      )}

      <div className="task-card__meta">
        <span className={`task-card__due ${overdue ? 'task-card__due--overdue' : ''}`}>
          Due: {formatDate(task.dueDate)}
          {overdue && ' (Overdue)'}
        </span>
        {task.completedAt && (
          <span className="task-card__completed">
            Completed: {formatDate(task.completedAt)}
          </span>
        )}
      </div>

      <div className="task-card__actions">
        <div className="task-card__action-slot">
          {nextStatus ? (
            <button
              className="btn btn-primary btn-sm task-card__action-button"
              onClick={handleStatusClick}
              data-testid="advance-status-btn"
              disabled={isBusy}
            >
              {isStatusPending
                ? 'Updating...'
                : `Mark as ${TASK_STATUS_LABELS[nextStatus]}`}
            </button>
          ) : (
            <button
              className="btn btn-secondary btn-sm task-card__action-button"
              type="button"
              disabled
            >
              Completed
            </button>
          )}
        </div>
        <div className="task-card__action-slot">
          <button
            className="btn btn-danger btn-sm task-card__action-button"
            onClick={handleDeleteClick}
            data-testid="delete-btn"
            disabled={isBusy}
          >
            {isDeletePending ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default memo(TaskCard);
