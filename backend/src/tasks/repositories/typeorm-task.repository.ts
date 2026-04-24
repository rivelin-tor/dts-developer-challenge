import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  TASK_STATUS,
  type CreateTaskInput,
  type UpdateTaskStatusInput,
} from '@hmcts-task-manager/contracts';
import { Task } from '../entities/task.entity';
import { TaskRepository } from './task-repository';

@Injectable()
export class TypeOrmTaskRepository implements TaskRepository {
  constructor(
    @InjectRepository(Task)
    private readonly repository: Repository<Task>,
  ) {}

  create(task: CreateTaskInput): Task {
    return this.repository.create({
      ...task,
      dueDate: new Date(task.dueDate),
      completedAt: task.status === TASK_STATUS.COMPLETED ? new Date() : null,
    });
  }

  findAll(): Promise<Task[]> {
    return this.repository.find({
      order: { dueDate: 'ASC' },
    });
  }

  async findOneById(id: string): Promise<Task | null> {
    return await this.repository.findOne({ where: { id } });
  }

  async remove(task: Task): Promise<void> {
    await this.repository.remove(task);
  }

  save(task: Task): Promise<Task> {
    return this.repository.save(task);
  }

  updateStatus(task: Task, update: UpdateTaskStatusInput): Promise<Task> {
    if (update.status === TASK_STATUS.COMPLETED) {
      task.completedAt = task.completedAt ?? new Date();
    } else {
      task.completedAt = null;
    }

    task.status = update.status;
    return this.repository.save(task);
  }
}
