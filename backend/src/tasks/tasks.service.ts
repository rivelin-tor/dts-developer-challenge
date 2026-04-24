import {
  type CreateTaskInput,
  type UpdateTaskStatusInput,
} from '@hmcts-task-manager/contracts';
import { Injectable, NotFoundException } from '@nestjs/common';
import { Task } from './entities/task.entity';
import { TaskRepository } from './repositories/task-repository';

@Injectable()
export class TasksService {
  constructor(private readonly tasksRepository: TaskRepository) {}

  async create(createTask: CreateTaskInput): Promise<Task> {
    const task = this.tasksRepository.create(createTask);
    return this.tasksRepository.save(task);
  }

  async findAll(): Promise<Task[]> {
    return this.tasksRepository.findAll();
  }

  async findOne(id: string): Promise<Task> {
    const task = await this.tasksRepository.findOneById(id);
    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
    return task;
  }

  async updateStatus(
    id: string,
    updateTaskStatus: UpdateTaskStatusInput,
  ): Promise<Task> {
    const task = await this.findOne(id);
    return this.tasksRepository.updateStatus(task, updateTaskStatus);
  }

  async remove(id: string): Promise<void> {
    const task = await this.findOne(id);
    await this.tasksRepository.remove(task);
  }
}
