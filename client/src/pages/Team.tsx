import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageContainer } from '../components/layout/PageContainer';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Skeleton } from '../components/ui/Skeleton';
import { reportsApi } from '../api/reports';
import { Users, CheckSquare, FolderKanban, Shield, Code, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';

export const Team: React.FC = () => {
  // Fetch Workload Analytics
  const { data: workload = [], isLoading } = useQuery({
    queryKey: ['teamWorkload'],
    queryFn: reportsApi.getTeamWorkload,
  });

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return <Shield className="w-4 h-4 text-indigo-400" />;
      case 'PROJECT_MANAGER':
        return <Sparkles className="w-4 h-4 text-brand-400" />;
      default:
        return <Code className="w-4 h-4 text-sky-400" />;
    }
  };

  const getCapacityColor = (score: number): 'success' | 'warning' | 'danger' => {
    if (score >= 80) return 'danger';
    if (score >= 50) return 'warning';
    return 'success';
  };

  return (
    <PageContainer
      title="Team Directory & Workload Capacity"
      subtitle="Monitor resource allocation, workload balance, and task assignments across engineering."
    >
      {/* Overview Stat Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-100 dark:border-transparent">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs uppercase font-bold text-slate-500 dark:text-slate-400">Total Team Members</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{workload.length}</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-100 dark:border-transparent">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs uppercase font-bold text-slate-500 dark:text-slate-400">Active Work Items Assigned</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {workload.reduce((sum: number, u: any) => sum + (u.taskMetrics?.active || 0), 0)}
            </p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-transparent">
            <FolderKanban className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs uppercase font-bold text-slate-500 dark:text-slate-400">Avg Allocation</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {Math.round(
                workload.reduce((sum: number, u: any) => sum + (u.capacityScore || 0), 0) /
                  (workload.length || 1)
              )}
              %
            </p>
          </div>
        </Card>
      </div>

      {/* Team Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {workload.map((member: any) => {
            const capColor = getCapacityColor(member.capacityScore);

            return (
              <Card key={member.userId} hoverEffect className="flex flex-col justify-between">
                <div>
                  {/* Header: Avatar, Name, Role */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          member.avatarUrl ||
                          `https://api.dicebear.com/7.x/avataaars/svg?seed=${member.name}`
                        }
                        alt={member.name}
                        className="w-12 h-12 rounded-2xl object-cover ring-2 ring-brand-500/30 shadow-sm"
                      />
                      <div>
                        <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">{member.name}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{member.email}</p>
                      </div>
                    </div>

                    <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      {getRoleIcon(member.role)}
                    </div>
                  </div>

                  {/* Role Pill */}
                  <div className="mb-4">
                    <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-brand-700 dark:text-brand-300 border border-slate-200 dark:border-slate-700">
                      {member.role.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Task Counts Summary */}
                  <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-200 dark:border-slate-800/80 text-center text-xs">
                    <div>
                      <p className="font-bold text-sky-600 dark:text-sky-400">{member.taskMetrics.active}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">In Flight</p>
                    </div>
                    <div>
                      <p className="font-bold text-emerald-600 dark:text-emerald-400">{member.taskMetrics.completed}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">Completed</p>
                    </div>
                    <div>
                      <p
                        className={clsx(
                          'font-bold',
                          member.taskMetrics.overdue > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'
                        )}
                      >
                        {member.taskMetrics.overdue}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">Overdue</p>
                    </div>
                  </div>
                </div>

                {/* Capacity Meter */}
                <div className="mt-4 pt-2">
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="text-slate-500 dark:text-slate-400">Workload Capacity</span>
                    <span
                      className={clsx(
                        'font-bold',
                        capColor === 'danger'
                          ? 'text-rose-600 dark:text-rose-400'
                          : capColor === 'warning'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      )}
                    >
                      {member.capacityScore}% {member.capacityScore >= 80 ? '(Heavy)' : member.capacityScore >= 50 ? '(Balanced)' : '(Available)'}
                    </span>
                  </div>
                  <ProgressBar value={member.capacityScore} color={capColor} size="sm" />
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
};
