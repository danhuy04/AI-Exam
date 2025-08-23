import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db, auth } from "../../lib/firebase";

export default function TeacherDashboard() {
  const uid = auth.currentUser?.uid!;
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    if (!uid) return;
    const q = query(collection(db,"courses"), where("teacherId","==",uid));
    return onSnapshot(q, snap => setItems(snap.docs.map(d=>({ id:d.id,...d.data() }))));
  }, [uid]);

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-green-900">Môn học của tôi</h1>
        <Link to="/teacher/courses/new" className="rounded-xl bg-green-600 text-white px-4 py-2 hover:bg-green-700">
          + Tạo môn
        </Link>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {items.map(c=>(
          <Link key={c.id} to={`/teacher/courses/${c.id}`}
            className="rounded-xl border p-4 hover:bg-green-50">
            <div className="font-semibold">{c.title}</div>
            <div className="text-sm text-gray-500 mt-1">Mã: <b>{c.joinCode}</b></div>
          </Link>
        ))}
        {items.length===0 && <div className="text-sm text-gray-500">Chưa có môn nào.</div>}
      </div>
    </div>
  );
}
