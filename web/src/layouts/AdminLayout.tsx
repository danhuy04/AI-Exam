// src/layouts/AdminLayout.tsx
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { auth } from '../lib/firebase';

export default function AdminLayout() {
  const nav = useNavigate();

  const signOutNow = async () => {
    await auth.signOut();
    nav('/login', { replace: true });
  };

  const itemCls = ({ isActive }: { isActive: boolean }) =>
    `block px-3 py-2 rounded-xl ${isActive ? 'bg-blue-600 text-white' : 'hover:bg-gray-100'}`;

  return (
    <div className="min-h-screen grid md:grid-cols-[240px_1fr]">
      {/* Sidebar */}
      <aside className="border-r bg-white p-4 space-y-4">
        <Link to="/admin" className="block text-xl font-bold">
          Admin
        </Link>

        <nav className="space-y-1">
          <NavLink to="/admin" end className={itemCls}>Dashboard</NavLink>
          <NavLink to="/admin/users" className={itemCls}>Quản lý user</NavLink>
          <NavLink to="/admin/users/approvals" className={itemCls}>Duyệt giáo viên</NavLink>
          <NavLink to="/admin/settings" className={itemCls}>Cấu hình hệ thống</NavLink>
        </nav>

        <button
          onClick={signOutNow}
          className="w-full mt-6 px-3 py-2 rounded-xl border hover:bg-gray-50"
        >
          Đăng xuất
        </button>
      </aside>

      {/* Main */}
      <main className="p-4">
        <Outlet />
      </main>
    </div>
  );
}
