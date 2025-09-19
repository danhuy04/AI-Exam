// trang chi tiết môn học cho giáo viên

import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../../../lib/firebase';
import { Eye, PlusCircle, FileText, Edit, Trash2, Copy, Check, Loader2, UserPlus, AlertCircle, ChevronDown, ChevronUp, Users } from 'lucide-react';

// Định nghĩa một kiểu dữ liệu cho Môn học
type Course = {
  id: string;
  name: string;
  description: string;
  teacherId: string;
  teacherName: string;
};

// Định nghĩa kiểu cho Đề thi
type Exam = {
    id: string;
    title: string;
    type: 'test' | 'practice';
    isPublished: boolean;
};

// Định nghĩa kiểu cho Yêu cầu tham gia
type EnrollmentRequest = {
    studentId: string;
    studentEmail: string;
};

// Định nghĩa kiểu cho Sinh viên
type Student = {
    uid: string;
    email: string;
    displayName: string;
};


const TeacherCourseDetailPage = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [exams, setExams] = useState<Exam[]>([]);
  const [requests, setRequests] = useState<EnrollmentRequest[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasCopied, setHasCopied] = useState(false);
  const [showAllStudents, setShowAllStudents] = useState(false);

  const fetchAllData = useCallback(async () => {
    if (!courseId) {
      setError("Không tìm thấy ID môn học trong URL.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      //Chạy song song cả 4 yêu cầu lấy dữ liệu
      const [courseSnap, examsResult, requestsResult, studentsResult] = await Promise.all([
        getDoc(doc(db, 'courses', courseId)), // Lấy thông tin môn học
        httpsCallable(functions, 'getExamsByCourse')({ courseId }), // Lấy danh sách đề thi
        httpsCallable(functions, 'getEnrollmentRequests')({ courseId }), // Lấy danh sách yêu cầu tham gia
        httpsCallable(functions, 'getEnrolledStudents')({ courseId }), // Lấy danh sách sinh viên đã tham gia
      ]);

      if (courseSnap.exists()) {
        setCourse(courseSnap.data() as Course);
      } else {
        setError("Môn học này không tồn tại hoặc bạn không có quyền truy cập.");
        setLoading(false);
        return;
      }

      setExams(examsResult.data as Exam[]); // Cập nhật danh sách đề thi
      setRequests(requestsResult.data as EnrollmentRequest[]); // Cập nhật danh sách yêu cầu tham gia
      setStudents(studentsResult.data as Student[]); // Cập nhật danh sách sinh viên

    } 
    catch (err: any) { 
      console.error("Lỗi khi tải dữ liệu môn học:", err);
      setError("Đã có lỗi xảy ra khi tải dữ liệu: " + err.message);
    } finally {
      setLoading(false);
    }
  }, [courseId]); 

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleCopyToClipboard = () => {
    if (!course?.id) return;
    navigator.clipboard.writeText(course.id);
    setHasCopied(true);
    setTimeout(() => setHasCopied(false), 2000);
  };
  // Hàm xử lý khi giáo viên chấp nhận hoặc từ chối yêu cầu tham gia
  const handleManageRequest = async (studentId: string, action: 'approve' | 'reject') => {
      try {
          const manageFunc = httpsCallable(functions, 'manageEnrollmentRequest');
          await manageFunc({ courseId, studentId, action });
          alert(`Đã ${action === 'approve' ? 'chấp nhận' : 'từ chối'} sinh viên thành công.`);
          // Tải lại toàn bộ dữ liệu để cập nhật danh sách yêu cầu và danh sách sinh viên
          fetchAllData();
      } catch (err: any) {
          alert("Lỗi: " + err.message);
      }
  };
// Giới hạn hiển thị sinh viên
  const visibleStudents = showAllStudents ? students : students.slice(0, 5);

  // Hàm xử lý xóa đề thi 
  const handleDeleteExam = async (examId: string, examTitle: string) => {
      if (!window.confirm(`Bạn có chắc muốn xóa vĩnh viễn đề thi "${examTitle}"?`)) return;

      try {
          const deleteExamFunc = httpsCallable(functions, 'deleteExam');
          await deleteExamFunc({ courseId, examId });

          alert("Xóa đề thi thành công!");
          // Cập nhật lại UI bằng cách xóa đề thi khỏi danh sách hiện tại
          setExams(prevExams => prevExams.filter(exam => exam.id !== examId));
      } catch (err: any) {
          console.error("Lỗi khi xóa đề thi:", err);
          alert("Lỗi: " + err.message);
      }
  };

  if (loading) {
    return <div className="flex justify-center items-center p-10"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div>;
  }

  if (error) {
    return (
        <div className="text-center p-10 bg-white rounded-lg shadow-md">
            <AlertCircle className="h-12 w-12 mx-auto text-red-400" />
            <h2 className="mt-4 text-2xl font-bold text-red-600">Đã xảy ra lỗi</h2>
            <p className="mt-2 text-gray-600">{error}</p>
            <Link to="/teacher" className="mt-6 inline-block bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-700">
                Quay về Dashboard
            </Link>
        </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Thông tin môn học */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h1 className="text-3xl font-bold text-gray-800">{course?.name}</h1>
        <p className="text-gray-700 mt-4">{course?.description}</p>
        <div className="mt-4 pt-4 border-t flex items-center gap-4">
          <span className="font-semibold text-gray-800">ID Môn học:</span>
          <div className="flex items-center gap-2 bg-gray-100 rounded-md p-2">
            <code className="text-blue-700 font-mono">{course?.id}</code>
            <button onClick={handleCopyToClipboard} className="p-1.5 rounded-md hover:bg-gray-200" title="Sao chép ID">
              {hasCopied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4 text-gray-600" />}
            </button>
          </div>
        </div>
      </div>

      {/* Yêu cầu tham gia */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <UserPlus /> Yêu cầu tham gia đang chờ duyệt
        </h2>
        <div className="space-y-3">
            {requests.length > 0 ? (
                requests.map(req => (
                    <div key={req.studentId} className="flex items-center justify-between border rounded-lg p-3 bg-gray-50">
                        <div>
                            <div className="font-medium">{req.studentEmail}</div>
                            <div className="text-xs text-gray-500">UID: {req.studentId}</div>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => handleManageRequest(req.studentId, 'reject')} 
                            className="px-3 py-1 rounded-xl border bg-white hover:bg-red-50 text-sm">Từ chối</button>
                            <button onClick={() => handleManageRequest(req.studentId, 'approve')} 
                            className="px-3 py-1 rounded-xl bg-green-600 text-white text-sm">Chấp nhận</button>
                        </div>
                    </div>
                ))
            ) : (
                <p className="text-center text-gray-500 py-4">Không có yêu cầu nào đang chờ.</p>
            )}
        </div>
      </div>

      {/* Danh sách sinh viên */}
      <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                <Users /> Danh sách sinh viên ({students.length})
            </h2>
            <div className="space-y-3">
                {students.length > 0 ? (
                    visibleStudents.map(student => (
                        <div key={student.uid} className="flex items-center justify-between border-b pb-2">
                            <p className="font-medium">{student.displayName}</p>
                            <p className="text-sm text-gray-500">{student.email}</p>
                        </div>
                    ))
                ) : (
                    <p className="text-center text-gray-500 py-4">Chưa có sinh viên nào tham gia môn học.</p>
                )}
            </div>
            {students.length > 5 && (
                <div className="text-center mt-4">
                    <button onClick={() => setShowAllStudents(prev => !prev)} className="text-blue-600 font-semibold flex items-center gap-1 mx-auto">
                        {showAllStudents ? 'Thu gọn' : 'Xem thêm'}
                        {showAllStudents ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                </div>
            )}
        </div>

      {/* Danh sách đề thi */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <FileText /> Danh sách đề thi
          </h2>
          <Link to={`/teacher/courses/${courseId}/exams/new`} className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700">
            <PlusCircle className="w-5 h-5" />
            Tạo đề thi mới
          </Link>
        </div>
        <div className="space-y-4">
          {exams.length > 0 ? (
            exams.map(exam => (
              <div key={exam.id} className="border p-4 rounded-lg flex items-center justify-between hover:bg-gray-50">
                <div>
                  <h4 className="font-bold text-lg text-gray-800">{exam.title}</h4>
                  <div className="flex items-center gap-4 text-sm mt-1">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${exam.type === 'test' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>{exam.type === 'test' ? 'Kiểm tra' : 'Ôn tập'}</span>
                    {exam.isPublished ? (<span className="font-semibold text-green-600">Đã đăng</span>) : (<span className="font-semibold text-yellow-600">Bản nháp</span>)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link 
                      to={`/teacher/courses/${courseId}/exams/${exam.id}/submissions`} 
                      className="p-2 rounded-md text-gray-600 hover:bg-green-100 hover:text-green-700" 
                      title="Xem các bài nộp"
                  >
                      <Eye className="w-5 h-5" />
                  </Link>
                  <Link to={`/teacher/courses/${courseId}/exams/${exam.id}`} className="p-2 rounded-md text-gray-600 hover:bg-blue-100 hover:text-blue-700" title="Chỉnh sửa"><Edit className="w-5 h-5" /></Link>
                   <button 
                        onClick={() => handleDeleteExam(exam.id, exam.title)}
                        className="p-2 rounded-md text-gray-600 hover:bg-red-100 hover:text-red-700" 
                        title="Xóa"
                    >
                        <Trash2 className="w-5 h-5" />
                    </button>       
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500 py-8">Chưa có đề thi nào được tạo cho môn học này.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherCourseDetailPage;