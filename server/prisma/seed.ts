import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const calculateRiskLevel = (probability: string, impact: string): string => {
  const scoreMap: Record<string, number> = { LOW: 1, MEDIUM: 2, HIGH: 3 };
  const p = scoreMap[probability] || 2;
  const i = scoreMap[impact] || 2;
  const total = p * i;
  if (total >= 6) return 'HIGH';
  if (total >= 3) return 'MEDIUM';
  return 'LOW';
};

async function main() {
  console.log('🌱 Starting PMFlow Database Seeding...');

  // Clean up existing data in reverse order of foreign keys
  await prisma.activity.deleteMany({});
  await prisma.comment.deleteMany({});
  await prisma.issue.deleteMany({});
  await prisma.risk.deleteMany({});
  await prisma.milestone.deleteMany({});
  await prisma.task.deleteMany({});
  await prisma.projectMember.deleteMany({});
  await prisma.project.deleteMany({});
  await prisma.user.deleteMany({});

  const passwordHash = await bcrypt.hash('password123', 10);

  // 1. Create Users
  console.log('👤 Creating demo users...');
  const admin = await prisma.user.create({
    data: {
      name: 'Eleanor Vance (Admin)',
      email: 'admin@pmflow.dev',
      passwordHash,
      role: 'ADMIN',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
  });

  const pm1 = await prisma.user.create({
    data: {
      name: 'Sarah Jenkins (Lead PM)',
      email: 'sarah.pm@pmflow.dev',
      passwordHash,
      role: 'PROJECT_MANAGER',
      avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    },
  });

  const pm2 = await prisma.user.create({
    data: {
      name: 'David Chen (Technical PM)',
      email: 'david.pm@pmflow.dev',
      passwordHash,
      role: 'PROJECT_MANAGER',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    },
  });

  const dev1 = await prisma.user.create({
    data: {
      name: 'Alex Rivera (Full Stack)',
      email: 'alex.dev@pmflow.dev',
      passwordHash,
      role: 'TEAM_MEMBER',
      avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    },
  });

  const dev2 = await prisma.user.create({
    data: {
      name: 'Priya Patel (Backend Lead)',
      email: 'priya.dev@pmflow.dev',
      passwordHash,
      role: 'TEAM_MEMBER',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    },
  });

  const qa1 = await prisma.user.create({
    data: {
      name: 'Marcus Vance (QA Lead)',
      email: 'marcus.qa@pmflow.dev',
      passwordHash,
      role: 'TEAM_MEMBER',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    },
  });

  const ui1 = await prisma.user.create({
    data: {
      name: 'Elena Rostova (UI/UX)',
      email: 'elena.ui@pmflow.dev',
      passwordHash,
      role: 'TEAM_MEMBER',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    },
  });

  const dev3 = await prisma.user.create({
    data: {
      name: 'Chen Wei (Frontend)',
      email: 'chen.dev@pmflow.dev',
      passwordHash,
      role: 'TEAM_MEMBER',
      avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    },
  });

  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);
  const daysAhead = (d: number) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

  // 2. Project 1: University Marketplace
  console.log('🚀 Creating Project 1: University Marketplace...');
  const proj1 = await prisma.project.create({
    data: {
      name: 'University Marketplace',
      description: 'Peer-to-peer campus marketplace enabling students to buy, sell, and trade textbooks, dorm gear, and tutoring services securely.',
      status: 'ACTIVE',
      priority: 'HIGH',
      progress: 62,
      startDate: daysAgo(30),
      endDate: daysAhead(45),
      managerId: pm1.id,
      members: {
        create: [
          { userId: pm1.id, role: 'MANAGER' },
          { userId: dev1.id, role: 'MEMBER' },
          { userId: dev2.id, role: 'MEMBER' },
          { userId: ui1.id, role: 'MEMBER' },
          { userId: qa1.id, role: 'MEMBER' },
        ],
      },
    },
  });

  // Project 1 Tasks
  const p1Task1 = await prisma.task.create({
    data: {
      title: 'Design high-fidelity checkout and escrow wireframes',
      description: 'Create user journeys and responsive Figma mockups for student escrow payment.',
      status: 'DONE',
      priority: 'HIGH',
      dueDate: daysAgo(10),
      projectId: proj1.id,
      assigneeId: ui1.id,
    },
  });

  const p1Task2 = await prisma.task.create({
    data: {
      title: 'Implement Stripe Connect marketplace payments',
      description: 'Build backend webhook handlers and split-payment transactions for student sellers.',
      status: 'DONE',
      priority: 'CRITICAL',
      dueDate: daysAgo(4),
      projectId: proj1.id,
      assigneeId: dev2.id,
    },
  });

  const p1Task3 = await prisma.task.create({
    data: {
      title: 'Build product listing search and category filter UI',
      description: 'Implement faceted search by course code, textbook ISBN, condition, and price range.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: daysAhead(5),
      projectId: proj1.id,
      assigneeId: dev1.id,
    },
  });

  const p1Task4 = await prisma.task.create({
    data: {
      title: 'In-app real-time messaging between buyers & sellers',
      description: 'Integrate WebSockets / Server-Sent Events for safe on-platform communication.',
      status: 'REVIEW',
      priority: 'MEDIUM',
      dueDate: daysAhead(3),
      projectId: proj1.id,
      assigneeId: dev1.id,
    },
  });

  const p1Task5 = await prisma.task.create({
    data: {
      title: 'End-to-end payment dispute resolution test suite',
      description: 'Automate test cases covering refund flows, transaction timeouts, and chargebacks.',
      status: 'TODO',
      priority: 'HIGH',
      dueDate: daysAhead(12),
      projectId: proj1.id,
      assigneeId: qa1.id,
    },
  });

  const p1Task6 = await prisma.task.create({
    data: {
      title: 'Campus email (.edu) verification workflow',
      description: 'Add tokenized email validation to ensure listings are restricted to authenticated students.',
      status: 'DONE',
      priority: 'MEDIUM',
      dueDate: daysAgo(15),
      projectId: proj1.id,
      assigneeId: dev2.id,
    },
  });

  // Comments on Task
  await prisma.comment.create({
    data: {
      content: 'Stripe webhook secrets are configured in staging environment. Ready for QA testing!',
      taskId: p1Task2.id,
      authorId: dev2.id,
    },
  });
  await prisma.comment.create({
    data: {
      content: 'Verified webhook idempotency. Passed all 12 edge cases.',
      taskId: p1Task2.id,
      authorId: qa1.id,
    },
  });

  // Project 1 Milestones
  await prisma.milestone.createMany({
    data: [
      {
        title: 'Alpha Release: Core Listing & Auth',
        description: 'Student registration, profile verification, and product catalog indexing.',
        dueDate: daysAgo(12),
        status: 'COMPLETED',
        projectId: proj1.id,
      },
      {
        title: 'Beta Release: Payments & In-App Chat',
        description: 'Full transaction lifecycle and buyer-seller chat system integration.',
        dueDate: daysAhead(8),
        status: 'IN_PROGRESS',
        projectId: proj1.id,
      },
      {
        title: 'Campus-wide Public Launch',
        description: 'Deployment to production with marketing campaign and university onboarding.',
        dueDate: daysAhead(40),
        status: 'PENDING',
        projectId: proj1.id,
      },
    ],
  });

  // Project 1 Risks
  await prisma.risk.createMany({
    data: [
      {
        title: 'Stripe fee structure changes for micro-transactions',
        description: 'May affect profit margins on low-cost item listings under $5.',
        probability: 'MEDIUM',
        impact: 'HIGH',
        riskLevel: calculateRiskLevel('MEDIUM', 'HIGH'),
        status: 'OPEN',
        ownerId: pm1.id,
        projectId: proj1.id,
      },
      {
        title: 'Spam listings and non-authentic student accounts',
        description: 'Requires automated moderation and strict .edu SSO verification.',
        probability: 'HIGH',
        impact: 'HIGH',
        riskLevel: calculateRiskLevel('HIGH', 'HIGH'),
        status: 'OPEN',
        ownerId: dev2.id,
        projectId: proj1.id,
      },
      {
        title: 'Storage limits on high-res user photo uploads',
        description: 'Images need client-side compression before S3 bucket upload.',
        probability: 'LOW',
        impact: 'MEDIUM',
        riskLevel: calculateRiskLevel('LOW', 'MEDIUM'),
        status: 'MITIGATED',
        ownerId: dev1.id,
        projectId: proj1.id,
      },
    ],
  });

  // Project 1 Issues
  await prisma.issue.createMany({
    data: [
      {
        title: 'Chat notifications delayed on Safari mobile browsers',
        description: 'Push notification service worker registration failing on iOS 16 devices.',
        priority: 'HIGH',
        status: 'IN_PROGRESS',
        dueDate: daysAhead(4),
        assigneeId: dev1.id,
        projectId: proj1.id,
      },
      {
        title: 'Image thumbnail aspect ratio distorting book covers',
        description: 'CSS object-fit property missing on grid card thumbnails.',
        priority: 'LOW',
        status: 'RESOLVED',
        dueDate: daysAgo(2),
        assigneeId: ui1.id,
        projectId: proj1.id,
      },
    ],
  });

  // 3. Project 2: Student Attendance System
  console.log('🚀 Creating Project 2: Student Attendance System...');
  const proj2 = await prisma.project.create({
    data: {
      name: 'Student Attendance System',
      description: 'Automated attendance logging platform utilizing dynamic QR code rotation, GPS geofencing, and lecture hall Bluetooth beacons.',
      status: 'ACTIVE',
      priority: 'CRITICAL',
      progress: 45,
      startDate: daysAgo(20),
      endDate: daysAhead(60),
      managerId: pm2.id,
      members: {
        create: [
          { userId: pm2.id, role: 'MANAGER' },
          { userId: dev2.id, role: 'MEMBER' },
          { userId: dev3.id, role: 'MEMBER' },
          { userId: qa1.id, role: 'MEMBER' },
        ],
      },
    },
  });

  // Project 2 Tasks
  await prisma.task.createMany({
    data: [
      {
        title: 'Dynamic QR token generation with 15-second expiry',
        description: 'Prevent students from sharing QR code screenshots to mark proxy attendance.',
        status: 'DONE',
        priority: 'CRITICAL',
        dueDate: daysAgo(8),
        projectId: proj2.id,
        assigneeId: dev2.id,
      },
      {
        title: 'GPS Geofencing radius validation algorithm',
        description: 'Verify attendee device location matches lecture hall geographic polygon within 30m.',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: daysAhead(6),
        projectId: proj2.id,
        assigneeId: dev2.id,
      },
      {
        title: 'Professor Live Attendance Dashboard & Manual Override',
        description: 'Build real-time attendee list counter and manual mark override toggle.',
        status: 'REVIEW',
        priority: 'HIGH',
        dueDate: daysAhead(2),
        projectId: proj2.id,
        assigneeId: dev3.id,
      },
      {
        title: 'Automated low-attendance warning email generator',
        description: 'Cron trigger to alert students and advisors when attendance falls below 75%.',
        status: 'TODO',
        priority: 'MEDIUM',
        dueDate: daysAhead(18),
        projectId: proj2.id,
        assigneeId: dev3.id,
      },
      {
        title: 'Export attendance logs to CSV and SIS format',
        description: 'Support university Registrar office file specifications.',
        status: 'TODO',
        priority: 'LOW',
        dueDate: daysAhead(25),
        projectId: proj2.id,
        assigneeId: dev2.id,
      },
    ],
  });

  // Project 2 Milestones
  await prisma.milestone.createMany({
    data: [
      {
        title: 'Prototype QR Engine Validated',
        description: 'Demonstrated to Engineering department faculty committee.',
        dueDate: daysAgo(5),
        status: 'COMPLETED',
        projectId: proj2.id,
      },
      {
        title: 'Geofencing & Anti-Proxy Security Suite',
        description: 'Complete security audit against fake location spoofing.',
        dueDate: daysAhead(14),
        status: 'IN_PROGRESS',
        projectId: proj2.id,
      },
      {
        title: 'Pilot Rollout (Department of CS)',
        description: 'Live testing across 12 lecture halls with 850 enrolled students.',
        dueDate: daysAhead(45),
        status: 'PENDING',
        projectId: proj2.id,
      },
    ],
  });

  // Project 2 Risks & Issues
  await prisma.risk.createMany({
    data: [
      {
        title: 'Poor Wi-Fi / cellular connectivity in basement lecture halls',
        description: 'May prevent online token verification during rapid check-in.',
        probability: 'HIGH',
        impact: 'HIGH',
        riskLevel: calculateRiskLevel('HIGH', 'HIGH'),
        status: 'OPEN',
        ownerId: pm2.id,
        projectId: proj2.id,
      },
      {
        title: 'Location spoofing via third-party Android mock location apps',
        description: 'Require native device check flags in Progressive Web App.',
        probability: 'MEDIUM',
        impact: 'HIGH',
        riskLevel: calculateRiskLevel('MEDIUM', 'HIGH'),
        status: 'OPEN',
        ownerId: dev2.id,
        projectId: proj2.id,
      },
    ],
  });

  await prisma.issue.createMany({
    data: [
      {
        title: 'Time sync discrepancy causing premature QR code invalidation',
        description: 'Server NTP time and client device clocks drifting by more than 8 seconds.',
        priority: 'CRITICAL',
        status: 'OPEN',
        dueDate: daysAhead(1),
        assigneeId: dev2.id,
        projectId: proj2.id,
      },
    ],
  });

  // 4. Project 3: Event Management System
  console.log('🚀 Creating Project 3: Event Management System...');
  const proj3 = await prisma.project.create({
    data: {
      name: 'Event Management System',
      description: 'Campus-wide ticketing, hackathon registrations, guest passes, and multi-track conference schedule app.',
      status: 'COMPLETED',
      priority: 'MEDIUM',
      progress: 100,
      startDate: daysAgo(90),
      endDate: daysAgo(5),
      managerId: pm1.id,
      members: {
        create: [
          { userId: pm1.id, role: 'MANAGER' },
          { userId: dev1.id, role: 'MEMBER' },
          { userId: ui1.id, role: 'MEMBER' },
          { userId: dev3.id, role: 'MEMBER' },
          { userId: qa1.id, role: 'MEMBER' },
        ],
      },
    },
  });

  // Project 3 Tasks (All Completed)
  await prisma.task.createMany({
    data: [
      {
        title: 'Conference schedule builder and speaker directory',
        description: 'Interactive agenda with multi-track breakout session selector.',
        status: 'DONE',
        priority: 'HIGH',
        dueDate: daysAgo(40),
        projectId: proj3.id,
        assigneeId: dev3.id,
      },
      {
        title: 'Digital ticket generation with Apple/Google Wallet integration',
        description: 'Passbook PKPass file generation for iOS wallet and Android passes.',
        status: 'DONE',
        priority: 'HIGH',
        dueDate: daysAgo(25),
        projectId: proj3.id,
        assigneeId: dev1.id,
      },
      {
        title: 'At-the-door badge scanner mobile scanner app',
        description: 'Camera barcode scanner for volunteers at registration desk.',
        status: 'DONE',
        priority: 'CRITICAL',
        dueDate: daysAgo(15),
        projectId: proj3.id,
        assigneeId: dev1.id,
      },
      {
        title: 'Post-event feedback survey and NPS analytics',
        description: 'Automated survey emails and sentiment scoring dashboard.',
        status: 'DONE',
        priority: 'LOW',
        dueDate: daysAgo(7),
        projectId: proj3.id,
        assigneeId: ui1.id,
      },
    ],
  });

  await prisma.milestone.createMany({
    data: [
      {
        title: 'Ticketing Portal Launch',
        description: 'Early-bird tickets sold out within 48 hours.',
        dueDate: daysAgo(50),
        status: 'COMPLETED',
        projectId: proj3.id,
      },
      {
        title: 'Annual Tech Symposium Live Event',
        description: 'Over 1,200 attendees checked in across 3 days.',
        dueDate: daysAgo(10),
        status: 'COMPLETED',
        projectId: proj3.id,
      },
    ],
  });

  // 5. Seed Activities Feed
  console.log('📝 Creating activity feed entries...');
  await prisma.activity.createMany({
    data: [
      {
        action: 'Completed milestone "Prototype QR Engine Validated"',
        entityType: 'Milestone',
        entityId: proj2.id,
        projectId: proj2.id,
        userId: pm2.id,
        createdAt: daysAgo(5),
      },
      {
        action: 'Moved task "Stripe Connect payments" to DONE',
        entityType: 'Task',
        entityId: p1Task2.id,
        projectId: proj1.id,
        userId: dev2.id,
        createdAt: daysAgo(4),
      },
      {
        action: 'Reported Critical Issue "Time sync discrepancy"',
        entityType: 'Issue',
        entityId: proj2.id,
        projectId: proj2.id,
        userId: qa1.id,
        createdAt: daysAgo(2),
      },
      {
        action: 'Updated Risk Register for University Marketplace',
        entityType: 'Risk',
        entityId: proj1.id,
        projectId: proj1.id,
        userId: pm1.id,
        createdAt: daysAgo(1),
      },
      {
        action: 'Moved task "In-app messaging" to REVIEW',
        entityType: 'Task',
        entityId: p1Task4.id,
        projectId: proj1.id,
        userId: dev1.id,
        createdAt: new Date(),
      },
    ],
  });

  console.log('✅ PMFlow Database Seeding complete!');
  console.log('----------------------------------------------------');
  console.log('🔑 Demo User Accounts (password: password123):');
  console.log('   Admin:           admin@pmflow.dev');
  console.log('   Project Manager: sarah.pm@pmflow.dev');
  console.log('   Project Manager: david.pm@pmflow.dev');
  console.log('   Team Member:     alex.dev@pmflow.dev (Full Stack)');
  console.log('   Team Member:     priya.dev@pmflow.dev (Backend)');
  console.log('   Team Member:     elena.ui@pmflow.dev (UI/UX)');
  console.log('----------------------------------------------------');
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
