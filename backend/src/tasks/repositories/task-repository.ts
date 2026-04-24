import {
  type CreateTaskInput,
  type UpdateTaskStatusInput,
} from '@hmcts-task-manager/contracts';
import { Task } from '../entities/task.entity';

export abstract class TaskRepository {
  abstract create(task: CreateTaskInput): Task;
  abstract findAll(): Promise<Task[]>;
  abstract findOneById(id: string): Promise<Task | null>;
  abstract remove(task: Task): Promise<void>;
  abstract save(task: Task): Promise<Task>;
  abstract updateStatus(
    task: Task,
    update: UpdateTaskStatusInput,
  ): Promise<Task>;
}
