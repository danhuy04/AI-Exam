// src/pages/admin/Users.tsx
import { useEffect, useMemo, useState } from 'react';
import { db } from '../../lib/firebase';
import {
  collection,
  getDocs,
  updateDoc,
  doc,
  orderBy,
  query,
} from 'firebase/firestore';

type Role = 'student' | 'teacher' | 'admin';
type Row = { id: string; email?: string; name?: string; role?: Role; wantTeacher?: boolean };

export default function Users() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [qText, setQText] = useState('');

  const load = async () => {
    setLoading(true);
    const snap = await getDocs(query(collection(db, 'users'), orderBy('email')));
    setRows(snap.docs.map(d => ({ id: d.id, ...(d.data() as any) })));
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const k = qText.trim().toLowerCase();
    if (!k) return rows;
    return rows.filter(r => (r.email ?? '').toLowerCase().includes(k));
  }, [rows, qText]);

  const setRole = async (uid: string, role: Role) => {
    await updateDoc(doc(db, 'users', uid), { role });
    setRows(prev => prev.map(x => (x.id === uid ? { ...x, role } : x)));
  };

  const clearRequest = async (uid: string) => {
    await updateDoc(doc(db, 'users', uid), { wantTeacher: false });
    setRows(prev => prev.map(x => (x.id === uid ? { ...x, wantTeacher: false } : x)));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Quản lý người dùng</h1>
        <div className="flex gap-2">
          <input
            value={qText}
            onChange={e => setQText(e.target.value)}
            placeholder="Tìm email…"
            className="border rounded-xl px-3 py-2 w-64"
          />
          <button onClick={load} className="px-3 py-2 rounded-xl border bg-white hover:bg-gray-50">
            Làm mới
          </button>
        </div>
      </div>

      {loading ? (
        <div>Đang tải…</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-[700px] w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Tên</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Yêu cầu GV</th>
                <th className="py-2">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id} className="border-b">
                  <td className="py-2 pr-4">{u.email ?? '-'}</td>
                  <td className="py-2 pr-4">{u.name ?? '-'}</td>
                  <td className="py-2 pr-4">
                    <select
                      className="border rounded-xl px-2 py-1"
                      value={u.role ?? 'student'}
                      onChange={e => setRole(u.id, e.target.value as Role)}
                    >
                      <option value="student">student</option>
                      <option value="teacher">teacher</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="py-2 pr-4">
                    {u.wantTeacher ? (
                      <span className="px-2 py-1 rounded bg-yellow-100 text-yellow-800">Đang xin duyệt</span>
                    ) : (
                      <span className="px-2 py-1 rounded bg-gray-100 text-gray-700">Không</span>
                    )}
                  </td>
                  <td className="py-2">
                    <div className="flex gap-2">
                      {u.wantTeacher && (
                        <button
                          onClick={() => clearRequest(u.id)}
                          className="px-3 py-1 rounded-xl border bg-white hover:bg-gray-50"
                        >
                          Bỏ yêu cầu
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-gray-500">
                    Không có người dùng.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
