export function buildPrompt(topic: string, num: number) {
  return `
Bạn là trợ giảng. Hãy tạo ${num} câu hỏi trắc nghiệm liên quan chủ đề: "${topic}".

YÊU CẦU:
- Mỗi câu hỏi có đúng 4 lựa chọn A/B/C/D.
- Chỉ 1 đáp án đúng (correctIndex: 0..3).
- Không kèm lời giải/thuyết minh.
- Trả về **JSON THUẦN** theo schema:
{
  "questions": [
    { "text": "...", "options": ["A","B","C","D"], "correctIndex": 0 },
    ...
  ]
}

CHỈ TRẢ VỀ JSON HỢP LỆ, KHÔNG THÊM VĂN BẢN KHÁC.
`;
}
