import { z } from "zod";

export const QuestionSchema = z.object({
  text: z.string(),
  options: z.tuple([z.string(), z.string(), z.string(), z.string()]),
  correctIndex: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)])
});
export type Question = z.infer<typeof QuestionSchema>;

export const GenerateExamInputSchema = z.object({
  topic: z.string().min(3),
  numQuestions: z.number().int().min(1).max(50),
  type: z.enum(["test", "practice"]).default("practice")
});
export type GenerateExamInput = z.infer<typeof GenerateExamInputSchema>;

export const GenerateExamResponseSchema = z.object({
  questions: z.array(QuestionSchema)
});
export type GenerateExamResponse = z.infer<typeof GenerateExamResponseSchema>;
