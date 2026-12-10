"use client";

import { useEffect, useRef, useState } from "react";
import type { ActiveExam } from "@/lib/types";
import { formatSeconds, OPTION_LETTERS } from "@/lib/exam-shared";

type Props = {
  exam: ActiveExam;
  submitting: boolean;
  onAnswer: (questionId: number, value: string) => void;
  onGo: (index: number) => void;
  onSubmit: () => void;
};

export default function ExamRunner({ exam, submitting, onAnswer, onGo, onSubmit }: Props) {
  const [now, setNow] = useState(() => Date.now());
  const [confirm, setConfirm] = useState(false);
  const autoSubmitted = useRef(false);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, []);

  const remaining = Math.max(0, Math.ceil((exam.deadline - now) / 1000));
  const timeUp = remaining <= 0;

  useEffect(() => {
    if (timeUp && !autoSubmitted.current && !submitting) {
      autoSubmitted.current = true;
      onSubmit();
    }
  }, [timeUp, submitting, onSubmit]);

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);

  const q = exam.questions[exam.current];
  const value = exam.answers[q.id] ?? "";
  const answered = exam.questions.filter((x) => (exam.answers[x.id] ?? "").trim() !== "").length;
  const total = exam.questions.length;
  const low = remaining <= 60;
  const pct = Math.round(((exam.current + 1) / total) * 100);

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-bg">
      <header className="border-b border-line bg-bg">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="text-xs text-muted">سؤال {exam.current + 1} من {total} • اتجاوب {answered}</p>
            <div className="mt-1 h-1.5 w-40 max-w-[38vw] overflow-hidden rounded-full bg-surface2" aria-hidden>
              <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
            </div>
            {low && <p className="mt-1 text-xs font-medium text-bad" aria-live="polite">باقي أقل من دقيقة، راجع إجاباتك.</p>}
          </div>
          <div
            role="timer"
            aria-label="الوقت المتبقي"
            className={`rounded-full px-4 py-1.5 font-mono text-lg font-semibold tabular-nums ${low ? "bg-bad-soft text-bad" : "bg-surface2"}`}
          >
            {formatSeconds(remaining)}
          </div>
          <button
            type="button"
            onClick={() => setConfirm(true)}
            disabled={submitting}
            className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
          >
            {submitting ? "بيتصحح..." : "تسليم"}
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-8">
          <div className="fade-up" key={q.id}>
            <p className="mb-3 text-sm text-muted">
              {q.type === "mcq" ? "اختيار من متعدد" : q.type === "tf" ? "صح أو خطأ" : "مقالي قصير"}
            </p>
            <h2 className="whitespace-pre-wrap font-serif text-2xl font-semibold leading-10">{q.prompt}</h2>

            <div className="mt-6 grid gap-3">
              {q.type === "mcq" &&
                q.options?.map((opt, i) => {
                  const selected = value === String(i);
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => onAnswer(q.id, selected ? "" : String(i))}
                      aria-pressed={selected}
                      className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-start transition ${
                        selected ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-accent/50"
                      }`}
                    >
                      <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${selected ? "bg-accent text-white" : "bg-surface2 text-muted"}`}>
                        {OPTION_LETTERS[i]}
                      </span>
                      <span className="leading-7">{opt}</span>
                    </button>
                  );
                })}

              {q.type === "tf" && (
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { v: "true", label: "صح" },
                    { v: "false", label: "خطأ" },
                  ].map((o) => {
                    const selected = value === o.v;
                    return (
                      <button
                        key={o.v}
                        type="button"
                        onClick={() => onAnswer(q.id, selected ? "" : o.v)}
                        aria-pressed={selected}
                        className={`rounded-2xl border px-4 py-5 text-lg font-semibold transition ${
                          selected ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-accent/50"
                        }`}
                      >
                        {o.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {q.type === "short" && (
                <textarea
                  value={value}
                  onChange={(e) => onAnswer(q.id, e.target.value.slice(0, 5000))}
                  rows={6}
                  placeholder="اكتب إجابتك هنا..."
                  aria-label="إجابتك"
                  className="w-full resize-y rounded-2xl border border-line bg-surface p-4 leading-8 outline-none focus:border-accent"
                />
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-line bg-bg">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3">
          <button type="button" onClick={() => onGo(exam.current - 1)} disabled={exam.current === 0} className="rounded-full border border-line px-3 py-2 text-sm hover:bg-surface2 disabled:opacity-40 sm:px-5">
            السابق
          </button>
          <div className="grid max-w-[58%] grid-cols-6 gap-1.5 sm:flex sm:max-w-[55%] sm:flex-wrap sm:justify-center" role="group" aria-label="التنقل بين الأسئلة">
            {exam.questions.map((x, i) => {
              const done = (exam.answers[x.id] ?? "").trim() !== "";
              return (
                <button key={x.id} type="button" onClick={() => onGo(i)}
                  aria-label={`سؤال ${i + 1}${done ? " (تمت الإجابة)" : " (لم تتم الإجابة)"}`}
                  aria-current={i === exam.current ? "step" : undefined}
                  className={`flex h-7 min-w-7 items-center justify-center rounded-lg text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${i === exam.current ? "bg-accent text-white ring-2 ring-accent/30" : done ? "bg-accent-soft text-accent" : "bg-surface2 text-muted"}`}>
                  {i + 1}
                </button>
              );
            })}
          </div>
          <button type="button" onClick={() => onGo(exam.current + 1)} disabled={exam.current === total - 1} className="rounded-full border border-line px-3 py-2 text-sm hover:bg-surface2 disabled:opacity-40 sm:px-5">
            التالي
          </button>
        </div>
      </footer>

      {confirm && !submitting && (
                />
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => onGo(exam.current + 1)}
            disabled={exam.current === total - 1}
            className="rounded-full border border-line px-5 py-2 text-sm hover:bg-surface2 disabled:opacity-40"
          >
            التالي ←
          </button>
        </div>
      </footer>

      {confirm && !submitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-3xl border border-line bg-bg p-6 shadow-xl">
            <h3 className="font-serif text-xl font-semibold">تسلّم الامتحان؟</h3>
            <p className="mt-2 text-sm leading-7 text-muted">
              {total - answered > 0 ? `لسه ${total - answered} سؤال من غير إجابة.` : "جاوبت على كل الأسئلة."} بعد التسليم مش هتقدر تعدّل.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirm(false)} className="rounded-full border border-line px-5 py-2 text-sm hover:bg-surface2">
                كمّل امتحان
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirm(false);
                  onSubmit();
                }}
                className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white hover:bg-accent-hover"
              >
                سلّم
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
