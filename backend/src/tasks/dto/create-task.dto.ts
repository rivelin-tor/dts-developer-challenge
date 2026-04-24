import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, type TransformFnParams } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsIn,
  IsDateString,
  ValidateIf,
} from 'class-validator';
import {
  type CreateTaskInput,
  TASK_STATUSES,
  TASK_STATUS,
  type TaskStatus,
} from '@hmcts-task-manager/contracts';

const trimString = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim() : value;

const trimOptionalString = ({ value }: TransformFnParams): unknown => {
  if (typeof value !== 'string') return value;

  const trimmed = value.trim();
  return trimmed || undefined;
};

export class CreateTaskDto implements CreateTaskInput {
  @ApiProperty({ example: 'Review case documents' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({
    example: 'Review and summarise documents for case #1234',
  })
  @Transform(trimOptionalString)
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  description?: string;

  @ApiProperty({ enum: TASK_STATUSES, example: TASK_STATUS.PENDING })
  @IsIn(TASK_STATUSES)
  status: TaskStatus;

  @ApiProperty({ example: '2026-05-01T09:00:00.000Z' })
  @IsDateString()
  dueDate: string;
}
