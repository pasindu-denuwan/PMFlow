import { Router } from 'express';
import {
  getProgressReport,
  getTaskCompletionReport,
  getWorkloadReport,
  getRiskIssueReport,
} from '../controllers/report.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';

const router = Router();

router.use(authenticate);
router.use(authorize('ADMIN', 'PROJECT_MANAGER'));

router.get('/progress', getProgressReport);
router.get('/task-completion', getTaskCompletionReport);
router.get('/team-workload', getWorkloadReport);
router.get('/risks-issues', getRiskIssueReport);

export default router;
