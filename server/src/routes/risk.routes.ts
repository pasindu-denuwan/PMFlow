import { Router } from 'express';
import {
  getRisks,
  createRisk,
  updateRisk,
  deleteRisk,
} from '../controllers/risk.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import { CreateRiskSchema, UpdateRiskSchema } from '../validators';

const router = Router();

router.use(authenticate);

router.get('/', getRisks);
router.post('/', authorize('ADMIN', 'PROJECT_MANAGER'), validate(CreateRiskSchema), createRisk);
router.put('/:id', authorize('ADMIN', 'PROJECT_MANAGER'), validate(UpdateRiskSchema), updateRisk);
router.delete('/:id', authorize('ADMIN', 'PROJECT_MANAGER'), deleteRisk);

export default router;
