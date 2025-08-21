// functions/src/generateExam.ts
import { onRequest } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { defineSecret } from "firebase-functions/params";
import type { Request, Response } from "express";

import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  GenerateExamInputSchema,
  GenerateExamResponseSchema,
  Question,
} from "./types";
import { buildPrompt } from "./prompts";

// Secret cho Gemini API key (set bằng: firebase functions:secrets:set GEMINI_API_KEY)
export const GEMINI_API_KEY = defineSecret("GEMINI_API_KEY");

// Helper: bóc JSON từ output model
function extractJson(text: string) {
  try {
    const m = text.match(/```json([\s\S]*?)```/i);
    const raw = (m ? m[1] : text).trim();
    return JSON.parse(raw);
  } catch {
    const s = text.indexOf("{");
    const e = text.lastIndexOf("}");
    if (s >= 0 && e > s) return JSON.parse(text.slice(s, e + 1));
    throw new Error("Cannot parse model output as JSON");
  }
}

export const generateExam = onRequest(
  {
    region: "asia-southeast1",
    cors: true,
    secrets: [GEMINI_API_KEY],
  },
  async (req: Request, res: Response): Promise<void> => {
    try {
      // 1) Validate input
      const parsed = GenerateExamInputSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: "Invalid payload",
          issues: parsed.error.flatten(),
        });
        return;
      }
      const { topic, numQuestions, type } = parsed.data;

      // 2) Lấy API key từ secret
      const apiKey = GEMINI_API_KEY.value();
      if (!apiKey) {
        res.status(500).json({ error: "Missing GEMINI_API_KEY secret" });
        return;
      }

      // 3) Gọi Gemini
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(buildPrompt(topic, numQuestions));
      const text = result.response.text();

      // 4) Parse + validate JSON
      const json = extractJson(text);
      const checked = GenerateExamResponseSchema.safeParse(json);
      if (!checked.success) {
        res.status(502).json({
          error: "Model returned invalid JSON",
          issues: checked.error.flatten(),
          raw: text,
        });
        return;
      }

      // 5) Chuẩn hóa dữ liệu
      let questions: Question[] = checked.data.questions
        .slice(0, numQuestions)
        .map((q) => ({
          text: String(q.text ?? "").trim(),
          options: [
            String(q.options?.[0] ?? "").trim(),
            String(q.options?.[1] ?? "").trim(),
            String(q.options?.[2] ?? "").trim(),
            String(q.options?.[3] ?? "").trim(),
          ] as [string, string, string, string],
          correctIndex: (typeof q.correctIndex === "number" ? q.correctIndex : 0) as 0 | 1 | 2 | 3,
        }));

      questions = questions.map((q) => {
        const filled = [...q.options] as [string, string, string, string];
        for (let i = 0; i < 4; i++) if (!filled[i]) filled[i] = `Lựa chọn ${"ABCD"[i]}`;
        if (q.correctIndex < 0 || q.correctIndex > 3) q.correctIndex = 0;
        return { ...q, options: filled };
      });

      // 6) Trả kết quả (không return Response)
      res.json({ questions, meta: { topic, type } });
      return;
    } catch (err: any) {
      logger.error(err);
      res.status(500).json({ error: err?.message || "Internal error" });
      return;
    }
  }
);
