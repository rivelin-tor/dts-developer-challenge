import { useCallback, useEffect, useState } from 'react';
import { type CreateTaskPayload, type Task, type TaskStatus } from '../types/task';
import { taskService } from '../services/taskService';

function sortTasksByDueDate(tasks: Task[]): Task[] {
  return [...tasks].sort(
    (left, right) =>
      new Date(left.dueDate).getTime() - new Date(right.dueDate).getTime(),
  );
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshTasks = useCallback(async () => {
    setLoading(true);
    try {
      setError(null);
      const data = await taskService.getAll();
      setTasks(sortTasksByDueDate(data));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshTasks();
  }, [refreshTasks]);

  const createTask = useCallback(async (payload: CreateTaskPayload) => {
    const createdTask = await taskService.create(payload);
    setTasks((currentTasks) => sortTasksByDueDate([...currentTasks, createdTask]));
  }, []);

  const updateTaskStatus = useCallback(async (id: string, status: TaskStatus) => {
    const updatedTask = await taskService.updateStatus(id, { status });

    setTasks((currentTasks) =>
      sortTasksByDueDate(
        currentTasks.map((task) => (task.id === id ? updatedTask : task)),
      ),
    );
  }, []);

  const deleteTask = useCallback(async (id: string) => {
    await taskService.delete(id);
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== id));
  }, []);

  return {
    createTask,
    deleteTask,
    error,
    loading,
    refreshTasks,
    tasks,
    updateTaskStatus,
  };
}
