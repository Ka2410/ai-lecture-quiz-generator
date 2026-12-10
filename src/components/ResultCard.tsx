import type { ExamResult } from "@/lib/types";
import { displayAnswer } from "@/lib/exam-shared";

export default function ResultCard({ result }: { result: ExamResult }) {
  const percent = result.total > 0 ? Math.round((result.score / result.total) * 100) : 0;
  const correct = result.graded.filter((g) => g.points >= 0.999).length;
  const partial = result.graded.filter((g) => g.points > 0 && g.points < 0.999).length;
  const wrong = result.graded.length - correct - partial;
  const tone = percent >= 75 ? "text-ok" : percent >= 50 ? "text-warn" : "text-bad";

  return (
    <div className="fade-up rounded-3xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center gap-6">
        <div>
          <p className="text-xs text-muted">نتيجتك</p>
          <p className={`font-serif text-5xl font-semibold ${tone}`}>{percent}%</p>
          <p className="mt-1 text-sm text-muted">
            {Number(result.score.toFixed(1))} من {result.total} • {Math.max(1, Math.round(result.timeUsedSec / 60))} دقيقة
          </p>
        </div>
        <div className="grid flex-1 grid-cols-3 gap-2 text-center text-sm">
          <div className="rounded-2xl bg-ok-soft p-2.5 text-ok"><p className="text-xl font-semibold">{correct}</p>صح</div>
          <div className="rounded-2xl bg-warn-soft p-2.5 text-warn"><p className="text-xl font-semibold">{partial}</p>جزئي</div>
          <div className="rounded-2xl bg-bad-soft p-2.5 text-bad"><p className="text-xl font-semibold">{wrong}</p>غلط</div>
        </div>
      </div>

      <details className="mt-4 border-t border-line pt-3">
        <summary className="cursor-pointer text-sm font-medium text-accent">مراجعة كل الأسئلة</summary>
        <ol className="mt-3 grid gap-3">
          {result.graded.map((g, i) => {
            const q = g.question;
            const ok = g.points >= 0.999;
            const part = g.points > 0 && !ok;
            return (
              <li key={q.id} className="rounded-2xl bg-bg p-4 text-sm leading-7">
                <p className="flex items-start gap-2 font-medium">
                  <span className={ok ? "text-ok" : part ? "text-warn" : "text-bad"} aria-label={ok ? "صح" : part ? "جزئي" : "غلط"}>
                    {ok ? "✓" : part ? "◐" : "✗"}
                  </span>
                  <span>{i + 1}. {q.prompt}</span>
                </p>
                <p className="mt-2"><span className="text-muted">إجابتك: </span>{displayAnswer(q, g.userAnswer)}</p>
                {!ok && <p><span className="text-muted">الصح: </span>{displayAnswer(q, q.correctAnswer)}</p>}
                {g.feedback && <p className="mt-1 text-muted">{g.feedback}</p>}
                {q.explanation && <p className="mt-1 text-muted">💡 {q.explanation}</p>}
              </li>
            );
          })}
        </ol>
      </details>
    </div>
  );
}
