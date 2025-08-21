import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, useRole } from './auth';

type WrapperProps = { children: ReactNode };

export function ProtectedRoute({ children }: WrapperProps) {
	const { user, loading } = useAuth();
	if (loading) return <div className="p-6">Đang kiểm tra phiên đăng nhập…</div>;
	if (!user) return <Navigate to="/login" replace />;
	return <>{children}</>;
}

export function RoleGuard({ allow, children }: { allow: string[]; children: ReactNode }) {
	const { user, loading } = useAuth();
	const role = useRole(user?.uid || undefined);

	if (loading || (user && role === null)) {
		return <div className="p-6">Đang tải quyền truy cập…</div>;
	}

	if (!user) return <Navigate to="/login" replace />;
	if (!role || !allow.includes(role)) return <Navigate to="/forbidden" replace />;

	return <>{children}</>;
}

