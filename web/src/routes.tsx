// src/routes.tsx (react-router v6+)
import { createBrowserRouter, Navigate  } from 'react-router-dom';

import Results from './pages/student/Results';
// import StudentCoursePage from './pages/student/CoursePage'; 

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

import StudentLayout from './layouts/StudentLayout';
import TeacherLayout from './layouts/TeacherLayout';
import AdminLayout from './layouts/AdminLayout';

import StudentHome from './pages/student/Dashboard';
import ExamTake from './pages/student/ExamTake';

import TeacherHome from './pages/teacher/Dashboard';

// NEW: các trang cho flow Teacher theo course
import CreateCoursePage from './pages/teacher/Courses/CreateCoursePage';
import CourseDetailPage from './pages/teacher/Courses/CourseDetailPage';
import CreateExamPage from './pages/teacher/Exams/CreateExamPage';
import ExamEditorPage from './pages/teacher/Exams/ExamEditorPage';

import AdminHome from './pages/admin/Dashboard';
import Users from './pages/admin/Users';
import TeacherApprovals from './pages/admin/TeacherApprovals';
import SystemSettings from './pages/admin/SystemSettings';

import { ProtectedRoute, RoleGuard } from './lib/guards';

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },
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
    { path: '', element: <StudentHome /> }, // Dashboard
    { path: 'course/:courseId/exam/:examId', element: <ExamTake /> }, // ← Sửa path
    { path: 'results', element: <Results /> },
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
      { index: true, element: <TeacherHome /> },                    // tổng quan
      { path: 'courses/new', element: <CreateCoursePage /> },       // tạo môn
      { path: 'courses/:courseId', element: <CourseDetailPage /> }, // chi tiết môn
      { path: 'courses/:courseId/exams/new', element: <CreateExamPage /> },     // tạo đề bằng AI
      { path: 'courses/:courseId/exams/:examId', element: <ExamEditorPage /> }, // editor & publish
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
      { index: true, element: <AdminHome /> },
      { path: 'users', element: <Users /> },
      { path: 'users/approvals', element: <TeacherApprovals /> },
    ],
  },

  { path: '/forbidden', element: <div className="p-6">Không có quyền truy cập</div> },
  { path: '*', element: <div className="p-6">404 Not Found</div> },
]);
