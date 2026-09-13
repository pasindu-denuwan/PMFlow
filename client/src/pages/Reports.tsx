import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageContainer } from '../components/layout/PageContainer';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Skeleton } from '../components/ui/Skeleton';
import { reportsApi } from '../api/reports';
import { projectsApi } from '../api/projects';
import { useTheme } from '../context/ThemeContext';
import {
  BarChart3,
  Filter,
  Printer,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

export const Reports: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const tooltipBg = isDark ? '#090c15' : '#ffffff';
  const tooltipBorder = isDark ? '#232a3b' : '#e2e8f0';
  const tooltipText = isDark ? '#f8fafc' : '#0f172a';
  const gridStroke = isDark ? '#131722' : '#e2e8f0';
  const axisStroke = isDark ? '#64748b' : '#94a3b8';

  const [selectedProjectId, setSelectedProjectId] = useState<string>('ALL');

  // 1. Fetch Progress Report
  const { data: progressData = [], isLoading: isProgressLoading } = useQuery({
    queryKey: ['reportProgress', selectedProjectId],
    queryFn: () => reportsApi.getProgress(selectedProjectId !== 'ALL' ? selectedProjectId : undefined),
  });

  // 2. Fetch Task Completion Report
  const { data: taskReport } = useQuery({
    queryKey: ['reportTasks', selectedProjectId],
    queryFn: () => reportsApi.getTaskCompletion(selectedProjectId !== 'ALL' ? selectedProjectId : undefined),
  });

  // 3. Fetch Risks/Issues Report
  const { data: riskIssueReport } = useQuery({
    queryKey: ['reportRisksIssues'],
    queryFn: reportsApi.getRisksIssues,
  });

  // 4. Fetch Projects
  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: projectsApi.getAll,
  });

  const handlePrint = () => {
    window.print();
  };

  const statusPieData = taskReport
    ? [
        { name: 'To Do', value: taskReport.statusCounts.TODO, color: isDark ? '#94a3b8' : '#64748b' },
        { name: 'In Progress', value: taskReport.statusCounts.IN_PROGRESS, color: '#0ea5e9' },
        { name: 'In Review', value: taskReport.statusCounts.REVIEW, color: '#f59e0b' },
        { name: 'Done', value: taskReport.statusCounts.DONE, color: '#10b981' },
      ]
    : [];

  const riskBarData = riskIssueReport
    ? [
        { name: 'High Risk', count: riskIssueReport.riskLevels.HIGH, fill: '#ef4444' },
        { name: 'Medium Risk', count: riskIssueReport.riskLevels.MEDIUM, fill: '#f59e0b' },
        { name: 'Low Risk', count: riskIssueReport.riskLevels.LOW, fill: '#10b981' },
      ]
    : [];

  return (
    <PageContainer
      title="Executive Reports & Portfolio Analytics"
      subtitle="Comprehensive delivery metrics, milestone progress rollups, and organizational risk exposure."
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
                All Portfolio Projects
              </option>
              {projects.map((p) => (
                <option key={p.id} value={p.id} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <Button
            variant="outline"
            size="sm"
            icon={<Printer className="w-4 h-4" />}
            onClick={handlePrint}
          >
            Export / Print
          </Button>
        </div>
      }
    >
      {/* Portfolio Progress Summary Table */}
      <Card className="mb-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Project Delivery Health & Milestone Status
            </h3>
          </div>
        </div>

        {isProgressLoading ? (
          <Skeleton className="h-40" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-100/90 dark:bg-slate-950/60 text-[11px] uppercase tracking-wider text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 w-48">Progress</th>
                  <th className="px-4 py-3">Tasks (Done/Total)</th>
                  <th className="px-4 py-3">Milestones</th>
                  <th className="px-4 py-3">Open Risks</th>
                  <th className="px-4 py-3">Blockers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                {progressData.map((p: any) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                      <div>
                        <p>{p.name}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500">{p.manager?.name}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <ProgressBar value={p.progress} showLabel size="sm" />
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">{p.taskMetrics.completed}</span>
                      <span className="text-slate-400 dark:text-slate-500"> / {p.taskMetrics.total}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-amber-600 dark:text-amber-400">
                        {p.milestoneMetrics.completed}
                      </span>
                      <span className="text-slate-400 dark:text-slate-500"> / {p.milestoneMetrics.total}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={p.riskCount > 0 ? 'text-rose-600 dark:text-rose-400 font-bold' : 'text-slate-500 dark:text-slate-400'}>
                        {p.riskCount}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={p.issueCount > 0 ? 'text-rose-600 dark:text-rose-400 font-bold' : 'text-slate-500 dark:text-slate-400'}>
                        {p.issueCount}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Velocity Distribution */}
        <Card className="flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Work Item Status Breakdown
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">{taskReport?.totalTasks || 0} tasks</span>
          </div>

          <div className="h-64 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusPieData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    border: `1px solid ${tooltipBorder}`,
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: tooltipText,
                    boxShadow: isDark ? '0 10px 15px -3px rgba(0,0,0,0.5)' : '0 4px 6px -1px rgba(0,0,0,0.08)',
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Risk Exposure Breakdown */}
        <Card className="flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Risk Exposure Matrix Summary
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">{riskIssueReport?.totalRisks || 0} risks</span>
          </div>

          <div className="h-64 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskBarData} margin={{ top: 20, right: 20, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="name" stroke={axisStroke} fontSize={11} />
                <YAxis stroke={axisStroke} fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    border: `1px solid ${tooltipBorder}`,
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: tooltipText,
                    boxShadow: isDark ? '0 10px 15px -3px rgba(0,0,0,0.5)' : '0 4px 6px -1px rgba(0,0,0,0.08)',
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={50}>
                  {riskBarData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </PageContainer>
  );
};
