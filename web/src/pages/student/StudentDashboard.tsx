// trang tổng quan dành cho sinh viên 

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, Book, Loader2 } from 'lucide-react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../lib/firebase';

// Định nghĩa kiểu dữ liệu cho một môn học
type Course = {
  id: string;
  name: string;
  teacherName: string;
  examCount: number;
};

const StudentDashboard = () => {
  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [courseId, setCourseId] = useState('');
  const [joinStatus, setJoinStatus] = useState({ message: '', type: '' });
  const [isJoining, setIsJoining] = useState(false);

  // Hàm tải các môn học đã tham gia
  const fetchEnrolledCourses = async () => {
    setLoading(true);
    try {
      const getCoursesFunc = httpsCallable(functions, 'getEnrolledCourses');
      const result = await getCoursesFunc();
      setEnrolledCourses(result.data as Course[]);
    } catch (err: any) {
      console.error("Lỗi khi tải môn học:", err);
      setError("Không thể tải danh sách môn học của bạn.");
    } finally {
      setLoading(false);
    }
  };

  // Tải dữ liệu khi component được mount
  useEffect(() => {
    fetchEnrolledCourses();
  }, []);

  // Hàm xử lý khi sinh viên nhấn nút tham gia
  const handleJoinCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId.trim()) return;

    setIsJoining(true);
    setJoinStatus({ message: 'Đang gửi yêu cầu...', type: 'info' });

    try {
      const requestFunc = httpsCallable(functions, 'requestToJoinCourse');
      const result = await requestFunc({ courseId: courseId.trim() });
      setJoinStatus({ message: (result.data as any).message, type: 'success' });
    } catch (err: any) {
      setJoinStatus({ message: 'Lỗi: ' + err.message, type: 'error' });
    } finally {
      setIsJoining(false);
      setCourseId('');
    }
  };

  const renderContent = () => {
    if (loading) {
      return <div className="flex justify-center items-center py-20"><Loader2 className="h-12 w-12 animate-spin text-blue-600" /></div>;
    }
    if (error) {
      return <p className="text-center text-red-600 bg-red-100 p-4 rounded-lg">{error}</p>;
    }
    if (enrolledCourses.length === 0) {
      return (
        <div className="text-center py-16 px-6 border-2 border-dashed rounded-lg">
          <Book className="mx-auto h-16 w-16 text-gray-400" />
          <h2 className="mt-4 text-xl font-semibold text-gray-800">Chưa có môn học nào</h2>
          <p className="mt-2 text-gray-500">
            Bạn chưa tham gia môn học nào. Hãy sử dụng form bên trên để tham gia môn học mới.
          </p>
          <p className="mt-2 text-sm text-gray-400">Gợi ý: Liên hệ với giáo viên để lấy ID môn học.</p>
        </div>
      );
    }
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {enrolledCourses.map((course) => (
          <div key={course.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition-shadow flex flex-col">
            <div className="flex-grow">
              <h3 className="text-lg font-bold text-blue-700">{course.name}</h3>
              <p className="text-gray-600 mt-2">Giảng viên: {course.teacherName}</p>
              <p className="text-gray-500 text-sm mt-1">ID Môn học: {course.id}</p>
            </div>
            <div className="mt-4 pt-4 border-t flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">{course.examCount || 0} bài kiểm tra</span>
              <Link to={`/student/courses/${course.id}`} className="text-blue-600 font-semibold hover:underline flex items-center gap-1">
                Vào học
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Tham gia môn học mới */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Tham gia môn học mới</h2>
        <form onSubmit={handleJoinCourse} className="flex items-center gap-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              placeholder="Nhập ID môn học..."
              className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              disabled={isJoining}
            />
          </div>
          <button
            type="submit"
            className="bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:bg-gray-400"
            disabled={isJoining}
          >
            {isJoining ? <Loader2 className="animate-spin h-5 w-5"/> : 'Tham gia'}
          </button>
        </form>
        {joinStatus.message && (
          <p className={`mt-4 text-center text-sm rounded p-2 ${
              joinStatus.type === 'success' ? 'bg-green-100 text-green-800' : 
              joinStatus.type === 'error' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
          }`}>
            {joinStatus.message}
          </p>
        )}
      </div>

      {/* Các môn học đã tham gia */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Các môn học đã tham gia</h2>
        {renderContent()}
      </div>
    </div>
  );
};

export default StudentDashboard;