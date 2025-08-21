import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { auth, db } from '../../lib/firebase';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';

type Question = {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
};

export default function ExamTake() {
  const { id: examId } = useParams();
  const nav = useNavigate();
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const user = auth.currentUser;

  useEffect(() => {
    const run = async () => {
      if (!examId) return;
      setLoading(true);

      // exam info
      const eDoc = await getDoc(doc(db, 'exams', examId));
      if (!eDoc.exists()) {
        alert('Bài kiểm tra không tồn tại.');
        nav('/student');
        return;
      }
      setTitle((eDoc.data() as any).title ?? 'Exam');

      // questions
      const qSnap = await getDocs(collection(db, 'exams', examId, 'questions'));
      const qs: Question[] = qSnap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
      setQuestions(qs);
      setAnswers(Array(qs.length).fill(-1)); // -1: chưa chọn

      setLoading(false);
    };
    run();
  }, [examId, nav]);

  const setAnswer = (idx: number, opt: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[idx] = opt;
      return next;
    });
  };

  const submit = async () => {
    if (!examId || !user) return;
    const total = questions.length;
    const correct = questions.reduce(
      (acc, q, i) => acc + (answers[i] === q.correctIndex ? 1 : 0),
      0
    );
    const score = Math.round((correct / Math.max(total, 1)) * 100);

    await addDoc(collection(db, 'attempts'), {
      examId,
      studentId: user.uid,
      answers,
      score,
      submittedAt: serverTimestamp(),
    });

    alert(`Nộp bài thành công. Điểm: ${score}`);
    nav('/student/results', { replace: true });
  };

  return (
    <div className="p-6">
      {loading ? (
        <div>Đang tải…</div>
      ) : (
        <>
          <h1 className="text-xl font-bold mb-4">{title}</h1>
          <div className="space-y-4">
            {questions.map((q, i) => (
              <div key={q.id} className="border rounded-xl p-4 bg-white">
                <div className="font-medium mb-2">
                  Câu {i + 1}. {q.text}
                </div>
                <div className="space-y-2">
                  {q.options.map((op, k) => (
                    <label key={k} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`q-${i}`}
                        checked={answers[i] === k}
                        onChange={() => setAnswer(i, k)}
                      />
                      <span>{op}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={submit}
            className="mt-6 px-4 py-2 rounded-xl bg-emerald-600 text-white disabled:opacity-60"
            disabled={questions.length === 0}
          >
            Nộp bài
          </button>
        </>
      )}
    </div>
  );
}
