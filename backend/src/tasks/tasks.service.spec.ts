import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { TASK_STATUS } from '@hmcts-task-manager/contracts';
import { TasksService } from './tasks.service';
import { Task } from './entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { TaskRepository } from './repositories/task-repository';

describe('TasksService', () => {
  let service: TasksService;
  let repository: TaskRepository;

  const mockTask: Task = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    title: 'Review case documents',
    description: 'Review documents for case #1234',
    status: TASK_STATUS.PENDING,
    dueDate: new Date('2026-05-01T09:00:00.000Z'),
    completedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findAll: jest.fn(),
    findOneById: jest.fn(),
    remove: jest.fn(),
    updateStatus: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: TaskRepository,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    repository = module.get<TaskRepository>(TaskRepository);

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create and return a task', async () => {
      const createDto: CreateTaskDto = {
        title: 'Review case documents',
        description: 'Review documents for case #1234',
        status: TASK_STATUS.PENDING,
        dueDate: '2026-05-01T09:00:00.000Z',
      };

      mockRepository.create.mockReturnValue(mockTask);
      mockRepository.save.mockResolvedValue(mockTask);

      const result = await service.create(createDto);

      expect(mockRepository.create).toHaveBeenCalledWith({
        ...createDto,
      });
      expect(mockRepository.save).toHaveBeenCalledWith(mockTask);
      expect(result).toEqual(mockTask);
    });

    it('should create a task without a description', async () => {
      const createDto: CreateTaskDto = {
        title: 'Quick task',
        status: TASK_STATUS.PENDING,
        dueDate: '2026-05-01T09:00:00.000Z',
      };
      const taskWithoutDesc = { ...mockTask, description: undefined };

      mockRepository.create.mockReturnValue(taskWithoutDesc);
      mockRepository.save.mockResolvedValue(taskWithoutDesc);

      const result = await service.create(createDto);

      expect(result.description).toBeUndefined();
    });
  });

  describe('findAll', () => {
    it('should return an array of tasks ordered by due date', async () => {
      const tasks = [mockTask];
      mockRepository.findAll.mockResolvedValue(tasks);

      const result = await service.findAll();

      expect(mockRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual(tasks);
    });

    it('should return an empty array when no tasks exist', async () => {
      mockRepository.findAll.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a task by ID', async () => {
      mockRepository.findOneById.mockResolvedValue(mockTask);

      const result = await service.findOne(mockTask.id);

      expect(mockRepository.findOneById).toHaveBeenCalledWith(mockTask.id);
      expect(result).toEqual(mockTask);
    });

    it('should throw NotFoundException when task does not exist', async () => {
      mockRepository.findOneById.mockResolvedValue(undefined);

      await expect(service.findOne('nonexistent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('updateStatus', () => {
    it('should update and return the task with new status', async () => {
      const updateDto: UpdateTaskStatusDto = {
        status: TASK_STATUS.IN_PROGRESS,
      };
      const updatedTask = {
        ...mockTask,
        status: TASK_STATUS.IN_PROGRESS,
        completedAt: null,
      };

      mockRepository.findOneById.mockResolvedValue({ ...mockTask });
      mockRepository.updateStatus.mockResolvedValue(updatedTask);

      const result = await service.updateStatus(mockTask.id, updateDto);

      expect(mockRepository.updateStatus).toHaveBeenCalledWith(
        expect.objectContaining({ id: mockTask.id }),
        updateDto,
      );
      expect(result.status).toEqual(TASK_STATUS.IN_PROGRESS);
    });

    it('should return a completed task with completedAt populated', async () => {
      const completedAt = new Date('2026-04-25T10:00:00.000Z');
      const updateDto: UpdateTaskStatusDto = {
        status: TASK_STATUS.COMPLETED,
      };
      const updatedTask = {
        ...mockTask,
        status: TASK_STATUS.COMPLETED,
        completedAt,
      };

      mockRepository.findOneById.mockResolvedValue({ ...mockTask });
      mockRepository.updateStatus.mockResolvedValue(updatedTask);

      const result = await service.updateStatus(mockTask.id, updateDto);

      expect(result.completedAt).toEqual(completedAt);
    });

    it('should throw NotFoundException when updating a nonexistent task', async () => {
      mockRepository.findOneById.mockResolvedValue(undefined);

      await expect(
        service.updateStatus('nonexistent-id', {
          status: TASK_STATUS.COMPLETED,
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove a task', async () => {
      mockRepository.findOneById.mockResolvedValue(mockTask);
      mockRepository.remove.mockResolvedValue(mockTask);

      await service.remove(mockTask.id);

      expect(mockRepository.remove).toHaveBeenCalledWith(mockTask);
    });

    it('should throw NotFoundException when deleting a nonexistent task', async () => {
      mockRepository.findOneById.mockResolvedValue(undefined);

      await expect(service.remove('nonexistent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
