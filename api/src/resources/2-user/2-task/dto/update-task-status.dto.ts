import { TaskStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class UpdateTaskStatusDto {
  @IsEnum(TaskStatus)
  status!: TaskStatus;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  changedById!: number;

  @IsOptional()
  @IsString()
  note?: string;
}
