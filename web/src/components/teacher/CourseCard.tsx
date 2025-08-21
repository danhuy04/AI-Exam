import JoinCodeBadge from "./JoinCodeBadge";

export default function CourseCard({ title, joinCode, onOpen }: { title: string; joinCode: string; onOpen: () => void }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-green-100 p-4 hover:shadow-md transition">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-green-800">{title}</h3>
        <JoinCodeBadge code={joinCode} />
      </div>
      <div className="mt-3">
        <button onClick={onOpen} className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700">Quản lý khóa học</button>
      </div>
    </div>
  );
}
