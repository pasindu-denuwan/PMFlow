import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { logActivity } from '../utils/activity';

export const getProjects = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const userRole = req.user?.role;

  let whereClause: any = {};

  if (userRole === 'ADMIN') {
    whereClause = {};
  } else if (userRole === 'PROJECT_MANAGER') {
    whereClause = {
      OR: [
        { managerId: userId },
        { members: { some: { userId } } },
      ],
    };
  } else {
    // Team member
    whereClause = {
      OR: [
        { members: { some: { userId } } },
        { tasks: { some: { assigneeId: userId } } },
      ],
    };
  }

  const projects = await prisma.project.findMany({
    where: whereClause,
    include: {
      manager: {
        select: { id: true, name: true, email: true, avatarUrl: true },
      },
      members: {
        include: {
          user: { select: { id: true, name: true, email: true, avatarUrl: true } },
        },
      },
      _count: {
        select: {
          tasks: true,
          milestones: true,
          risks: true,
          issues: true,
        },
      },
    },
    orderBy: { updatedAt: 'desc' },
  });

  res.json({ projects });
};

export const getProjectById = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      manager: {
        select: { id: true, name: true, email: true, avatarUrl: true, role: true },
      },
      members: {
        include: {
          user: { select: { id: true, name: true, email: true, avatarUrl: true, role: true } },
        },
      },
      tasks: {
        include: {
          assignee: { select: { id: true, name: true, email: true, avatarUrl: true } },
          _count: { select: { comments: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
      milestones: {
        orderBy: { dueDate: 'asc' },
      },
      risks: {
        include: {
          owner: { select: { id: true, name: true, avatarUrl: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
      issues: {
        include: {
          assignee: { select: { id: true, name: true, avatarUrl: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!project) {
    res.status(404).json({ message: 'Project not found' });
    return;
  }

  const activities = await prisma.activity.findMany({
    where: {
      OR: [
        { projectId: id },
        { entityId: id },
      ],
    },
    include: {
      user: { select: { id: true, name: true, avatarUrl: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });

  res.json({ project, activities });
};

export const createProject = async (req: Request, res: Response): Promise<void> => {
  const { name, description, status, priority, startDate, endDate, managerId } = req.body;
  const currentUserId = req.user!.id;
  const effectiveManagerId = managerId || currentUserId;

  const project = await prisma.project.create({
    data: {
      name,
      description,
      status: status || 'PLANNED',
      priority: priority || 'MEDIUM',
      progress: 0,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      managerId: effectiveManagerId,
      members: {
        create: {
          userId: effectiveManagerId,
          role: 'MANAGER',
        },
      },
    },
    include: {
      manager: {
        select: { id: true, name: true, email: true, avatarUrl: true },
      },
    },
  });

  await logActivity({
    userId: currentUserId,
    action: `Created project "${project.name}"`,
    entityType: 'Project',
    entityId: project.id,
    projectId: project.id,
  });

  res.status(201).json({ project });
};

export const updateProject = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { name, description, status, priority, progress, startDate, endDate, managerId } = req.body;

  const updateData: any = {};
  if (name !== undefined) updateData.name = name;
  if (description !== undefined) updateData.description = description;
  if (status !== undefined) updateData.status = status;
  if (priority !== undefined) updateData.priority = priority;
  if (progress !== undefined) updateData.progress = progress;
  if (startDate !== undefined) updateData.startDate = new Date(startDate);
  if (endDate !== undefined) updateData.endDate = new Date(endDate);
  if (managerId !== undefined) updateData.managerId = managerId;

  const project = await prisma.project.update({
    where: { id },
    data: updateData,
    include: {
      manager: {
        select: { id: true, name: true, email: true, avatarUrl: true },
      },
    },
  });

  await logActivity({
    userId: req.user!.id,
    action: `Updated project "${project.name}"`,
    entityType: 'Project',
    entityId: project.id,
    projectId: project.id,
  });

  res.json({ project });
};

export const deleteProject = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const project = await prisma.project.findUnique({
    where: { id },
    select: { name: true },
  });

  if (!project) {
    res.status(404).json({ message: 'Project not found' });
    return;
  }

  await prisma.project.delete({
    where: { id },
  });

  await logActivity({
    userId: req.user!.id,
    action: `Deleted project "${project.name}"`,
    entityType: 'Project',
    entityId: id,
  });

  res.json({ message: 'Project deleted successfully' });
};

export const addProjectMember = async (req: Request, res: Response): Promise<void> => {
  const { id: projectId } = req.params;
  const { userId, role } = req.body;

  const existingMember = await prisma.projectMember.findUnique({
    where: {
      projectId_userId: { projectId, userId },
    },
  });

  if (existingMember) {
    res.status(400).json({ message: 'User is already a member of this project.' });
    return;
  }

  const member = await prisma.projectMember.create({
    data: {
      projectId,
      userId,
      role: role || 'MEMBER',
    },
    include: {
      user: { select: { id: true, name: true, email: true, avatarUrl: true } },
    },
  });

  await logActivity({
    userId: req.user!.id,
    action: `Added ${member.user.name} to project team`,
    entityType: 'Project',
    entityId: projectId,
    projectId,
  });

  res.status(201).json({ member });
};

export const removeProjectMember = async (req: Request, res: Response): Promise<void> => {
  const { id: projectId, userId } = req.params;

  await prisma.projectMember.deleteMany({
    where: {
      projectId,
      userId,
    },
  });

  await logActivity({
    userId: req.user!.id,
    action: `Removed team member from project`,
    entityType: 'Project',
    entityId: projectId,
    projectId,
  });

  res.json({ message: 'Member removed from project' });
};
