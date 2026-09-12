import { Router } from 'express';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  addComment,
} from '../controllers/task.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import { CreateTaskSchema, UpdateTaskSchema, CreateCommentSchema } from '../validators';

const router = Router();

router.use(authenticate);

router.get('/', getTasks);
router.get('/:id', getTaskById);
router.post('/', authorize('ADMIN', 'PROJECT_MANAGER'), validate(CreateTaskSchema), createTask);
router.put('/:id', validate(UpdateTaskSchema), updateTask);
router.delete('/:id', authorize('ADMIN', 'PROJECT_MANAGER'), deleteTask);
router.post('/:id/comments', validate(CreateCommentSchema), addComment);

export default router;
