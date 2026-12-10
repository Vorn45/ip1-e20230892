import { Injectable } from '@nestjs/common';
import { Prisma, TaskStatus } from '@prisma/client';
import {
  computeDeadlineIndicator,
  USER_SUMMARY_SELECT,
} from '../../../common/deadline.util.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { QueryHomeSummaryDto } from './dto/query-home-summary.dto.js';

@Injectable()
export class HomeService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Computes dashboard metrics, six core status counts, and newly assigned tasks.
   */
  async getSummary(query: QueryHomeSummaryDto) {
    const scopeWhere: Prisma.TaskWhereInput = {};
    if (query.projectId !== undefined) {
      scopeWhere.projectId = query.projectId;
    }
    if (query.assigneeId !== undefined) {
      scopeWhere.assigneeId = query.assigneeId;
    }

    const newlyAssignedLimit = query.newlyAssignedLimit ?? 5;
    const newlyAssignedWhere: Prisma.TaskWhereInput = {
      ...scopeWhere,
      assigneeId:
        query.assigneeId !== undefined ? query.assigneeId : { not: null },
    };

    const [scopedTasks, newlyAssignedRaw] = await Promise.all([
      this.prisma.task.findMany({
        where: scopeWhere,
        select: { status: true, dueDate: true },
      }),
      this.prisma.task.findMany({
        where: newlyAssignedWhere,
        orderBy: { createdAt: 'desc' },
        take: newlyAssignedLimit,
        select: {
          id: true,
          code: true,
          title: true,
          titleKm: true,
          category: true,
          categoryKm: true,
          status: true,
          priority: true,
          dueDate: true,
          projectId: true,
          assigneeId: true,
          assignee: { select: USER_SUMMARY_SELECT },
          createdAt: true,
        },
      }),
    ]);

    const now = new Date();
    const totalTasks = scopedTasks.length;
    let completedTasks = 0;
    let remainingTasks = 0;
    let overdueTasks = 0;

    const statusCounts = {
      NEW: 0,
      CONFIRMED: 0,
      NEEDS_CLARIFICATION: 0,
      IN_PROGRESS: 0,
      READY_FOR_REVIEW: 0,
      COMPLETED: 0,
    };

    for (const task of scopedTasks) {
      if (task.status === TaskStatus.COMPLETED) {
        completedTasks += 1;
      }
      if (
        task.status !== TaskStatus.COMPLETED &&
        task.status !== TaskStatus.CANCELLED
      ) {
        remainingTasks += 1;
      }
      if (computeDeadlineIndicator(task.dueDate, task.status, now) === 'OVERDUE') {
        overdueTasks += 1;
      }
      if (task.status in statusCounts) {
        statusCounts[task.status as keyof typeof statusCounts] += 1;
      }
    }

    const completionRate =
      totalTasks === 0
        ? 0
        : Math.round((completedTasks / totalTasks) * 10000) / 100;

    const newlyAssignedTasks = newlyAssignedRaw.map((task) => ({
      ...task,
      deadlineIndicator: computeDeadlineIndicator(
        task.dueDate,
        task.status,
        now,
      ),
    }));

    return {
      totalTasks,
      completedTasks,
      remainingTasks,
      overdueTasks,
      completionRate,
      statusCounts,
      newlyAssignedTasks,
    };
  }
}
