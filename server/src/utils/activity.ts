import prisma from './prisma';

interface LogActivityParams {
  userId: string;
  action: string;
  entityType: 'Project' | 'Task' | 'Milestone' | 'Risk' | 'Issue' | 'Comment';
  entityId: string;
  projectId?: string;
}

export const logActivity = async ({
  userId,
  action,
  entityType,
  entityId,
  projectId,
}: LogActivityParams) => {
  try {
    await prisma.activity.create({
      data: {
        userId,
        action,
        entityType,
        entityId,
        projectId,
      },
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
};
