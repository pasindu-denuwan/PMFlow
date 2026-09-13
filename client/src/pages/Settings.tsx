import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageContainer } from '../components/layout/PageContainer';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { usersApi } from '../api/users';
import { User, Shield, Sun, Moon, Check, Trash2, Info } from 'lucide-react';

export const Settings: React.FC = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const queryClient = useQueryClient();

  const [name, setName] = useState(user?.name || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [successMessage, setSuccessMessage] = useState('');

  const isAdmin = user?.role === 'ADMIN';

  // Fetch Users (for Admin)
  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: usersApi.getAll,
    enabled: isAdmin,
  });

  // Profile Update Mutation
  const updateProfileMutation = useMutation({
    mutationFn: (data: any) => usersApi.update(user!.id, data),
    onSuccess: () => {
      setSuccessMessage('Profile updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setTimeout(() => setSuccessMessage(''), 3000);
    },
  });

  // Admin User Role Update Mutation
  const updateUserRoleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) => usersApi.update(id, { role } as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  // Admin Delete User Mutation
  const deleteUserMutation = useMutation({
    mutationFn: (id: string) => usersApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate({ name, avatarUrl });
  };

  return (
    <PageContainer
      title="System & Workspace Settings"
      subtitle="Configure your profile credentials, theme preferences, and access permissions."
    >
      <div className="space-y-6 max-w-4xl">
        {/* Profile Card */}
        <Card>
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
            <User className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Personal Profile
            </h3>
          </div>

          <form onSubmit={handleProfileSave} className="space-y-4">
            {successMessage && (
              <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>{successMessage}</span>
              </div>
            )}

            <div className="flex items-center gap-4 mb-4">
              <img
                src={
                  avatarUrl ||
                  user?.avatarUrl ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'User'}`
                }
                alt={user?.name}
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-brand-500/40"
              />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-slate-200">{user?.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
                <span className="text-[10px] uppercase font-bold text-brand-600 dark:text-brand-400 tracking-wider">
                  {user?.role.replace('_', ' ')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Avatar Image URL
                </label>
                <input
                  type="text"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-slate-50 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                size="sm"
                variant="primary"
                isLoading={updateProfileMutation.isPending}
              >
                Update Profile
              </Button>
            </div>
          </form>
        </Card>

        {/* Appearance Card */}
        <Card>
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
            <Sun className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Appearance & Theme
            </h3>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-200">Workspace Theme</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch between high-contrast Dark Mode and clean Light Mode.
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={toggleTheme}
              icon={theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            >
              {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
            </Button>
          </div>
        </Card>

        {/* Portfolio Architecture Note */}
        <Card className="bg-brand-50/70 border border-brand-200 dark:bg-brand-950/30 dark:border-brand-500/30">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-brand-100 dark:bg-brand-500/20 text-brand-700 dark:text-brand-300 shrink-0">
              <Info className="w-5 h-5" />
            </div>
            <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <h4 className="font-bold text-sm text-brand-900 dark:text-brand-200 mb-1">
                Technical Project Manager Portfolio Architecture
              </h4>
              <p>
                PMFlow enforces real-world IT PM best practices: strict RBAC authorization, automated
                risk severity matrix computation, Kanban WIP tracking, milestone gateway
                verification, and comprehensive audit logging.
              </p>
            </div>
          </div>
        </Card>

        {/* Admin User Management Table (Only visible to Admin) */}
        {isAdmin && (
          <Card>
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
                  User Management (Admin Only)
                </h3>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">{users.length} registered users</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                <thead className="bg-slate-100/90 dark:bg-slate-950/60 text-[11px] uppercase tracking-wider text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-3 py-2.5">User</th>
                    <th className="px-3 py-2.5">Email</th>
                    <th className="px-3 py-2.5">Role</th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                      <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-slate-200 flex items-center gap-2">
                        <img
                          src={
                            u.avatarUrl ||
                            `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.name}`
                          }
                          alt={u.name}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                        <span>{u.name}</span>
                      </td>
                      <td className="px-3 py-2.5 text-slate-500 dark:text-slate-400">{u.email}</td>
                      <td className="px-3 py-2.5">
                        <select
                          value={u.role}
                          onChange={(e) =>
                            updateUserRoleMutation.mutate({ id: u.id, role: e.target.value })
                          }
                          disabled={u.id === user?.id}
                          className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded px-2 py-1 text-xs text-slate-700 dark:text-slate-200 shadow-sm focus:outline-none disabled:opacity-50"
                        >
                          <option value="ADMIN">ADMIN</option>
                          <option value="PROJECT_MANAGER">PROJECT_MANAGER</option>
                          <option value="TEAM_MEMBER">TEAM_MEMBER</option>
                        </select>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        {u.id !== user?.id && (
                          <button
                            onClick={() => deleteUserMutation.mutate(u.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </PageContainer>
  );
};
