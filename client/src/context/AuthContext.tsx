import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '../types';
import { authApi } from '../api/auth';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  register: (data: { name: string; email: string; password: string; role?: string }) => Promise<void>;
  logout: () => void;
  switchPersona: (role: Role) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const DEMO_PERSONAS: Record<Role, { email: string; label: string; description: string }> = {
  ADMIN: {
    email: 'admin@pmflow.dev',
    label: 'Eleanor (Admin)',
    description: 'Full system control & user admin',
  },
  PROJECT_MANAGER: {
    email: 'sarah.pm@pmflow.dev',
    label: 'Sarah (Lead PM)',
    description: 'Manages projects, tasks, risks & reports',
  },
  TEAM_MEMBER: {
    email: 'alex.dev@pmflow.dev',
    label: 'Alex (Full Stack Dev)',
    description: 'Assigned tasks, updates status & reports issues',
  },
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('pmflow_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('pmflow_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('pmflow_token');
      if (storedToken) {
        try {
          const currentUser = await authApi.getCurrentUser();
          setUser(currentUser);
          localStorage.setItem('pmflow_user', JSON.stringify(currentUser));
        } catch (err) {
          console.error('Session validation failed:', err);
          logout();
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (credentials: { email: string; password: string }) => {
    const data = await authApi.login(credentials);
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem('pmflow_token', data.token);
    localStorage.setItem('pmflow_user', JSON.stringify(data.user));
  };

  const register = async (data: { name: string; email: string; password: string; role?: string }) => {
    const res = await authApi.register(data);
    setUser(res.user);
    setToken(res.token);
    localStorage.setItem('pmflow_token', res.token);
    localStorage.setItem('pmflow_user', JSON.stringify(res.user));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('pmflow_token');
    localStorage.removeItem('pmflow_user');
  };

  const switchPersona = async (role: Role) => {
    const targetEmail = DEMO_PERSONAS[role].email;
    await login({ email: targetEmail, password: 'password123' });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        logout,
        switchPersona,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
