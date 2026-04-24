import React, { useCallback, useState } from 'react';
import { type CreateTaskPayload, type TaskStatus } from './types/task';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import { useTasks } from './hooks/useTasks';
import './App.css';

function App() {
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<TaskStatus | 'ALL'>('ALL');
  const [actionError, setActionError] = useState<string | null>(null);
  const {
    tasks,
    loading,
    error,
    refreshTasks,
    createTask,
    updateTaskStatus,
    deleteTask,
  } = useTasks();
  const pageError = actionError ?? error;

  function closeForm() {
    setShowForm(false);
  }

  const handleCreate = async (payload: CreateTaskPayload) => {
    setActionError(null);
    try {
      await createTask(payload);
      closeForm();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to create task');
    }
  };

  const handleStatusChange = useCallback(
    async (id: string, status: TaskStatus) => {
      setActionError(null);
      try {
        await updateTaskStatus(id, status);
      } catch (err) {
        setActionError(
          err instanceof Error ? err.message : 'Failed to update task status',
        );
      }
    },
    [updateTaskStatus],
  );

  const handleDelete = useCallback(
    async (id: string) => {
      setActionError(null);
      try {
        await deleteTask(id);
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to delete task');
      }
    },
    [deleteTask],
  );

  function handleRefresh() {
    setActionError(null);
    void refreshTasks();
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__inner">
          <h1>HMCTS Task Manager</h1>
          <button
            className="btn btn-primary"
            onClick={() => setShowForm((current) => !current)}
          >
            {showForm ? 'Close' : '+ New Task'}
          </button>
        </div>
      </header>

      <main className="app-main">
        {showForm && (
          <TaskForm onSubmit={handleCreate} onCancel={closeForm} />
        )}

        {pageError && (
          <div className="error-banner" role="alert">
            {pageError}
            <button className="btn btn-sm" onClick={handleRefresh}>
              Retry
            </button>
          </div>
        )}

        <TaskList
          tasks={tasks}
          filter={filter}
          onFilterChange={setFilter}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
          loading={loading}
        />
      </main>
    </div>
  );
}

export default App;
