// src/pages/admin/TeacherApprovals.tsx
import { useEffect, useState } from 'react';
import { db } from '../../lib/firebase';
import {
  collection,
  getDocs,
  query,
  where,
  updateDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';

type Row = {
  id: string;       // uid
  email?: string;
  name?: string;
  wantTeacher?: boolean;
  role?: 'student' | 'teacher' | 'admin';
};

export default function TeacherApprovals() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      setError(null);
      setLoading(true);
      // Lấy các user đang xin làm giáo viên
      const q = query(
        collection(db, 'users'),
        where('role', '==', 'student'),
        where('wantTeacher', '==', true)
      );
      const snap = await getDocs(q);
      setRows(snap.docs.map(d => ({ id: d.id, ...(d.data() as any) })));
    } catch (e: any) {
      console.error(e);
      setError('Không tải được danh sách. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const approve = async (uid: string) => {
    try {
      await updateDoc(doc(db, 'users', uid), {
        role: 'teacher',
        wantTeacher: false,
        approvedAt: serverTimestamp(),
      });
      // Cập nhật UI
      setRows(prev => prev.filter(x => x.id !== uid));
      alert('Đã duyệt thành giáo viên.');
    } catch (e: any) {
      console.error(e);
      alert('Duyệt thất bại. Kiểm tra rules hoặc quyền admin.');
    }
  };

  const reject = async (uid: string) => {
    try {
      await updateDoc(doc(db, 'users', uid), {
        wantTeacher: false, // bỏ yêu cầu, vẫn là student
        rejectedAt: serverTimestamp(),
      });
      setRows(prev => prev.filter(x => x.id !== uid));
      alert('Đã từ chối yêu cầu.');
    } catch (e: any) {
      console.error(e);
      alert('Từ chối thất bại.');
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">Yêu cầu xét duyệt giáo viên</h1>
        <button
          onClick={load}
          className="px-3 py-1 rounded-xl border bg-white hover:bg-gray-50"
        >
          Làm mới
        </button>
      </div>

      {loading && <div>Đang tải…</div>}
      {error && <div className="text-rose-600">{error}</div>}
      {!loading && rows.length === 0 && <div>Không có yêu cầu nào.</div>}

      <div className="space-y-2">
        {rows.map((u) => (
          <div
            key={u.id}
            className="flex items-center justify-between border rounded-xl p-3 bg-white"
          >
            <div>
              <div className="font-medium">{u.email ?? '(không email)'}</div>
              <div className="text-xs text-gray-500">
                UID: {u.id} &middot; Vai trò hiện tại: {u.role ?? 'student'}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => reject(u.id)}
                className="px-3 py-1 rounded-xl border bg-white hover:bg-gray-50"
              >
                Từ chối
              </button>
              <button
                onClick={() => approve(u.id)}
                className="px-3 py-1 rounded-xl bg-blue-600 text-white"
              >
                Duyệt giáo viên
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
