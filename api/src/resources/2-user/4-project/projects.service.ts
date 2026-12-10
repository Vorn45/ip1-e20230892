import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, ProjectStatus, Role } from '@prisma/client';
import { ActorContext } from '../../../common/actor.util.js';
import {
  computeDeadlineIndicator,
  USER_SUMMARY_SELECT,
} from '../../../common/deadline.util.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { QueryProjectDto } from './dto/query-project.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lists projects ordered by createdAt DESC with optional filters.
   */
  async findAll(query: QueryProjectDto) {
    const where: Prisma.ProjectWhereInput = {};
    if (query.status) {
      where.status = query.status;
    }
    if (query.ownerId !== undefined) {
      where.ownerId = query.ownerId;
    }
    const search = query.search?.trim();
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { titleKm: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.project.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        owner: { select: USER_SUMMARY_SELECT },
        _count: { select: { tasks: true } },
      },
    });
  }

  /**
   * Returns a single project with its owner and tasks (with computed deadlineIndicator).
   */
  async findOne(id: number) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        owner: { select: USER_SUMMARY_SELECT },
        tasks: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            code: true,
            title: true,
            titleKm: true,
            status: true,
            priority: true,
            dueDate: true,
            assigneeId: true,
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundException(`Project with id ${id} not found.`);
    }

    const now = new Date();
    return {
      ...project,
      tasks: project.tasks.map((task) => ({
        ...task,
        deadlineIndicator: computeDeadlineIndicator(
          task.dueDate,
          task.status,
          now,
        ),
      })),
    };
  }

  /**
   * Creates a new project. Only MANAGER users may create/own projects.
   */
  async create(dto: CreateProjectDto, actor: ActorContext = {}) {
    if (actor.role === Role.MEMBER) {
      throw new ForbiddenException('Only a MANAGER can create projects.');
    }
    if (actor.userId !== undefined) {
      const actorUser = await this.prisma.user.findUnique({
        where: { id: actor.userId },
        select: { id: true, role: true },
      });
      if (actorUser && actorUser.role !== Role.MANAGER) {
        throw new ForbiddenException('Only a MANAGER can create projects.');
      }
    }

    const owner = await this.prisma.user.findUnique({
      where: { id: dto.ownerId },
      select: { id: true, role: true },
    });
    if (!owner) {
      throw new NotFoundException(`User with id ${dto.ownerId} not found.`);
    }
    if (owner.role !== Role.MANAGER) {
      throw new ForbiddenException(
        'Only a MANAGER can own and create projects.',
      );
    }

    return this.prisma.project.create({
      data: {
        title: dto.title,
        titleKm: dto.titleKm ?? null,
        description: dto.description,
        descriptionKm: dto.descriptionKm ?? null,
        status: dto.status ?? ProjectStatus.PLANNING,
        deadline: new Date(dto.deadline),
        ownerId: dto.ownerId,
      },
    });
  }

  /**
   * Updates an existing project after checking existence and MANAGER ownership.
   */
  async update(id: number, dto: UpdateProjectDto, actor: ActorContext = {}) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      select: { id: true, ownerId: true },
    });
    if (!project) {
      throw new NotFoundException(`Project with id ${id} not found.`);
    }

    await this.assertManagerAndOwner(project.ownerId, actor);

    const data: Prisma.ProjectUpdateInput = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.titleKm !== undefined) data.titleKm = dto.titleKm;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.descriptionKm !== undefined) data.descriptionKm = dto.descriptionKm;
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.deadline !== undefined) data.deadline = new Date(dto.deadline);

    return this.prisma.project.update({
      where: { id },
      data,
    });
  }

  /**
   * Deletes a project and cascades to its tasks.
   */
  async remove(id: number, actor: ActorContext = {}): Promise<void> {
    const project = await this.prisma.project.findUnique({
      where: { id },
      select: { id: true, ownerId: true },
    });
    if (!project) {
      throw new NotFoundException(`Project with id ${id} not found.`);
    }

    await this.assertManagerAndOwner(project.ownerId, actor);

    await this.prisma.project.delete({ where: { id } });
  }

  private async assertManagerAndOwner(
    ownerId: number,
    actor: ActorContext,
  ): Promise<void> {
    if (actor.role === Role.MEMBER) {
      throw new ForbiddenException(
        'Only the project owner (MANAGER) can modify or delete this project.',
      );
    }
    if (actor.userId !== undefined) {
      const actorUser = await this.prisma.user.findUnique({
        where: { id: actor.userId },
        select: { id: true, role: true },
      });
      if (actorUser && actorUser.role !== Role.MANAGER) {
        throw new ForbiddenException(
          'Only a MANAGER can modify or delete this project.',
        );
      }
      if (actor.userId !== ownerId) {
        throw new ForbiddenException(
          'Only the project owner can modify or delete this project.',
        );
      }
    }
  }
}
