import prisma from '../utils/prisma';

export const calculateRiskLevel = (probability: string, impact: string): string => {
  const scoreMap: Record<string, number> = {
    LOW: 1,
    MEDIUM: 2,
    HIGH: 3,
  };

  const p = scoreMap[probability.toUpperCase()] || 2;
  const i = scoreMap[impact.toUpperCase()] || 2;
  const total = p * i;

  if (total >= 6) return 'HIGH';
  if (total >= 3) return 'MEDIUM';
  return 'LOW';
};

export const updateProjectProgress = async (projectId: string) => {
  const tasks = await prisma.task.findMany({
    where: { projectId },
    select: { status: true },
  });

  if (tasks.length === 0) return 0;

  const doneTasks = tasks.filter((t) => t.status === 'DONE').length;
  const progress = Math.round((doneTasks / tasks.length) * 100);

  await prisma.project.update({
    where: { id: projectId },
    data: { progress },
  });

  return progress;
};
