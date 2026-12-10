import { TaskStatus } from '@prisma/client';
import { computeDeadlineIndicator } from './deadline.util.js';

describe('computeDeadlineIndicator', () => {
  const now = new Date('2026-12-10T10:00:00.000Z');

  it('returns NO_DEADLINE when dueDate is null', () => {
    expect(computeDeadlineIndicator(null, TaskStatus.NEW, now)).toBe(
      'NO_DEADLINE',
    );
    expect(computeDeadlineIndicator(null, TaskStatus.COMPLETED, now)).toBe(
      'NO_DEADLINE',
    );
  });

  it('returns ON_TRACK when status is COMPLETED or CANCELLED even if past dueDate', () => {
    const past = new Date('2026-12-01T10:00:00.000Z');
    expect(computeDeadlineIndicator(past, TaskStatus.COMPLETED, now)).toBe(
      'ON_TRACK',
    );
    expect(computeDeadlineIndicator(past, TaskStatus.CANCELLED, now)).toBe(
      'ON_TRACK',
    );
  });

  it('returns OVERDUE when dueDate is strictly before now', () => {
    const past = new Date('2026-12-10T09:59:59.000Z');
    expect(computeDeadlineIndicator(past, TaskStatus.IN_PROGRESS, now)).toBe(
      'OVERDUE',
    );
  });

  it('returns DUE_SOON when 0 <= diff <= 48 hours', () => {
    const exactNow = new Date('2026-12-10T10:00:00.000Z');
    const within24h = new Date('2026-12-11T10:00:00.000Z');
    const exact48h = new Date('2026-12-12T10:00:00.000Z');

    expect(computeDeadlineIndicator(exactNow, TaskStatus.NEW, now)).toBe(
      'DUE_SOON',
    );
    expect(computeDeadlineIndicator(within24h, TaskStatus.SCHEDULED, now)).toBe(
      'DUE_SOON',
    );
    expect(
      computeDeadlineIndicator(exact48h, TaskStatus.READY_FOR_REVIEW, now),
    ).toBe('DUE_SOON');
  });

  it('returns ON_TRACK when dueDate is more than 48 hours away', () => {
    const beyond48h = new Date('2026-12-12T10:00:01.000Z');
    expect(computeDeadlineIndicator(beyond48h, TaskStatus.NEW, now)).toBe(
      'ON_TRACK',
    );
  });
});
