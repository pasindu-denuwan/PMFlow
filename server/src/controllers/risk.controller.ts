import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { logActivity } from '../utils/activity';
import { calculateRiskLevel } from '../services/pm.service';

export const getRisks = async (req: Request, res: Response): Promise<void> => {
  const { projectId } = req.query;

  const whereClause: any = {};
  if (projectId) whereClause.projectId = String(projectId);

  const risks = await prisma.risk.findMany({
    where: whereClause,
    include: {
      owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
      project: { select: { id: true, name: true } },
    },
    orderBy: [{ riskLevel: 'desc' }, { createdAt: 'desc' }],
  });

  res.json({ risks });
};

export const createRisk = async (req: Request, res: Response): Promise<void> => {
  const { title, description, probability, impact, status, ownerId, projectId } = req.body;

  const riskLevel = calculateRiskLevel(probability || 'MEDIUM', impact || 'MEDIUM');

  const risk = await prisma.risk.create({
    data: {
      title,
      description,
      probability: probability || 'MEDIUM',
      impact: impact || 'MEDIUM',
      riskLevel,
      status: status || 'OPEN',
      ownerId: ownerId || null,
      projectId,
    },
    include: {
      owner: { select: { id: true, name: true, avatarUrl: true } },
      project: { select: { id: true, name: true } },
    },
  });

  await logActivity({
    userId: req.user!.id,
    action: `Logged risk "${risk.title}" [Level: ${riskLevel}]`,
    entityType: 'Risk',
    entityId: risk.id,
    projectId,
  });

  res.status(201).json({ risk });
};

export const updateRisk = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { title, description, probability, impact, status, ownerId, projectId } = req.body;

  const existingRisk = await prisma.risk.findUnique({ where: { id } });
  if (!existingRisk) {
    res.status(404).json({ message: 'Risk not found' });
    return;
  }

  const p = probability !== undefined ? probability : existingRisk.probability;
  const i = impact !== undefined ? impact : existingRisk.impact;
  const riskLevel = calculateRiskLevel(p, i);

  const updateData: any = { riskLevel };
  if (title !== undefined) updateData.title = title;
  if (description !== undefined) updateData.description = description;
  if (probability !== undefined) updateData.probability = probability;
  if (impact !== undefined) updateData.impact = impact;
  if (status !== undefined) updateData.status = status;
  if (ownerId !== undefined) updateData.ownerId = ownerId || null;
  if (projectId !== undefined) updateData.projectId = projectId;

  const risk = await prisma.risk.update({
    where: { id },
    data: updateData,
    include: {
      owner: { select: { id: true, name: true, avatarUrl: true } },
      project: { select: { id: true, name: true } },
    },
  });

  await logActivity({
    userId: req.user!.id,
    action: `Updated risk "${risk.title}" (${risk.status})`,
    entityType: 'Risk',
    entityId: risk.id,
    projectId: risk.projectId,
  });

  res.json({ risk });
};

export const deleteRisk = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const risk = await prisma.risk.findUnique({
    where: { id },
    select: { title: true, projectId: true },
  });

  if (!risk) {
    res.status(404).json({ message: 'Risk not found' });
    return;
  }

  await prisma.risk.delete({
    where: { id },
  });

  await logActivity({
    userId: req.user!.id,
    action: `Deleted risk "${risk.title}"`,
    entityType: 'Risk',
    entityId: id,
    projectId: risk.projectId,
  });

  res.json({ message: 'Risk deleted successfully' });
};
