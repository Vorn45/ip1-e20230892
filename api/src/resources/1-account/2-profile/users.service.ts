import { Injectable, NotFoundException } from '@nestjs/common';
import { USER_PUBLIC_SELECT } from '../../../common/deadline.util.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { QueryUserDto } from './dto/query-user.dto.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lists team users with optional role filtering, excluding sensitive credentials.
   */
  async findAll(query: QueryUserDto) {
    return this.prisma.user.findMany({
      where: query.role ? { role: query.role } : undefined,
      orderBy: { id: 'asc' },
      select: USER_PUBLIC_SELECT,
    });
  }

  /**
   * Returns a single public user profile by ID.
   */
  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: USER_PUBLIC_SELECT,
    });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found.`);
    }
    return user;
  }
}
