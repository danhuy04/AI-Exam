// web/src/layouts/AdminLayout.tsx
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, UserCheck, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../providers/AuthProvider';
import { logout } from '../lib/auth';

const AdminLayout = () => {
    const { user } = useAuth();
    const nav = useNavigate();

    const handleLogout = async () => {
        const ok = await logout();
        if (ok) {
            nav('/login', { replace: true });
        }
    };

    return (
        <div className="flex h-screen bg-gray-100">
            <aside className="w-64 flex-shrink-0 bg-white shadow-md">
                <div className="h-16 flex items-center justify-center border-b">
                    <h1 className="text-2xl font-bold text-red-600">AI-EXAM</h1>
                    <span className="ml-2 text-xs font-semibold bg-red-100 text-red-700 px-2 py-0.5 rounded-full">Admin</span>
                </div>
                <nav className="mt-6">
                    {/* Link đến trang Dashboard */}
                    <NavLink to="/admin" end className={({ isActive }) => `flex items-center px-6 py-3 text-gray-700 hover:bg-red-50 hover:text-red-600 ${isActive ? 'bg-red-100 text-red-700 border-r-4 border-red-600' : ''}`}>
                        <LayoutDashboard className="h-5 w-5" />
                        <span className="ml-4">Tổng quan</span>
                    </NavLink>
                    {/* Link đến trang Quản lý Người dùng */}
                    <NavLink to="/admin/users" className={({ isActive }) => `flex items-center px-6 py-3 text-gray-700 hover:bg-red-50 hover:text-red-600 ${isActive ? 'bg-red-100 text-red-700 border-r-4 border-red-600' : ''}`}>
                        <Users className="h-5 w-5" />
                        <span className="ml-4">Quản lý người dùng</span>
                    </NavLink>
                    {/* Link đến trang Duyệt Giáo viên */}
                    <NavLink to="/admin/approvals" className={({ isActive }) => `flex items-center px-6 py-3 text-gray-700 hover:bg-red-50 hover:text-red-600 ${isActive ? 'bg-red-100 text-red-700 border-r-4 border-red-600' : ''}`}>
                        <UserCheck className="h-5 w-5" />
                        <span className="ml-4">Duyệt giáo viên</span>
                    </NavLink>
                    {/* Link đến trang Cài đặt */}
                    <NavLink to="/admin/settings" className={({ isActive }) => `flex items-center px-6 py-3 text-gray-700 hover:bg-red-50 hover:text-red-600 ${isActive ? 'bg-red-100 text-red-700 border-r-4 border-red-600' : ''}`}>
                        <Settings className="h-5 w-5" />
                        <span className="ml-4">Cài đặt hệ thống</span>
                    </NavLink>
                </nav>
            </aside>
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="flex items-center justify-between h-16 px-6 bg-white border-b">
                    <h2 className="text-xl font-semibold text-gray-800">Trang quản trị</h2>
                    <div className="flex items-center gap-3">
                        <div className="font-medium text-gray-700">{user?.email}</div>
                        <button onClick={handleLogout} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border bg-white hover:bg-gray-50 text-gray-700">
                            <LogOut className="h-4 w-4" />
                            <span>Đăng xuất</span>
                        </button>
                    </div>
                </header>
                <main className="flex-1 overflow-y-auto bg-gray-100 p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;