// دوال مشتركة وآمنة للاستخدام في المتصفح والسيرفر (بدون اتصال بقاعدة البيانات)

export const QUESTION_TYPE_LABELS: Record<string, string> = {
  mcq: "اختيار من متعدد",
  tf: "صح أو خطأ",
  short: "مقالي قصير",
  mixed: "مختلط",
};

export const DIFFICULTY_LABELS: Record<string, string> = {
  easy: "سهل",
  medium: "متوسط",
  hard: "صعب",
};

export const STATUS_LABELS: Record<string, string> = {
  created: "لم يبدأ",
  in_progress: "جارٍ",
  submitted: "تم التسليم",
};

export const OPTION_LETTERS = ["أ", "ب", "ج", "د"];

// هامش بسيط بعد انتهاء الوقت لتعويض فروق الساعة بين المتصفح والسيرفر (بالميلي ثانية)
export const GRACE_MS = 10_000;

// تحويل قيمة الإجابة المخزنة إلى نص مفهوم للمستخدم
export function displayAnswer(
  question: { type: string; options: string[] | null },
  value: string | null | undefined,
): string {
  if (value === null || value === undefined || value === "") return "— لم تُجب —";
  if (question.type === "mcq") {
    const idx = Number(value);
    const opt = question.options?.[idx];
    return opt ? `${OPTION_LETTERS[idx] ?? ""}) ${opt}` : value;
  }
  if (question.type === "tf") {
    return value === "true" ? "صح" : "خطأ";
  }
  return value;
}

// تنسيق الوقت المتبقي بالثواني إلى hh:mm:ss أو mm:ss
export function formatSeconds(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return "-";
  const d = typeof value === "string" ? new Date(value) : value;
  return d.toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" });
}
