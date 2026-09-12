import { Router } from 'express';
import {
  getMilestones,
  createMilestone,
  updateMilestone,
  deleteMilestone,
} from '../controllers/milestone.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import { CreateMilestoneSchema, UpdateMilestoneSchema } from '../validators';

const router = Router();

router.use(authenticate);

router.get('/', getMilestones);
router.post('/', authorize('ADMIN', 'PROJECT_MANAGER'), validate(CreateMilestoneSchema), createMilestone);
router.put('/:id', authorize('ADMIN', 'PROJECT_MANAGER'), validate(UpdateMilestoneSchema), updateMilestone);
router.delete('/:id', authorize('ADMIN', 'PROJECT_MANAGER'), deleteMilestone);

export default router;
