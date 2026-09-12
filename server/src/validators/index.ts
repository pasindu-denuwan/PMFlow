import { z } from 'zod';

export const RegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['ADMIN', 'PROJECT_MANAGER', 'TEAM_MEMBER']).optional(),
});

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const UpdateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  avatarUrl: z.string().url().optional().or(z.literal('')),
  role: z.enum(['ADMIN', 'PROJECT_MANAGER', 'TEAM_MEMBER']).optional(),
});

export const CreateProjectSchema = z.object({
  name: z.string().min(2, 'Project name is required'),
  description: z.string().optional(),
  status: z.enum(['PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED']).default('PLANNED'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('MEDIUM'),
  progress: z.number().min(0).max(100).optional().default(0),
  startDate: z.string().or(z.date()),
  endDate: z.string().or(z.date()),
  managerId: z.string().optional(),
});

export const UpdateProjectSchema = CreateProjectSchema.partial();

export const AddMemberSchema = z.object({
  userId: z.string(),
  role: z.enum(['MANAGER', 'MEMBER', 'VIEWER']).default('MEMBER'),
});

export const CreateTaskSchema = z.object({
  title: z.string().min(2, 'Task title is required'),
  description: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']).default('TODO'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('MEDIUM'),
  dueDate: z.string().or(z.date()).optional().nullable(),
  projectId: z.string(),
  assigneeId: z.string().optional().nullable(),
});

export const UpdateTaskSchema = z.object({
  title: z.string().min(2).optional(),
  description: z.string().optional().nullable(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
  dueDate: z.string().or(z.date()).optional().nullable(),
  assigneeId: z.string().optional().nullable(),
  projectId: z.string().optional(),
});

export const CreateCommentSchema = z.object({
  content: z.string().min(1, 'Comment content cannot be empty'),
});

export const CreateMilestoneSchema = z.object({
  title: z.string().min(2, 'Milestone title is required'),
  description: z.string().optional(),
  dueDate: z.string().or(z.date()),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'MISSED']).default('PENDING'),
  projectId: z.string(),
});

export const UpdateMilestoneSchema = CreateMilestoneSchema.partial();

export const CreateRiskSchema = z.object({
  title: z.string().min(2, 'Risk title is required'),
  description: z.string().optional(),
  probability: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
  impact: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
  status: z.enum(['OPEN', 'MITIGATED', 'CLOSED']).default('OPEN'),
  ownerId: z.string().optional().nullable(),
  projectId: z.string(),
});

export const UpdateRiskSchema = CreateRiskSchema.partial();

export const CreateIssueSchema = z.object({
  title: z.string().min(2, 'Issue title is required'),
  description: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('MEDIUM'),
  status: z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']).default('OPEN'),
  dueDate: z.string().or(z.date()).optional().nullable(),
  assigneeId: z.string().optional().nullable(),
  projectId: z.string(),
});

export const UpdateIssueSchema = CreateIssueSchema.partial();
