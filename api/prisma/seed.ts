import {
  PrismaClient,
  ProjectStatus,
  Role,
  TaskPriority,
  TaskStatus,
} from '@prisma/client';

const prisma = new PrismaClient();

function daysFromNow(days: number): Date {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCHours(17, 0, 0, 0);
  return date;
}

async function main(): Promise<void> {
  // 1. Seed Users (idempotent via unique email)
  const usersSeed = [
    {
      email: 'piseth@digitech.kh',
      name: 'Piseth Panhavorn',
      nameKm: 'ពិសិដ្ឋ បញ្ញាវន្ត័',
      role: Role.MANAGER,
      roleTitleKm: 'ប្រធានក្រុមឌីហ្សាញ UI/UX',
      phone: '010 84 36 12',
    },
    {
      email: 'alex.mercer@digitech.kh',
      name: 'Alex Mercer',
      nameKm: 'អាឡិច មឺស៊ើ',
      role: Role.MEMBER,
      roleTitleKm: 'អ្នកឌីហ្សាញ UI/UX',
      phone: '012 34 56 78',
    },
    {
      email: 'sophea.kh@digitech.kh',
      name: 'Sophea Kim',
      nameKm: 'សុភា គីម',
      role: Role.MEMBER,
      roleTitleKm: 'អ្នកត្រួតពិនិត្យឯកសារ',
      phone: '077 88 99 00',
    },
    {
      email: 'rithy.doe@digitech.kh',
      name: 'Rithy Doe',
      nameKm: 'រិទ្ធី ដូ',
      role: Role.MANAGER,
      roleTitleKm: 'ប្រធានផ្នែកឌីហ្សាញ',
      phone: '098 76 54 32',
    },
  ];

  const userByEmail = new Map<string, number>();
  for (const userData of usersSeed) {
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {
        name: userData.name,
        nameKm: userData.nameKm,
        role: userData.role,
        roleTitleKm: userData.roleTitleKm,
        phone: userData.phone,
      },
      create: userData,
    });
    userByEmail.set(user.email, user.id);
  }

  const pisethId = userByEmail.get('piseth@digitech.kh')!;
  const alexId = userByEmail.get('alex.mercer@digitech.kh')!;
  const sopheaId = userByEmail.get('sophea.kh@digitech.kh')!;
  const rithyId = userByEmail.get('rithy.doe@digitech.kh')!;

  // 2. Seed 3 Projects (idempotent lookup by title)
  const projectsSeed = [
    {
      title: 'Mobile Banking App BMS',
      titleKm: 'អភិវឌ្ឍកម្មវិធីទូរស័ព្ទ BMS',
      description:
        'Revamp consumer iOS & Android mobile banking UX with modern biometric authentication.',
      descriptionKm:
        'កែលម្អប្រព័ន្ធកម្មវិធីទូរស័ព្ទដៃធនាគារ BMS ជាមួយនឹងការផ្ទៀងផ្ទាត់ជីវមាត្រ',
      status: ProjectStatus.ACTIVE,
      deadline: daysFromNow(30),
      ownerId: pisethId,
    },
    {
      title: 'Accountant Licensing System',
      titleKm: 'ប្រព័ន្ធអាជ្ញាប័ណ្ណគណនេយ្យករ',
      description:
        'Automated verification portal for professional chartered accountant licenses.',
      descriptionKm:
        'វិបផតថលផ្ទៀងផ្ទាត់ស្វ័យប្រវត្តិនៃអាជ្ញាប័ណ្ណគណនេយ្យករអាជីព',
      status: ProjectStatus.ACTIVE,
      deadline: daysFromNow(45),
      ownerId: pisethId,
    },
    {
      title: 'PlanFlow Internal Workspace',
      titleKm: 'ប្រព័ន្ធគ្រប់គ្រងការងារ PlanFlow',
      description:
        'Unified design tokens, workflow automation, and executive reporting dashboards for internal teams.',
      descriptionKm:
        'ប្រព័ន្ធស្តង់ដារឌីហ្សាញ ស្វ័យប្រវត្តិកម្មការងារ និងផ្ទាំងរបាយការណ៍សម្រាប់ក្រុមការងារផ្ទៃក្នុង',
      status: ProjectStatus.PLANNING,
      deadline: daysFromNow(60),
      ownerId: rithyId,
    },
  ];

  const projectByTitle = new Map<string, number>();
  for (const projectData of projectsSeed) {
    const existing = await prisma.project.findFirst({
      where: { title: projectData.title },
    });
    const project = existing
      ? await prisma.project.update({
          where: { id: existing.id },
          data: projectData,
        })
      : await prisma.project.create({ data: projectData });
    projectByTitle.set(project.title, project.id);
  }

  const bmsProjectId = projectByTitle.get('Mobile Banking App BMS')!;
  const licenseProjectId = projectByTitle.get('Accountant Licensing System')!;
  const workspaceProjectId = projectByTitle.get(
    'PlanFlow Internal Workspace',
  )!;

  // 3. Seed 10 Tasks covering all required workflow statuses + overdue & due-soon tasks
  const tasksSeed = [
    {
      code: '#000b-005',
      title: 'Develop Mobile App BMS',
      titleKm: 'អភិវឌ្ឍកម្មវិធីទូរស័ព្ទ BMS',
      category: 'Mobile Development',
      categoryKm: 'អភិវឌ្ឍន៍ទូរស័ព្ទ',
      description:
        'Build native iOS and Android biometric authentication components with Passcode and FaceID support.',
      status: TaskStatus.READY_FOR_REVIEW,
      priority: TaskPriority.HIGH,
      estimatedHours: 24,
      startDate: daysFromNow(-14),
      dueDate: daysFromNow(-4), // Overdue
      reviewDueDate: daysFromNow(-1),
      completedAt: null,
      projectId: bmsProjectId,
      requesterId: sopheaId,
      assigneeId: pisethId,
      reviewerId: rithyId,
    },
    {
      code: '#0001-45',
      title: 'Verify Professional Accountant License',
      titleKm: 'ផ្ទៀងផ្ទាត់អាជ្ញាប័ណ្ណគណនេយ្យករ',
      category: 'Verification',
      categoryKm: 'ការផ្ទៀងផ្ទាត់',
      description:
        'Verify digital signatures and bar association credentials for certified accountant registration.',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      estimatedHours: 16,
      startDate: daysFromNow(-7),
      dueDate: daysFromNow(-2), // Overdue
      reviewDueDate: null,
      completedAt: null,
      projectId: licenseProjectId,
      requesterId: pisethId,
      assigneeId: alexId,
      reviewerId: pisethId,
    },
    {
      code: '#0001-43',
      title: 'Check Telegram Notification System',
      titleKm: 'ពិនិត្យប្រព័ន្ធជូនដំណឹង Telegram',
      category: 'Automation',
      categoryKm: 'ស្វ័យប្រវត្តិកម្ម',
      description:
        'Inspect webhook delivery latency and retry queue for real-time customer Telegram bot alerts.',
      status: TaskStatus.SCHEDULED,
      priority: TaskPriority.MEDIUM,
      estimatedHours: 12,
      startDate: daysFromNow(-1),
      dueDate: daysFromNow(1), // Due soon
      reviewDueDate: null,
      completedAt: null,
      projectId: bmsProjectId,
      requesterId: pisethId,
      assigneeId: sopheaId,
      reviewerId: pisethId,
    },
    {
      code: '#0003-42',
      title: 'Customer Service Module Phase 2',
      titleKm: 'តួនាទី | ផ្នែកបម្រើអតិថិជន | កំណែ ២',
      category: 'Customer Support',
      categoryKm: 'បម្រើអតិថិជន',
      description:
        'Update customer portal ticketing and real-time chat handoff escalation rules.',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.MEDIUM,
      estimatedHours: 20,
      startDate: daysFromNow(-3),
      dueDate: daysFromNow(2), // Due soon
      reviewDueDate: null,
      completedAt: null,
      projectId: bmsProjectId,
      requesterId: rithyId,
      assigneeId: alexId,
      reviewerId: pisethId,
    },
    {
      code: '#0003-35',
      title: 'Prepare Accounting Work Package',
      titleKm: 'រៀបចំឈុតការងារគណនេយ្យ',
      category: 'Finance',
      categoryKm: 'ហិរញ្ញវត្ថុ',
      description:
        'Consolidate monthly financial ledger templates, tax export formats, and auditing reports.',
      status: TaskStatus.CONFIRMED,
      priority: TaskPriority.LOW,
      estimatedHours: 14,
      startDate: daysFromNow(3),
      dueDate: daysFromNow(10),
      reviewDueDate: null,
      completedAt: null,
      projectId: licenseProjectId,
      requesterId: rithyId,
      assigneeId: pisethId,
      reviewerId: rithyId,
    },
    {
      code: '#000b-001',
      title: 'Improve Account Registration Form',
      titleKm: 'កែលម្អទម្រង់ចុះឈ្មោះគណនី',
      category: 'UI/UX Design',
      categoryKm: 'ការរចនា UI/UX',
      description:
        'Implement multi-step onboarding wizard with instant client-side validation and OTP phone inputs.',
      status: TaskStatus.COMPLETED,
      priority: TaskPriority.HIGH,
      estimatedHours: 18,
      startDate: daysFromNow(-20),
      dueDate: daysFromNow(-10),
      reviewDueDate: daysFromNow(-11),
      completedAt: daysFromNow(-11),
      projectId: bmsProjectId,
      requesterId: rithyId,
      assigneeId: pisethId,
      reviewerId: rithyId,
    },
    {
      code: '#0004-12',
      title: 'Audit Role-Based Access Permissions',
      titleKm: 'ត្រួតពិនិត្យសិទ្ធិប្រើប្រាស់តាមតួនាទី',
      category: 'Security',
      categoryKm: 'សុវត្ថិភាពប្រព័ន្ធ',
      description:
        'Review manager vs member access controls across license approval and document export endpoints.',
      status: TaskStatus.NEW,
      priority: TaskPriority.URGENT,
      estimatedHours: 8,
      startDate: null,
      dueDate: daysFromNow(3), // Due soon
      reviewDueDate: null,
      completedAt: null,
      projectId: licenseProjectId,
      requesterId: sopheaId,
      assigneeId: null,
      reviewerId: pisethId,
    },
    {
      code: '#0004-18',
      title: 'Clarify Biometric Fallback UX Flow',
      titleKm: 'បញ្ជាក់លំហូរការប្រើប្រាស់លេខកូដជំនួស',
      category: 'UI/UX Design',
      categoryKm: 'ការរចនា UI/UX',
      description:
        'Confirm PIN retry limits and lockout copy with security compliance before implementation.',
      status: TaskStatus.NEEDS_CLARIFICATION,
      priority: TaskPriority.HIGH,
      estimatedHours: 6,
      startDate: daysFromNow(-2),
      dueDate: daysFromNow(7),
      reviewDueDate: null,
      completedAt: null,
      projectId: bmsProjectId,
      requesterId: alexId,
      assigneeId: alexId,
      reviewerId: pisethId,
    },
    {
      code: '#0005-03',
      title: 'Fix Export Ledger CSV Encoding',
      titleKm: 'កែតម្រូវកូដ UTF-8 សម្រាប់ឯកសារ CSV',
      category: 'Backend API',
      categoryKm: 'ប្រព័ន្ធខាងក្រោយ',
      description:
        'Reopened after QA found Khmer Unicode characters garbled in Excel when BOM header was omitted.',
      status: TaskStatus.REOPENED,
      priority: TaskPriority.URGENT,
      estimatedHours: 5,
      startDate: daysFromNow(-6),
      dueDate: daysFromNow(-1), // Overdue
      reviewDueDate: null,
      completedAt: null,
      projectId: licenseProjectId,
      requesterId: pisethId,
      assigneeId: sopheaId,
      reviewerId: rithyId,
    },
    {
      code: '#0006-01',
      title: 'Design Workspace Component Tokens',
      titleKm: 'រចនាស្តង់ដារពណ៌ និងសមាសធាតុ UI',
      category: 'Design System',
      categoryKm: 'ប្រព័ន្ធឌីហ្សាញ',
      description:
        'Standardize typography scale, status badges, and Kanban card spacing tokens in Figma and Tailwind.',
      status: TaskStatus.SCHEDULED,
      priority: TaskPriority.MEDIUM,
      estimatedHours: 16,
      startDate: daysFromNow(2),
      dueDate: daysFromNow(14),
      reviewDueDate: null,
      completedAt: null,
      projectId: workspaceProjectId,
      requesterId: rithyId,
      assigneeId: alexId,
      reviewerId: rithyId,
    },
  ];

  const taskByCode = new Map<string, number>();
  for (const taskData of tasksSeed) {
    const task = await prisma.task.upsert({
      where: { code: taskData.code },
      update: taskData,
      create: taskData,
    });
    taskByCode.set(task.code, task.id);
  }

  // 4. Seed Comments (idempotent check by taskId + authorId + content)
  const commentsSeed = [
    {
      taskCode: '#000b-005',
      authorId: sopheaId,
      content:
        'បានពិនិត្យឯកសារគំរូ ឃើញថាស្របតាមគោលការណ៍ត្រួតពិនិត្យ។ (Reviewed sample document; adheres to verification guidelines.)',
    },
    {
      taskCode: '#000b-005',
      authorId: pisethId,
      content:
        'សូមអរគុណ! បានបញ្ចូល FaceID fallback ហើយ និងរួចរាល់សម្រាប់ការត្រួតពិនិត្យចុងក្រោយ។ (Thank you! FaceID fallback integrated and ready for final review.)',
    },
    {
      taskCode: '#0001-45',
      authorId: alexId,
      content:
        'កំពុងផ្ទៀងផ្ទាត់ហត្ថលេខាឌីជីថលជាមួយទិន្នន័យសមាគមគណនេយ្យករ។ (Cross-checking digital signatures against bar association records.)',
    },
    {
      taskCode: '#0004-18',
      authorId: alexId,
      content:
        'តើគួរអនុញ្ញាតឱ្យសាកល្បងលេខកូដ PIN ខុសបានប៉ុន្មានដង មុនពេលបិទបណ្តោះអាសន្ន? (How many failed PIN attempts should trigger temporary lockout?)',
    },
    {
      taskCode: '#0005-03',
      authorId: rithyId,
      content:
        'បានបើកការងារឡើងវិញដោយសារឯកសារ CSV នៅបង្ហាញអក្សរខ្មែរមិនត្រឹមត្រូវក្នុង Excel។ (Reopened because CSV export still renders garbled Khmer text in Excel.)',
    },
    {
      taskCode: '#000b-001',
      authorId: rithyId,
      content:
        'អនុម័តរួចរាល់។ លំហូរចុះឈ្មោះថ្មីដំណើរការបានរលូនល្អ។ (Approved. New registration flow works smoothly.)',
    },
  ];

  for (const commentData of commentsSeed) {
    const taskId = taskByCode.get(commentData.taskCode)!;
    const existing = await prisma.comment.findFirst({
      where: {
        taskId,
        authorId: commentData.authorId,
        content: commentData.content,
      },
    });
    if (!existing) {
      await prisma.comment.create({
        data: {
          taskId,
          authorId: commentData.authorId,
          content: commentData.content,
        },
      });
    }
  }

  // 5. Seed TaskStatusHistory records (idempotent check by taskId + fromStatus + toStatus + changedById)
  const historySeed: Array<{
    taskCode: string;
    fromStatus: TaskStatus | null;
    toStatus: TaskStatus;
    note: string;
    changedById: number;
  }> = [
    {
      taskCode: '#000b-005',
      fromStatus: null,
      toStatus: TaskStatus.NEW,
      note: 'Task requested for BMS mobile biometric module.',
      changedById: sopheaId,
    },
    {
      taskCode: '#000b-005',
      fromStatus: TaskStatus.NEW,
      toStatus: TaskStatus.IN_PROGRESS,
      note: 'Started iOS FaceID and Android BiometricPrompt implementation.',
      changedById: pisethId,
    },
    {
      taskCode: '#000b-005',
      fromStatus: TaskStatus.IN_PROGRESS,
      toStatus: TaskStatus.READY_FOR_REVIEW,
      note: 'Submitted PR for security and UX review.',
      changedById: pisethId,
    },
    {
      taskCode: '#0001-45',
      fromStatus: TaskStatus.CONFIRMED,
      toStatus: TaskStatus.IN_PROGRESS,
      note: 'Began credential validation batch.',
      changedById: alexId,
    },
    {
      taskCode: '#0001-43',
      fromStatus: TaskStatus.CONFIRMED,
      toStatus: TaskStatus.SCHEDULED,
      note: 'Scheduled webhook audit for this sprint.',
      changedById: pisethId,
    },
    {
      taskCode: '#0003-35',
      fromStatus: TaskStatus.NEW,
      toStatus: TaskStatus.CONFIRMED,
      note: 'Scope confirmed with finance stakeholders.',
      changedById: rithyId,
    },
    {
      taskCode: '#000b-001',
      fromStatus: TaskStatus.READY_FOR_REVIEW,
      toStatus: TaskStatus.COMPLETED,
      note: 'QA passed and approved by design lead.',
      changedById: rithyId,
    },
    {
      taskCode: '#0004-12',
      fromStatus: null,
      toStatus: TaskStatus.NEW,
      note: 'Submitted security permission audit request.',
      changedById: sopheaId,
    },
    {
      taskCode: '#0004-18',
      fromStatus: TaskStatus.NEW,
      toStatus: TaskStatus.NEEDS_CLARIFICATION,
      note: 'Waiting on compliance policy for PIN lockout threshold.',
      changedById: alexId,
    },
    {
      taskCode: '#0005-03',
      fromStatus: TaskStatus.READY_FOR_REVIEW,
      toStatus: TaskStatus.REOPENED,
      note: 'Excel encoding issue reproduced on Windows.',
      changedById: rithyId,
    },
  ];

  for (const entry of historySeed) {
    const taskId = taskByCode.get(entry.taskCode)!;
    const existing = await prisma.taskStatusHistory.findFirst({
      where: {
        taskId,
        fromStatus: entry.fromStatus,
        toStatus: entry.toStatus,
        changedById: entry.changedById,
      },
    });
    if (!existing) {
      await prisma.taskStatusHistory.create({
        data: {
          taskId,
          fromStatus: entry.fromStatus,
          toStatus: entry.toStatus,
          note: entry.note,
          changedById: entry.changedById,
        },
      });
    }
  }

  console.log('Seed completed successfully.');
}

try {
  await main();
} catch (error) {
  console.error('Seed failed:', error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
