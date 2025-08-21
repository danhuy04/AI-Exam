import ExamForm from "../../../components/teacher/ExamForm";
import { useAuth } from "../../../providers/AuthProvider";
import { createExamDraft } from "../../../services/exams";
import { bulkSetQuestions } from "../../../services/questions";
import type { ExamType, Question } from "../../../../types";
import { useNavigate, useParams } from "react-router-dom";

export default function CreateExamPage() {
  const { courseId } = useParams();
  const { profile } = useAuth();
  const nav = useNavigate();

  const onGenerated = async (questions: Question[], meta: { title: string; type: ExamType; duration: number }) => {
    if (!profile) return;
    const examId = await createExamDraft(courseId!, meta.title, meta.type, meta.duration, profile.id);
    await bulkSetQuestions(courseId!, examId, questions);
    nav(`/teacher/courses/${courseId}/exams/${examId}`);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <h1 className="text-2xl font-semibold text-green-800">Tạo đề mới</h1>
      <ExamForm onGenerated={onGenerated} />
    </div>
  );
}
