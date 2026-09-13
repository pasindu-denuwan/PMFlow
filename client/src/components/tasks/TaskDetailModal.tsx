import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Task, TaskStatus, User } from '../../types';
import { formatDate, formatRelativeTime, getPriorityBadgeClass } from '../../utils/formatters';
import { MessageSquare, Send, Calendar, UserCheck, Edit3, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface TaskDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: Task | null;
  onStatusChange: (taskId: string, newStatus: TaskStatus) => Promise<void>;
  onAddComment: (taskId: string, content: string) => Promise<void>;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
  users: User[];
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  isOpen,
  onClose,
  task,
  onStatusChange,
  onAddComment,
  onEdit,
  onDelete,
}) => {
  const { user } = useAuth();
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  if (!task) return null;

  const isAdminOrPM = user?.role === 'ADMIN' || user?.role === 'PROJECT_MANAGER';

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setIsSubmittingComment(true);
    try {
      await onAddComment(task.id, newComment.trim());
      setNewComment('');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={task.title}
      subtitle={`Project: ${task.project?.name || 'Unassigned'}`}
      maxWidth="2xl"
    >
      <div className="space-y-6">
        {/* Top Control Bar: Status, Priority, Edit/Delete */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/50">
          <div className="flex items-center gap-3">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 mb-0.5">
                Status
              </label>
              <select
                value={task.status}
                onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="REVIEW">In Review</option>
                <option value="DONE">Done</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 mb-0.5">
                Priority
              </label>
              <span
                className={`text-xs px-2.5 py-1 rounded-md border font-semibold inline-block ${getPriorityBadgeClass(
                  task.priority
                )}`}
              >
                {task.priority}
              </span>
            </div>
          </div>

          {isAdminOrPM && (
            <div className="flex items-center gap-2">
              {onEdit && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    onClose();
                    onEdit(task);
                  }}
                  icon={<Edit3 className="w-3.5 h-3.5" />}
                >
                  Edit
                </Button>
              )}
              {onDelete && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    onClose();
                    onDelete(task.id);
                  }}
                  icon={<Trash2 className="w-3.5 h-3.5" />}
                >
                  Delete
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/20 border border-slate-200/80 dark:border-slate-700/30 space-y-1">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
              <UserCheck className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" /> Assignee
            </span>
            <div className="flex items-center gap-2 pt-1">
              {task.assignee ? (
                <>
                  <img
                    src={
                      task.assignee.avatarUrl ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${task.assignee.name}`
                    }
                    alt={task.assignee.name}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-200">{task.assignee.name}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">{task.assignee.email}</p>
                  </div>
                </>
              ) : (
                <span className="text-slate-500 italic">Unassigned</span>
              )}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/20 border border-slate-200/80 dark:border-slate-700/30 space-y-1">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
              <Calendar className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" /> Target Due Date
            </span>
            <p className="font-semibold text-slate-900 dark:text-slate-200 pt-1 text-sm">
              {task.dueDate ? formatDate(task.dueDate) : 'No deadline set'}
            </p>
          </div>
        </div>

        {/* Description */}
        <div>
          <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
            Scope & Requirements
          </h4>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-800 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
            {task.description || 'No detailed description provided.'}
          </div>
        </div>

        {/* Comment Thread */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
          <div className="flex items-center gap-2 mb-3">
            <MessageSquare className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              Discussion & Audit Feed ({task.comments?.length || 0})
            </h4>
          </div>

          {/* Comment List */}
          <div className="space-y-3 max-h-48 overflow-y-auto pr-1 mb-4">
            {task.comments && task.comments.length > 0 ? (
              task.comments.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/40 text-xs"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <img
                        src={
                          c.author?.avatarUrl ||
                          `https://api.dicebear.com/7.x/avataaars/svg?seed=${c.author?.name}`
                        }
                        alt={c.author?.name}
                        className="w-5 h-5 rounded-full object-cover"
                      />
                      <span className="font-bold text-slate-900 dark:text-slate-200">{c.author?.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      {formatRelativeTime(c.createdAt)}
                    </span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 pl-7 leading-relaxed">{c.content}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic py-2 text-center">
                No comments yet. Start the conversation below.
              </p>
            )}
          </div>

          {/* New Comment Input */}
          <form onSubmit={handleCommentSubmit} className="flex gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add an update or comment..."
              className="flex-1 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:bg-white"
            />
            <Button
              type="submit"
              size="sm"
              disabled={!newComment.trim() || isSubmittingComment}
              icon={<Send className="w-3.5 h-3.5" />}
            >
              Post
            </Button>
          </form>
        </div>
      </div>
    </Modal>
  );
};
