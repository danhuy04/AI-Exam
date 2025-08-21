export default function JoinCodeBadge({ code }: { code: string }) {
  const copy = async () => {
    await navigator.clipboard.writeText(code);
    alert("Đã copy mã lớp!");
  };
  return (
    <button onClick={copy} className="px-3 py-1 rounded-full bg-green-100 text-green-700 hover:bg-green-200 text-sm">
      Mã tham gia: <span className="font-semibold">{code}</span>
    </button>
  );
}
