import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Milestone, Project } from '../../types';

const milestoneFormSchema = z.object({
  title: z.string().min(2, 'Milestone title is required'),
  description: z.string().optional(),
  dueDate: z.string().min(1, 'Target due date is required'),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'MISSED']),
  projectId: z.string().min(1, 'Project selection is required'),
});

type MilestoneFormData = z.infer<typeof milestoneFormSchema>;

interface MilestoneFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: MilestoneFormData) => Promise<void>;
  initialData?: Milestone | null;
  defaultProjectId?: string;
  projects: Project[];
  isLoading?: boolean;
}

export const MilestoneFormModal: React.FC<MilestoneFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  defaultProjectId,
  projects,
  isLoading = false,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MilestoneFormData>({
    resolver: zodResolver(milestoneFormSchema),
    defaultValues: {
      title: '',
      description: '',
      dueDate: '',
      status: 'PENDING',
      projectId: defaultProjectId || projects[0]?.id || '',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        title: initialData.title,
        description: initialData.description || '',
        dueDate: initialData.dueDate ? initialData.dueDate.split('T')[0] : '',
        status: initialData.status,
        projectId: initialData.projectId,
      });
    } else {
      reset({
        title: '',
        description: '',
        dueDate: '',
        status: 'PENDING',
        projectId: defaultProjectId || projects[0]?.id || '',
      });
    }
  }, [initialData, defaultProjectId, projects, isOpen, reset]);

  const handleFormSubmit = async (data: MilestoneFormData) => {
    await onSubmit(data);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Milestone' : 'Add Project Milestone'}
      subtitle="Establish key deliverable gateways and release dates."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Milestone Name <span className="text-rose-500 dark:text-rose-400">*</span>
          </label>
          <input
            type="text"
            {...register('title')}
            placeholder="e.g. Beta Release 1.0 Passed QA"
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
            Sign-off Criteria / Description
          </label>
          <textarea
            rows={2}
            {...register('description')}
            placeholder="Criteria needed for sign-off..."
            className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:bg-white resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Target Date <span className="text-rose-500 dark:text-rose-400">*</span>
            </label>
            <input
              type="date"
              {...register('dueDate')}
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:bg-white"
            />
            {errors.dueDate && <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">{errors.dueDate.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Status</label>
            <select
              {...register('status')}
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:bg-white"
            >
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="MISSED">Missed</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button variant="ghost" size="sm" type="button" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit" isLoading={isLoading}>
            {initialData ? 'Save Changes' : 'Save Milestone'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
