import { type TaskStatus } from '@hmcts-task-manager/contracts';
import { type Task } from '../types/task';
import { TASK_FILTER_OPTIONS } from '../constants/taskStatus';
import TaskCard from './TaskCard';
import './TaskList.css';

interface TaskListProps {
  tasks: Task[];
  filter: TaskStatus | 'ALL';
  onFilterChange: (filter: TaskStatus | 'ALL') => void;
  onStatusChange: (id: string, status: TaskStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  loading?: boolean;
}

function TaskList({ tasks, filter, onFilterChange, onStatusChange, onDelete, loading }: TaskListProps) {
  const filteredTasks =
    filter === 'ALL' ? tasks : tasks.filter((t) => t.status === filter);

  return (
    <div className="task-list">
      <div className="task-list__filters" role="tablist">
        {TASK_FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            role="tab"
            aria-selected={filter === opt.value}
            className={`filter-btn ${filter === opt.value ? 'filter-btn--active' : ''}`}
            onClick={() => onFilterChange(opt.value)}
          >
            {opt.label}
            <span className={`filter-btn__count${loading ? ' filter-btn__count--loading' : ''}`}>
              {loading
                ? ' '
                : opt.value === 'ALL'
                  ? tasks.length
                  : tasks.filter((t) => t.status === opt.value).length}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading" role="status">
          Loading tasks...
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="empty-state" data-testid="empty-state">
          <p>
            No tasks found
            {filter !== 'ALL'
              ? ` with status "${TASK_FILTER_OPTIONS.find((o) => o.value === filter)?.label}"`
              : ''}
            .
          </p>
        </div>
      ) : (
        <div className="task-list__grid">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onStatusChange={onStatusChange}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default TaskList;
