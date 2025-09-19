// web/src/pages/teacher/Dashboard.tsx

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Book, Users, FileText, ArrowRight, Loader2, Settings } from 'lucide-react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../lib/firebase';
import FirebaseConfigGuide from '../../components/FirebaseConfigGuide';

type Course = {
  id: string;
  name: string;
  studentCount: number;
  examCount: number;
};

const TeacherDashboard = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showConfigGuide, setShowConfigGuide] = useState(false);

    const fetchCourses = async () => {
      try {
      setIsLoading(true);
      setError(null);
      
        const getCoursesFunction = httpsCallable(functions, 'getCoursesByTeacher');
        const result = await getCoursesFunction();
      
      // Xử lý trường hợp result.data có thể là null hoặc undefined
      if (result.data) {
        setCourses(result.data as Course[]);
      } else {
        setCourses([]); // Đặt danh sách trống nếu không có dữ liệu
      }
      } catch (err: any) {
        console.error("Error fetching courses:", err);
      
      // Xử lý các loại lỗi khác nhau
      if (err.code === 'unauthenticated') {
        setError("Bạn cần đăng nhập để xem danh sách môn học.");
      } else if (err.code === 'permission-denied') {
        setError("Bạn không có quyền truy cập danh sách môn học.");
      } else if (err.code === 'functions/unavailable') {
        setError("Không thể kết nối với Firebase Functions. Có thể emulator chưa chạy hoặc cấu hình Firebase chưa đúng.");
        setShowConfigGuide(true);
      } else {
        setError("Không thể tải danh sách môn học. Vui lòng thử lại sau.");
      }
      
      // Đặt danh sách trống khi có lỗi để vẫn hiển thị UI tạo môn học
      setCourses([]);
      } finally {
        setIsLoading(false);
      }
    };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleRefresh = () => {
    fetchCourses();
  };

  if (isLoading) {
    return (
        <div className="flex justify-center items-center h-64">
            <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
        </div>
    );
  }

  // Hiển thị hướng dẫn cấu hình Firebase nếu cần
  if (showConfigGuide) {
    return <FirebaseConfigGuide />;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Các môn học của bạn</h1>
        <Link to="/teacher/courses/new" className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-5 py-3 rounded-lg hover:bg-blue-700 transition-transform hover:scale-105 shadow-lg">
          <PlusCircle className="w-5 h-5" />
          Tạo môn học mới
        </Link>
      </div>

      {/* Hiển thị lỗi nếu có */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center justify-between">
            <p className="text-red-600">{error}</p>
            <div className="flex items-center gap-2">
              {error.includes('Firebase Functions') && (
                <button
                  onClick={() => setShowConfigGuide(true)}
                  className="flex items-center gap-2 px-3 py-1 bg-red-100 hover:bg-red-200 text-red-700 rounded text-sm transition-colors"
                >
                  <Settings className="h-4 w-4" />
                  Xem hướng dẫn cấu hình
                </button>
              )}
              <button
                onClick={handleRefresh}
                className="flex items-center gap-2 px-3 py-1 bg-red-100 hover:bg-red-200 text-red-700 rounded text-sm transition-colors"
              >
                Thử lại
              </button>
            </div>
          </div>
        </div>
      )}

      {courses.length === 0 ? (
        <div className="text-center py-20 px-6 bg-white rounded-lg shadow-md border-2 border-dashed border-gray-300">
          <Book className="mx-auto h-16 w-16 text-gray-400" />
          <h2 className="mt-4 text-xl font-semibold text-gray-800">Bạn chưa tạo môn học nào</h2>
          <p className="mt-2 text-gray-500">Hãy bắt đầu bằng cách tạo môn học đầu tiên của bạn.</p>
          <Link to="/teacher/courses/new" className="mt-6 inline-block bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-700 transition-all">
            Tạo môn học ngay
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map(course => (
             <div key={course.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition-shadow flex flex-col">
                <div className="flex-grow">
                    <h3 className="text-lg font-bold text-blue-800">{course.name}</h3>
                    <p className="text-gray-500 text-sm mt-1">ID Môn học: {course.id}</p>
                    <div className="mt-4 flex items-center gap-6 text-sm text-gray-600">
                        <span className="flex items-center gap-1.5"><Users className="w-4 h-4" /> {course.studentCount} sinh viên</span>
                        <span className="flex items-center gap-1.5"><FileText className="w-4 h-4" /> {course.examCount} đề thi</span>
                    </div>
                </div>
                <div className="mt-6 pt-4 border-t">
                    <Link to={`/teacher/courses/${course.id}`} className="text-blue-600 font-semibold hover:underline flex items-center justify-between">
                        <span>Quản lý môn học</span>
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;