import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { logActivity } from '../utils/activity';

export const getIssues = async (req: Request, res: Response): Promise<void> => {
  const { projectId } = req.query;

  const whereClause: any = {};
  if (projectId) whereClause.projectId = String(projectId);

  const issues = await prisma.issue.findMany({
    where: whereClause,
    include: {
      assignee: { select: { id: true, name: true, email: true, avatarUrl: true } },
      project: { select: { id: true, name: true } },
    },
    orderBy: [{ status: 'asc' }, { priority: 'desc' }, { createdAt: 'desc' }],
  });

  res.json({ issues });
};

export const createIssue = async (req: Request, res: Response): Promise<void> => {
  const { title, description, priority, status, dueDate, assigneeId, projectId } = req.body;

  const issue = await prisma.issue.create({
    data: {
      title,
      description,
      priority: priority || 'MEDIUM',
      status: status || 'OPEN',
      dueDate: dueDate ? new Date(dueDate) : null,
      assigneeId: assigneeId || null,
      projectId,
    },
    include: {
      assignee: { select: { id: true, name: true, avatarUrl: true } },
      project: { select: { id: true, name: true } },
    },
  });

  await logActivity({
    userId: req.user!.id,
    action: `Reported issue "${issue.title}" [Priority: ${issue.priority}]`,
    entityType: 'Issue',
    entityId: issue.id,
    projectId,
  });

  res.status(201).json({ issue });
};

export const updateIssue = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { title, description, priority, status, dueDate, assigneeId, projectId } = req.body;

  const updateData: any = {};
  if (title !== undefined) updateData.title = title;
  if (description !== undefined) updateData.description = description;
  if (priority !== undefined) updateData.priority = priority;
  if (status !== undefined) updateData.status = status;
  if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
  if (assigneeId !== undefined) updateData.assigneeId = assigneeId || null;
  if (projectId !== undefined) updateData.projectId = projectId;

  const issue = await prisma.issue.update({
    where: { id },
    data: updateData,
    include: {
      assignee: { select: { id: true, name: true, avatarUrl: true } },
      project: { select: { id: true, name: true } },
    },
  });

  await logActivity({
    userId: req.user!.id,
    action: `Updated issue "${issue.title}" (${issue.status})`,
    entityType: 'Issue',
    entityId: issue.id,
    projectId: issue.projectId,
  });

  res.json({ issue });
};

export const deleteIssue = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const issue = await prisma.issue.findUnique({
    where: { id },
    select: { title: true, projectId: true },
  });

  if (!issue) {
    res.status(404).json({ message: 'Issue not found' });
    return;
  }

  await prisma.issue.delete({
    where: { id },
  });

  await logActivity({
    userId: req.user!.id,
    action: `Deleted issue "${issue.title}"`,
    entityType: 'Issue',
    entityId: id,
    projectId: issue.projectId,
  });

  res.json({ message: 'Issue deleted successfully' });
};
