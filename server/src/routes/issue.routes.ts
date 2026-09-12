import { Router } from 'express';
import {
  getIssues,
  createIssue,
  updateIssue,
  deleteIssue,
} from '../controllers/issue.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import { CreateIssueSchema, UpdateIssueSchema } from '../validators';

const router = Router();

router.use(authenticate);

router.get('/', getIssues);
router.post('/', validate(CreateIssueSchema), createIssue);
router.put('/:id', validate(UpdateIssueSchema), updateIssue);
router.delete('/:id', authorize('ADMIN', 'PROJECT_MANAGER'), deleteIssue);

export default router;
