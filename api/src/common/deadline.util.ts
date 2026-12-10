import { TaskStatus } from '@prisma/client';

export type DeadlineIndicator =
  | 'NO_DEADLINE'
  | 'OVERDUE'
  | 'DUE_SOON'
  | 'ON_TRACK';

export const DEADLINE_INDICATORS: readonly DeadlineIndicator[] = [
  'NO_DEADLINE',
  'OVERDUE',
  'DUE_SOON',
  'ON_TRACK',
];

const FORTY_EIGHT_HOURS_MS = 48 * 60 * 60 * 1000;

/**
 * Computes the dynamic deadline indicator from a task's dueDate, status, and reference UTC timestamp.
 */
export function computeDeadlineIndicator(
  dueDate: Date | null,
  status: TaskStatus,
  now: Date = new Date(),
): DeadlineIndicator {
  if (dueDate === null) {
    return 'NO_DEADLINE';
  }
  if (status === TaskStatus.COMPLETED || status === TaskStatus.CANCELLED) {
    return 'ON_TRACK';
  }
  const diffMs = dueDate.getTime() - now.getTime();
  if (diffMs < 0) {
    return 'OVERDUE';
  }
  if (diffMs <= FORTY_EIGHT_HOURS_MS) {
    return 'DUE_SOON';
  }
  return 'ON_TRACK';
}

export const USER_SUMMARY_SELECT = {
  id: true,
  name: true,
  nameKm: true,
  role: true,
  roleTitleKm: true,
} as const;

export const USER_PUBLIC_SELECT = {
  id: true,
  email: true,
  name: true,
  nameKm: true,
  role: true,
  roleTitleKm: true,
  phone: true,
  createdAt: true,
  updatedAt: true,
} as const;
