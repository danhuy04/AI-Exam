// functions/src/generateExam.ts

import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { GenerateExamInputSchema, GenerateExamResponseSchema, Question } from "./types";
import { buildPrompt } from "./prompts";
import admin from "firebase-admin";

// Khởi tạo Admin SDK một lần
if (!admin.apps.length) {
  admin.initializeApp();
}
const db = admin.firestore();

// Helper để parse JSON 
function extractJson(text: string) {
  try {
    const m = text.match(/```json([\s\S]*?)```/i);
    const raw = (m ? m[1] : text).trim();
    return JSON.parse(raw);
  } catch {
    const s = text.indexOf("{");
    const e = text.lastIndexOf("}");
    if (s >= 0 && e > s) return JSON.parse(text.slice(s, e + 1));
    throw new Error("Không thể phân tích output của model thành JSON");
  }
}

export const generateExam = onCall(
  {
    region: "asia-southeast1",
    cors: true,
    timeoutSeconds: 300, 
  },
  async (request): Promise<{ questions: Question[] }> => {
    try {
      // 1. Xác thực và kiểm tra quyền 
      if (!request.auth) {
        throw new HttpsError("unauthenticated", "Bạn phải đăng nhập để thực hiện chức năng này.");
      }
      const uid = request.auth.uid; // lấy ID người dùng 
      const userDoc = await db.collection("users").doc(uid).get(); 
      if (userDoc.data()?.role !== 'teacher' && userDoc.data()?.role !== 'admin') {
        throw new HttpsError("permission-denied", "Chỉ giáo viên hoặc admin mới có quyền tạo đề bằng AI.");
      }

      // 2. Kiểm tra dữ liệu đầu vào 
      const parsed = GenerateExamInputSchema.safeParse(request.data);
      if (!parsed.success) {
        throw new HttpsError("invalid-argument", "Dữ liệu không hợp lệ", parsed.error.flatten());
      }
      const { topic, numQuestions } = parsed.data;

      // 3. Lấy API key từ biến môi trường 
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new HttpsError("internal", "Thiếu khóa API của Gemini trên server.");
      }
 
      // 4. Gọi Gemini 
      logger.info(`User ${uid} is generating ${numQuestions} questions for topic: "${topic}"`);
      const genAI = new GoogleGenerativeAI(apiKey); // khởi tạo Gemini
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(buildPrompt(topic, numQuestions));
      const text = result.response.text();
      logger.info("Gemini raw response received.");

      // 5. Parse và validate JSON
      const json = extractJson(text);
      const checked = GenerateExamResponseSchema.safeParse(json);
      if (!checked.success) {
        logger.error("Model returned invalid JSON", { issues: checked.error.flatten(), raw: text });
        throw new HttpsError("internal", "AI trả về dữ liệu không đúng định dạng.", { raw: text });
      }
      // lấy numQuestions câu hỏi từ JSON
      const questions: Question[] = checked.data.questions.slice(0, numQuestions);
      logger.info(`Successfully generated ${questions.length} questions.`);

      // 6. Trả kết quả về cho client (onCall tự động xử lý)
      return { questions };

    } catch (err: any) {
      logger.error("Error in generateExam function:", err);
      // Ném lỗi HttpsError cho frontend 
      if (err instanceof HttpsError) {
        throw err;
      }
      // Ném lỗi chung nếu có sự cố khác
      throw new HttpsError("internal", err.message || "Lỗi không xác định từ server.");
    }
  }
);