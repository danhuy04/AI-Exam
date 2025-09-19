// src/router.tsx

import { createBrowserRouter, Navigate } from 'react-router-dom';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

import StudentLayout from './layouts/StudentLayout';
import TeacherLayout from './layouts/TeacherLayout';
import AdminLayout from './layouts/AdminLayout';

// --- STUDENT IMPORTS ---
import StudentDashboard from './pages/student/StudentDashboard';
import StudentProfilePage from './pages/student/StudentProfilePage';
import StudentCourseDetailPage from './pages/student/StudentCourseDetailPage';
import ExamTakePage from './pages/student/ExamTakePage';
import ExamResultsPage from './pages/student/ExamResultsPage';
import ExamResultDetailPage from './pages/student/ExamResultDetailPage';
import StudentMyCoursesPage from './pages/student/StudentMyCoursesPage';

// --- TEACHER IMPORTS ---
import TeacherHome from './pages/teacher/Dashboard';
import TeacherCourseDetailPage from './pages/teacher/Courses/CourseDetailPage';
import CreateCoursePage from './pages/teacher/Courses/CreateCoursePage';
import CreateExamPage from './pages/teacher/Exams/CreateExamPage';
import ExamEditorPage from './pages/teacher/Exams/ExamEditorPage';
import TeacherProfilePage from './pages/teacher/TeacherProfilePage';
import ExamSubmissionsPage from './pages/teacher/Exams/ExamSubmissionsPage';

// --- ADMIN IMPORTS ---
import TeacherApprovals from './pages/admin/TeacherApprovals';
import SystemSettings from './pages/admin/SystemSettings';
import UserManagementPage from './pages/admin/UserManagementPage';

import { ProtectedRoute, RoleGuard } from './lib/guards';
import AdminDashboard from './pages/admin/Dashboard';

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },
  { path: '/clear-auth', element: <Navigate to="/public/clear-auth.html" replace /> },
  { path: '/settings', element: <SystemSettings /> }, 

  // STUDENT
  {
    path: '/student',
    element: (
      <ProtectedRoute>
        <RoleGuard allow={['student']}>
          <StudentLayout />
        </RoleGuard>
      </ProtectedRoute>
    ),
    children: [
      { path: '', element: <StudentDashboard /> },
      { path: 'profile', element: <StudentProfilePage /> },
      { path: 'courses', element: <StudentMyCoursesPage /> },
      { path: 'courses/:courseId', element: <StudentCourseDetailPage /> },
      { path: 'courses/:courseId/exam/:examId', element: <ExamTakePage /> },
      { path: 'results', element: <ExamResultsPage /> }, // Trang lịch sử
      { path: 'results/:examId', element: <ExamResultDetailPage /> }, // Trang chi tiết
    ],
  },

  // TEACHER
  {
    path: '/teacher',
    element: (
      <ProtectedRoute>
        <RoleGuard allow={['teacher', 'admin']}>
          <TeacherLayout />
        </RoleGuard>
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <TeacherHome /> },
      { path: 'courses/new', element: <CreateCoursePage /> },
      { path: 'courses/:courseId', element: <TeacherCourseDetailPage /> }, 
      { path: 'courses/:courseId/exams/new', element: <CreateExamPage /> },
      { path: 'courses/:courseId/exams/:examId', element: <ExamEditorPage /> },
      { path: 'profile', element: <TeacherProfilePage /> },
      { path: 'courses/:courseId/exams/:examId/submissions', element: <ExamSubmissionsPage /> },
    ],
  },

  // ADMIN
  {
    path: '/admin',
    element: (
      <ProtectedRoute>
        <RoleGuard allow={['admin']}>
          <AdminLayout />
        </RoleGuard>
      </ProtectedRoute>
    ),
    children: [
    { index: true, element: <AdminDashboard /> }, // Trang tổng quan
    { path: 'users', element: <UserManagementPage /> }, // Trang quản lý user
    { path: 'approvals', element: <TeacherApprovals /> }, // Trang duyệt giáo viên
    { path: 'settings', element: <SystemSettings /> }, // Trang cài đặt
    ],
  },

  { path: '/forbidden', element: <div className="p-6">Không có quyền truy cập</div> },
  { path: '*', element: <div className="p-6">404 Not Found</div> },
]);
