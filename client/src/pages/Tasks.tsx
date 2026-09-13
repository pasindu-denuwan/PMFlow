import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageContainer } from '../components/layout/PageContainer';
import { KanbanBoard } from '../components/tasks/KanbanBoard';
import { TaskDetailModal } from '../components/tasks/TaskDetailModal';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { tasksApi } from '../api/tasks';
import { projectsApi } from '../api/projects';
import { usersApi } from '../api/users';
import { useAuth } from '../context/AuthContext';
import { Plus, Filter } from 'lucide-react';
import { Task, TaskStatus } from '../types';

export const Tasks: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [selectedProjectId, setSelectedProjectId] = useState<string>('ALL');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [taskFormInitialData, setTaskFormInitialData] = useState<Task | null>(null);
  const [defaultTaskStatus, setDefaultTaskStatus] = useState<TaskStatus>('TODO');
  const [taskToDeleteId, setTaskToDeleteId] = useState<string | null>(null);

  const isAdminOrPM = user?.role === 'ADMIN' || user?.role === 'PROJECT_MANAGER';

  // 1. Fetch Tasks
  const { data: tasks = [], isLoading: isTasksLoading } = useQuery({
    queryKey: ['tasks', selectedProjectId],
    queryFn: () => tasksApi.getAll(selectedProjectId !== 'ALL' ? { projectId: selectedProjectId } : undefined),
  });

  // 2. Fetch Projects
  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: projectsApi.getAll,
  });

  // 3. Fetch Users
  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: usersApi.getAll,
  });

  // Mutations
  const createTaskMutation = useMutation({
    mutationFn: tasksApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => tasksApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: tasksApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      setTaskToDeleteId(null);
    },
  });

  const addCommentMutation = useMutation({
    mutationFn: ({ taskId, content }: { taskId: string; content: string }) =>
      tasksApi.addComment(taskId, content),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['tasks'] });
      if (selectedTask) {
        const updated = await tasksApi.getById(selectedTask.id);
        setSelectedTask(updated);
      }
    },
  });

  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    await updateTaskMutation.mutateAsync({ id: taskId, data: { status: newStatus } });
  };

  return (
    <PageContainer
      title="Work Items & Kanban Board"
      subtitle="Sprint workflow tracker with real-time status transitions and assignment routing."
      actions={
        <div className="flex items-center gap-3">
          {/* Project Filter */}
          <div className="flex items-center gap-1.5 glass-panel px-3 py-1.5 rounded-lg text-xs text-slate-700 dark:text-slate-300">
            <Filter className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="bg-transparent text-slate-800 dark:text-slate-200 focus:outline-none font-medium cursor-pointer"
            >
              <option value="ALL" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                All Projects ({projects.length})
              </option>
              {projects.map((p) => (
                <option key={p.id} value={p.id} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {isAdminOrPM && (
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => {
                setTaskFormInitialData(null);
                setDefaultTaskStatus('TODO');
                setIsFormModalOpen(true);
              }}
            >
              New Task
            </Button>
          )}
        </div>
      }
    >
      {isTasksLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
      ) : (
        <KanbanBoard
          tasks={tasks}
          onTaskClick={(t) => {
            setSelectedTask(t);
            setIsDetailModalOpen(true);
          }}
          onStatusChange={handleStatusChange}
          onAddTask={(status) => {
            setTaskFormInitialData(null);
            setDefaultTaskStatus(status || 'TODO');
            setIsFormModalOpen(true);
          }}
          canCreateTask={isAdminOrPM}
        />
      )}

      {/* Task Detail Modal */}
      <TaskDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        task={selectedTask}
        onStatusChange={async (tId, s) => {
          await handleStatusChange(tId, s);
          if (selectedTask) setSelectedTask({ ...selectedTask, status: s });
        }}
        onAddComment={async (tId, c) => {
          await addCommentMutation.mutateAsync({ taskId: tId, content: c });
        }}
        onEdit={(t) => {
          setTaskFormInitialData(t);
          setIsFormModalOpen(true);
        }}
        onDelete={(tId) => setTaskToDeleteId(tId)}
        users={users}
      />

      {/* Task Create / Edit Modal */}
      <TaskFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSubmit={async (data) => {
          if (taskFormInitialData) {
            await updateTaskMutation.mutateAsync({ id: taskFormInitialData.id, data });
          } else {
            await createTaskMutation.mutateAsync(data);
          }
        }}
        initialData={taskFormInitialData}
        defaultStatus={defaultTaskStatus}
        defaultProjectId={selectedProjectId !== 'ALL' ? selectedProjectId : undefined}
        projects={projects}
        users={users}
        isLoading={createTaskMutation.isPending || updateTaskMutation.isPending}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!taskToDeleteId}
        onClose={() => setTaskToDeleteId(null)}
        onConfirm={async () => {
          if (taskToDeleteId) await deleteTaskMutation.mutateAsync(taskToDeleteId);
        }}
        title="Delete Task?"
        message="Are you sure you want to permanently remove this work item and its discussion history?"
        confirmText="Delete Task"
        variant="danger"
        isLoading={deleteTaskMutation.isPending}
      />
    </PageContainer>
  );
};
