import React, { useState, useRef, useEffect } from 'react';
import { Menu, Sun, Moon, LogOut, ChevronDown, UserCheck, Shield, Sparkles } from 'lucide-react';
import { useAuth, DEMO_PERSONAS } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Role } from '../../types';

interface TopbarProps {
  onMenuClick: () => void;
  isCollapsed: boolean;
}

export const Topbar: React.FC<TopbarProps> = ({ onMenuClick, isCollapsed }) => {
  const { user, logout, switchPersona } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [isPersonaMenuOpen, setIsPersonaMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const personaRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (personaRef.current && !personaRef.current.contains(e.target as Node)) {
        setIsPersonaMenuOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePersonaSelect = async (role: Role) => {
    setIsPersonaMenuOpen(false);
    await switchPersona(role);
  };

  return (
    <header
      className={`h-16 fixed top-0 right-0 z-30 transition-all duration-300 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between ${
        isCollapsed ? 'left-0 lg:left-20' : 'left-0 lg:left-64'
      }`}
    >
      {/* Left section: mobile hamburger & breadcrumb/badge */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 lg:hidden transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200 dark:bg-brand-500/10 dark:text-brand-400 dark:border-brand-500/20">
            <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
            Live Workspace
          </span>
        </div>
      </div>

      {/* Right section: Persona Switcher, Theme, User Profile */}
      <div className="flex items-center gap-3">
        {/* Demo Persona Switcher */}
        <div className="relative" ref={personaRef}>
          <button
            onClick={() => setIsPersonaMenuOpen(!isPersonaMenuOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-50 hover:bg-brand-100/80 border border-brand-200 text-brand-800 dark:bg-gradient-to-r dark:from-brand-900/60 dark:to-indigo-950/80 dark:hover:from-brand-800/80 dark:hover:to-indigo-900/90 dark:border-brand-500/40 dark:text-brand-300 transition-all shadow-sm"
            title="Switch demo persona for portfolio evaluation"
          >
            <Sparkles className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
            <span className="hidden md:inline">Demo Role:</span>
            <span className="font-bold text-brand-900 dark:text-white">{user?.role ? user.role.replace('_', ' ') : 'Role'}</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-70 text-brand-700 dark:text-inherit" />
          </button>

          {isPersonaMenuOpen && (
            <div className="absolute right-0 mt-2 w-72 glass-dropdown rounded-xl shadow-xl py-2 z-50 animate-fade-in">
              <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Switch Demo Role</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Simulates full permission & visibility model
                </p>
              </div>

              {(['ADMIN', 'PROJECT_MANAGER', 'TEAM_MEMBER'] as Role[]).map((r) => {
                const persona = DEMO_PERSONAS[r];
                const isSelected = user?.role === r;

                return (
                  <button
                    key={r}
                    onClick={() => handlePersonaSelect(r)}
                    className={`w-full text-left px-3.5 py-2.5 flex items-start gap-2.5 transition-colors ${
                      isSelected
                        ? 'bg-brand-50 dark:bg-brand-600/20 border-l-2 border-brand-600 dark:border-brand-500 text-brand-900 dark:text-brand-200'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="p-1 rounded bg-slate-100 dark:bg-slate-800 text-brand-600 dark:text-brand-400 shrink-0 mt-0.5">
                      {r === 'ADMIN' ? <Shield className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{persona.label}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">{persona.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Theme Switcher */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
        </button>

        {/* User Profile Menu */}
        <div className="relative" ref={userRef}>
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-2 p-1 pl-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <img
              src={user?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'User'}`}
              alt={user?.name || 'User'}
              className="w-8 h-8 rounded-full ring-1 ring-slate-200 dark:ring-slate-700 object-cover"
            />
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 hidden sm:block" />
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 glass-dropdown rounded-xl shadow-xl py-1.5 z-50 animate-fade-in">
              <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{user?.name}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
              </div>

              <button
                onClick={logout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
