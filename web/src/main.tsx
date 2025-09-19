import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'

import { clearAuthData } from './lib/auth.ts'
import { AuthProvider } from './providers/AuthProvider';
import { RouterProvider } from 'react-router-dom';
import { router } from './routes';


// Xóa dữ liệu đăng nhập cũ trong development mode
if (import.meta.env.DEV) {
  // Kiểm tra xem có phải lần đầu chạy không
  const hasRunBefore = localStorage.getItem('ai-exam-dev-cleared');
  if (!hasRunBefore) {
    clearAuthData();
    localStorage.setItem('ai-exam-dev-cleared', 'true');
    console.log('Đã xóa dữ liệu đăng nhập cũ trong development mode');
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </React.StrictMode>,
);
