import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { ActorContext } from '../../../common/actor.util.js';
import { USER_SUMMARY_SELECT } from '../../../common/deadline.util.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { UpdateCommentDto } from './dto/update-comment.dto.js';

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lists all comments on a task ordered chronologically with author summaries.
   */
  async findByTask(taskId: number) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      select: { id: true },
    });
    if (!task) {
      throw new NotFoundException(`Task with id ${taskId} not found.`);
    }

    return this.prisma.comment.findMany({
      where: { taskId },
      orderBy: { createdAt: 'asc' },
      include: {
        author: { select: USER_SUMMARY_SELECT },
      },
    });
  }

  /**
   * Adds a new comment to a task.
   */
  async create(taskId: number, dto: CreateCommentDto) {
    const [task, author] = await Promise.all([
      this.prisma.task.findUnique({
        where: { id: taskId },
        select: { id: true },
      }),
      this.prisma.user.findUnique({
        where: { id: dto.authorId },
        select: { id: true },
      }),
    ]);

    if (!task) {
      throw new NotFoundException(`Task with id ${taskId} not found.`);
    }
    if (!author) {
      throw new NotFoundException(`User with id ${dto.authorId} not found.`);
    }

    return this.prisma.comment.create({
      data: {
        content: dto.content,
        taskId,
        authorId: dto.authorId,
      },
      include: {
        author: { select: USER_SUMMARY_SELECT },
      },
    });
  }

  /**
   * Updates an existing comment. Only the comment author or a MANAGER may edit it.
   */
  async update(id: number, dto: UpdateCommentDto, actor: ActorContext = {}) {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    });
    if (!comment) {
      throw new NotFoundException(`Comment with id ${id} not found.`);
    }

    await this.assertCanModifyComment(comment.authorId, dto.authorId, actor);

    return this.prisma.comment.update({
      where: { id },
      data: { content: dto.content },
      include: {
        author: { select: USER_SUMMARY_SELECT },
      },
    });
  }

  /**
   * Deletes an existing comment. Only the comment author or a MANAGER may delete it.
   */
  async remove(
    id: number,
    bodyAuthorId?: number,
    actor: ActorContext = {},
  ): Promise<void> {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    });
    if (!comment) {
      throw new NotFoundException(`Comment with id ${id} not found.`);
    }

    await this.assertCanModifyComment(comment.authorId, bodyAuthorId, actor);

    await this.prisma.comment.delete({ where: { id } });
  }

  private async assertCanModifyComment(
    commentAuthorId: number,
    bodyAuthorId: number | undefined,
    actor: ActorContext,
  ): Promise<void> {
    const effectiveActorId = actor.userId ?? bodyAuthorId;

    if (actor.role === Role.MEMBER) {
      if (effectiveActorId === undefined || effectiveActorId !== commentAuthorId) {
        throw new ForbiddenException(
          'Only the comment author or a MANAGER can modify or delete this comment.',
        );
      }
      return;
    }

    if (actor.role === Role.MANAGER) {
      return;
    }

    if (effectiveActorId !== undefined) {
      const user = await this.prisma.user.findUnique({
        where: { id: effectiveActorId },
        select: { id: true, role: true },
      });
      if (!user) {
        throw new NotFoundException(
          `User with id ${effectiveActorId} not found.`,
        );
      }
      if (user.role !== Role.MANAGER && commentAuthorId !== effectiveActorId) {
        throw new ForbiddenException(
          'Only the comment author or a MANAGER can modify or delete this comment.',
        );
      }
    }
  }
}
