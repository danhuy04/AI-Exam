// src/pages/teacher/Exams/ExamEditorPage.tsx
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  documentId,
} from "firebase/firestore";
import { db } from "../../../lib/firebase";

type Q = {
  text: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
};

export default function ExamEditorPage() {
  const { courseId, examId } = useParams();

  const [exam, setExam] = useState<any>(null);
  // ✅ ĐÚNG: mảng các { id, ...Q }
  const [questions, setQuestions] = useState<Array<Q & { id: string }>>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!courseId || !examId) return;

    getDoc(doc(db, "courses", courseId, "exams", examId)).then((s) =>
      setExam({ id: s.id, ...s.data() })
    );

    const q = query(
      collection(db, "courses", courseId, "exams", examId, "questions"),
      orderBy(documentId()) // sắp theo q1, q2, q3...
    );

    return onSnapshot(q, (snap) => {
      const arr: Array<Q & { id: string }> = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Q),
      }));
      setQuestions(arr);
    });
  }, [courseId, examId]);

  const saveQuestion = async (qid: string, data: Partial<Q>) => {
    if (!courseId || !examId) return;
    await updateDoc(
      doc(db, "courses", courseId, "exams", examId, "questions", qid),
      data as any
    );
  };

  const togglePublish = async () => {
    if (!courseId || !examId || !exam) return;
    const next = exam.status === "published" ? "draft" : "published";
    setSaving(true);
    await updateDoc(doc(db, "courses", courseId, "exams", examId), {
      status: next,
    });
    setSaving(false);
  };

  if (!exam) return <div className="p-6">Đang tải...</div>;

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-gray-500">
            <Link
              to={`/teacher/courses/${courseId}`}
              className="hover:underline"
            >
              ← Quay lại môn
            </Link>
          </div>
          <h1 className="text-2xl font-bold text-green-900">{exam.title}</h1>
          <div className="text-sm text-gray-600">
            Loại: {exam.type} • Thời lượng: {exam.duration}’ • Trạng thái:{" "}
            <b
              className={
                exam.status === "published" ? "text-green-700" : "text-orange-600"
              }
            >
              {exam.status}
            </b>
          </div>
        </div>
        <button
          onClick={togglePublish}
          disabled={saving}
          className={`px-4 py-2 rounded-xl ${
            exam.status === "published"
              ? "border border-orange-300 text-orange-700 hover:bg-orange-50"
              : "bg-green-600 text-white hover:bg-green-700"
          } disabled:opacity-60`}
        >
          {saving
            ? "Đang cập nhật..."
            : exam.status === "published"
            ? "Unpublish"
            : "Publish"}
        </button>
      </div>

      <div className="space-y-4">
        {questions.map((q, idx) => (
          <QuestionItem
            key={q.id}
            q={q}
            idx={idx}
            onChange={(patch) => saveQuestion(q.id, patch)}
          />
        ))}
        {questions.length === 0 && (
          <div className="text-sm text-gray-500">Chưa có câu hỏi.</div>
        )}
      </div>
    </div>
  );
}

function QuestionItem({
  q,
  idx,
  onChange,
}: {
  q: Q & { id: string };
  idx: number;
  onChange: (p: Partial<Q>) => void;
}) {
  const [local, setLocal] = useState<Q>({
    text: q.text,
    options: [...q.options] as [string, string, string, string],
    correctIndex: q.correctIndex,
  });

  useEffect(() => {
    setLocal({
      text: q.text,
      options: [...q.options] as [string, string, string, string],
      correctIndex: q.correctIndex,
    });
  }, [q.id, q.text, q.correctIndex, q.options]);

  const save = async () => {
    await onChange(local);
  };

  return (
    <div className="rounded-xl border p-4 bg-white">
      <div className="text-sm text-gray-500 mb-2">Câu {idx + 1}</div>
      <textarea
        value={local.text}
        onChange={(e) => setLocal((s) => ({ ...s, text: e.target.value }))}
        className="w-full rounded-xl border-gray-200 focus:border-green-400 focus:ring-green-400"
        rows={2}
      />
      <div className="grid md:grid-cols-2 gap-3 mt-3">
        {(["A", "B", "C", "D"] as const).map((k, i) => (
          <div
            key={i}
            className={`rounded-lg border p-2 ${
              local.correctIndex === i ? "border-green-400" : ""
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-500">Đáp án {k}</div>
              <label className="flex items-center gap-1 text-xs text-green-700">
                <input
                  type="radio"
                  name={`c${q.id}`}
                  checked={local.correctIndex === i}
                  onChange={() =>
                    setLocal((s) => ({ ...s, correctIndex: i as 0 | 1 | 2 | 3 }))
                  }
                />
                Đúng
              </label>
            </div>
            <input
              value={local.options[i]}
              onChange={(e) => {
                const arr = [...local.options] as [
                  string,
                  string,
                  string,
                  string
                ];
                arr[i] = e.target.value;
                setLocal((s) => ({ ...s, options: arr }));
              }}
              className="mt-1 w-full rounded-lg border-gray-200 focus:border-green-400 focus:ring-green-400"
            />
          </div>
        ))}
      </div>
      <div className="mt-3">
        <button
          onClick={save}
          className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700"
        >
          Lưu câu hỏi
        </button>
      </div>
    </div>
  );
}
