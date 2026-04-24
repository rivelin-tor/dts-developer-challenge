/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import {
  TASK_STATUS,
  type CreateTaskInput,
  type Task as TaskResponseBody,
  type UpdateTaskStatusInput,
} from '@hmcts-task-manager/contracts';
import { TasksController } from '../src/tasks/tasks.controller';
import { Task } from '../src/tasks/entities/task.entity';
import { TaskRepository } from '../src/tasks/repositories/task-repository';
import { TasksService } from '../src/tasks/tasks.service';

type ValidationErrorResponseBody = {
  message: string[];
};

class InMemoryTaskRepository implements TaskRepository {
  private tasks = new Map<string, Task>();
  private nextId = 1;

  create(task: CreateTaskInput): Task {
    const now = new Date();

    return {
      id: `550e8400-e29b-41d4-a716-44665544000${this.nextId++}`,
      title: task.title,
      description: task.description,
      status: task.status,
      dueDate: new Date(task.dueDate),
      completedAt: task.status === TASK_STATUS.COMPLETED ? new Date() : null,
      createdAt: now,
      updatedAt: now,
    };
  }

  findAll(): Promise<Task[]> {
    return Promise.resolve(
      [...this.tasks.values()].sort(
        (left, right) => left.dueDate.getTime() - right.dueDate.getTime(),
      ),
    );
  }

  findOneById(id: string): Promise<Task | null> {
    return Promise.resolve(this.tasks.get(id) || null);
  }

  remove(task: Task): Promise<void> {
    this.tasks.delete(task.id);
    return Promise.resolve();
  }

  save(task: Task): Promise<Task> {
    const savedTask = {
      ...task,
      updatedAt: new Date(),
    };

    this.tasks.set(savedTask.id, savedTask);
    return Promise.resolve(savedTask);
  }

  updateStatus(task: Task, update: UpdateTaskStatusInput): Promise<Task> {
    return this.save({
      ...task,
      completedAt:
        update.status === TASK_STATUS.COMPLETED
          ? (task.completedAt ?? new Date())
          : null,
      status: update.status,
    });
  }
}

describe('Tasks API (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [
        TasksService,
        {
          provide: TaskRepository,
          useClass: InMemoryTaskRepository,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
  });

  it('creates a task and trims incoming fields', async () => {
    const response = await request(app.getHttpServer())
      .post('/tasks')
      .send({
        title: 'Review case documents',
        description: 'Review and summarise documents for case #1234',
        status: TASK_STATUS.PENDING,
        dueDate: '2026-05-01T09:00:00.000Z',
      })
      .expect(201);
    const task = response.body as TaskResponseBody;

    expect(task).toMatchObject({
      title: 'Review case documents',
      description: 'Review and summarise documents for case #1234',
      status: TASK_STATUS.PENDING,
      dueDate: '2026-05-01T09:00:00.000Z',
      completedAt: null,
    });
  });

  it('rejects an invalid create payload', async () => {
    const response = await request(app.getHttpServer())
      .post('/tasks')
      .send({
        title: '',
        description: 123,
        status: 'DONE',
        dueDate: 'not-a-date',
        extra: 'unexpected',
      })
      .expect(400);
    const errorResponse = response.body as ValidationErrorResponseBody;

    expect(errorResponse.message).toEqual(
      expect.arrayContaining([
        'property extra should not exist',
        'title should not be empty',
        'description must be a string',
        `status must be one of the following values: ${Object.values(TASK_STATUS).join(', ')}`,
        'dueDate must be a valid ISO 8601 date string',
      ]),
    );
  });

  it('updates task status over HTTP and sets completedAt', async () => {
    const createResponse = await request(app.getHttpServer())
      .post('/tasks')
      .send({
        title: 'Prepare hearing notes',
        status: TASK_STATUS.PENDING,
        dueDate: '2026-05-01T09:00:00.000Z',
      })
      .expect(201);
    const createdTask = createResponse.body as TaskResponseBody;

    const response = await request(app.getHttpServer())
      .patch(`/tasks/${createdTask.id}/status`)
      .send({
        status: TASK_STATUS.COMPLETED,
      })
      .expect(200);
    const updatedTask = response.body as TaskResponseBody;

    expect(updatedTask).toMatchObject({
      id: createdTask.id,
      status: TASK_STATUS.COMPLETED,
    });
    expect(updatedTask.completedAt).toEqual(expect.any(String));
  });

  it('sets completedAt when a task is created as completed', async () => {
    const response = await request(app.getHttpServer())
      .post('/tasks')
      .send({
        title: 'Archive case notes',
        status: TASK_STATUS.COMPLETED,
        dueDate: '2026-05-01T09:00:00.000Z',
      })
      .expect(201);
    const task = response.body as TaskResponseBody;

    expect(task.status).toBe(TASK_STATUS.COMPLETED);
    expect(task.completedAt).toEqual(expect.any(String));
  });

  afterEach(async () => {
    await app.close();
  });
});
