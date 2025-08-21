export default function PublishBar({ onSave, onPublish, disabled }: { onSave: () => void; onPublish: () => void; disabled?: boolean; }) {
  return (
    <div className="sticky bottom-4 bg-white/80 backdrop-blur border rounded-xl p-3 flex items-center gap-2 shadow-sm">
      <button onClick={onSave} disabled={disabled} className="px-4 py-2 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 disabled:opacity-60">Lưu nháp</button>
      <button onClick={onPublish} disabled={disabled} className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-60">Đăng đề</button>
    </div>
  );
}
