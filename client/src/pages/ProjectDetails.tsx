import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageContainer } from '../components/layout/PageContainer';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Skeleton } from '../components/ui/Skeleton';
import { KanbanBoard } from '../components/tasks/KanbanBoard';
import { TaskDetailModal } from '../components/tasks/TaskDetailModal';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';
import { ProjectMembersModal } from '../components/projects/ProjectMembersModal';
import { MilestoneFormModal } from '../components/milestones/MilestoneFormModal';
import { RiskFormModal } from '../components/risks-issues/RiskFormModal';
import { IssueFormModal } from '../components/risks-issues/IssueFormModal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { projectsApi } from '../api/projects';
import { tasksApi } from '../api/tasks';
import { milestonesApi } from '../api/milestones';
import { risksApi } from '../api/risks';
import { issuesApi } from '../api/issues';
import { usersApi } from '../api/users';
import { useAuth } from '../context/AuthContext';
import {
  formatDate,
  formatRelativeTime,
  getPriorityBadgeClass,
  getStatusBadgeClass,
  getRiskLevelBadgeClass,
} from '../utils/formatters';
import {
  FolderKanban,
  CheckSquare,
  Users,
  Flag,
  AlertTriangle,
  Activity,
  Edit3,
  Trash2,
  UserPlus,
  Plus,
  Calendar,
  UserCheck,
} from 'lucide-react';
import { Task, TaskStatus } from '../types';

type ProjectTab = 'overview' | 'tasks' | 'team' | 'milestones' | 'risks' | 'issues' | 'activity';

