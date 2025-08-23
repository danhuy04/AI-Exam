import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { addDoc, collection, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { db, auth } from "../../../lib/firebase";

type Q = { text: string; options: [string,string,string,string]; correctIndex: 0|1|2|3 };

export default function CreateExamPage() {
  const { courseId } = useParams();
  const nav = useNavigate();
  const uid = auth.currentUser?.uid!;
  const [topic, setTopic] = useState("");
  const [num, setNum] = useState(5);
  const [duration, setDuration] = useState(30);
  const [type, setType] = useState<"quiz"|"practice">("quiz");
  const [loading, setLoading] = useState(false);
  const endpoint = import.meta.env.VITE_AI_ENDPOINT as string;

  const generate = async (): Promise<Q[]> => {
    const res = await fetch(endpoint, {
      method:"POST",
      headers:{ "Content-Type":"application/json" },
      body: JSON.stringify({ topic, numQuestions: num, type })
    });
    if (!res.ok) throw new Error(await res.text());
    const json = await res.json();
    // backend có thể trả {questions} hoặc trả thẳng JSON; xử lý cả 2
    return (json.questions ?? json) as Q[];
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId) return;
    setLoading(true);
    try {
      const questions = await generate();
      // tạo exam
      const examRef = await addDoc(collection(db,"courses",courseId,"exams"), {
        title: topic,
        type,
        duration,
        status: "draft",
        createdBy: uid,
        createdAt: serverTimestamp(),
      });
      // lưu questions
      for (let i=0;i<questions.length;i++){
        await setDoc(doc(db,"courses",courseId,"exams",examRef.id,"questions",`q${i+1}`), questions[i]);
      }
      nav(`/teacher/courses/${courseId}/exams/${examRef.id}`);
    } catch (err) {
      alert("Tạo đề thất bại. Kiểm tra endpoint AI hoặc rules.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl">
      <div className="bg-white rounded-2xl shadow p-6 border border-green-100">
        <h1 className="text-2xl font-bold text-green-900">Tạo đề bằng AI</h1>
        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div>
            <label className="text-sm text-gray-600">Chủ đề / mô tả</label>
            <textarea className="mt-1 w-full rounded-xl border-gray-200 focus:border-green-400 focus:ring-green-400"
              rows={3} placeholder="Ví dụ: Đại số 10 – phương trình bậc nhất"
              value={topic} onChange={e=>setTopic(e.target.value)} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-sm text-gray-600">Số câu</label>
              <input type="number" min={1} max={50} value={num}
                onChange={e=>setNum(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border-gray-200 focus:border-green-400 focus:ring-green-400"/>
            </div>
            <div>
              <label className="text-sm text-gray-600">Thời lượng (phút)</label>
              <input type="number" min={5} max={180} value={duration}
                onChange={e=>setDuration(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border-gray-200 focus:border-green-400 focus:ring-green-400"/>
            </div>
            <div>
              <label className="text-sm text-gray-600">Loại đề</label>
              <select value={type} onChange={e=>setType(e.target.value as any)}
                className="mt-1 w-full rounded-xl border-gray-200 focus:border-green-400 focus:ring-green-400">
                <option value="quiz">Kiểm tra</option>
                <option value="practice">Ôn tập</option>
              </select>
            </div>
          </div>

          <button disabled={loading || !topic}
            className="w-full rounded-xl bg-green-600 text-white py-3 font-medium hover:bg-green-700 disabled:opacity-60">
            {loading ? "Đang sinh & lưu đề..." : "Sinh câu hỏi & lưu"}
          </button>
        </form>
      </div>
    </div>
  );
}
