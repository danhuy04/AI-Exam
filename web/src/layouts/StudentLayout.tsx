// src/layouts/StudentLayout.tsx
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { auth } from '../lib/firebase';

export default function StudentLayout() {
  const nav = useNavigate();

  const signOutNow = async () => {
    await auth.signOut();
    nav('/login', { replace: true });
  };

  const itemCls = ({ isActive }: { isActive: boolean }) =>
    `block px-3 py-2 rounded-xl ${
      isActive ? 'bg-blue-600 text-white' : 'hover:bg-gray-100'
    }`;

  return (
    <div className="min-h-screen grid md:grid-cols-[240px_1fr] bg-gray-50">
      {/* Sidebar */}
      <aside className="border-r bg-white p-4 space-y-4">
        <Link to="/student" className="block text-xl font-bold">
          Student
        </Link>

        <nav className="space-y-1">
          {/* /student */}
          <NavLink end to="/student" className={itemCls}>
            Bài kiểm tra
          </NavLink>
          {/* /student/results */}
          <NavLink to="/student/results" className={itemCls}>
            Kết quả của tôi
          </NavLink>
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
