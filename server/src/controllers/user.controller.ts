import { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const getAllUsers = async (req: Request, res: Response): Promise<void> => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatarUrl: true,
      createdAt: true,
      assignedTasks: {
        select: { id: true, status: true },
      },
      memberships: {
        select: { projectId: true },
      },
    },
    orderBy: { name: 'asc' },
  });

  res.json({ users });
};

export const getUserById = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatarUrl: true,
      createdAt: true,
      managedProjects: true,
      assignedTasks: {
        include: { project: { select: { id: true, name: true } } },
      },
      memberships: {
        include: { project: { select: { id: true, name: true, status: true } } },
      },
    },
  });

  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  res.json({ user });
};

export const updateUser = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { name, avatarUrl, role } = req.body;

  // Only admin or the user themselves can update
  if (req.user?.role !== 'ADMIN' && req.user?.id !== id) {
    res.status(403).json({ message: 'Forbidden: Cannot update other user profiles.' });
    return;
  }

  // Only admin can change roles
  const updateData: any = {};
  if (name !== undefined) updateData.name = name;
  if (avatarUrl !== undefined) updateData.avatarUrl = avatarUrl;
  if (role !== undefined && req.user?.role === 'ADMIN') {
    updateData.role = role;
  }

  const updatedUser = await prisma.user.update({
    where: { id },
    data: updateData,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatarUrl: true,
      createdAt: true,
    },
  });

  res.json({ user: updatedUser });
};

export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  await prisma.user.delete({
    where: { id },
  });

  res.json({ message: 'User deleted successfully' });
};
