import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import {
  TASK_STATUSES,
  TASK_STATUS,
  type TaskStatus,
  type UpdateTaskStatusInput,
} from '@hmcts-task-manager/contracts';

export class UpdateTaskStatusDto implements UpdateTaskStatusInput {
  @ApiProperty({ enum: TASK_STATUSES, example: TASK_STATUS.IN_PROGRESS })
  @IsIn(TASK_STATUSES)
  status: TaskStatus;
}
