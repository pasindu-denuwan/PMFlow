import { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const getProgressReport = async (req: Request, res: Response): Promise<void> => {
  const { projectId } = req.query;

  const whereClause: any = {};
  if (projectId) whereClause.id = String(projectId);

  const projects = await prisma.project.findMany({
    where: whereClause,
    include: {
      tasks: { select: { id: true, status: true, priority: true } },
      milestones: { select: { id: true, status: true } },
      risks: { select: { id: true, riskLevel: true, status: true } },
      issues: { select: { id: true, priority: true, status: true } },
      manager: { select: { id: true, name: true, avatarUrl: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  const progressData = projects.map((p) => {
    const totalTasks = p.tasks.length;
    const completedTasks = p.tasks.filter((t) => t.status === 'DONE').length;
    const totalMilestones = p.milestones.length;
    const completedMilestones = p.milestones.filter((m) => m.status === 'COMPLETED').length;

    return {
      id: p.id,
      name: p.name,
      status: p.status,
      priority: p.priority,
      progress: p.progress,
      startDate: p.startDate,
      endDate: p.endDate,
      manager: p.manager,
      taskMetrics: {
        total: totalTasks,
        completed: completedTasks,
        inProgress: p.tasks.filter((t) => t.status === 'IN_PROGRESS').length,
        todo: p.tasks.filter((t) => t.status === 'TODO').length,
      },
      milestoneMetrics: {
        total: totalMilestones,
        completed: completedMilestones,
      },
      riskCount: p.risks.filter((r) => r.status === 'OPEN').length,
      issueCount: p.issues.filter((i) => i.status === 'OPEN' || i.status === 'IN_PROGRESS').length,
    };
  });

  res.json({ progressData });
};

export const getTaskCompletionReport = async (req: Request, res: Response): Promise<void> => {
  const { projectId } = req.query;

  const whereClause: any = {};
  if (projectId) whereClause.projectId = String(projectId);

  const tasks = await prisma.task.findMany({
    where: whereClause,
    include: {
      project: { select: { id: true, name: true } },
    },
  });

  const statusCounts = {
    TODO: tasks.filter((t) => t.status === 'TODO').length,
    IN_PROGRESS: tasks.filter((t) => t.status === 'IN_PROGRESS').length,
    REVIEW: tasks.filter((t) => t.status === 'REVIEW').length,
    DONE: tasks.filter((t) => t.status === 'DONE').length,
  };

  const priorityCounts = {
    LOW: tasks.filter((t) => t.priority === 'LOW').length,
    MEDIUM: tasks.filter((t) => t.priority === 'MEDIUM').length,
    HIGH: tasks.filter((t) => t.priority === 'HIGH').length,
    CRITICAL: tasks.filter((t) => t.priority === 'CRITICAL').length,
  };

  res.json({
    totalTasks: tasks.length,
    statusCounts,
    priorityCounts,
  });
};

export const getWorkloadReport = async (req: Request, res: Response): Promise<void> => {
  const users = await prisma.user.findMany({
    include: {
      assignedTasks: {
        select: { id: true, status: true, priority: true, dueDate: true },
      },
      memberships: {
        include: { project: { select: { id: true, name: true } } },
      },
    },
    orderBy: { name: 'asc' },
  });

  const now = new Date();

  const workload = users.map((u) => {
    const total = u.assignedTasks.length;
    const completed = u.assignedTasks.filter((t) => t.status === 'DONE').length;
    const active = u.assignedTasks.filter((t) => t.status === 'IN_PROGRESS' || t.status === 'REVIEW').length;
    const todo = u.assignedTasks.filter((t) => t.status === 'TODO').length;
    const overdue = u.assignedTasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < now && t.status !== 'DONE'
    ).length;

    // Workload index capacity score (0 - 100%)
    const capacityScore = Math.min(Math.round((active * 25) + (todo * 10)), 100);

    return {
      userId: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      avatarUrl: u.avatarUrl,
      projectCount: u.memberships.length,
      taskMetrics: {
        total,
        completed,
        active,
        todo,
        overdue,
      },
      capacityScore,
    };
  });

  res.json({ workload });
};

export const getRiskIssueReport = async (req: Request, res: Response): Promise<void> => {
  const [risks, issues] = await Promise.all([
    prisma.risk.findMany({
      include: {
        project: { select: { id: true, name: true } },
        owner: { select: { name: true } },
      },
    }),
    prisma.issue.findMany({
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { name: true } },
      },
    }),
  ]);

  const riskLevels = {
    LOW: risks.filter((r) => r.riskLevel === 'LOW').length,
    MEDIUM: risks.filter((r) => r.riskLevel === 'MEDIUM').length,
    HIGH: risks.filter((r) => r.riskLevel === 'HIGH').length,
  };

  const issuePriorities = {
    LOW: issues.filter((i) => i.priority === 'LOW').length,
    MEDIUM: issues.filter((i) => i.priority === 'MEDIUM').length,
    HIGH: issues.filter((i) => i.priority === 'HIGH').length,
    CRITICAL: issues.filter((i) => i.priority === 'CRITICAL').length,
  };

  res.json({
    totalRisks: risks.length,
    riskLevels,
    risks,
    totalIssues: issues.length,
    issuePriorities,
    issues,
  });
};
