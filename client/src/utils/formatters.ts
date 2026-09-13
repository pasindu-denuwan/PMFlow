import { format, formatDistanceToNow, isPast, parseISO } from 'date-fns';
import { Priority, ProjectStatus, TaskStatus, MilestoneStatus, RiskLevel } from '../types';

export const formatDate = (dateString?: string | null): string => {
  if (!dateString) return 'No date';
  try {
    const d = typeof dateString === 'string' ? parseISO(dateString) : new Date(dateString);
    return format(d, 'MMM dd, yyyy');
  } catch {
    return 'Invalid date';
  }
};

export const formatRelativeTime = (dateString?: string | null): string => {
  if (!dateString) return '';
  try {
    const d = typeof dateString === 'string' ? parseISO(dateString) : new Date(dateString);
    return formatDistanceToNow(d, { addSuffix: true });
  } catch {
    return '';
  }
};

export const isOverdue = (dateString?: string | null, isComplete?: boolean): boolean => {
  if (!dateString || isComplete) return false;
  try {
    const d = typeof dateString === 'string' ? parseISO(dateString) : new Date(dateString);
    return isPast(d);
  } catch {
    return false;
  }
};

export const getPriorityBadgeClass = (priority: Priority | string): string => {
  switch (priority) {
    case 'CRITICAL':
      return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/30 font-semibold';
    case 'HIGH':
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30 font-medium';
    case 'MEDIUM':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-400 dark:border-indigo-500/30';
    case 'LOW':
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-500/15 dark:text-slate-400 dark:border-slate-500/30';
  }
};

export const getStatusBadgeClass = (status: ProjectStatus | TaskStatus | MilestoneStatus | string): string => {
  switch (status) {
    case 'ACTIVE':
    case 'IN_PROGRESS':
      return 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-400 dark:border-sky-500/30 font-medium';
    case 'COMPLETED':
    case 'DONE':
    case 'RESOLVED':
    case 'CLOSED':
    case 'MITIGATED':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30 font-medium';
    case 'REVIEW':
    case 'ON_HOLD':
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30 font-medium';
    case 'MISSED':
    case 'CANCELLED':
      return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/30 font-medium';
    case 'TODO':
    case 'PLANNED':
    case 'PENDING':
    case 'OPEN':
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-500/15 dark:text-slate-400 dark:border-slate-500/30 font-medium';
  }
};

export const getRiskLevelBadgeClass = (level: RiskLevel | string): string => {
  switch (level) {
    case 'HIGH':
      return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/40 font-semibold';
    case 'MEDIUM':
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/40 font-medium';
    case 'LOW':
    default:
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/40 font-medium';
  }
};
