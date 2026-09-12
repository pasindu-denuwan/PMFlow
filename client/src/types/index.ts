export type Role = 'ADMIN' | 'PROJECT_MANAGER' | 'TEAM_MEMBER';
export type ProjectStatus = 'PLANNED' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
export type MilestoneStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'MISSED';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type RiskStatus = 'OPEN' | 'MITIGATED' | 'CLOSED';
export type IssueStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  createdAt: string;
}

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  role: string;
  joinedAt: string;
  user: User;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  priority: Priority;
  progress: number;
  startDate: string;
  endDate: string;
  managerId: string;
  manager?: User;
  members?: ProjectMember[];
  tasks?: Task[];
  milestones?: Milestone[];
  risks?: Risk[];
  issues?: Issue[];
  _count?: {
    tasks: number;
    milestones: number;
    risks: number;
    issues: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  content: string;
  taskId: string;
  authorId: string;
  author: User;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  dueDate?: string;
  projectId: string;
  project?: {
    id: string;
    name: string;
    status?: ProjectStatus;
  };
  assigneeId?: string;
  assignee?: User;
  comments?: Comment[];
  _count?: {
    comments: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Milestone {
  id: string;
  title: string;
  description?: string;
  dueDate: string;
  status: MilestoneStatus;
  projectId: string;
  project?: {
    id: string;
    name: string;
  };
  createdAt: string;
}

export interface Risk {
  id: string;
  title: string;
  description?: string;
  probability: Priority;
  impact: Priority;
  riskLevel: RiskLevel;
  status: RiskStatus;
  ownerId?: string;
  owner?: User;
  projectId: string;
  project?: {
    id: string;
    name: string;
  };
  createdAt: string;
}

export interface Issue {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  status: IssueStatus;
  dueDate?: string;
  assigneeId?: string;
  assignee?: User;
  projectId: string;
  project?: {
    id: string;
    name: string;
  };
  createdAt: string;
}

export interface Activity {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  projectId?: string;
  userId: string;
  user: User;
  createdAt: string;
}

export interface DashboardSummary {
  metrics: {
    totalProjects: number;
    activeProjects: number;
    completedProjects: number;
    totalTasks: number;
    completedTasks: number;
    inProgressTasks: number;
    reviewTasks: number;
    todoTasks: number;
    overdueTasks: number;
    openRisks: number;
    highRisksCount: number;
    openIssues: number;
    criticalIssuesCount: number;
  };
  taskStatusDistribution: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  recentProjects: Project[];
  upcomingDeadlines: {
    tasks: Task[];
    milestones: Milestone[];
  };
  recentActivities: Activity[];
}
