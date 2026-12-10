import type { Question } from "./types.ts";

// تصحيح الاختيار من متعدد وصح/خطأ فوراً على الجهاز
export function gradeObjective(q: Question, userAnswer: string): number {
  if (q.type === "short") return 0;
  return userAnswer !== "" && userAnswer === q.correctAnswer ? 1 : 0;
}

export function weakTopicsOf(items: Array<{ topic: string; points: number }>): string[] {
  const miss = new Map<string, number>();
  for (const it of items) {
    if (it.points < 0.999) miss.set(it.topic || "عام", (miss.get(it.topic || "عام") ?? 0) + 1);
  }
  return [...miss.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t);
}
