// src/lib/guards.tsx
import { type JSX } from 'react'; 
import { Navigate } from 'react-router-dom';
import { useAuth, useRole } from './auth';

export function ProtectedRoute({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-6">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export function RoleGuard({
  allow,
  children,
}: {
  allow: Array<'student'|'teacher'|'admin'>;
  children: JSX.Element;
}) {
  const { user, loading } = useAuth();
  const role = useRole(user?.uid);
  if (loading) return <div className="p-6">Loading…</div>;
  if (!role) return <div className="p-6">Loading role…</div>;
  if (!allow.includes(role)) return <Navigate to="/forbidden" replace />;
  return children;
}
