import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Role, TaskPriority, TaskStatus } from '@prisma/client';
import { ActorContext } from '../../../common/actor.util.js';
import {
  computeDeadlineIndicator,
  DeadlineIndicator,
  USER_SUMMARY_SELECT,
} from '../../../common/deadline.util.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { QueryTaskDto } from './dto/query-task.dto.js';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';

const FORTY_EIGHT_HOURS_MS = 48 * 60 * 60 * 1000;

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Searches, filters, and paginates tasks with dynamic deadlineIndicator computation.
   */
  async findAll(query: QueryTaskDto) {
    const now = new Date();
    const andConditions: Prisma.TaskWhereInput[] = [];

    const search = query.search?.trim();
    if (search) {
      andConditions.push({
        OR: [
          { code: { contains: search, mode: 'insensitive' } },
          { title: { contains: search, mode: 'insensitive' } },
          { titleKm: { contains: search, mode: 'insensitive' } },
          { category: { contains: search, mode: 'insensitive' } },
          { categoryKm: { contains: search, mode: 'insensitive' } },
        ],
      });
    }

    if (query.status && query.status !== 'ALL') {
      andConditions.push({ status: query.status });
    }
    if (query.priority && query.priority !== 'ALL') {
      andConditions.push({ priority: query.priority });
    }
    if (query.projectId !== undefined) {
      andConditions.push({ projectId: query.projectId });
    }
    if (query.assigneeId !== undefined) {
      andConditions.push({ assigneeId: query.assigneeId });
    }
    if (query.deadlineIndicator) {
      andConditions.push(
        this.buildDeadlineIndicatorWhere(query.deadlineIndicator, now),
      );
    }

    const where: Prisma.TaskWhereInput =
      andConditions.length > 0 ? { AND: andConditions } : {};

    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [totalCount, tasks] = await Promise.all([
      this.prisma.task.count({ where }),
      this.prisma.task.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          assignee: { select: USER_SUMMARY_SELECT },
          _count: { select: { comments: true } },
        },
      }),
    ]);

    const data = tasks.map((task) => ({
      ...task,
      deadlineIndicator: computeDeadlineIndicator(
        task.dueDate,
        task.status,
        now,
      ),
    }));

    return {
      data,
      page,
      limit,
      totalCount,
      totalPages: totalCount === 0 ? 0 : Math.ceil(totalCount / limit),
    };
  }

  /**
   * Returns full task details including project, users, comments, statusHistory, and deadlineIndicator.
   */
  async findOne(id: number) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        project: {
          select: {
            id: true,
            title: true,
            titleKm: true,
            status: true,
          },
        },
        requester: { select: USER_SUMMARY_SELECT },
        assignee: { select: USER_SUMMARY_SELECT },
        reviewer: { select: USER_SUMMARY_SELECT },
        comments: {
          orderBy: { createdAt: 'asc' },
          include: {
            author: { select: USER_SUMMARY_SELECT },
          },
        },
        statusHistory: {
          orderBy: { createdAt: 'asc' },
          include: {
            changedBy: { select: USER_SUMMARY_SELECT },
          },
        },
      },
    });

    if (!task) {
      throw new NotFoundException(`Task with id ${id} not found.`);
    }

    return {
      ...task,
      deadlineIndicator: computeDeadlineIndicator(task.dueDate, task.status),
    };
  }

  /**
   * Creates a task, auto-generating a unique code if omitted and logging initial status history.
   */
  async create(dto: CreateTaskDto, actor: ActorContext = {}) {
    await this.assertCanCreateOrDelete(actor, 'create');

    const project = await this.prisma.project.findUnique({
      where: { id: dto.projectId },
      select: { id: true },
    });
    if (!project) {
      throw new NotFoundException(`Project with id ${dto.projectId} not found.`);
    }

    await this.assertUsersExist([
      dto.requesterId,
      dto.assigneeId,
      dto.reviewerId,
    ]);

    let code = dto.code?.trim();
    if (code) {
      const existingCode = await this.prisma.task.findUnique({
        where: { code },
        select: { id: true },
      });
      if (existingCode) {
        throw new BadRequestException(
          `Task with code "${code}" already exists.`,
        );
      }
    } else {
      code = await this.generateUniqueTaskCode();
    }

    const initialStatus = dto.status ?? TaskStatus.NEW;
    const completedAt =
      initialStatus === TaskStatus.COMPLETED ? new Date() : null;

    const created = await this.prisma.$transaction(async (tx) => {
      const task = await tx.task.create({
        data: {
          code,
          title: dto.title,
          titleKm: dto.titleKm ?? null,
          category: dto.category,
          categoryKm: dto.categoryKm ?? null,
          description: dto.description,
          status: initialStatus,
          priority: dto.priority ?? TaskPriority.MEDIUM,
          estimatedHours: dto.estimatedHours ?? null,
          startDate: dto.startDate ? new Date(dto.startDate) : null,
          dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
          reviewDueDate: dto.reviewDueDate ? new Date(dto.reviewDueDate) : null,
          completedAt,
          projectId: dto.projectId,
          requesterId: dto.requesterId ?? null,
          assigneeId: dto.assigneeId ?? null,
          reviewerId: dto.reviewerId ?? null,
        },
      });

      if (dto.requesterId !== undefined && dto.requesterId !== null) {
        await tx.taskStatusHistory.create({
          data: {
            taskId: task.id,
            fromStatus: null,
            toStatus: task.status,
            note: 'Task created',
            changedById: dto.requesterId,
          },
        });
      }

      return task;
    });

    return {
      ...created,
      deadlineIndicator: computeDeadlineIndicator(
        created.dueDate,
        created.status,
      ),
    };
  }

  /**
   * Updates editable task fields and recomputes deadlineIndicator.
   */
  async update(id: number, dto: UpdateTaskDto, actor: ActorContext = {}) {
    const existing = await this.prisma.task.findUnique({
      where: { id },
      select: { id: true, assigneeId: true },
    });
    if (!existing) {
      throw new NotFoundException(`Task with id ${id} not found.`);
    }

    await this.assertCanUpdateTask(existing.assigneeId, actor);
    await this.assertUsersExist([dto.assigneeId, dto.reviewerId]);

    const data: Prisma.TaskUncheckedUpdateInput = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.titleKm !== undefined) data.titleKm = dto.titleKm;
    if (dto.category !== undefined) data.category = dto.category;
    if (dto.categoryKm !== undefined) data.categoryKm = dto.categoryKm;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.priority !== undefined) data.priority = dto.priority;
    if (dto.estimatedHours !== undefined) {
      data.estimatedHours = dto.estimatedHours;
    }
    if (dto.startDate !== undefined) {
      data.startDate = dto.startDate === null ? null : new Date(dto.startDate);
    }
    if (dto.dueDate !== undefined) {
      data.dueDate = dto.dueDate === null ? null : new Date(dto.dueDate);
    }
    if (dto.reviewDueDate !== undefined) {
      data.reviewDueDate =
        dto.reviewDueDate === null ? null : new Date(dto.reviewDueDate);
    }
    if (dto.assigneeId !== undefined) data.assigneeId = dto.assigneeId;
    if (dto.reviewerId !== undefined) data.reviewerId = dto.reviewerId;

    const updated = await this.prisma.task.update({
      where: { id },
      data,
    });

    return {
      ...updated,
      deadlineIndicator: computeDeadlineIndicator(
        updated.dueDate,
        updated.status,
      ),
    };
  }

  /**
   * Transitions task workflow status, enforces role/ownership, manages completedAt, and logs audit history.
   */
  async updateStatus(
    id: number,
    dto: UpdateTaskStatusDto,
    actor: ActorContext = {},
  ) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      select: { id: true, status: true, assigneeId: true, completedAt: true },
    });
    if (!task) {
      throw new NotFoundException(`Task with id ${id} not found.`);
    }

    const changedByUser = await this.prisma.user.findUnique({
      where: { id: dto.changedById },
      select: { id: true, role: true },
    });
    if (!changedByUser) {
      throw new NotFoundException(`User with id ${dto.changedById} not found.`);
    }

    const isMemberActor =
      changedByUser.role === Role.MEMBER || actor.role === Role.MEMBER;

    if (isMemberActor) {
      if (dto.status === TaskStatus.COMPLETED) {
        throw new ForbiddenException(
          'Only a MANAGER can approve and mark a task as COMPLETED.',
        );
      }
      if (
        task.assigneeId !== dto.changedById ||
        (actor.userId !== undefined && task.assigneeId !== actor.userId)
      ) {
        throw new ForbiddenException(
          'A MEMBER can only transition tasks assigned to them.',
        );
      }
    }

    let completedAt = task.completedAt;
    if (dto.status === TaskStatus.COMPLETED) {
      completedAt = new Date();
    } else if (task.status === TaskStatus.COMPLETED) {
      completedAt = null;
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.taskStatusHistory.create({
        data: {
          taskId: id,
          fromStatus: task.status,
          toStatus: dto.status,
          note: dto.note ?? null,
          changedById: dto.changedById,
        },
      });

      return tx.task.update({
        where: { id },
        data: {
          status: dto.status,
          completedAt,
        },
        include: {
          statusHistory: {
            orderBy: { createdAt: 'asc' },
          },
        },
      });
    });

    return {
      ...updated,
      deadlineIndicator: computeDeadlineIndicator(
        updated.dueDate,
        updated.status,
      ),
    };
  }

  /**
   * Deletes a task and cascades to comments and statusHistory.
   */
  async remove(id: number, actor: ActorContext = {}): Promise<void> {
    const task = await this.prisma.task.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!task) {
      throw new NotFoundException(`Task with id ${id} not found.`);
    }

    await this.assertCanCreateOrDelete(actor, 'delete');

    await this.prisma.task.delete({ where: { id } });
  }

  private buildDeadlineIndicatorWhere(
    indicator: DeadlineIndicator,
    now: Date,
  ): Prisma.TaskWhereInput {
    const soonLimit = new Date(now.getTime() + FORTY_EIGHT_HOURS_MS);
    switch (indicator) {
      case 'NO_DEADLINE':
        return { dueDate: null };
      case 'OVERDUE':
        return {
          dueDate: { not: null, lt: now },
          status: { notIn: [TaskStatus.COMPLETED, TaskStatus.CANCELLED] },
        };
      case 'DUE_SOON':
        return {
          dueDate: { gte: now, lte: soonLimit },
          status: { notIn: [TaskStatus.COMPLETED, TaskStatus.CANCELLED] },
        };
      case 'ON_TRACK':
        return {
          OR: [
            { dueDate: { gt: soonLimit } },
            {
              dueDate: { not: null },
              status: { in: [TaskStatus.COMPLETED, TaskStatus.CANCELLED] },
            },
          ],
        };
    }
  }

  private async generateUniqueTaskCode(): Promise<string> {
    const latest = await this.prisma.task.findFirst({
      orderBy: { id: 'desc' },
      select: { id: true },
    });
    let counter = (latest?.id ?? 0) + 1;

    while (true) {
      const candidate = `#000b-${String(counter).padStart(3, '0')}`;
      const exists = await this.prisma.task.findUnique({
        where: { code: candidate },
        select: { id: true },
      });
      if (!exists) {
        return candidate;
      }
      counter += 1;
    }
  }

  private async assertUsersExist(
    userIds: Array<number | null | undefined>,
  ): Promise<void> {
    const uniqueIds = Array.from(
      new Set(userIds.filter((uid): uid is number => typeof uid === 'number')),
    );
    if (uniqueIds.length === 0) {
      return;
    }
    const found = await this.prisma.user.findMany({
      where: { id: { in: uniqueIds } },
      select: { id: true },
    });
    const foundIds = new Set(found.map((u) => u.id));
    for (const uid of uniqueIds) {
      if (!foundIds.has(uid)) {
        throw new NotFoundException(`User with id ${uid} not found.`);
      }
    }
  }

  private async assertCanCreateOrDelete(
    actor: ActorContext,
    action: 'create' | 'delete',
  ): Promise<void> {
    if (actor.role === Role.MEMBER) {
      throw new ForbiddenException(`Only a MANAGER can ${action} tasks.`);
    }
    if (actor.userId !== undefined) {
      const user = await this.prisma.user.findUnique({
        where: { id: actor.userId },
        select: { id: true, role: true },
      });
      if (user && user.role === Role.MEMBER) {
        throw new ForbiddenException(`Only a MANAGER can ${action} tasks.`);
      }
    }
  }

  private async assertCanUpdateTask(
    assigneeId: number | null,
    actor: ActorContext,
  ): Promise<void> {
    if (actor.role === Role.MEMBER) {
      if (actor.userId === undefined || assigneeId !== actor.userId) {
        throw new ForbiddenException(
          'A MEMBER can only update tasks assigned to them.',
        );
      }
      return;
    }

    if (actor.userId !== undefined) {
      const user = await this.prisma.user.findUnique({
        where: { id: actor.userId },
        select: { id: true, role: true },
      });
      if (user && user.role === Role.MEMBER && assigneeId !== actor.userId) {
        throw new ForbiddenException(
          'A MEMBER can only update tasks assigned to them.',
        );
      }
    }
  }
}
