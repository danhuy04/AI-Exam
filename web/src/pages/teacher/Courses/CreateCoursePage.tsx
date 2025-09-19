// Trang tạo môn học

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookPlus, Loader2, AlertCircle } from 'lucide-react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../../lib/firebase';

const CreateCoursePage = () => {
  const navigate = useNavigate();
  const [courseName, setCourseName] = useState('');
  const [description, setDescription] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    setError(null);

    try {
      const createCourseFunction = httpsCallable(functions, 'createCourse');      
      console.log('Đang gọi function "createCourse" với dữ liệu:', { name: courseName, description });
      const result = await createCourseFunction({ name: courseName, description });
      console.log('Function "createCourse" trả về:', result.data); 
 
      // Xử lý response mới
      if (result.data && typeof result.data === 'object' && 'success' in result.data) {
        if (result.data.success) {
          alert(`Đã tạo môn học "${courseName}" thành công!`);
          navigate('/teacher');
        } else {
          setError("Tạo môn học thất bại. Vui lòng thử lại.");
        }
      } else {
        // Fallback cho response cũ
        alert(`Đã tạo môn học "${courseName}" thành công!`);
        navigate('/teacher');
      }

    } catch (err: any) {
      console.error("Lỗi khi gọi function createCourse:", err);
      
      let errorMessage = "Đã có lỗi xảy ra. Vui lòng thử lại.";
      
      if (err.code === 'functions/unavailable') {
        errorMessage = "Không thể kết nối với Firebase Functions. Hãy kiểm tra emulators có đang chạy không.";
      } else if (err.code === 'unauthenticated') {
        errorMessage = "Bạn cần đăng nhập để tạo môn học.";
      } else if (err.code === 'permission-denied') {
        errorMessage = "Bạn không có quyền tạo môn học.";
      } else if (err.code === 'invalid-argument') {
        errorMessage = "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.";
      } else if (err.code === 'internal') {
        errorMessage = "Lỗi server. Hãy khởi động lại emulators và thử lại.";
      } else if (err.message) {
        errorMessage = `Lỗi: ${err.message}`;
      }
      
      setError(errorMessage);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-lg">
      <div className="text-center mb-8">
        <BookPlus className="mx-auto h-12 w-12 text-blue-600" />
        <h1 className="text-3xl font-bold text-gray-800 mt-4">Tạo môn học mới</h1>
        <p className="text-gray-500 mt-2">Điền thông tin cơ bản để bắt đầu môn học của bạn.</p>
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="space-y-6">
          <div>
            <label htmlFor="courseName" className="block text-sm font-semibold text-gray-700 mb-2">Tên môn học</label>
            <input
              id="courseName"
              type="text"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              placeholder="Ví dụ: Lập trình Web nâng cao"
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
              required
            />
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">Mô tả môn học</label>
            <textarea
              id="description"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả ngắn gọn về nội dung, mục tiêu của môn học..."
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
            />
          </div>
        </div>

        {/* Hiển thị lỗi nếu có */}
        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-red-600 font-medium">{error}</p>
                {error.includes('emulators') && (
                  <div className="mt-2 text-sm text-red-500">
                    <p><strong>Để khắc phục:</strong></p>
                    <ol className="list-decimal list-inside mt-1 space-y-1">
                      <li>Dừng tất cả emulators hiện tại (Ctrl+C)</li>
                      <li>Chạy script: <code className="bg-red-100 px-1 py-0.5 rounded">start-emulators.bat</code></li>
                      <li>Hoặc chạy lệnh: <code className="bg-red-100 px-1 py-0.5 rounded">firebase emulators:start</code></li>
                    </ol>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="mt-8">
          <button 
            type="submit" 
            disabled={isCreating}
            className="w-full flex items-center justify-center gap-3 bg-blue-600 text-white font-bold py-4 px-6 rounded-lg hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isCreating ? (
              <>
                <Loader2 className="animate-spin" />
                Đang tạo...
              </>
            ) : (
              'Tạo môn học'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateCoursePage;