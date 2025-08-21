import { useEffect, useState } from 'react';
import { auth, db } from '../../lib/firebase';
import {
  collection,
  getDocs,
  orderBy,
  query,
  where,
  doc,
  getDoc,
} from 'firebase/firestore';

type AttemptRow = {
  id: string;
  examId: string;
  score: number;
  submittedAt?: { seconds: number; nanoseconds: number };
  examTitle?: string;
};

export default function Results() {
  const user = auth.currentUser;
  const [rows, setRows] = useState<AttemptRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      if (!user) return;
      setLoading(true);

      const q1 = query(
        collection(db, 'attempts'),
        where('studentId', '==', user.uid),
        orderBy('submittedAt', 'desc')
      );
      const snap = await getDocs(q1);
      const attemptRows: AttemptRow[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as any),
      }));

      // nạp tiêu đề exam
      const withTitles: AttemptRow[] = [];
      for (const r of attemptRows) {
        const e = await getDoc(doc(db, 'exams', r.examId));
        withTitles.push({ ...r, examTitle: e.exists() ? (e.data() as any).title : 'Exam' });
      }
      setRows(withTitles);
      setLoading(false);
    };
    run();
  }, [user]);

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Kết quả của tôi</h1>
      {loading ? (
        <div>Đang tải…</div>
      ) : rows.length === 0 ? (
        <div>Chưa có kết quả.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-[680px] w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2 pr-4">Bài kiểm tra</th>
                <th className="py-2 pr-4">Điểm</th>
                <th className="py-2">Thời gian nộp</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b">
                  <td className="py-2 pr-4">{r.examTitle}</td>
                  <td className="py-2 pr-4 font-medium">{r.score}</td>
                  <td className="py-2">
                    {r.submittedAt
                      ? new Date(r.submittedAt.seconds * 1000).toLocaleString()
                      : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
