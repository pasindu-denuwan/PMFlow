import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Project, User } from '../../types';
import { UserPlus, Trash2, ShieldCheck, User as UserIcon } from 'lucide-react';

interface ProjectMembersModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
  allUsers: User[];
  onAddMember: (userId: string, role: string) => Promise<void>;
  onRemoveMember: (userId: string) => Promise<void>;
}

export const ProjectMembersModal: React.FC<ProjectMembersModalProps> = ({
  isOpen,
  onClose,
  project,
  allUsers,
  onAddMember,
  onRemoveMember,
}) => {
  const [selectedUserId, setSelectedUserId] = useState('');
  const [memberRole, setMemberRole] = useState('MEMBER');
  const [isLoading, setIsLoading] = useState(false);

  const existingMemberIds = new Set(project.members?.map((m) => m.userId) || []);
  const availableUsers = allUsers.filter((u) => !existingMemberIds.has(u.id));

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) return;
    setIsLoading(true);
    try {
      await onAddMember(selectedUserId, memberRole);
      setSelectedUserId('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemove = async (userId: string) => {
    setIsLoading(true);
    try {
      await onRemoveMember(userId);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Team Members — ${project.name}`}
      subtitle="Manage project contributors and roles."
      maxWidth="md"
    >
      <div className="space-y-5">
        {/* Add Member Form */}
        <form onSubmit={handleAdd} className="flex gap-2 items-end">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Add Team Member
            </label>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:bg-white"
            >
              <option value="">Select a user...</option>
              {availableUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role.replace('_', ' ')})
                </option>
              ))}
            </select>
          </div>

          <div className="w-28">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Project Role</label>
            <select
              value={memberRole}
              onChange={(e) => setMemberRole(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:bg-white"
            >
              <option value="MEMBER">Member</option>
              <option value="MANAGER">Manager</option>
              <option value="VIEWER">Viewer</option>
            </select>
          </div>

          <Button
            type="submit"
            size="sm"
            disabled={!selectedUserId || isLoading}
            icon={<UserPlus className="w-4 h-4" />}
          >
            Add
          </Button>
        </form>

        {/* Existing Members List */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
          <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
            Current Members ({project.members?.length || 0})
          </h4>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {project.members?.map((m) => {
              const isManager = m.role === 'MANAGER' || m.userId === project.managerId;
              return (
                <div
                  key={m.id}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/40 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <img
                      src={
                        m.user.avatarUrl ||
                        `https://api.dicebear.com/7.x/avataaars/svg?seed=${m.user.name}`
                      }
                      alt={m.user.name}
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-slate-200">{m.user.name}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">{m.user.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-700 text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                      {isManager ? (
                        <ShieldCheck className="w-3 h-3 text-brand-600 dark:text-brand-400" />
                      ) : (
                        <UserIcon className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                      )}
                      {m.role}
                    </span>

                    {m.userId !== project.managerId && (
                      <button
                        onClick={() => handleRemove(m.userId)}
                        disabled={isLoading}
                        className="text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:text-rose-400 dark:hover:bg-slate-800 p-1 rounded transition-colors"
                        title="Remove member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
};
