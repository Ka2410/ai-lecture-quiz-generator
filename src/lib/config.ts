import type { Difficulty, ExamConfig, ExamQuestionType, PartialConfig } from "./types.ts";

export const QUESTION_TYPES: ExamQuestionType[] = ["mcq", "tf", "short", "mixed"];
export const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

// تنقية إعدادات جاية من نموذج أو متصفح: أي قيمة غلط بتتشال
export function sanitizeConfig(raw: unknown): PartialConfig {
  const out: PartialConfig = {};
  if (!raw || typeof raw !== "object") return out;
  const r = raw as Record<string, unknown>;
  const count = Math.round(Number(r.count));
  if (Number.isFinite(count) && count >= 1 && count <= 50) out.count = count;
  const minutes = Math.round(Number(r.minutes));
  if (Number.isFinite(minutes) && minutes >= 1 && minutes <= 300) out.minutes = minutes;
  if (QUESTION_TYPES.includes(r.questionType as ExamQuestionType)) out.questionType = r.questionType as ExamQuestionType;
  if (DIFFICULTIES.includes(r.difficulty as Difficulty)) out.difficulty = r.difficulty as Difficulty;
  return out;
}

export function isCompleteConfig(c: PartialConfig): c is ExamConfig {
  return (
    c.count !== undefined && c.minutes !== undefined && c.questionType !== undefined && c.difficulty !== undefined
  );
}
