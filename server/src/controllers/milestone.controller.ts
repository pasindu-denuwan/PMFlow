import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { logActivity } from '../utils/activity';

export const getMilestones = async (req: Request, res: Response): Promise<void> => {
  const { projectId } = req.query;

  const whereClause: any = {};
  if (projectId) whereClause.projectId = String(projectId);

  const milestones = await prisma.milestone.findMany({
    where: whereClause,
    include: {
      project: { select: { id: true, name: true } },
    },
    orderBy: { dueDate: 'asc' },
  });

  res.json({ milestones });
};

export const createMilestone = async (req: Request, res: Response): Promise<void> => {
  const { title, description, dueDate, status, projectId } = req.body;

  const milestone = await prisma.milestone.create({
    data: {
      title,
      description,
      dueDate: new Date(dueDate),
      status: status || 'PENDING',
      projectId,
    },
    include: {
      project: { select: { id: true, name: true } },
    },
  });

  await logActivity({
    userId: req.user!.id,
    action: `Created milestone "${milestone.title}"`,
    entityType: 'Milestone',
    entityId: milestone.id,
    projectId,
  });

  res.status(201).json({ milestone });
};

export const updateMilestone = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { title, description, dueDate, status, projectId } = req.body;

  const updateData: any = {};
  if (title !== undefined) updateData.title = title;
  if (description !== undefined) updateData.description = description;
  if (dueDate !== undefined) updateData.dueDate = new Date(dueDate);
  if (status !== undefined) updateData.status = status;
  if (projectId !== undefined) updateData.projectId = projectId;

  const milestone = await prisma.milestone.update({
    where: { id },
    data: updateData,
    include: {
      project: { select: { id: true, name: true } },
    },
  });

  await logActivity({
    userId: req.user!.id,
    action: `Updated milestone "${milestone.title}" (${milestone.status})`,
    entityType: 'Milestone',
    entityId: milestone.id,
    projectId: milestone.projectId,
  });

  res.json({ milestone });
};

export const deleteMilestone = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const milestone = await prisma.milestone.findUnique({
    where: { id },
    select: { title: true, projectId: true },
  });

  if (!milestone) {
    res.status(404).json({ message: 'Milestone not found' });
    return;
  }

  await prisma.milestone.delete({
    where: { id },
  });

  await logActivity({
    userId: req.user!.id,
    action: `Deleted milestone "${milestone.title}"`,
    entityType: 'Milestone',
    entityId: id,
    projectId: milestone.projectId,
  });

  res.json({ message: 'Milestone deleted successfully' });
};
