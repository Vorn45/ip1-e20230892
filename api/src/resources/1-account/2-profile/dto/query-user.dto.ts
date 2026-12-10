import { Role } from '@prisma/client';
import { IsEnum, IsOptional } from 'class-validator';

export class QueryUserDto {
  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}
