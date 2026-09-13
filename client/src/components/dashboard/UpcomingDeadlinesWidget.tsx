import React from 'react';
import { Card } from '../ui/Card';
import { Task, Milestone } from '../../types';
import { formatDate, isOverdue } from '../../utils/formatters';
import { Clock, CheckSquare, Flag, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';

interface UpcomingDeadlinesWidgetProps {
  tasks: Task[];
  milestones: Milestone[];
}

export const UpcomingDeadlinesWidget: React.FC<UpcomingDeadlinesWidgetProps> = ({
  tasks,
  milestones,
}) => {
  return (
    <Card className="flex flex-col h-full">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/25">
            <Clock className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
            Upcoming Deadlines (14 Days)
          </h3>
        </div>
      </div>

      <div className="mt-3 flex-1 overflow-y-auto space-y-2.5 pr-1 max-h-[380px]">
        {tasks.length === 0 && milestones.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-8">No urgent upcoming deadlines.</p>
        ) : (
          <>
            {/* Milestones first */}
            {milestones.map((m) => {
              const overdue = isOverdue(m.dueDate, m.status === 'COMPLETED');
              return (
                <div
                  key={m.id}
                  className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/50 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="flex items-start gap-2 min-w-0">
                    <Flag className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div className="truncate">
                      <p className="font-semibold text-slate-900 dark:text-slate-200 truncate">{m.title}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{m.project?.name} • Milestone</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={clsx(
                        'text-[11px] font-medium flex items-center gap-1',
                        overdue ? 'text-rose-600 dark:text-rose-400 font-bold' : 'text-slate-600 dark:text-slate-300'
                      )}
                    >
                      {overdue && <AlertCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" />}
                      {formatDate(m.dueDate)}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Tasks */}
            {tasks.map((t) => {
              const overdue = isOverdue(t.dueDate, t.status === 'DONE');
              return (
                <div
                  key={t.id}
                  className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/50 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="flex items-start gap-2 min-w-0">
                    <CheckSquare className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                    <div className="truncate">
                      <p className="font-semibold text-slate-900 dark:text-slate-200 truncate">{t.title}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{t.project?.name}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={clsx(
                        'text-[11px] font-medium flex items-center gap-1',
                        overdue ? 'text-rose-600 dark:text-rose-400 font-bold' : 'text-slate-600 dark:text-slate-300'
                      )}
                    >
                      {overdue && <AlertCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" />}
                      {formatDate(t.dueDate)}
                    </span>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>
    </Card>
  );
};
