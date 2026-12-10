import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

interface UserDto {
  id: number;
  email: string;
  name: string;
  role: 'MANAGER' | 'MEMBER';
  passwordHash?: string;
}

describe('Milestone 2 REST API (e2e)', () => {
  let app: INestApplication<App>;
  let managerId: number;
  let memberId: number;
  let otherMemberId: number;
  let createdProjectId: number | undefined;
  let createdTaskId: number | undefined;
  let createdCommentId: number | undefined;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api', { exclude: ['/'] });
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    await app.init();

    const managersRes = await request(app.getHttpServer())
      .get('/api/users?role=MANAGER')
      .expect(200);
    const membersRes = await request(app.getHttpServer())
      .get('/api/users?role=MEMBER')
      .expect(200);

    const managers = managersRes.body as UserDto[];
    const members = membersRes.body as UserDto[];
    expect(managers.length).toBeGreaterThanOrEqual(1);
    expect(members.length).toBeGreaterThanOrEqual(2);

    managerId = managers[0].id;
    memberId = members[0].id;
    otherMemberId = members[1].id;
  });

  afterAll(async () => {
    if (createdProjectId !== undefined) {
      await request(app.getHttpServer())
        .delete(`/api/projects/${createdProjectId}`)
        .set('x-user-id', String(managerId))
        .set('x-user-role', 'MANAGER');
    }
    await app.close();
  });

  it('GET / continues returning 200 Hello World! outside /api prefix', async () => {
    await request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  describe('Users (/api/users)', () => {
    it('lists users without passwordHash and filters by role', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/users')
        .expect(200);

      const users = res.body as UserDto[];
      expect(Array.isArray(users)).toBe(true);
      expect(users.length).toBeGreaterThanOrEqual(3);
      for (const user of users) {
        expect(user).not.toHaveProperty('passwordHash');
      }

      const managersRes = await request(app.getHttpServer())
        .get('/api/users?role=MANAGER')
        .expect(200);
      for (const user of managersRes.body as UserDto[]) {
        expect(user.role).toBe('MANAGER');
      }
    });

    it('returns 200 for existing user and 404/400 for missing/invalid user id', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/users/${managerId}`)
        .expect(200);
      expect((res.body as UserDto).id).toBe(managerId);
      expect(res.body).not.toHaveProperty('passwordHash');

      await request(app.getHttpServer()).get('/api/users/999999').expect(404);
      await request(app.getHttpServer()).get('/api/users/abc').expect(400);
    });
  });

  describe('Home Summary (/api/home/summary)', () => {
    it('returns aggregated metrics, 6 statusCounts, and newlyAssignedTasks', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/home/summary?newlyAssignedLimit=3')
        .expect(200);

      const body = res.body as {
        totalTasks: number;
        completedTasks: number;
        remainingTasks: number;
        overdueTasks: number;
        completionRate: number;
        statusCounts: Record<string, number>;
        newlyAssignedTasks: Array<{ deadlineIndicator: string }>;
      };

      expect(typeof body.totalTasks).toBe('number');
      expect(typeof body.completedTasks).toBe('number');
      expect(typeof body.remainingTasks).toBe('number');
      expect(typeof body.overdueTasks).toBe('number');
      expect(typeof body.completionRate).toBe('number');
      expect(Object.keys(body.statusCounts)).toEqual([
        'NEW',
        'CONFIRMED',
        'NEEDS_CLARIFICATION',
        'IN_PROGRESS',
        'READY_FOR_REVIEW',
        'COMPLETED',
      ]);
      expect(body.newlyAssignedTasks.length).toBeLessThanOrEqual(3);
      for (const task of body.newlyAssignedTasks) {
        expect([
          'NO_DEADLINE',
          'OVERDUE',
          'DUE_SOON',
          'ON_TRACK',
        ]).toContain(task.deadlineIndicator);
      }
    });
  });

  describe('Projects (/api/projects)', () => {
    it('enforces 403 for MEMBER owner and 404 for missing owner on POST', async () => {
      await request(app.getHttpServer())
        .post('/api/projects')
        .send({
          title: 'Unauthorized Member Project',
          description: 'Should fail with 403.',
          deadline: '2027-01-20T17:00:00.000Z',
          ownerId: memberId,
        })
        .expect(403);

      await request(app.getHttpServer())
        .post('/api/projects')
        .send({
          title: 'Missing Owner Project',
          description: 'Should fail with 404.',
          deadline: '2027-01-20T17:00:00.000Z',
          ownerId: 999999,
        })
        .expect(404);
    });

    it('creates, lists, gets detail, and updates a project', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/api/projects')
        .set('x-user-id', String(managerId))
        .set('x-user-role', 'MANAGER')
        .send({
          title: 'E2E Test Project',
          titleKm: 'គម្រោងសាកល្បង',
          description: 'Created during milestone 2 e2e test.',
          status: 'PLANNING',
          deadline: '2027-02-01T17:00:00.000Z',
          ownerId: managerId,
        })
        .expect(201);

      const created = createRes.body as { id: number; status: string };
      createdProjectId = created.id;
      expect(created.status).toBe('PLANNING');

      const listRes = await request(app.getHttpServer())
        .get('/api/projects?search=E2E Test Project')
        .expect(200);
      expect((listRes.body as Array<{ id: number }>).length).toBeGreaterThan(0);

      const detailRes = await request(app.getHttpServer())
        .get(`/api/projects/${createdProjectId}`)
        .expect(200);
      expect((detailRes.body as { id: number; tasks: unknown[] }).id).toBe(
        createdProjectId,
      );

      await request(app.getHttpServer())
        .patch(`/api/projects/${createdProjectId}`)
        .set('x-user-id', String(memberId))
        .set('x-user-role', 'MEMBER')
        .send({ status: 'ACTIVE' })
        .expect(403);

      const updateRes = await request(app.getHttpServer())
        .patch(`/api/projects/${createdProjectId}`)
        .set('x-user-id', String(managerId))
        .set('x-user-role', 'MANAGER')
        .send({ status: 'ACTIVE' })
        .expect(200);
      expect((updateRes.body as { status: string }).status).toBe('ACTIVE');
    });
  });

  describe('Tasks & Comments (/api/tasks, /api/comments)', () => {
    it('creates task with auto-generated code, prevents duplicate code, and enforces MEMBER restriction', async () => {
      expect(createdProjectId).toBeDefined();

      await request(app.getHttpServer())
        .post('/api/tasks')
        .set('x-user-id', String(memberId))
        .set('x-user-role', 'MEMBER')
        .send({
          title: 'Member Blocked Task',
          category: 'Backend',
          description: 'Should fail with 403.',
          projectId: createdProjectId,
        })
        .expect(403);

      const soonDate = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
      const createRes = await request(app.getHttpServer())
        .post('/api/tasks')
        .set('x-user-id', String(managerId))
        .set('x-user-role', 'MANAGER')
        .send({
          title: 'E2E Task Item',
          category: 'Backend API',
          description: 'Test task creation and status transitions.',
          priority: 'HIGH',
          dueDate: soonDate,
          projectId: createdProjectId,
          requesterId: managerId,
          assigneeId: memberId,
          reviewerId: managerId,
        })
        .expect(201);

      const task = createRes.body as {
        id: number;
        code: string;
        deadlineIndicator: string;
      };
      createdTaskId = task.id;
      expect(task.code).toMatch(/^#000b-\d{3,}$/);
      expect(task.deadlineIndicator).toBe('DUE_SOON');

      await request(app.getHttpServer())
        .post('/api/tasks')
        .send({
          code: task.code,
          title: 'Duplicate Code Task',
          category: 'Backend API',
          description: 'Duplicate code should return 400.',
          projectId: createdProjectId,
        })
        .expect(400);
    });

    it('paginates/filters tasks, updates task fields, and enforces status transition rules', async () => {
      expect(createdTaskId).toBeDefined();

      const listRes = await request(app.getHttpServer())
        .get(`/api/tasks?projectId=${createdProjectId}&deadlineIndicator=DUE_SOON&page=1&limit=10`)
        .expect(200);
      const listBody = listRes.body as {
        data: Array<{ id: number }>;
        totalCount: number;
        page: number;
        limit: number;
      };
      expect(listBody.totalCount).toBe(1);
      expect(listBody.data[0].id).toBe(createdTaskId);

      await request(app.getHttpServer())
        .patch(`/api/tasks/${createdTaskId}`)
        .set('x-user-id', String(otherMemberId))
        .set('x-user-role', 'MEMBER')
        .send({ priority: 'URGENT' })
        .expect(403);

      const patchRes = await request(app.getHttpServer())
        .patch(`/api/tasks/${createdTaskId}`)
        .set('x-user-id', String(memberId))
        .set('x-user-role', 'MEMBER')
        .send({ priority: 'URGENT' })
        .expect(200);
      expect((patchRes.body as { priority: string }).priority).toBe('URGENT');

      // Assigned MEMBER can move to IN_PROGRESS
      await request(app.getHttpServer())
        .patch(`/api/tasks/${createdTaskId}/status`)
        .send({
          status: 'IN_PROGRESS',
          changedById: memberId,
          note: 'Starting work',
        })
        .expect(200);

      // Non-assigned MEMBER gets 403
      await request(app.getHttpServer())
        .patch(`/api/tasks/${createdTaskId}/status`)
        .send({
          status: 'READY_FOR_REVIEW',
          changedById: otherMemberId,
        })
        .expect(403);

      // Assigned MEMBER cannot mark COMPLETED -> 403
      await request(app.getHttpServer())
        .patch(`/api/tasks/${createdTaskId}/status`)
        .send({
          status: 'COMPLETED',
          changedById: memberId,
        })
        .expect(403);

      // MANAGER can mark COMPLETED -> sets completedAt and ON_TRACK
      const completeRes = await request(app.getHttpServer())
        .patch(`/api/tasks/${createdTaskId}/status`)
        .send({
          status: 'COMPLETED',
          changedById: managerId,
          note: 'Approved by manager',
        })
        .expect(200);
      const completed = completeRes.body as {
        status: string;
        completedAt: string | null;
        deadlineIndicator: string;
        statusHistory: unknown[];
      };
      expect(completed.status).toBe('COMPLETED');
      expect(completed.completedAt).not.toBeNull();
      expect(completed.deadlineIndicator).toBe('ON_TRACK');
      expect(completed.statusHistory.length).toBeGreaterThanOrEqual(3);

      // Reopening resets completedAt to null
      const reopenRes = await request(app.getHttpServer())
        .patch(`/api/tasks/${createdTaskId}/status`)
        .send({
          status: 'REOPENED',
          changedById: managerId,
          note: 'Reopening for verification',
        })
        .expect(200);
      expect((reopenRes.body as { completedAt: string | null }).completedAt).toBeNull();
    });

    it('creates, lists, edits, and deletes comments with author/MANAGER checks', async () => {
      expect(createdTaskId).toBeDefined();

      const createCommentRes = await request(app.getHttpServer())
        .post(`/api/tasks/${createdTaskId}/comments`)
        .send({
          content: 'Initial E2E comment',
          authorId: memberId,
        })
        .expect(201);
      createdCommentId = (createCommentRes.body as { id: number }).id;

      const listCommentsRes = await request(app.getHttpServer())
        .get(`/api/tasks/${createdTaskId}/comments`)
        .expect(200);
      expect((listCommentsRes.body as Array<{ id: number }>).length).toBe(1);

      // Other MEMBER cannot edit someone else's comment -> 403
      await request(app.getHttpServer())
        .patch(`/api/comments/${createdCommentId}`)
        .set('x-user-id', String(otherMemberId))
        .set('x-user-role', 'MEMBER')
        .send({ content: 'Hijacked edit' })
        .expect(403);

      // Author can edit -> 200
      const editedRes = await request(app.getHttpServer())
        .patch(`/api/comments/${createdCommentId}`)
        .send({ content: 'Updated E2E comment', authorId: memberId })
        .expect(200);
      expect((editedRes.body as { content: string }).content).toBe(
        'Updated E2E comment',
      );

      // Other MEMBER cannot delete -> 403
      await request(app.getHttpServer())
        .delete(`/api/comments/${createdCommentId}`)
        .set('x-user-id', String(otherMemberId))
        .set('x-user-role', 'MEMBER')
        .expect(403);

      // Author can delete -> 204
      await request(app.getHttpServer())
        .delete(`/api/comments/${createdCommentId}`)
        .set('x-user-id', String(memberId))
        .set('x-user-role', 'MEMBER')
        .expect(204);

      // Task detail works and deleted comment is gone
      const taskDetailRes = await request(app.getHttpServer())
        .get(`/api/tasks/${createdTaskId}`)
        .expect(200);
      expect((taskDetailRes.body as { comments: unknown[] }).comments).toHaveLength(0);

      // MEMBER cannot delete task -> 403
      await request(app.getHttpServer())
        .delete(`/api/tasks/${createdTaskId}`)
        .set('x-user-id', String(memberId))
        .set('x-user-role', 'MEMBER')
        .expect(403);

      // MANAGER can delete task -> 204
      await request(app.getHttpServer())
        .delete(`/api/tasks/${createdTaskId}`)
        .set('x-user-id', String(managerId))
        .set('x-user-role', 'MANAGER')
        .expect(204);

      // Project delete -> 204
      await request(app.getHttpServer())
        .delete(`/api/projects/${createdProjectId}`)
        .set('x-user-id', String(managerId))
        .set('x-user-role', 'MANAGER')
        .expect(204);
      createdProjectId = undefined;
    });
  });
});
