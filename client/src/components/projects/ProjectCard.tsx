import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';
import { Project } from '../../types';
import { formatDate, getPriorityBadgeClass, getStatusBadgeClass } from '../../utils/formatters';
import { Calendar, CheckSquare, Flag, AlertTriangle } from 'lucide-react';

interface ProjectCardProps {
  project: Project;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const navigate = useNavigate();

  return (
    <Card
      hoverEffect
      onClick={() => navigate(`/projects/${project.id}`)}
      className="cursor-pointer flex flex-col justify-between h-full border border-slate-200/80 dark:border-slate-700/60 transition-all hover:border-brand-500/50"
    >
      <div>
        {/* Header Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <Badge className={getStatusBadgeClass(project.status)}>
            {project.status.replace('_', ' ')}
          </Badge>
          <Badge className={getPriorityBadgeClass(project.priority)}>
            {project.priority} Priority
          </Badge>
        </div>

        {/* Project Name & Description */}
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-1">
          {project.name}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2 leading-relaxed min-h-[32px]">
          {project.description || 'No description provided.'}
        </p>

        {/* Progress Bar */}
        <div className="mt-4">
          <ProgressBar value={project.progress} showLabel size="sm" />
        </div>
      </div>

      {/* Footer Metrics & Manager */}
      <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
        {/* Counters */}
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1 font-medium">
            <CheckSquare className="w-3.5 h-3.5 text-sky-500 dark:text-sky-400" />
            {project._count?.tasks ?? 0} Tasks
          </span>
          <span className="flex items-center gap-1 font-medium">
            <Flag className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
            {project._count?.milestones ?? 0} Milestones
          </span>
          <span className="flex items-center gap-1 font-medium">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
            {project._count?.risks ?? 0} Risks
          </span>
        </div>

        {/* Manager & Timeline */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
          <div className="flex items-center gap-1.5">
            <img
              src={
                project.manager?.avatarUrl ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${project.manager?.name || 'Manager'}`
              }
              alt={project.manager?.name || 'Manager'}
              className="w-5 h-5 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
            />
            <span className="text-slate-700 dark:text-slate-300 font-medium truncate max-w-[100px]">
              {project.manager?.name || 'Unassigned'}
            </span>
          </div>

          <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
            <Calendar className="w-3 h-3 text-slate-400 dark:text-slate-500" />
            <span>{formatDate(project.endDate)}</span>
          </div>
        </div>
      </div>
    </Card>
  );
};
