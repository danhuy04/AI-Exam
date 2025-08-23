import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { auth, db } from "../../lib/firebase";
import { collectionGroup, getDoc, getDocs, orderBy, query, where } from "firebase/firestore";

type Row = {
  id: string;
  courseId: string;
  examId: string;
  score: number;
  submittedAt: any;
  title?: string;
};

export default function Results() {
  const uid = auth.currentUser?.uid!;
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const q = query(
        collectionGroup(db, "attempts"),
        where("studentId", "==", uid),
        orderBy("submittedAt", "desc")
      );
      const snap = await getDocs(q);
      const rows: Row[] = [];
      for (const d of snap.docs) {
        const examRef = d.ref.parent.parent!; // .../exams/{examId}
        const courseRef = examRef.parent.parent!; // .../courses/{courseId}
        const exam = await getDoc(examRef);
        rows.push({
          id: d.id,
          courseId: courseRef.id,
          examId: examRef.id,
          score: (d.data() as any).score,
          submittedAt: (d.data() as any).submittedAt,
          title: (exam.data() as any)?.title,
        });
      }
      setItems(rows);
      setLoading(false);
    })();
  }, [uid]);

  if (loading) return <div className="p-6">Đang tải kết quả…</div>;

  return (
    <div className="p-6 space-y-4">
      <div className="text-sm text-gray-500">
        <Link to="/student" className="hover:underline">← Quay lại</Link>
      </div>
      <h1 className="text-2xl font-bold text-green-900">Kết quả của tôi</h1>

      <div className="space-y-2">
        {items.map((r) => (
          <div key={r.id} className="rounded-xl border p-3 bg-white flex items-center justify-between">
            <div>
              <div className="font-medium">{r.title ?? r.examId}</div>
              <div className="text-xs text-gray-500">Exam: {r.examId} • Course: {r.courseId}</div>
            </div>
            <div className="text-green-700 font-semibold">{r.score}%</div>
          </div>
        ))}
        {items.length === 0 && <div className="text-sm text-gray-500">Chưa có bài nộp.</div>}
      </div>
    </div>
  );
}
