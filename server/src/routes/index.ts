import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import projectRoutes from './project.routes';
import taskRoutes from './task.routes';
import milestoneRoutes from './milestone.routes';
import riskRoutes from './risk.routes';
import issueRoutes from './issue.routes';
import dashboardRoutes from './dashboard.routes';
import reportRoutes from './report.routes';

const apiRouter = Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/projects', projectRoutes);
apiRouter.use('/tasks', taskRoutes);
apiRouter.use('/milestones', milestoneRoutes);
apiRouter.use('/risks', riskRoutes);
apiRouter.use('/issues', issueRoutes);
apiRouter.use('/dashboard', dashboardRoutes);
apiRouter.use('/reports', reportRoutes);

export default apiRouter;
