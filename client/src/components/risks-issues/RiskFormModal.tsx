import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Risk, Project, User } from '../../types';

const riskFormSchema = z.object({
  title: z.string().min(2, 'Risk title is required'),
  description: z.string().optional(),
  probability: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  impact: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  status: z.enum(['OPEN', 'MITIGATED', 'CLOSED']),
  ownerId: z.string().optional(),
  projectId: z.string().min(1, 'Project is required'),
});

type RiskFormData = z.infer<typeof riskFormSchema>;

interface RiskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: RiskFormData) => Promise<void>;
  initialData?: Risk | null;
  defaultProjectId?: string;
  projects: Project[];
  users: User[];
  isLoading?: boolean;
}

export const RiskFormModal: React.FC<RiskFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  defaultProjectId,
  projects,
  users,
  isLoading = false,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RiskFormData>({
    resolver: zodResolver(riskFormSchema),
    defaultValues: {
      title: '',
      description: '',
      probability: 'MEDIUM',
      impact: 'MEDIUM',
      status: 'OPEN',
      ownerId: '',
      projectId: defaultProjectId || projects[0]?.id || '',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        title: initialData.title,
        description: initialData.description || '',
        probability: (initialData.probability === 'CRITICAL' ? 'HIGH' : initialData.probability) as 'LOW' | 'MEDIUM' | 'HIGH',
        impact: (initialData.impact === 'CRITICAL' ? 'HIGH' : initialData.impact) as 'LOW' | 'MEDIUM' | 'HIGH',
        status: initialData.status,
        ownerId: initialData.ownerId || '',
        projectId: initialData.projectId,
      });
    } else {
      reset({
        title: '',
        description: '',
        probability: 'MEDIUM',
        impact: 'MEDIUM',
        status: 'OPEN',
        ownerId: '',
        projectId: defaultProjectId || projects[0]?.id || '',
      });
    }
  }, [initialData, defaultProjectId, projects, isOpen, reset]);

  const handleFormSubmit = async (data: RiskFormData) => {
    await onSubmit(data);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Risk Item' : 'Log Project Risk'}
      subtitle="Assess likelihood, severity, and mitigation strategy."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Risk Title <span className="text-rose-500 dark:text-rose-400">*</span>
          </label>
          <input
            type="text"
            {...register('title')}
            placeholder="e.g. 3rd-party API rate limits during peak traffic"
            className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:bg-white"
          />
          {errors.title && <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Project <span className="text-rose-500 dark:text-rose-400">*</span>
          </label>
          <select
            {...register('projectId')}
            className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:bg-white"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Mitigation Strategy / Impact Analysis
          </label>
          <textarea
            rows={3}
            {...register('description')}
            placeholder="Contingency plan, fallback architecture, or prevention steps..."
            className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:bg-white resize-none"
          />
        </div>

        {/* Probability & Impact */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Probability (Likelihood)
            </label>
            <select
              {...register('probability')}
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:bg-white"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Impact (Severity)
            </label>
            <select
              {...register('impact')}
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:bg-white"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
        </div>

        {/* Status & Owner */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Risk Status</label>
            <select
              {...register('status')}
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:bg-white"
            >
              <option value="OPEN">Open (Active)</option>
              <option value="MITIGATED">Mitigated</option>
              <option value="CLOSED">Closed / Resolved</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Risk Owner</label>
            <select
              {...register('ownerId')}
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:bg-white"
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role.replace('_', ' ')})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button variant="ghost" size="sm" type="button" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit" isLoading={isLoading}>
            {initialData ? 'Save Changes' : 'Log Risk'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
