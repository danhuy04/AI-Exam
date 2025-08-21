import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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

type Exam = {
  id: string;
  title: string;
  description?: string;
  assignedTo?: string[];
};

export default function StudentDashboard() {
  const nav = useNavigate();
  const [exams, setExams] = useState<Exam[]>([]);
  const [attemptedIds, setAttemptedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const user = auth.currentUser;

  useEffect(() => {
    const run = async () => {
      if (!user) return;
      setLoading(true);

      // 1) lấy các bài kiểm tra giao cho chính mình
      const q1 = query(
        collection(db, 'exams'),
        where('assignedTo', 'array-contains', user.uid)
      );
      const snap = await getDocs(q1);
      const rows: Exam[] = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
      setExams(rows);

      // 2) lấy những bài đã làm (attempts)
      const q2 = query(
        collection(db, 'attempts'),
        where('studentId', '==', user.uid),
        orderBy('submittedAt', 'desc')
      );
      const aSnap = await getDocs(q2);
      setAttemptedIds(new Set(aSnap.docs.map((d) => (d.data() as any).examId)));

      setLoading(false);
    };
    run();
  }, [user]);

  const empty = useMemo(() => !loading && exams.length === 0, [loading, exams]);

  const goto = (examId: string, done: boolean) => {
    if (done) nav('/student/results'); // đã làm → xem kết quả
    else nav(`/student/exam/${examId}`); // chưa làm → vào thi
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Bài kiểm tra của tôi</h1>

      {loading && <div>Đang tải…</div>}
      {empty && <div>Chưa có bài kiểm tra nào được giao.</div>}

      <div className="grid md:grid-cols-2 gap-4">
        {exams.map((e) => {
          const done = attemptedIds.has(e.id);
          return (
            <div key={e.id} className="border rounded-xl p-4 bg-white">
              <div className="font-semibold text-lg">{e.title}</div>
              <div className="text-sm text-gray-600 mb-3">{e.description}</div>
              <button
                onClick={() => goto(e.id, done)}
                className={`px-3 py-2 rounded-xl ${
                  done ? 'bg-gray-200' : 'bg-blue-600 text-white'
                }`}
              >
                {done ? 'Xem kết quả' : 'Vào làm bài'}
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-6">
        <Link to="/student/results" className="text-blue-600 hover:underline">
          Xem tất cả kết quả
        </Link>
      </div>
    </div>
  );
}
