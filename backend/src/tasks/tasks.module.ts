import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { Task } from './entities/task.entity';
import { TaskRepository } from './repositories/task-repository';
import { TypeOrmTaskRepository } from './repositories/typeorm-task.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Task])],
  controllers: [TasksController],
  providers: [
    TasksService,
    TypeOrmTaskRepository,
    {
      provide: TaskRepository,
      useExisting: TypeOrmTaskRepository,
    },
  ],
})
export class TasksModule {}
