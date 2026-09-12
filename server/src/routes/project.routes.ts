import { Router } from 'express';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  addProjectMember,
  removeProjectMember,
} from '../controllers/project.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import { CreateProjectSchema, UpdateProjectSchema, AddMemberSchema } from '../validators';

const router = Router();

router.use(authenticate);

router.get('/', getProjects);
router.get('/:id', getProjectById);
router.post('/', authorize('ADMIN', 'PROJECT_MANAGER'), validate(CreateProjectSchema), createProject);
router.put('/:id', authorize('ADMIN', 'PROJECT_MANAGER'), validate(UpdateProjectSchema), updateProject);
router.delete('/:id', authorize('ADMIN', 'PROJECT_MANAGER'), deleteProject);

router.post('/:id/members', authorize('ADMIN', 'PROJECT_MANAGER'), validate(AddMemberSchema), addProjectMember);
router.delete('/:id/members/:userId', authorize('ADMIN', 'PROJECT_MANAGER'), removeProjectMember);

export default router;
