import type { Exam } from "../../../types";

export default function ExamCard({ exam, onEdit, onPublish, onDelete }: {
  exam: Exam & { id: string };
  onEdit: () => void; onPublish: () => void; onDelete: () => void;
}) {
  const badge = exam.status === "published" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700";
  return (
    <div className="bg-white rounded-xl shadow-sm p-4 border border-green-100">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-semibold text-green-800">{exam.title}</h4>
          <p className="text-sm text-gray-500">Loại: {exam.type} • Thời gian: {exam.duration} phút</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm ${badge}`}>{exam.status}</span>
      </div>
      <div className="mt-3 flex gap-2">
        <button onClick={onEdit} className="px-3 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700">Sửa</button>
        {exam.status === "draft" && (
          <button onClick={onPublish} className="px-3 py-2 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600">Đăng</button>
        )}
        <button onClick={onDelete} className="px-3 py-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200">Xóa</button>
      </div>
    </div>
  );
}
