import { Test, TestingModule } from '@nestjs/testing';
import { TASK_STATUS } from '@hmcts-task-manager/contracts';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { Task } from './entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';

describe('TasksController', () => {
  let controller: TasksController;
  let service: TasksService;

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

  const mockService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    updateStatus: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [
        {
          provide: TasksService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<TasksController>(TasksController);
    service = module.get<TasksService>(TasksService);

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a task', async () => {
      const createDto: CreateTaskDto = {
        title: 'Review case documents',
        description: 'Review documents for case #1234',
        status: TASK_STATUS.PENDING,
        dueDate: '2026-05-01T09:00:00.000Z',
      };

      mockService.create.mockResolvedValue(mockTask);

      const result = await controller.create(createDto);

      expect(service.create).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(mockTask);
    });
  });

  describe('findAll', () => {
    it('should return all tasks', async () => {
      mockService.findAll.mockResolvedValue([mockTask]);

      const result = await controller.findAll();

      expect(service.findAll).toHaveBeenCalled();
      expect(result).toEqual([mockTask]);
    });
  });

  describe('findOne', () => {
    it('should return a task by ID', async () => {
      mockService.findOne.mockResolvedValue(mockTask);

      const result = await controller.findOne(mockTask.id);

      expect(service.findOne).toHaveBeenCalledWith(mockTask.id);
      expect(result).toEqual(mockTask);
    });
  });

  describe('updateStatus', () => {
    it('should update task status', async () => {
      const updateDto: UpdateTaskStatusDto = {
        status: TASK_STATUS.COMPLETED,
      };
      const updatedTask = {
        ...mockTask,
        status: TASK_STATUS.COMPLETED,
        completedAt: new Date('2026-04-25T10:00:00.000Z'),
      };

      mockService.updateStatus.mockResolvedValue(updatedTask);

      const result = await controller.updateStatus(mockTask.id, updateDto);

      expect(service.updateStatus).toHaveBeenCalledWith(mockTask.id, updateDto);
      expect(result.status).toEqual(TASK_STATUS.COMPLETED);
      expect(result.completedAt).toEqual(updatedTask.completedAt);
    });
  });

  describe('remove', () => {
    it('should delete a task', async () => {
      mockService.remove.mockResolvedValue(undefined);

      await controller.remove(mockTask.id);

      expect(service.remove).toHaveBeenCalledWith(mockTask.id);
    });
  });
});
