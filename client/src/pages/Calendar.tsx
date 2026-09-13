import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageContainer } from '../components/layout/PageContainer';
import { Button } from '../components/ui/Button';
import { tasksApi } from '../api/tasks';
import { milestonesApi } from '../api/milestones';
import { projectsApi } from '../api/projects';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  CheckSquare,
  Flag,
  Folder,
} from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
} from 'date-fns';

export const Calendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());

  // Fetch Tasks, Milestones, Projects
  const { data: tasks = [] } = useQuery({ queryKey: ['tasks'], queryFn: () => tasksApi.getAll() });
  const { data: milestones = [] } = useQuery({
    queryKey: ['milestones'],
    queryFn: () => milestonesApi.getAll(),
  });
  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: projectsApi.getAll,
  });

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const today = () => setCurrentDate(new Date());

  return (
    <PageContainer
      title="Project Schedule & Deadline Calendar"
      subtitle="Visual timeline consolidating task milestones, deliverable deadlines, and target launch dates."
      actions={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={prevMonth}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="secondary" size="sm" onClick={today}>
            Today
          </Button>
          <Button variant="outline" size="sm" onClick={nextMonth}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      }
    >
      {/* Current Month Header */}
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-brand-600 dark:text-brand-400" />
          {format(currentDate, 'MMMM yyyy')}
        </h2>
        <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Milestone
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Task Deadline
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-500" /> Project Target
          </span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm">
        {/* Days of Week Header */}
        <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-100/90 dark:bg-slate-950/70 text-center py-2.5 text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider">
          <div>Sun</div>
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 divide-x divide-y divide-slate-200 dark:divide-slate-800/60 min-h-[600px]">
          {days.map((day, idx) => {
            const isCurrentMonth = isSameMonth(day, monthStart);
            const isToday = isSameDay(day, new Date());

            // Find matching events on this date
            const dayTasks = tasks.filter(
              (t) => t.dueDate && isSameDay(new Date(t.dueDate), day)
            );
            const dayMilestones = milestones.filter((m) =>
              isSameDay(new Date(m.dueDate), day)
            );
            const dayProjects = projects.filter((p) =>
              isSameDay(new Date(p.endDate), day)
            );

            return (
              <div
                key={idx}
                className={`p-2 min-h-[100px] flex flex-col justify-between transition-colors ${
                  isCurrentMonth
                    ? 'bg-white hover:bg-slate-50/80 dark:bg-slate-900/40 dark:hover:bg-slate-800/30'
                    : 'bg-slate-50/60 text-slate-400 dark:bg-slate-955/40 dark:text-slate-600'
                }`}
              >
                {/* Date Number */}
                <div className="flex justify-between items-center mb-1">
                  <span
                    className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full ${
                      isToday
                        ? 'bg-brand-600 text-white shadow-sm'
                        : isCurrentMonth
                        ? 'text-slate-800 dark:text-slate-300'
                        : 'text-slate-400 dark:text-slate-600'
                    }`}
                  >
                    {format(day, 'd')}
                  </span>
                </div>

                {/* Event Pills */}
                <div className="space-y-1 overflow-y-auto max-h-[85px] flex-1">
                  {dayMilestones.map((m) => (
                    <div
                      key={m.id}
                      className="p-1 rounded bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-[10px] font-semibold flex items-center gap-1 truncate shadow-xs"
                      title={`Milestone: ${m.title} (${m.project?.name})`}
                    >
                      <Flag className="w-2.5 h-2.5 shrink-0" />
                      <span className="truncate">{m.title}</span>
                    </div>
                  ))}

                  {dayTasks.map((t) => (
                    <div
                      key={t.id}
                      className="p-1 rounded bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 text-sky-800 dark:text-sky-300 text-[10px] font-semibold flex items-center gap-1 truncate shadow-xs"
                      title={`Task: ${t.title} (${t.project?.name})`}
                    >
                      <CheckSquare className="w-2.5 h-2.5 shrink-0" />
                      <span className="truncate">{t.title}</span>
                    </div>
                  ))}

                  {dayProjects.map((p) => (
                    <div
                      key={p.id}
                      className="p-1 rounded bg-brand-50 dark:bg-brand-500/15 border border-brand-200 dark:border-brand-500/30 text-brand-800 dark:text-brand-300 text-[10px] font-semibold flex items-center gap-1 truncate shadow-xs"
                      title={`Project Target: ${p.name}`}
                    >
                      <Folder className="w-2.5 h-2.5 shrink-0" />
                      <span className="truncate">{p.name} Target</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </PageContainer>
  );
};
