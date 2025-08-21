import { useState } from "react";
import type { ExamType, Question } from "../../../types";
import { generateExamByAI } from "../../services/ai";

export default function ExamForm({ onGenerated }: { onGenerated: (questions: Question[], meta: { title: string; type: ExamType; duration: number }) => void }) {
  const [topic, setTopic] = useState("");
  const [num, setNum] = useState(10);
  const [duration, setDuration] = useState(20);
  const [type, setType] = useState<ExamType>("quiz");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const questions = await generateExamByAI({ topic, numQuestions: num, type });
      onGenerated(questions, { title: topic || "Đề mới", type, duration });
    } catch (e) {
      alert("Lỗi tạo đề từ AI");
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={submit} className="bg-white border border-green-100 p-4 rounded-xl shadow-sm">
      <h3 className="font-semibold text-green-800 mb-3">Tạo đề bằng AI</h3>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm text-gray-600">Chủ đề / mô tả</label>
          <input value={topic} onChange={(e)=>setTopic(e.target.value)} className="mt-1 w-full rounded-lg border-gray-200 focus:border-green-400 focus:ring-green-400" placeholder="Ví dụ: Đại số - phương trình bậc nhất"/>
        </div>
        <div>
          <label className="text-sm text-gray-600">Số câu</label>
          <input type="number" value={num} min={1} max={50} onChange={(e)=>setNum(+e.target.value)} className="mt-1 w-full rounded-lg border-gray-200 focus:border-green-400 focus:ring-green-400"/>
        </div>
        <div>
          <label className="text-sm text-gray-600">Thời gian (phút)</label>
          <input type="number" value={duration} min={5} max={180} onChange={(e)=>setDuration(+e.target.value)} className="mt-1 w-full rounded-lg border-gray-200 focus:border-green-400 focus:ring-green-400"/>
        </div>
        <div>
          <label className="text-sm text-gray-600">Loại</label>
          <select value={type} onChange={(e)=>setType(e.target.value as any)} className="mt-1 w-full rounded-lg border-gray-200 focus:border-green-400 focus:ring-green-400">
            <option value="quiz">quiz (kiểm tra)</option>
            <option value="practice">practice (ôn tập)</option>
          </select>
        </div>
      </div>
      <button disabled={loading} className="mt-4 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-60">
        {loading ? "Đang tạo..." : "Gửi AI tạo đề"}
      </button>
    </form>
  );
}
