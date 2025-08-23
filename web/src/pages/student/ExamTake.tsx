import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { addDoc, collection, doc, getDoc, getDocs, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../lib/firebase";

type Q = { text: string; options: [string,string,string,string]; correctIndex: 0|1|2|3 };

export default function ExamTake() {
  const { courseId, examId } = useParams();
  const nav = useNavigate();
  const uid = auth.currentUser?.uid!;

  const [exam, setExam] = useState<any>(null);
  const [questions, setQuestions] = useState<Q[]>([]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [startedAt, setStartedAt] = useState<Date | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Timer
  const [remain, setRemain] = useState<number>(0); // seconds
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    (async () => {
      if (!courseId || !examId) return;
      const exSnap = await getDoc(doc(db, "courses", courseId, "exams", examId));
      if (!exSnap.exists()) return;
      const ex = { id: exSnap.id, ...exSnap.data() } as any;
      setExam(ex);

      const qs = await getDocs(collection(db, "courses", courseId, "exams", examId, "questions"));
      const list = qs.docs.map((d) => d.data() as Q);
      setQuestions(list);
      setAnswers(Array(list.length).fill(-1));

      setStartedAt(new Date());
      setRemain((ex.duration ?? 30) * 60);
    })();
    return () => { if (timerRef.current) window.clearInterval(timerRef.current); };
  }, [courseId, examId]);

  // countdown
  useEffect(() => {
    if (remain <= 0 || submitting) return;
    timerRef.current = window.setInterval(() => {
      setRemain((s) => s - 1);
    }, 1000);
    return () => { if (timerRef.current) window.clearInterval(timerRef.current); };
  }, [submitting]);

  useEffect(() => {
    if (remain <= 0 && questions.length > 0 && !submitting) {
      onSubmit(true); // auto submit
    }
  }, [remain]);

  const scorePercent = (ans: number[]) => {
    let correct = 0;
    questions.forEach((q, i) => { if (ans[i] === q.correctIndex) correct++; });
    return Math.round((correct / questions.length) * 100);
    };

  const onSelect = (i: number, opt: number) =>
    setAnswers((arr) => {
      const c = arr.slice(); c[i] = opt; return c;
    });

  const onSubmit = async (auto = false) => {
    if (!courseId || !examId || !uid) return;
    setSubmitting(true);
    try {
      const final = answers.slice();
      const score = scorePercent(final);
      await addDoc(collection(db, "courses", courseId, "exams", examId, "attempts"), {
        studentId: uid,
        answers: final,
        score,
        startedAt: startedAt ? startedAt : serverTimestamp(),
        submittedAt: serverTimestamp(),
        autoSubmit: auto,
      });
      alert(`Nộp bài thành công! Điểm: ${score}%`);
      nav("/student/results");
    } catch (e) {
      console.error(e);
      alert("Nộp bài thất bại.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!exam) return <div className="p-6">Đang tải đề…</div>;

  const mm = Math.floor(remain / 60);
  const ss = remain % 60;

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-sm text-gray-500">
            <Link to="/student" className="hover:underline">← Quay lại</Link>
          </div>
          <h1 className="text-2xl font-bold text-green-900">{exam.title}</h1>
          <div className="text-sm text-gray-600">Thời lượng: {exam.duration} phút • Loại: {exam.type}</div>
        </div>
        <div className="rounded-xl bg-green-600 text-white px-4 py-2 text-lg font-semibold">
          {mm.toString().padStart(2,"0")}:{ss.toString().padStart(2,"0")}
        </div>
      </div>

      <div className="space-y-4">
        {questions.map((q, i) => (
          <div key={i} className="rounded-xl border p-4 bg-white">
            <div className="font-medium">Câu {i + 1}</div>
            <div className="mt-2">{q.text}</div>
            <div className="grid md:grid-cols-2 gap-3 mt-3">
              {q.options.map((opt, idx) => (
                <label key={idx} className={`rounded-lg border p-2 cursor-pointer ${answers[i]===idx?'border-green-500 bg-green-50':''}`}>
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`q${i}`}
                      checked={answers[i] === idx}
                      onChange={() => onSelect(i, idx)}
                    />
                    <span>{String.fromCharCode(65 + idx)}. {opt}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-500">* Hệ thống sẽ tự động nộp khi hết giờ.</div>
        <button
          onClick={() => onSubmit(false)}
          disabled={submitting}
          className="px-6 py-3 rounded-xl bg-green-600 text-white hover:bg-green-700 disabled:opacity-60"
        >
          {submitting ? "Đang nộp…" : "Nộp bài"}
        </button>
      </div>
    </div>
  );
}
