import { useState } from "react";
import { useAuth } from "../../../providers/AuthProvider";
import { createCourse } from "../../../services/courses";
import { useNavigate } from "react-router-dom";

export default function CreateCoursePage() {
  const { profile } = useAuth();
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setLoading(true);
    const id = await createCourse(title, profile.id);
    setLoading(false);
    nav(`/teacher/courses/${id}`);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <h1 className="text-2xl font-semibold text-green-800">Tạo môn học</h1>
      <form onSubmit={submit} className="bg-white p-4 rounded-xl border border-green-100 shadow-sm">
        <label className="text-sm text-gray-600">Tên môn</label>
        <input value={title} onChange={(e)=>setTitle(e.target.value)} className="mt-1 w-full rounded-lg border-gray-200 focus:border-green-400 focus:ring-green-400" placeholder="Toán 10 – Đại số"/>
        <button disabled={loading || !title} className="mt-4 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-60">
          {loading ? "Đang tạo..." : "Tạo môn"}
        </button>
      </form>
    </div>
  );
}
