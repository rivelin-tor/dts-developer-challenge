import { ZodError, type ZodType } from 'zod';
import { type CreateTaskPayload, type Task, type UpdateTaskStatusPayload } from '../types/task';
import {
  createTaskSchema,
  taskSchema,
  tasksSchema,
  updateTaskStatusSchema,
} from '../schemas/task';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function parseApiData<T>(schema: ZodType<T>, data: unknown, label: string): T {
  try {
    return schema.parse(data);
  } catch (err) {
    if (err instanceof ZodError) {
      console.error(`Invalid ${label} response`, err.issues);
      throw new Error(`Received invalid ${label} from the server`);
    }

    throw err;
  }
}

async function handleResponse(response: Response): Promise<unknown> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `Request failed with status ${response.status}`);
  }

  if (response.status === 204) {
    return undefined;
  }

  return response.json();
}

export const taskService = {
  async getAll(): Promise<Task[]> {
    const response = await fetch(`${API_BASE}/tasks`);
    return parseApiData(tasksSchema, await handleResponse(response), 'task list');
  },

  async getById(id: string): Promise<Task> {
    const response = await fetch(`${API_BASE}/tasks/${id}`);
    return parseApiData(taskSchema, await handleResponse(response), 'task');
  },

  async create(payload: CreateTaskPayload): Promise<Task> {
    const response = await fetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(createTaskSchema.parse(payload)),
    });
    return parseApiData(taskSchema, await handleResponse(response), 'task');
  },

  async updateStatus(id: string, payload: UpdateTaskStatusPayload): Promise<Task> {
    const response = await fetch(`${API_BASE}/tasks/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateTaskStatusSchema.parse(payload)),
    });
    return parseApiData(taskSchema, await handleResponse(response), 'task');
  },

  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/tasks/${id}`, {
      method: 'DELETE',
    });
    await handleResponse(response);
  },
};
