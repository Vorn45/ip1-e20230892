import { TaskPriority, TaskStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import {
  DEADLINE_INDICATORS,
  type DeadlineIndicator,
} from '../../../../common/deadline.util.js';

const TASK_STATUS_FILTER_VALUES = [...Object.values(TaskStatus), 'ALL'] as const;
const TASK_PRIORITY_FILTER_VALUES = [
  ...Object.values(TaskPriority),
  'ALL',
] as const;

export class QueryTaskDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(TASK_STATUS_FILTER_VALUES)
  status?: TaskStatus | 'ALL';

  @IsOptional()
  @IsIn(TASK_PRIORITY_FILTER_VALUES)
  priority?: TaskPriority | 'ALL';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  projectId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  assigneeId?: number;

  @IsOptional()
  @IsIn(DEADLINE_INDICATORS)
  deadlineIndicator?: DeadlineIndicator;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
