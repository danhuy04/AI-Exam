import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../providers/AuthProvider";
import useCourses from "../../hooks/useCourses";
import CourseCard from "../../components/teacher/CourseCard";

export default function TeacherDashboard() {
  const { profile } = useAuth();
  const nav = useNavigate();
  const { rows } = useCourses(profile?.id);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-green-100 to-emerald-100 p-6 border border-green-200">
        <h1 className="text-2xl font-bold text-green-900">Khóa học của tôi</h1>
        <p className="text-green-700 mt-1">Xin chào, {profile?.displayName || profile?.email}</p>
        <div className="mt-3">
          <Link to="/teacher/courses/new" className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700">Tạo môn học</Link>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {rows.map((c) => (
          <CourseCard key={c.id} title={c.title} joinCode={c.joinCode} onOpen={() => nav(`/teacher/courses/${c.id}`)} />
        ))}
        {rows.length === 0 && <p className="text-gray-500">Bạn chưa có môn học nào.</p>}
      </div>
    </div>
  );
}
