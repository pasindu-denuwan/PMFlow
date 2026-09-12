import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { AppLayout } from './AppLayout';
import { Login } from '../pages/Login';
import { Register } from '../pages/Register';
import { Dashboard } from '../pages/Dashboard';
import { Projects } from '../pages/Projects';
import { ProjectDetails } from '../pages/ProjectDetails';
import { Tasks } from '../pages/Tasks';
import { Team } from '../pages/Team';
import { Milestones } from '../pages/Milestones';
import { RisksIssues } from '../pages/RisksIssues';
import { Calendar } from '../pages/Calendar';
import { Reports } from '../pages/Reports';
import { Settings } from '../pages/Settings';

export const AppRouter: React.FC = () => {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected App Routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:id" element={<ProjectDetails />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="team" element={<Team />} />
        <Route path="milestones" element={<Milestones />} />
        <Route path="risks-issues" element={<RisksIssues />} />
        <Route path="calendar" element={<Calendar />} />
        <Route
          path="reports"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'PROJECT_MANAGER']}>
              <Reports />
            </ProtectedRoute>
          }
        />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};
