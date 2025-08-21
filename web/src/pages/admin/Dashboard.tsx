import { useEffect, useState } from 'react';
import { db } from '../../lib/firebase';
import { collection, getCountFromServer } from 'firebase/firestore';

export default function AdminDashboard() {
  const [counts, setCounts] = useState({ users: 0, exams: 0, attempts: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      const [u, e, a] = await Promise.all([
        getCountFromServer(collection(db, 'users')),
        getCountFromServer(collection(db, 'exams')),
        getCountFromServer(collection(db, 'attempts')),
      ]);
      setCounts({ users: u.data().count, exams: e.data().count, attempts: a.data().count });
      setLoading(false);
    };
    run();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Tổng quan hệ thống</h1>
      {loading ? (
        <div>Đang tải…</div>
      ) : (
        <div className="grid md:grid-cols-3 gap-4">
          <StatCard label="Người dùng" value={counts.users} />
          <StatCard label="Đề thi" value={counts.exams} />
          <StatCard label="Bài nộp" value={counts.attempts} />
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="border rounded-xl p-4 bg-white">
      <div className="text-sm text-gray-500">{label}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}
