import React from 'react';
import { Task, TaskStatus } from '../../types';
import { formatDate, getPriorityBadgeClass, isOverdue } from '../../utils/formatters';
import { MessageSquare, Calendar, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';

interface TaskCardProps {
  task: Task;
  onClick: () => void;
  onStatusChange?: (taskId: string, newStatus: TaskStatus) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onClick, onStatusChange }) => {
  const overdue = isOverdue(task.dueDate, task.status === 'DONE');

  const statusOptions: { label: string; value: TaskStatus }[] = [
    { label: 'To Do', value: 'TODO' },
    { label: 'In Progress', value: 'IN_PROGRESS' },
    { label: 'In Review', value: 'REVIEW' },
    { label: 'Done', value: 'DONE' },
  ];

  return (
    <div
      onClick={onClick}
      className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600 transition-all cursor-pointer shadow-sm hover:shadow-md group relative"
    >
      {/* Top row: Priority & Project Tag */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <span
          className={clsx(
            'text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border',
            getPriorityBadgeClass(task.priority)
          )}
        >
          {task.priority}
        </span>

        {task.project && (
          <span className="text-[10px] font-medium text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900/60 border border-slate-200/60 dark:border-transparent px-2 py-0.5 rounded-md truncate max-w-[120px]">
            {task.project.name}
          </span>
        )}
      </div>

      {/* Title */}
      <h4 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-300 transition-colors line-clamp-2 leading-snug">
        {task.title}
      </h4>

      {/* Description Snippet */}
      {task.description && (
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Footer: Assignee, Due Date, Comments */}
      <div className="mt-3 pt-2.5 border-t border-slate-200/80 dark:border-slate-700/50 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          {task.assignee ? (
            <div className="flex items-center gap-1.5" title={task.assignee.name}>
              <img
                src={
                  task.assignee.avatarUrl ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${task.assignee.name}`
                }
                alt={task.assignee.name}
                className="w-5 h-5 rounded-full object-cover ring-1 ring-slate-300 dark:ring-slate-600"
              />
              <span className="text-slate-700 dark:text-slate-300 text-[10px] hidden sm:inline max-w-[80px] truncate">
                {task.assignee.name.split(' ')[0]}
              </span>
            </div>
          ) : (
            <span className="text-[10px] text-slate-400 dark:text-slate-500 italic">Unassigned</span>
          )}

          {(task._count?.comments || (task.comments && task.comments.length > 0)) ? (
            <span className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 ml-1">
              <MessageSquare className="w-3 h-3" />
              {task._count?.comments || task.comments?.length || 0}
            </span>
          ) : null}
        </div>

        {/* Due date */}
        {task.dueDate && (
          <div
            className={clsx(
              'flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded',
              overdue
                ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30 font-bold'
                : 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900/40 border border-slate-200/60 dark:border-transparent'
            )}
          >
            {overdue ? <AlertCircle className="w-3 h-3" /> : <Calendar className="w-3 h-3" />}
            <span>{formatDate(task.dueDate)}</span>
          </div>
        )}
      </div>

      {/* Quick Status Move Dropdown (visible on hover) */}
      {onStatusChange && (
        <div
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => e.stopPropagation()}
        >
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
            className="text-[10px] bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-sm rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer"
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Move to: {opt.label}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
};
