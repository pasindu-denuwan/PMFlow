import { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const getDashboardSummary = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const userRole = req.user?.role;

  // Role-based project scoping
  let projectFilter: any = {};
  if (userRole === 'PROJECT_MANAGER') {
    projectFilter = {
      OR: [
        { managerId: userId },
        { members: { some: { userId } } },
      ],
    };
  } else if (userRole === 'TEAM_MEMBER') {
    projectFilter = {
      OR: [
        { members: { some: { userId } } },
        { tasks: { some: { assigneeId: userId } } },
      ],
    };
  }

  const [
    totalProjects,
    activeProjects,
    completedProjects,
    allProjects,
    tasks,
    risks,
    issues,
    recentActivities,
  ] = await Promise.all([
    prisma.project.count({ where: projectFilter }),
    prisma.project.count({ where: { ...projectFilter, status: 'ACTIVE' } }),
    prisma.project.count({ where: { ...projectFilter, status: 'COMPLETED' } }),
    prisma.project.findMany({
      where: projectFilter,
      select: {
        id: true,
        name: true,
        status: true,
        priority: true,
        progress: true,
        startDate: true,
        endDate: true,
        manager: { select: { name: true, avatarUrl: true } },
      },
      orderBy: { updatedAt: 'desc' },
      take: 5,
    }),
    prisma.task.findMany({
      where: userRole === 'TEAM_MEMBER' ? { assigneeId: userId } : {},
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true, avatarUrl: true } },
      },
    }),
    prisma.risk.findMany({
      select: { id: true, riskLevel: true, status: true },
    }),
    prisma.issue.findMany({
      select: { id: true, priority: true, status: true },
    }),
    prisma.activity.findMany({
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    }),
  ]);

  const now = new Date();

  // Task metrics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'DONE').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'IN_PROGRESS').length;
  const reviewTasks = tasks.filter((t) => t.status === 'REVIEW').length;
  const todoTasks = tasks.filter((t) => t.status === 'TODO').length;
  const overdueTasks = tasks.filter(
    (t) => t.dueDate && new Date(t.dueDate) < now && t.status !== 'DONE'
  ).length;

  // Upcoming deadlines (Tasks & Milestones in next 14 days)
  const fourteenDaysLater = new Date();
  fourteenDaysLater.setDate(now.getDate() + 14);

  const upcomingTasks = tasks
    .filter((t) => t.dueDate && new Date(t.dueDate) >= now && new Date(t.dueDate) <= fourteenDaysLater && t.status !== 'DONE')
    .slice(0, 5);

  const upcomingMilestones = await prisma.milestone.findMany({
    where: {
      dueDate: {
        gte: now,
        lte: fourteenDaysLater,
      },
      status: { not: 'COMPLETED' },
    },
    include: {
      project: { select: { id: true, name: true } },
    },
    orderBy: { dueDate: 'asc' },
    take: 5,
  });

  // Risk & Issue counts
  const highRisksCount = risks.filter((r) => r.riskLevel === 'HIGH' && r.status === 'OPEN').length;
  const criticalIssuesCount = issues.filter((i) => i.priority === 'CRITICAL' && i.status !== 'CLOSED' && i.status !== 'RESOLVED').length;

  res.json({
    metrics: {
      totalProjects,
      activeProjects,
      completedProjects,
      totalTasks,
      completedTasks,
      inProgressTasks,
      reviewTasks,
      todoTasks,
      overdueTasks,
      openRisks: risks.filter((r) => r.status === 'OPEN').length,
      highRisksCount,
      openIssues: issues.filter((i) => i.status === 'OPEN' || i.status === 'IN_PROGRESS').length,
      criticalIssuesCount,
    },
    taskStatusDistribution: [
      { name: 'To Do', value: todoTasks, color: '#94a3b8' },
      { name: 'In Progress', value: inProgressTasks, color: '#38bdf8' },
      { name: 'Review', value: reviewTasks, color: '#fbbf24' },
      { name: 'Done', value: completedTasks, color: '#34d399' },
    ],
    recentProjects: allProjects,
    upcomingDeadlines: {
      tasks: upcomingTasks,
      milestones: upcomingMilestones,
    },
    recentActivities,
  });
};
