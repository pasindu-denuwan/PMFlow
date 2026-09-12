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
      return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
    case 'HIGH':
      return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    case 'MEDIUM':
      return 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30';
    case 'LOW':
    default:
      return 'bg-slate-500/15 text-slate-400 border-slate-500/30';
  }
};

export const getStatusBadgeClass = (status: ProjectStatus | TaskStatus | MilestoneStatus | string): string => {
  switch (status) {
    case 'ACTIVE':
    case 'IN_PROGRESS':
      return 'bg-sky-500/15 text-sky-400 border-sky-500/30';
    case 'COMPLETED':
    case 'DONE':
    case 'RESOLVED':
    case 'CLOSED':
    case 'MITIGATED':
      return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
    case 'REVIEW':
    case 'ON_HOLD':
      return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    case 'MISSED':
    case 'CANCELLED':
      return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
    case 'TODO':
    case 'PLANNED':
    case 'PENDING':
    case 'OPEN':
    default:
      return 'bg-slate-500/15 text-slate-400 border-slate-500/30';
  }
};

export const getRiskLevelBadgeClass = (level: RiskLevel | string): string => {
  switch (level) {
    case 'HIGH':
      return 'bg-rose-500/20 text-rose-400 border-rose-500/40 font-semibold';
    case 'MEDIUM':
      return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
    case 'LOW':
    default:
      return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
  }
};
