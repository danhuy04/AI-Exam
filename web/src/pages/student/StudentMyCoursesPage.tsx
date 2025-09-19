// trang hiển thị danh sách các môn học mà sinh viên đã tham gia

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Book, Loader2 } from 'lucide-react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../lib/firebase';

// Định nghĩa kiểu dữ liệu cho một môn học
type Course = {
  id: string;
  name: string;
  teacherName: string;
  examCount: number;
};

const StudentMyCoursesPage = () => {
  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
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
    fetchEnrolledCourses();
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center py-20"><Loader2 className="h-12 w-12 animate-spin text-blue-600" /></div>;
  }

  if (error) {
    return <p className="text-center text-red-600 bg-red-100 p-4 rounded-lg">{error}</p>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Các môn học của tôi</h1>
      {enrolledCourses.length === 0 ? (
        <div className="text-center py-16 px-6 bg-white rounded-lg shadow-md border-2 border-dashed">
          <Book className="mx-auto h-16 w-16 text-gray-400" />
          <h2 className="mt-4 text-xl font-semibold text-gray-800">Bạn chưa tham gia môn học nào</h2>
          <p className="mt-2 text-gray-500">
            Hãy quay lại Bảng điều khiển để sử dụng ID và tham gia một môn học mới.
          </p>
          <Link to="/student" className="mt-6 inline-block bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-700">
            Về Bảng điều khiển
          </Link>
        </div>
      ) : (
        // Hiển thị danh sách các môn học đã tham gia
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
                {/* Link này sẽ trỏ đến trang chi tiết */}
                <Link to={`/student/courses/${course.id}`} className="text-blue-600 font-semibold hover:underline flex items-center gap-1">
                  Vào học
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

export default StudentMyCoursesPage;