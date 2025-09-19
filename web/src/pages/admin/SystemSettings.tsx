import { useEffect, useState } from 'react';
import { db } from '../../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

type Settings = {
  maxQuestionsPerExam: number;
};

const SETTINGS_DOC = 'system-default'; 

export default function SystemSettings() {
  const [form, setForm] = useState<Settings>({
    maxQuestionsPerExam: 50,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      const snap = await getDoc(doc(db, 'settings', SETTINGS_DOC));
      if (snap.exists()) {
        const data = snap.data() as Partial<Settings>;
        // Gán giá trị mặc định nếu không có trong DB
        setForm({
            maxQuestionsPerExam: data.maxQuestionsPerExam || 50,
        });
      }
      setLoading(false);
    };
    run();
  }, []);

  const save = async () => {
    setSaving(true);
    await setDoc(doc(db, 'settings', SETTINGS_DOC), form, { merge: true });
    setSaving(false);
    alert('Đã lưu cấu hình.');
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Cấu hình hệ thống</h1>

      {loading ? (
        <div>Đang tải…</div>
      ) : (
        <div className="space-y-4 max-w-xl">
          <div>
            <label className="block text-sm font-medium mb-1">Số câu tối đa mỗi đề</label>
            <input
              type="number"
              className="border rounded-xl px-3 py-2 w-40"
              value={form.maxQuestionsPerExam}
              onChange={e =>
                setForm(prev => ({ ...prev, maxQuestionsPerExam: Number(e.target.value) }))
              }
              min={1}
              max={200}
            />
          </div>

          <button
            onClick={save}
            disabled={saving}
            className="px-3 py-2 rounded-xl bg-blue-600 text-white disabled:opacity-60"
          >
            {saving ? 'Đang lưu…' : 'Lưu'}
          </button>
        </div>
      )}
    </div>
  );
}
