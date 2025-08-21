import type { Question } from "../../types";

/** 
 * Gọi Cloud Function của bạn. 
 * Nếu chưa có backend, tạm mock dữ liệu (để UI chạy được).
 */
export async function generateExamByAI(params: {
  topic: string;
  numQuestions: number;
  type: "quiz" | "practice";
}): Promise<Question[]> {
  const endpoint = import.meta.env.VITE_AI_ENDPOINT; // ví dụ: https://us-central1-<project>.cloudfunctions.net/generateExam
  if (endpoint) {
    const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(params) });
    if (!res.ok) throw new Error("AI endpoint error");
    return (await res.json()) as Question[];
  }
  // MOCK: sinh câu hỏi 4 đáp án
  const q: Question[] = Array.from({ length: params.numQuestions }).map((_, i) => ({
    text: `(${i + 1}) ${params.topic}: 2 + ${i} = ?`,
    options: ["1", "2", "3", String(2 + i)] as [string, string, string, string],
    correctIndex: 3,
  }));
  return q;
}
