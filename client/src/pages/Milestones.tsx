import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageContainer } from '../components/layout/PageContainer';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { MilestoneFormModal } from '../components/milestones/MilestoneFormModal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { milestonesApi } from '../api/milestones';
import { projectsApi } from '../api/projects';
import { useAuth } from '../context/AuthContext';
import { formatDate, getStatusBadgeClass, isOverdue } from '../utils/formatters';
import { Flag, Plus, Calendar, Filter, CheckCircle2, AlertCircle, Edit3, Trash2 } from 'lucide-react';
import { Milestone } from '../types';
import { clsx } from 'clsx';

export const Milestones: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [selectedProjectId, setSelectedProjectId] = useState<string>('ALL');
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [milestoneToEdit, setMilestoneToEdit] = useState<Milestone | null>(null);
  const [milestoneToDeleteId, setMilestoneToDeleteId] = useState<string | null>(null);

  const isAdminOrPM = user?.role === 'ADMIN' || user?.role === 'PROJECT_MANAGER';

  // 1. Fetch Milestones
  const { data: milestones = [], isLoading } = useQuery({
    queryKey: ['milestones', selectedProjectId],
    queryFn: () => milestonesApi.getAll(selectedProjectId !== 'ALL' ? selectedProjectId : undefined),
  });

  // 2. Fetch Projects
  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: projectsApi.getAll,
  });

  const createMilestoneMutation = useMutation({
    mutationFn: milestonesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['milestones'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
  });

  const updateMilestoneMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => milestonesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['milestones'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
  });

  const deleteMilestoneMutation = useMutation({
    mutationFn: milestonesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['milestones'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      setMilestoneToDeleteId(null);
    },
  });

  const completedCount = milestones.filter((m) => m.status === 'COMPLETED').length;
  const inProgressCount = milestones.filter((m) => m.status === 'IN_PROGRESS').length;
  const pendingCount = milestones.filter((m) => m.status === 'PENDING').length;

  return (
    <PageContainer
      title="Milestones & Release Gateways"
      subtitle="Track high-stakes deliverables, audit gates, and strategic release milestones."
      actions={
        <div className="flex items-center gap-3">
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
                setMilestoneToEdit(null);
                setIsFormModalOpen(true);
              }}
            >
              Add Milestone
            </Button>
          )}
        </div>
      }
    >
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card className="flex items-center justify-between p-4">
          <div>
            <p className="text-xs uppercase font-bold text-slate-500 dark:text-slate-400">Completed Gateways</p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{completedCount}</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-transparent">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </Card>

        <Card className="flex items-center justify-between p-4">
          <div>
            <p className="text-xs uppercase font-bold text-slate-500 dark:text-slate-400">Active Gateways</p>
            <p className="text-2xl font-bold text-sky-600 dark:text-sky-400 mt-1">{inProgressCount}</p>
          </div>
          <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-100 dark:border-transparent">
            <Flag className="w-6 h-6" />
          </div>
        </Card>

        <Card className="flex items-center justify-between p-4">
          <div>
            <p className="text-xs uppercase font-bold text-slate-500 dark:text-slate-400">Upcoming Backlog</p>
            <p className="text-2xl font-bold text-slate-700 dark:text-slate-300 mt-1">{pendingCount}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-transparent">
            <Calendar className="w-6 h-6" />
          </div>
        </Card>
      </div>

      {/* Milestones List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : milestones.length === 0 ? (
        <EmptyState
          icon={<Flag className="w-8 h-8" />}
          title="No milestones logged"
          description="Define key target dates and verification milestones for your project roadmap."
          actionLabel={isAdminOrPM ? 'Add First Milestone' : undefined}
          onAction={
            isAdminOrPM
              ? () => {
                  setMilestoneToEdit(null);
                  setIsFormModalOpen(true);
                }
              : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {milestones.map((m) => {
            const overdue = isOverdue(m.dueDate, m.status === 'COMPLETED');

            return (
              <div
                key={m.id}
                className="glass-panel p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate-200/80 dark:border-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600 transition-all"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={clsx(
                      'p-2.5 rounded-xl shrink-0 mt-0.5 border',
                      m.status === 'COMPLETED'
                        ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200/80 dark:border-transparent'
                        : 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200/80 dark:border-transparent'
                    )}
                  >
                    <Flag className="w-5 h-5" />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">{m.title}</h3>
                      <span className="text-xs px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                        {m.project?.name}
                      </span>
                    </div>
                    {m.description && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
                        {m.description}
                      </p>
                    )}
                    <div className="flex items-center gap-3 mt-2 text-xs">
                      <span
                        className={clsx(
                          'flex items-center gap-1 font-medium',
                          overdue ? 'text-rose-600 dark:text-rose-400 font-bold' : 'text-slate-500 dark:text-slate-400'
                        )}
                      >
                        {overdue ? (
                          <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                        ) : (
                          <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                        )}
                        Target Date: {formatDate(m.dueDate)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Status Controls */}
                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span className={`text-xs px-3 py-1 rounded-full border font-bold ${getStatusBadgeClass(m.status)}`}>
                    {m.status}
                  </span>

                  {isAdminOrPM && (
                    <div className="flex items-center gap-1.5">
                      <select
                        value={m.status}
                        onChange={(e) =>
                          updateMilestoneMutation.mutate({
                            id: m.id,
                            data: { status: e.target.value },
                          })
                        }
                        className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-700 dark:text-slate-200 shadow-sm focus:outline-none"
                      >
                        <option value="PENDING">Pending</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="MISSED">Missed</option>
                      </select>

                      <button
                        onClick={() => {
                          setMilestoneToEdit(m);
                          setIsFormModalOpen(true);
                        }}
                        className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        title="Edit milestone"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => setMilestoneToDeleteId(m.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        title="Delete milestone"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Milestone Form Modal */}
      <MilestoneFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSubmit={async (data) => {
          if (milestoneToEdit) {
            await updateMilestoneMutation.mutateAsync({ id: milestoneToEdit.id, data });
          } else {
            await createMilestoneMutation.mutateAsync(data);
          }
        }}
        initialData={milestoneToEdit}
        defaultProjectId={selectedProjectId !== 'ALL' ? selectedProjectId : undefined}
        projects={projects}
        isLoading={createMilestoneMutation.isPending || updateMilestoneMutation.isPending}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!milestoneToDeleteId}
        onClose={() => setMilestoneToDeleteId(null)}
        onConfirm={async () => {
          if (milestoneToDeleteId) await deleteMilestoneMutation.mutateAsync(milestoneToDeleteId);
        }}
        title="Delete Milestone?"
        message="Are you sure you want to remove this milestone deliverable?"
        confirmText="Delete Milestone"
        variant="danger"
        isLoading={deleteMilestoneMutation.isPending}
      />
    </PageContainer>
  );
};
