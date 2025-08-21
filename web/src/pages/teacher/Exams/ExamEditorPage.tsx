import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import useQuestions from "../../../hooks/useQuestions";
import QuestionItem from "../../../components/teacher/QuestionItem";
import PublishBar from "../../../components/teacher/PublishBar";
import { bulkSetQuestions } from "../../../services/questions";
import { publishExam } from "../../../services/exams";
import type { Question } from "../../../../types";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../../lib/firebase";

export default function ExamEditorPage() {
  const { courseId, examId } = useParams();
  const { rows } = useQuestions(courseId, examId);
  const [local, setLocal] = useState<Question[]>([]);
  const [title, setTitle] = useState("");

  useEffect(() => { setLocal(rows.map((r)=>({ text:r.text, options:r.options, correctIndex:r.correctIndex } as Question))); }, [rows]);
  useEffect(() => { (async () => {
    const d = await getDoc(doc(db, "courses", courseId!, "exams", examId!));
    if (d.exists()) setTitle((d.data() as any).title || "");
  })(); }, [courseId, examId]);

  const save = async () => {
    await bulkSetQuestions(courseId!, examId!, local);
    alert("Đã lưu nháp.");
  };
  const publish = async () => {
    await save();
    await publishExam(courseId!, examId!);
    alert("Đã đăng đề!");
  };

  const updateOne = (i: number, q: Question) => {
    const arr = [...local]; arr[i] = q; setLocal(arr);
  };
  const removeOne = (i: number) => setLocal(local.filter((_, idx)=>idx!==i));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-green-800">Sửa đề: {title}</h1>
        <PublishBar onSave={save} onPublish={publish} />
      </div>
      <div className="space-y-3">
        {local.map((q, i) => (
          <QuestionItem key={i} q={q} onChange={(v)=>updateOne(i, v)} onDelete={()=>removeOne(i)} />
        ))}
        {local.length === 0 && <p className="text-gray-500">Chưa có câu hỏi.</p>}
      </div>
    </div>
  );
}
