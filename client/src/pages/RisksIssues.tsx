import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageContainer } from '../components/layout/PageContainer';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { RiskMatrix } from '../components/risks-issues/RiskMatrix';
import { RiskFormModal } from '../components/risks-issues/RiskFormModal';
import { IssueFormModal } from '../components/risks-issues/IssueFormModal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { risksApi } from '../api/risks';
import { issuesApi } from '../api/issues';
import { projectsApi } from '../api/projects';
import { usersApi } from '../api/users';
import { useAuth } from '../context/AuthContext';
import { formatDate, getPriorityBadgeClass, getRiskLevelBadgeClass } from '../utils/formatters';
import {
  Plus,
  ShieldAlert,
  Bug,
  Filter,
  Trash2,
  Edit3,
} from 'lucide-react';
import { Risk, Issue } from '../types';

export const RisksIssues: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [selectedProjectId, setSelectedProjectId] = useState<string>('ALL');
  const [activeSubTab, setActiveSubTab] = useState<'risks' | 'issues'>('risks');

  // Modals
  const [isRiskModalOpen, setIsRiskModalOpen] = useState(false);
  const [riskToEdit, setRiskToEdit] = useState<Risk | null>(null);
  const [riskToDeleteId, setRiskToDeleteId] = useState<string | null>(null);

  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [issueToEdit, setIssueToEdit] = useState<Issue | null>(null);
  const [issueToDeleteId, setIssueToDeleteId] = useState<string | null>(null);

  const isAdminOrPM = user?.role === 'ADMIN' || user?.role === 'PROJECT_MANAGER';

  // 1. Fetch Risks
  const { data: risks = [], isLoading: isRisksLoading } = useQuery({
    queryKey: ['risks', selectedProjectId],
    queryFn: () => risksApi.getAll(selectedProjectId !== 'ALL' ? selectedProjectId : undefined),
  });

  // 2. Fetch Issues
  const { data: issues = [], isLoading: isIssuesLoading } = useQuery({
    queryKey: ['issues', selectedProjectId],
    queryFn: () => issuesApi.getAll(selectedProjectId !== 'ALL' ? selectedProjectId : undefined),
  });

  // 3. Fetch Projects & Users
  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: projectsApi.getAll,
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: usersApi.getAll,
  });

  // Risk Mutations
  const createRiskMutation = useMutation({
    mutationFn: risksApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['risks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
  });

  const updateRiskMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => risksApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['risks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
  });

  const deleteRiskMutation = useMutation({
    mutationFn: risksApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['risks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      setRiskToDeleteId(null);
    },
  });

  // Issue Mutations
  const createIssueMutation = useMutation({
    mutationFn: issuesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
  });

  const updateIssueMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => issuesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
  });

  const deleteIssueMutation = useMutation({
    mutationFn: issuesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      setIssueToDeleteId(null);
    },
  });

  return (
    <PageContainer
      title="Risk Register & Issue Management"
      subtitle="Proactive risk assessment, 3×3 probability-impact scoring, and blocker resolution."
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

          {activeSubTab === 'risks' && isAdminOrPM ? (
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => {
                setRiskToEdit(null);
                setIsRiskModalOpen(true);
              }}
            >
              Log Risk
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => {
                setIssueToEdit(null);
                setIsIssueModalOpen(true);
              }}
            >
              Report Issue
            </Button>
          )}
        </div>
      }
    >
      {/* 3x3 Risk Matrix Heatmap Display */}
      <div className="mb-6">
        <RiskMatrix
          risks={risks}
          onRiskSelect={(r) => {
            setRiskToEdit(r);
            setIsRiskModalOpen(true);
          }}
        />
      </div>

      {/* Sub Tabs: Risks vs Issues */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 mb-4">
        <button
          onClick={() => setActiveSubTab('risks')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeSubTab === 'risks'
              ? 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/40'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/40'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Risk Register ({risks.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('issues')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeSubTab === 'issues'
              ? 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/40'
          }`}
        >
          <Bug className="w-4 h-4" />
          <span>Active Issues ({issues.length})</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeSubTab === 'risks' ? (
        <div className="space-y-3">
          {isRisksLoading ? (
            <Skeleton className="h-48" />
          ) : risks.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">No risks recorded.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {risks.map((risk) => (
                <Card key={risk.id} className="p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className={`text-xs px-2.5 py-0.5 rounded-full border font-bold ${getRiskLevelBadgeClass(risk.riskLevel)}`}>
                        {risk.riskLevel} Risk Level
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-transparent">
                        {risk.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">{risk.title}</h4>
                      <span className="text-[10px] text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 border border-slate-200/60 dark:border-transparent px-1.5 py-0.5 rounded">
                        {risk.project?.name}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      {risk.description || 'No mitigation notes logged.'}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <div>
                      <span>
                        Probability: <strong className="text-slate-800 dark:text-slate-200">{risk.probability}</strong> •
                        Impact: <strong className="text-slate-800 dark:text-slate-200">{risk.impact}</strong>
                      </span>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                        Owner: {risk.owner?.name || 'Unassigned'}
                      </p>
                    </div>

                    {isAdminOrPM && (
                      <div className="flex items-center gap-1">
                        <select
                          value={risk.status}
                          onChange={(e) =>
                            updateRiskMutation.mutate({
                              id: risk.id,
                              data: { status: e.target.value },
                            })
                          }
                          className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded px-1.5 py-1 text-[11px] text-slate-700 dark:text-slate-200 shadow-sm focus:outline-none"
                        >
                          <option value="OPEN">Open</option>
                          <option value="MITIGATED">Mitigated</option>
                          <option value="CLOSED">Closed</option>
                        </select>

                        <button
                          onClick={() => {
                            setRiskToEdit(risk);
                            setIsRiskModalOpen(true);
                          }}
                          className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => setRiskToDeleteId(risk.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Issues List */
        <div className="space-y-3">
          {isIssuesLoading ? (
            <Skeleton className="h-48" />
          ) : issues.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">No open issues reported.</p>
          ) : (
            <div className="space-y-3">
              {issues.map((issue) => (
                <div
                  key={issue.id}
                  className="glass-panel p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate-200/80 dark:border-slate-700/60"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${getPriorityBadgeClass(issue.priority)}`}>
                        {issue.priority}
                      </span>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">{issue.title}</h4>
                      <span className="text-xs px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                        {issue.project?.name}
                      </span>
                    </div>

                    {issue.description && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 max-w-2xl mt-1 leading-relaxed">
                        {issue.description}
                      </p>
                    )}

                    <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Assignee: {issue.assignee?.name || 'Unassigned'}</span>
                      {issue.dueDate && <span>Resolution Target: {formatDate(issue.dueDate)}</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={issue.status}
                      onChange={(e) =>
                        updateIssueMutation.mutate({
                          id: issue.id,
                          data: { status: e.target.value },
                        })
                      }
                      className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-700 dark:text-slate-200 shadow-sm focus:outline-none"
                    >
                      <option value="OPEN">Open</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="RESOLVED">Resolved</option>
                      <option value="CLOSED">Closed</option>
                    </select>

                    <button
                      onClick={() => {
                        setIssueToEdit(issue);
                        setIsIssueModalOpen(true);
                      }}
                      className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    {isAdminOrPM && (
                      <button
                        onClick={() => setIssueToDeleteId(issue.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <RiskFormModal
        isOpen={isRiskModalOpen}
        onClose={() => setIsRiskModalOpen(false)}
        onSubmit={async (data) => {
          if (riskToEdit) {
            await updateRiskMutation.mutateAsync({ id: riskToEdit.id, data });
          } else {
            await createRiskMutation.mutateAsync(data);
          }
        }}
        initialData={riskToEdit}
        defaultProjectId={selectedProjectId !== 'ALL' ? selectedProjectId : undefined}
        projects={projects}
        users={users}
        isLoading={createRiskMutation.isPending || updateRiskMutation.isPending}
      />

      <IssueFormModal
        isOpen={isIssueModalOpen}
        onClose={() => setIsIssueModalOpen(false)}
        onSubmit={async (data) => {
          if (issueToEdit) {
            await updateIssueMutation.mutateAsync({ id: issueToEdit.id, data });
          } else {
            await createIssueMutation.mutateAsync(data);
          }
        }}
        initialData={issueToEdit}
        defaultProjectId={selectedProjectId !== 'ALL' ? selectedProjectId : undefined}
        projects={projects}
        users={users}
        isLoading={createIssueMutation.isPending || updateIssueMutation.isPending}
      />

      <ConfirmDialog
        isOpen={!!riskToDeleteId}
        onClose={() => setRiskToDeleteId(null)}
        onConfirm={async () => {
          if (riskToDeleteId) await deleteRiskMutation.mutateAsync(riskToDeleteId);
        }}
        title="Delete Risk?"
        message="Remove this risk from the risk register?"
        confirmText="Delete"
        variant="danger"
        isLoading={deleteRiskMutation.isPending}
      />

      <ConfirmDialog
        isOpen={!!issueToDeleteId}
        onClose={() => setIssueToDeleteId(null)}
        onConfirm={async () => {
          if (issueToDeleteId) await deleteIssueMutation.mutateAsync(issueToDeleteId);
        }}
        title="Delete Issue?"
        message="Remove this issue record?"
        confirmText="Delete"
        variant="danger"
        isLoading={deleteIssueMutation.isPending}
      />
    </PageContainer>
  );
};