export const ProjectDetails: React.FC = () => {
  const { id: projectId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<ProjectTab>('overview');

  // Modals state
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isTaskDetailModalOpen, setIsTaskDetailModalOpen] = useState(false);
  const [isTaskFormModalOpen, setIsTaskFormModalOpen] = useState(false);
  const [taskFormInitialData, setTaskFormInitialData] = useState<Task | null>(null);
  const [taskDefaultStatus, setTaskDefaultStatus] = useState<TaskStatus>('TODO');

  const [isProjectEditModalOpen, setIsProjectEditModalOpen] = useState(false);
  const [isMembersModalOpen, setIsMembersModalOpen] = useState(false);
  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false);
  const [isRiskModalOpen, setIsRiskModalOpen] = useState(false);
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const isAdminOrPM = user?.role === 'ADMIN' || user?.role === 'PROJECT_MANAGER';

  // 1. Fetch Project Details
  const { data, isLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => projectsApi.getById(projectId!),
    enabled: !!projectId,
  });

  // 2. Fetch Users
  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: usersApi.getAll,
  });

  // Project Mutations
  const updateProjectMutation = useMutation({
    mutationFn: (updateData: any) => projectsApi.update(projectId!, updateData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  const deleteProjectMutation = useMutation({
    mutationFn: () => projectsApi.delete(projectId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      navigate('/projects');
    },
  });

  // Task Mutations
  const createTaskMutation = useMutation({
    mutationFn: tasksApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => tasksApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: tasksApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const addCommentMutation = useMutation({
    mutationFn: ({ taskId, content }: { taskId: string; content: string }) =>
      tasksApi.addComment(taskId, content),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      if (selectedTask) {
        const updated = await tasksApi.getById(selectedTask.id);
        setSelectedTask(updated);
      }
    },
  });

  // Milestone Mutations
  const createMilestoneMutation = useMutation({
    mutationFn: milestonesApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project', projectId] }),
  });

  const updateMilestoneMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => milestonesApi.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project', projectId] }),
  });

  // Risk Mutations
  const createRiskMutation = useMutation({
    mutationFn: risksApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project', projectId] }),
  });

  const updateRiskMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => risksApi.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project', projectId] }),
  });

  // Issue Mutations
  const createIssueMutation = useMutation({
    mutationFn: issuesApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project', projectId] }),
  });

  const updateIssueMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => issuesApi.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project', projectId] }),
  });

  if (isLoading || !data) {
    return (
      <PageContainer title="Project Details" subtitle="Loading project assets...">
        <Skeleton className="h-64 mb-6" />
        <Skeleton className="h-96" />
      </PageContainer>
    );
  }

  const { project, activities } = data;

  const tabs: { id: ProjectTab; label: string; icon: any; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: FolderKanban },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare, count: project.tasks?.length },
    { id: 'team', label: 'Team', icon: Users, count: project.members?.length },
    { id: 'milestones', label: 'Milestones', icon: Flag, count: project.milestones?.length },
    { id: 'risks', label: 'Risks', icon: AlertTriangle, count: project.risks?.length },
    { id: 'issues', label: 'Issues', icon: AlertTriangle, count: project.issues?.length },
    { id: 'activity', label: 'Activity', icon: Activity, count: activities?.length },
  ];

  return (
    <PageContainer
      title={project.name}
      subtitle={project.description || 'Project initiative hub and deliverable tracker.'}
      actions={
        isAdminOrPM && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={<UserPlus className="w-4 h-4" />}
              onClick={() => setIsMembersModalOpen(true)}
            >
              Team ({project.members?.length || 0})
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<Edit3 className="w-4 h-4" />}
              onClick={() => setIsProjectEditModalOpen(true)}
            >
              Edit
            </Button>
            <Button
              variant="danger"
              size="sm"
              icon={<Trash2 className="w-4 h-4" />}
              onClick={() => setIsDeleteDialogOpen(true)}
            >
              Delete
            </Button>
          </div>
        )
      }
    >
      {/* Project Status Summary Banner */}
      <div className="glass-panel p-4 rounded-xl flex flex-wrap items-center justify-between gap-4 border border-slate-200/80 dark:border-slate-700/60 mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <Badge className={getStatusBadgeClass(project.status)}>
            {project.status.replace('_', ' ')}
          </Badge>
          <Badge className={getPriorityBadgeClass(project.priority)}>
            {project.priority} Priority
          </Badge>
          <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
            <UserCheck className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
            <span className="text-slate-500 dark:text-slate-400">PM:</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">{project.manager?.name}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
            <Calendar className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            <span className="text-slate-500 dark:text-slate-400">Timeline:</span>
            <span>
              {formatDate(project.startDate)} – {formatDate(project.endDate)}
            </span>
          </div>
        </div>

        <div className="w-48">
          <ProgressBar value={project.progress} showLabel size="sm" />
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 pb-px mb-6 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
                isActive
                  ? 'border-brand-600 text-brand-700 bg-brand-50/60 dark:border-brand-500 dark:text-brand-300 dark:bg-brand-500/10'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive
                      ? 'bg-brand-600 text-white dark:bg-brand-500/30 dark:text-white'
                      : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Scope & Objectives
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {project.description || 'No detailed scope description provided.'}
              </p>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <p className="text-xl font-bold text-sky-600 dark:text-sky-400">{project.tasks?.length || 0}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-0.5">Tasks</p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <p className="text-xl font-bold text-amber-600 dark:text-amber-400">{project.milestones?.length || 0}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-0.5">
                    Milestones
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <p className="text-xl font-bold text-rose-600 dark:text-rose-400">{project.risks?.length || 0}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-0.5">Risks</p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{project.members?.length || 0}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-0.5">
                    Members
                  </p>
                </div>
              </div>
            </Card>

            <Card className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Project Leadership
              </h3>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/50">
                <img
                  src={
                    project.manager?.avatarUrl ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${project.manager?.name}`
                  }
                  alt={project.manager?.name}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-brand-500/40"
                />
                <div>
                  <p className="font-bold text-sm text-slate-900 dark:text-slate-100">{project.manager?.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{project.manager?.email}</p>
                  <span className="text-[10px] font-semibold text-brand-600 dark:text-brand-400 uppercase tracking-wider">
                    Project Manager
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Assigned Team ({project.members?.length || 0})
                </h4>
                <div className="flex flex-wrap gap-2">
                  {project.members?.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 text-xs"
                      title={`${m.user.name} (${m.role})`}
                    >
                      <img
                        src={
                          m.user.avatarUrl ||
                          `https://api.dicebear.com/7.x/avataaars/svg?seed=${m.user.name}`
                        }
                        alt={m.user.name}
                        className="w-4 h-4 rounded-full"
                      />
                      <span className="text-slate-700 dark:text-slate-300 text-[11px] font-medium">{m.user.name.split(' ')[0]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Tab 2: Tasks (Kanban) */}
      {activeTab === 'tasks' && (
        <KanbanBoard
          tasks={project.tasks || []}
          onTaskClick={(t) => {
            setSelectedTask(t);
            setIsTaskDetailModalOpen(true);
          }}
          onStatusChange={async (taskId, newStatus) => {
            await updateTaskMutation.mutateAsync({ id: taskId, data: { status: newStatus } });
          }}
          onAddTask={(colStatus) => {
            setTaskFormInitialData(null);
            setTaskDefaultStatus(colStatus || 'TODO');
            setIsTaskFormModalOpen(true);
          }}
          canCreateTask={isAdminOrPM}
        />
      )}

      {/* Tab 3: Team */}
      {activeTab === 'team' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Project Contributors & Roles
            </h3>
            {isAdminOrPM && (
              <Button
                variant="primary"
                size="sm"
                icon={<UserPlus className="w-4 h-4" />}
                onClick={() => setIsMembersModalOpen(true)}
              >
                Manage Members
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {project.members?.map((m) => (
              <Card key={m.id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <img
                    src={
                      m.user.avatarUrl ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${m.user.name}`
                    }
                    alt={m.user.name}
                    className="w-10 h-10 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                  />
                  <div>
                    <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">{m.user.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{m.user.email}</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-brand-700 border border-slate-200 dark:bg-slate-800 dark:text-brand-300 dark:border-slate-700">
                  {m.role}
                </span>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Milestones */}
      {activeTab === 'milestones' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Project Milestones & Deliverables
            </h3>
            {isAdminOrPM && (
              <Button
                variant="primary"
                size="sm"
                icon={<Plus className="w-4 h-4" />}
                onClick={() => setIsMilestoneModalOpen(true)}
              >
                Add Milestone
              </Button>
            )}
          </div>

          <div className="space-y-3">
            {project.milestones && project.milestones.length > 0 ? (
              project.milestones.map((m) => (
                <div
                  key={m.id}
                  className="glass-panel p-4 rounded-xl flex items-center justify-between gap-4 border border-slate-200 dark:border-slate-700/60"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-amber-50 text-amber-600 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 mt-0.5">
                      <Flag className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100">{m.title}</h4>
                      {m.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{m.description}</p>
                      )}
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Target: {formatDate(m.dueDate)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2.5 py-1 rounded-full border font-semibold ${getStatusBadgeClass(m.status)}`}>
                      {m.status}
                    </span>
                    {isAdminOrPM && (
                      <select
                        value={m.status}
                        onChange={(e) =>
                          updateMilestoneMutation.mutate({ id: m.id, data: { status: e.target.value } })
                        }
                        className="bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-200 focus:outline-none cursor-pointer"
                      >
                        <option value="PENDING">Pending</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="MISSED">Missed</option>
                      </select>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-10">No milestones registered yet.</p>
            )}
          </div>
        </div>
      )}

      {/* Tab 5: Risks */}
      {activeTab === 'risks' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Risk Register
            </h3>
            {isAdminOrPM && (
              <Button
                variant="primary"
                size="sm"
                icon={<Plus className="w-4 h-4" />}
                onClick={() => setIsRiskModalOpen(true)}
              >
                Log Risk
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {project.risks && project.risks.length > 0 ? (
              project.risks.map((r) => (
                <Card key={r.id} className="p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${getRiskLevelBadgeClass(r.riskLevel)}`}>
                        {r.riskLevel} Risk Level
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase">
                        {r.status}
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">{r.title}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {r.description || 'No mitigation notes.'}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <div>
                      <span>
                        Prob: <strong className="text-slate-800 dark:text-slate-200">{r.probability}</strong> • Imp:{' '}
                        <strong className="text-slate-800 dark:text-slate-200">{r.impact}</strong>
                      </span>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        Owner: {r.owner?.name || 'Unassigned'}
                      </p>
                    </div>

                    {isAdminOrPM && (
                      <select
                        value={r.status}
                        onChange={(e) =>
                          updateRiskMutation.mutate({ id: r.id, data: { status: e.target.value } })
                        }
                        className="bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-200 focus:outline-none cursor-pointer"
                      >
                        <option value="OPEN">Open</option>
                        <option value="MITIGATED">Mitigated</option>
                        <option value="CLOSED">Closed</option>
                      </select>
                    )}
                  </div>
                </Card>
              ))
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-10 col-span-2">
                No risks registered for this project.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Tab 6: Issues */}
      {activeTab === 'issues' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Issue & Blocker Tracker
            </h3>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => setIsIssueModalOpen(true)}
            >
              Report Issue
            </Button>
          </div>

          <div className="space-y-3">
            {project.issues && project.issues.length > 0 ? (
              project.issues.map((i) => (
                <div
                  key={i.id}
                  className="glass-panel p-4 rounded-xl flex items-center justify-between gap-4 border border-slate-200 dark:border-slate-700/60"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${getPriorityBadgeClass(i.priority)}`}>
                        {i.priority}
                      </span>
                      <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100">{i.title}</h4>
                    </div>
                    {i.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{i.description}</p>
                    )}
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      Assigned: {i.assignee?.name || 'Unassigned'} • Due: {formatDate(i.dueDate)}
                    </p>
                  </div>

                  <select
                    value={i.status}
                    onChange={(e) =>
                      updateIssueMutation.mutate({ id: i.id, data: { status: e.target.value } })
                    }
                    className="bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-200 focus:outline-none cursor-pointer"
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-10">No open issues reported.</p>
            )}
          </div>
        </div>
      )}

      {/* Tab 7: Activity */}
      {activeTab === 'activity' && (
        <div className="space-y-3">
          {activities && activities.length > 0 ? (
            activities.map((act) => (
              <div
                key={act.id}
                className="glass-panel p-3.5 rounded-xl flex items-start gap-3 text-xs border border-slate-200 dark:border-slate-800"
              >
                <img
                  src={
                    act.user?.avatarUrl ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${act.user?.name}`
                  }
                  alt={act.user?.name}
                  className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700 shrink-0"
                />
                <div className="flex-1">
                  <p className="text-slate-700 dark:text-slate-200">
                    <strong className="text-slate-900 dark:text-slate-100">{act.user?.name}</strong> {act.action}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-1">
                    {formatRelativeTime(act.createdAt)}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-10">No activity logged.</p>
          )}
        </div>
      )}

      {/* Modals */}
      <TaskDetailModal
        isOpen={isTaskDetailModalOpen}
        onClose={() => setIsTaskDetailModalOpen(false)}
        task={selectedTask}
        onStatusChange={async (tId, s) => {
          await updateTaskMutation.mutateAsync({ id: tId, data: { status: s } });
          if (selectedTask) setSelectedTask({ ...selectedTask, status: s });
        }}
        onAddComment={async (tId, c) => {
          await addCommentMutation.mutateAsync({ taskId: tId, content: c });
        }}
        onEdit={(t) => {
          setTaskFormInitialData(t);
          setIsTaskFormModalOpen(true);
        }}
        onDelete={(tId) => deleteTaskMutation.mutate(tId)}
        users={users}
      />

      <TaskFormModal
        isOpen={isTaskFormModalOpen}
        onClose={() => setIsTaskFormModalOpen(false)}
        onSubmit={async (data) => {
          if (taskFormInitialData) {
            await updateTaskMutation.mutateAsync({ id: taskFormInitialData.id, data });
          } else {
            await createTaskMutation.mutateAsync(data);
          }
        }}
        initialData={taskFormInitialData}
        defaultStatus={taskDefaultStatus}
        defaultProjectId={project.id}
        projects={[project]}
        users={users}
        isLoading={createTaskMutation.isPending || updateTaskMutation.isPending}
      />

      <ProjectFormModal
        isOpen={isProjectEditModalOpen}
        onClose={() => setIsProjectEditModalOpen(false)}
        onSubmit={async (data) => {
          await updateProjectMutation.mutateAsync(data);
        }}
        initialData={project}
        users={users}
        isLoading={updateProjectMutation.isPending}
      />

      <ProjectMembersModal
        isOpen={isMembersModalOpen}
        onClose={() => setIsMembersModalOpen(false)}
        project={project}
        allUsers={users}
        onAddMember={async (uId, r) => {
          await projectsApi.addMember(project.id, uId, r);
          queryClient.invalidateQueries({ queryKey: ['project', projectId] });
        }}
        onRemoveMember={async (uId) => {
          await projectsApi.removeMember(project.id, uId);
          queryClient.invalidateQueries({ queryKey: ['project', projectId] });
        }}
      />

      <MilestoneFormModal
        isOpen={isMilestoneModalOpen}
        onClose={() => setIsMilestoneModalOpen(false)}
        onSubmit={async (data) => {
          await createMilestoneMutation.mutateAsync(data);
        }}
        defaultProjectId={project.id}
        projects={[project]}
        isLoading={createMilestoneMutation.isPending}
      />

      <RiskFormModal
        isOpen={isRiskModalOpen}
        onClose={() => setIsRiskModalOpen(false)}
        onSubmit={async (data) => {
          await createRiskMutation.mutateAsync(data);
        }}
        defaultProjectId={project.id}
        projects={[project]}
        users={users}
        isLoading={createRiskMutation.isPending}
      />

      <IssueFormModal
        isOpen={isIssueModalOpen}
        onClose={() => setIsIssueModalOpen(false)}
        onSubmit={async (data) => {
          await createIssueMutation.mutateAsync(data);
        }}
        defaultProjectId={project.id}
        projects={[project]}
        users={users}
        isLoading={createIssueMutation.isPending}
      />

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={async () => {
          await deleteProjectMutation.mutateAsync();
        }}
        title="Delete Project?"
        message={`Are you sure you want to permanently delete "${project.name}" and all associated tasks, milestones, and risks? This action cannot be undone.`}
        confirmText="Delete Project"
        variant="danger"
        isLoading={deleteProjectMutation.isPending}
      />
    </PageContainer>
  );
};
