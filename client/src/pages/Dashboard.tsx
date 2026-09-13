import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { StatCard } from '../components/ui/StatCard';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { ProjectCard } from '../components/projects/ProjectCard';
import { RecentActivityWidget } from '../components/dashboard/RecentActivityWidget';
import { UpcomingDeadlinesWidget } from '../components/dashboard/UpcomingDeadlinesWidget';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { dashboardApi } from '../api/dashboard';
import { projectsApi } from '../api/projects';
import { tasksApi } from '../api/tasks';
import { usersApi } from '../api/users';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  FolderKanban,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Plus,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme } = useTheme();
  const queryClient = useQueryClient();

  const isDark = theme === 'dark';
  const tooltipBg = isDark ? '#090c15' : '#ffffff';
  const tooltipBorder = isDark ? '#232a3b' : '#e2e8f0';
  const tooltipText = isDark ? '#f8fafc' : '#0f172a';
  const gridStroke = isDark ? '#131722' : '#f1f5f9';

  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  const isAdminOrPM = user?.role === 'ADMIN' || user?.role === 'PROJECT_MANAGER';

  // 1. Fetch Dashboard Summary
  const { data: summary, isLoading: isSummaryLoading } = useQuery({
    queryKey: ['dashboardSummary'],
    queryFn: dashboardApi.getSummary,
    refetchInterval: 30000,
  });

  // 2. Fetch Users for Modal Assignee pickers
  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: usersApi.getAll,
  });

  // 3. Fetch Projects for Task modal
  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: projectsApi.getAll,
  });

  // Mutations
  const createProjectMutation = useMutation({
    mutationFn: projectsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: tasksApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  if (isSummaryLoading || !summary) {
    return (
      <PageContainer title="Project Dashboard" subtitle="Loading metrics...">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-80 col-span-2" />
          <Skeleton className="h-80" />
        </div>
      </PageContainer>
    );
  }

  const { metrics, taskStatusDistribution, recentProjects, upcomingDeadlines, recentActivities } =
    summary;

  const projectBarData = recentProjects.map((p) => ({
    name: p.name.length > 15 ? p.name.substring(0, 15) + '...' : p.name,
    progress: p.progress,
    status: p.status,
  }));

  return (
    <PageContainer
      title={`Welcome back, ${user?.name?.split(' ')[0] || 'User'}`}
      subtitle="Operational overview, task completion metrics, and project health indicators."
      actions={
        isAdminOrPM && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => setIsTaskModalOpen(true)}
            >
              Add Task
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => setIsProjectModalOpen(true)}
            >
              New Project
            </Button>
          </div>
        )
      }
    >
      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Active Projects"
          value={metrics.activeProjects}
          subtitle={`of ${metrics.totalProjects} total projects`}
          icon={<FolderKanban className="w-5 h-5" />}
          colorScheme="brand"
          trend={{ value: `${metrics.completedProjects} delivered`, isPositive: true, label: '' }}
        />

        <StatCard
          title="In-Flight Tasks"
          value={metrics.inProgressTasks + metrics.reviewTasks}
          subtitle={`${metrics.completedTasks} completed • ${metrics.todoTasks} in backlog`}
          icon={<CheckCircle2 className="w-5 h-5" />}
          colorScheme="sky"
          trend={{
            value: `${Math.round((metrics.completedTasks / (metrics.totalTasks || 1)) * 100)}% done`,
            isPositive: true,
            label: 'velocity',
          }}
        />

        <StatCard
          title="Open Risks & Blockers"
          value={metrics.openRisks + metrics.openIssues}
          subtitle={`${metrics.highRisksCount} High Risks • ${metrics.criticalIssuesCount} Blockers`}
          icon={<AlertTriangle className="w-5 h-5" />}
          colorScheme={metrics.highRisksCount > 0 ? 'rose' : 'amber'}
        />

        <StatCard
          title="Overdue Items"
          value={metrics.overdueTasks}
          subtitle={metrics.overdueTasks === 0 ? 'All deadlines on track' : 'Action required'}
          icon={<Flame className="w-5 h-5" />}
          colorScheme={metrics.overdueTasks === 0 ? 'emerald' : 'rose'}
        />
      </div>

      {/* Visual Analytics Row: Task Breakdown + Project Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Task Status Donut Chart */}
        <Card className="flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                Work Item Distribution
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{metrics.totalTasks} total tasks mapped</p>
            </div>
          </div>

          <div className="h-56 mt-2 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={taskStatusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {taskStatusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    border: `1px solid ${tooltipBorder}`,
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: tooltipText,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  }}
                  itemStyle={{ color: tooltipText }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Inner centered text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-slate-900 dark:text-slate-100">{metrics.totalTasks}</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">Tasks</span>
            </div>
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
            {taskStatusDistribution.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-slate-500 dark:text-slate-400 text-[11px] truncate">{item.name}:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200 text-[11px]">{item.value}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Project Progress Completion Chart */}
        <Card className="lg:col-span-2 flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                Project Milestone Completion Velocity
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Current progress % by active project</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/projects')}
              className="text-brand-600 dark:text-brand-400 text-xs gap-1 hover:text-brand-700"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>

          <div className="h-64 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectBarData} margin={{ top: 10, right: 20, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  interval={0}
                />
                <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    border: `1px solid ${tooltipBorder}`,
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: tooltipText,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  }}
                  itemStyle={{ color: tooltipText }}
                  formatter={(val: number) => [`${val}%`, 'Completion Progress']}
                />
                <Bar dataKey="progress" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Active Projects Grid */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
            Active Project Portfolio ({recentProjects.length})
          </h3>
          <button
            onClick={() => navigate('/projects')}
            className="text-xs text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 font-semibold flex items-center gap-1"
          >
            <span>Manage Projects</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>

      {/* Dual Row: Upcoming Deadlines & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UpcomingDeadlinesWidget
          tasks={upcomingDeadlines.tasks}
          milestones={upcomingDeadlines.milestones}
        />
        <RecentActivityWidget activities={recentActivities} />
      </div>

      {/* Modals */}
      <ProjectFormModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        onSubmit={async (data) => {
          await createProjectMutation.mutateAsync(data);
        }}
        users={users}
        isLoading={createProjectMutation.isPending}
      />

      <TaskFormModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSubmit={async (data) => {
          await createTaskMutation.mutateAsync(data);
        }}
        projects={projects}
        users={users}
        isLoading={createTaskMutation.isPending}
      />
    </PageContainer>
  );
};
