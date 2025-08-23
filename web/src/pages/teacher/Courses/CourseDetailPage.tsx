import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getCourse } from "../../../services/courses";
import useExams from "../../../hooks/useExams";
import ExamCard from "../../../components/teacher/ExamCard";
import { publishExam, deleteExam } from "../../../services/exams";

export default function CourseDetailPage() {
  const { courseId } = useParams();
  const [course, setCourse] = useState<any>(null);
  const { rows: exams } = useExams(courseId, "teacher");
  const nav = useNavigate();

  useEffect(() => { (async () => setCourse(await getCourse(courseId!)))(); }, [courseId]);
  if (!course) return <div className="text-gray-500">Đang tải...</div>;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-green-100 to-emerald-100 p-6 border border-green-200">
        <h1 className="text-2xl font-bold text-green-900">{course.title}</h1>
        <p className="text-sm text-green-700 mt-1">Mã tham gia: <b>{course.joinCode}</b></p>
        <div className="mt-3 flex gap-2">
          <Link to="exams/new" className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700">Tạo đề mới</Link>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-xl font-semibold text-green-800">Các bộ đề</h2>
        {exams.length === 0 && <p className="text-gray-500">Chưa có đề nào.</p>}
        <div className="grid md:grid-cols-2 gap-4">
          {exams.map((e) => (
            <ExamCard
              key={e.id}
              exam={e}
              onEdit={() => nav(`/teacher/courses/${courseId}/exams/${e.id}`)}
              onPublish={async () => { await publishExam(courseId!, e.id); alert("Đã đăng đề."); }}
              onDelete={async () => { await deleteExam(courseId!, e.id); }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
