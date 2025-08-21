import type { Question } from "../../../types";

export default function QuestionItem({ q, onChange, onDelete }: { q: Question; onChange: (q: Question) => void; onDelete: () => void; }) {
  const setOpt = (i: number, v: string) => {
    const opts = [...q.options] as [string,string,string,string];
    opts[i] = v;
    onChange({ ...q, options: opts });
  };
  return (
    <div className="border rounded-xl p-4 bg-white">
      <div className="flex justify-between">
        <input value={q.text} onChange={(e)=>onChange({ ...q, text: e.target.value })} className="w-full mr-3 border-0 focus:ring-0 text-green-800 font-medium"/>
        <button onClick={onDelete} className="text-red-600 text-sm">Xóa</button>
      </div>
      <div className="grid md:grid-cols-2 gap-2 mt-3">
        {q.options.map((opt, i) => (
          <div key={i} className={`flex items-center gap-2 rounded-lg border p-2 ${q.correctIndex===i?'border-green-400 bg-green-50':''}`}>
            <input type="radio" name={q.text} checked={q.correctIndex===i} onChange={()=>onChange({ ...q, correctIndex: i as 0|1|2|3 })}/>
            <input value={opt} onChange={(e)=>setOpt(i, e.target.value)} className="flex-1 border-0 focus:ring-0"/>
            <span className="text-xs px-2 py-0.5 rounded bg-gray-100">{String.fromCharCode(65+i)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
