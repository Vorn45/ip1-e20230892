import { BadRequestException } from '@nestjs/common';
import { Role } from '@prisma/client';

export interface ActorContext {
  userId?: number;
  role?: Role;
}

/**
 * Parses optional Milestone 2 actor headers (x-user-id and x-user-role).
 */
export function parseActorHeaders(
  userIdHeader?: string,
  userRoleHeader?: string,
): ActorContext {
  let userId: number | undefined;
  if (userIdHeader !== undefined && userIdHeader.trim() !== '') {
    const trimmed = userIdHeader.trim();
    if (!/^\d+$/.test(trimmed) || Number(trimmed) < 1) {
      throw new BadRequestException('x-user-id header must be a positive integer.');
    }
    userId = Number(trimmed);
  }

  let role: Role | undefined;
  if (userRoleHeader !== undefined && userRoleHeader.trim() !== '') {
    const normalized = userRoleHeader.trim().toUpperCase();
    if (normalized !== Role.MANAGER && normalized !== Role.MEMBER) {
      throw new BadRequestException('x-user-role header must be MANAGER or MEMBER.');
    }
    role = normalized;
  }

  return { userId, role };
}
