// web/src/layouts/StudentLayout.tsx 

import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Home, BookOpen, User, LogOut, History, UserCircle } from 'lucide-react';
import { useAuth } from '../providers/AuthProvider';
import { auth } from '../lib/firebase'; 

const StudentLayout = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await auth.signOut();
      navigate('/login'); // Chuyển hướng về trang đăng nhập sau khi logout
    } catch (error) {
      console.error("Lỗi khi đăng xuất:", error);
      alert("Đăng xuất thất bại.");
    }
  };

  if (loading) {
    return <div>Loading layout...</div>; 
  }

  // Nếu user không phải student hoặc chưa đăng nhập, chuyển hướng
  if (!user || user.role !== 'student') {
      navigate('/login'); // Hoặc về trang không có quyền
      return null;
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 bg-white shadow-md">
        <div className="h-16 flex items-center justify-center border-b">
          <span className="text-2xl font-bold text-blue-600">AI-EXAM</span>
        </div>
        <nav className="mt-6">
          <NavLink to="/student" end 
            className={({ isActive }) => `flex items-center px-6 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 ${isActive ? 'bg-blue-100 text-blue-700 border-r-4 border-blue-600' : ''}`}>
            <Home className="h-5 w-5" />
            <span className="ml-4">Bảng điều khiển</span>
          </NavLink>
          <NavLink to="/student/courses" 
            className={({ isActive }) => `flex items-center px-6 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 ${isActive ? 'bg-blue-100 text-blue-700 border-r-4 border-blue-600' : ''}`}>
            <BookOpen className="h-5 w-5" />
            <span className="ml-4">Môn học của tôi</span>
          </NavLink>
          <NavLink to="/student/results" 
            className={({ isActive }) => `flex items-center px-6 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 ${isActive ? 'bg-blue-100 text-blue-700 border-r-4 border-blue-600' : ''}`}>
            <History className="h-5 w-5" />
            <span className="ml-4">Lịch sử làm bài</span>
          </NavLink>
          <NavLink to="/student/profile" 
            className={({ isActive }) => `flex items-center px-6 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 ${isActive ? 'bg-blue-100 text-blue-700 border-r-4 border-blue-600' : ''}`}>
            <User className="h-5 w-5" />
            <span className="ml-4">Thông tin sinh viên</span>
          </NavLink>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between h-16 px-8 bg-white border-b">
          <div></div> 
          <div className="flex items-center">
            <UserCircle className="h-8 w-8 text-gray-600" /> 
            <span className="ml-2 mr-4 font-medium text-gray-800">
              {user?.displayName || user?.email}
            </span>
            <button onClick={handleLogout} className="p-2 rounded-full hover:bg-gray-200" title="Đăng xuất">
              <LogOut className="h-5 w-5 text-gray-600" />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-8">
          <Outlet />
        </main>
      </div>  
    </div>
  );
};

export default StudentLayout;