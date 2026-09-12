import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { logActivity } from '../utils/activity';
import { updateProjectProgress } from '../services/pm.service';

export const getTasks = async (req: Request, res: Response): Promise<void> => {
  const { projectId, status, assigneeId, priority } = req.query;

  const whereClause: any = {};
  if (projectId) whereClause.projectId = String(projectId);
  if (status) whereClause.status = String(status);
  if (assigneeId) whereClause.assigneeId = String(assigneeId);
  if (priority) whereClause.priority = String(priority);

  const tasks = await prisma.task.findMany({
    where: whereClause,
    include: {
      assignee: {
        select: { id: true, name: true, email: true, avatarUrl: true, role: true },
      },
      project: {
        select: { id: true, name: true, status: true },
      },
      _count: {
        select: { comments: true },
      },
    },
    orderBy: [{ dueDate: 'asc' }, { createdAt: 'desc' }],
  });

  res.json({ tasks });
};

export const getTaskById = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const task = await prisma.task.findUnique({
    where: { id },
    include: {
      assignee: {
        select: { id: true, name: true, email: true, avatarUrl: true, role: true },
      },
      project: {
        select: { id: true, name: true, status: true, managerId: true },
      },
      comments: {
        include: {
          author: { select: { id: true, name: true, email: true, avatarUrl: true } },
        },
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (!task) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }

  res.json({ task });
};

export const createTask = async (req: Request, res: Response): Promise<void> => {
  const { title, description, status, priority, dueDate, projectId, assigneeId } = req.body;

  const task = await prisma.task.create({
    data: {
      title,
      description,
      status: status || 'TODO',
      priority: priority || 'MEDIUM',
      dueDate: dueDate ? new Date(dueDate) : null,
      projectId,
      assigneeId: assigneeId || null,
    },
    include: {
      assignee: { select: { id: true, name: true, email: true, avatarUrl: true } },
      project: { select: { id: true, name: true } },
    },
  });

  await updateProjectProgress(projectId);

  await logActivity({
    userId: req.user!.id,
    action: `Created task "${task.title}" in ${task.project.name}`,
    entityType: 'Task',
    entityId: task.id,
    projectId,
  });

  res.status(201).json({ task });
};

export const updateTask = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { title, description, status, priority, dueDate, assigneeId, projectId } = req.body;
  const userRole = req.user?.role;

  const existingTask = await prisma.task.findUnique({
    where: { id },
  });

  if (!existingTask) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }

  // If Team Member, they can only update status
  let updateData: any = {};
  if (userRole === 'TEAM_MEMBER') {
    if (status !== undefined) {
      updateData.status = status;
    }
  } else {
    // Admin or PM can edit all fields
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;
    if (priority !== undefined) updateData.priority = priority;
    if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
    if (assigneeId !== undefined) updateData.assigneeId = assigneeId || null;
    if (projectId !== undefined) updateData.projectId = projectId;
  }

  const updatedTask = await prisma.task.update({
    where: { id },
    data: updateData,
    include: {
      assignee: { select: { id: true, name: true, email: true, avatarUrl: true } },
      project: { select: { id: true, name: true } },
    },
  });

  await updateProjectProgress(updatedTask.projectId);

  const actionText =
    status && status !== existingTask.status
      ? `Moved task "${updatedTask.title}" to ${status}`
      : `Updated task "${updatedTask.title}"`;

  await logActivity({
    userId: req.user!.id,
    action: actionText,
    entityType: 'Task',
    entityId: updatedTask.id,
    projectId: updatedTask.projectId,
  });

  res.json({ task: updatedTask });
};

export const deleteTask = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const task = await prisma.task.findUnique({
    where: { id },
    select: { title: true, projectId: true },
  });

  if (!task) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }

  await prisma.task.delete({
    where: { id },
  });

  await updateProjectProgress(task.projectId);

  await logActivity({
    userId: req.user!.id,
    action: `Deleted task "${task.title}"`,
    entityType: 'Task',
    entityId: id,
    projectId: task.projectId,
  });

  res.json({ message: 'Task deleted successfully' });
};

export const addComment = async (req: Request, res: Response): Promise<void> => {
  const { id: taskId } = req.params;
  const { content } = req.body;
  const authorId = req.user!.id;

  const task = await prisma.task.findUnique({
    where: { id: taskId },
    select: { projectId: true, title: true },
  });

  if (!task) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }

  const comment = await prisma.comment.create({
    data: {
      content,
      taskId,
      authorId,
    },
    include: {
      author: { select: { id: true, name: true, email: true, avatarUrl: true } },
    },
  });

  await logActivity({
    userId: authorId,
    action: `Commented on task "${task.title}"`,
    entityType: 'Comment',
    entityId: comment.id,
    projectId: task.projectId,
  });

  res.status(201).json({ comment });
};
