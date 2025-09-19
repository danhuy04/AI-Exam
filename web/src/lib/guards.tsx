
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../providers/AuthProvider';

// Component bảo vệ route, yêu cầu phải đăng nhập
export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    // Hiển thị trạng thái tải trong khi chờ xác thực
    return <div>Đang tải thông tin xác thực...</div>;
  }

  if (!user) {
    // Nếu chưa đăng nhập, chuyển hướng về trang login
    return <Navigate to="/login" replace />;
  }

  // Nếu đã đăng nhập, hiển thị component con
  return <>{children}</>;
};

// Component bảo vệ route, yêu cầu phải có role cụ thể
export const RoleGuard = ({ children, allow }: { children: React.ReactNode, allow: string[] }) => {
  const { user, loading } = useAuth();

  if (loading) {
    // Hiển thị trạng thái tải trong khi chờ thông tin user (bao gồm role)
    return <div>Đang tải thông tin người dùng...</div>;
  }

  // Nếu không có user hoặc role không được cho phép, chuyển hướng đến trang cấm
  if (!user || !allow.includes(user.role)) {
    return <Navigate to="/forbidden" replace />;
  }

  // Nếu có quyền, hiển thị component con
  return <>{children}</>;
};