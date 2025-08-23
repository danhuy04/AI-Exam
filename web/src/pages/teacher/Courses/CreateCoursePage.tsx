import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  addDoc,
  collection,
  serverTimestamp,
  setDoc,
  doc,
} from "firebase/firestore";
import { auth, db } from "../../../lib/firebase";
import { onAuthStateChanged} from "firebase/auth";
import type { User } from "firebase/auth";

function randJoinCode(n = 6) {
  const s = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
  return Array.from({ length: n }, () => s[Math.floor(Math.random() * s.length)]).join("");
}

export default function CreateCoursePage() {
  const nav = useNavigate();
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [title, setTitle] = useState("");
  const [joinCode, setJoinCode] = useState(randJoinCode());
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // đảm bảo có uid
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  const disabled = !title.trim() || !joinCode.trim() || !user?.uid;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled) return;

    setLoading(true);
    setMsg(null);
    try {
      // tạo courses/{courseId}
      const courseRef = await addDoc(collection(db, "courses"), {
        title: title.trim(),
        joinCode: joinCode.trim().toUpperCase(),
        teacherId: user!.uid,
        createdAt: serverTimestamp(),
      });

      // thêm thành viên teacher: members/{uid}
      await setDoc(doc(db, "courses", courseRef.id, "members", user!.uid), {
        userId: user!.uid,            // để query collectionGroup
        role: "teacher",
        joinedAt: serverTimestamp(),
      });

      // chuyển sang trang chi tiết môn
      nav(`/teacher/courses/${courseRef.id}`);
    } catch (err: any) {
      console.error(err);
      setMsg(err?.message || "Tạo môn thất bại. Kiểm tra quyền Firestore Rules.");
      alert(err?.message || "Tạo môn thất bại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="max-w-xl mx-auto bg-white rounded-2xl shadow p-6 border border-green-100">
        <h1 className="text-2xl font-bold text-green-900">Tạo môn học</h1>

        {msg && (
          <div className="mt-3 text-sm bg-red-50 text-red-700 border border-red-100 rounded-lg p-3">
            {msg}
          </div>
        )}

        {!user && (
          <div className="mt-3 text-sm text-orange-700 bg-orange-50 border border-orange-100 rounded-lg p-3">
            Chưa xác định người dùng. Vui lòng đăng nhập lại.
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div>
            <label className="text-sm text-gray-600">Tên môn học</label>
            <input
              className="mt-1 w-full rounded-xl border-gray-200 focus:border-green-400 focus:ring-green-400"
              placeholder="Toán 10 – Đại số"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm text-gray-600">Mã tham gia (joinCode)</label>
            <div className="flex gap-2 mt-1">
              <input
                className="flex-1 rounded-xl border-gray-200 focus:border-green-400 focus:ring-green-400 uppercase tracking-widest"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              />
              <button
                type="button"
                onClick={() => setJoinCode(randJoinCode())}
                className="px-3 rounded-lg border border-green-200 text-green-700 hover:bg-green-50"
              >
                Random
              </button>
            </div>
          </div>

          <button
            disabled={loading || disabled}
            className="w-full rounded-xl bg-green-600 text-white py-3 font-medium hover:bg-green-700 disabled:opacity-60"
          >
            {loading ? "Đang tạo..." : "Tạo môn"}
          </button>
        </form>
      </div>
    </div>
  );
}
