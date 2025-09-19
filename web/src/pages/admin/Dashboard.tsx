import { useEffect, useState } from 'react';
import { db } from '../../lib/firebase';
import { collection, getCountFromServer, query, where, getDocs } from 'firebase/firestore';

export default function AdminDashboard() {
  const [counts, setCounts] = useState({ users: 0, exams: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      
      // Đếm người dùng (loại trừ admin)
      const usersCount = await getCountFromServer(query(collection(db, 'users'), where('role', '!=', 'admin')));
      
      // Đếm đề thi từ tất cả courses
      let examsCount = 0;
      try {
        const coursesSnapshot = await getDocs(collection(db, 'courses'));
        const examCountPromises = coursesSnapshot.docs.map(async (courseDoc) => {
          const examsSnapshot = await getDocs(collection(db, 'courses', courseDoc.id, 'exams'));
          return examsSnapshot.size;
        });
        const examCounts = await Promise.all(examCountPromises);
        examsCount = examCounts.reduce((sum, count) => sum + count, 0);
      } catch (error) {
        console.error('Error counting exams:', error);
      }

      setCounts({ 
        users: usersCount.data().count, 
        exams: examsCount
      });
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
        <div className="grid md:grid-cols-2 gap-4">
          <StatCard label="Người dùng" value={counts.users} />
          <StatCard label="Đề thi" value={counts.exams} />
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
