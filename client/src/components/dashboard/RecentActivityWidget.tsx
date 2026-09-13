import React from 'react';
import { Card } from '../ui/Card';
import { Activity } from '../../types';
import { formatRelativeTime } from '../../utils/formatters';
import { Activity as ActivityIcon, CheckCircle2, AlertTriangle, Flag, Folder } from 'lucide-react';

interface RecentActivityWidgetProps {
  activities: Activity[];
}

export const RecentActivityWidget: React.FC<RecentActivityWidgetProps> = ({ activities }) => {
  const getEntityIcon = (type: string) => {
    switch (type) {
      case 'Project':
        return <Folder className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />;
      case 'Task':
        return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
      case 'Milestone':
        return <Flag className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
      case 'Risk':
      case 'Issue':
        return <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />;
      default:
        return <ActivityIcon className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />;
    }
  };

  return (
    <Card className="flex flex-col h-full">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-brand-50 text-brand-600 border border-brand-200 dark:bg-brand-500/10 dark:text-brand-400 dark:border-brand-500/25">
            <ActivityIcon className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
            Recent Activity Feed
          </h3>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">{activities.length} events</span>
      </div>

      <div className="mt-3 flex-1 overflow-y-auto space-y-3.5 pr-1 max-h-[380px]">
        {activities.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-8">No recent activity logged.</p>
        ) : (
          activities.map((act) => (
            <div key={act.id} className="flex items-start gap-3 text-xs group">
              <img
                src={act.user?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${act.user?.name}`}
                alt={act.user?.name}
                className="w-7 h-7 rounded-full object-cover shrink-0 ring-1 ring-slate-200 dark:ring-slate-700/80"
              />
              <div className="flex-1 min-w-0">
                <p className="text-slate-700 dark:text-slate-300 leading-snug">
                  <span className="font-semibold text-slate-900 dark:text-slate-100 mr-1">{act.user?.name}</span>
                  {act.action}
                </p>
                <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 px-1.5 py-0.5 rounded text-[10px] text-slate-700 dark:text-slate-300 font-medium">
                    {getEntityIcon(act.entityType)}
                    {act.entityType}
                  </span>
                  <span>{formatRelativeTime(act.createdAt)}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};
