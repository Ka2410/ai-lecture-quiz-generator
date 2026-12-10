import type { ExamResult } from "@/lib/types";
import { displayAnswer } from "@/lib/exam-shared";

export default function ResultCard({ result, history = [], onPracticeWeak }: { result: ExamResult; history?: ExamResult[]; onPracticeWeak?: () => void }) {
  const percent = result.total > 0 ? Math.round((result.score / result.total) * 100) : 0;
  const correct = result.graded.filter((g) => g.points >= 0.999).length;
  const partial = result.graded.filter((g) => g.points > 0 && g.points < 0.999).length;
  const wrong = result.graded.length - correct - partial;
  const tone = percent >= 75 ? "text-ok" : percent >= 50 ? "text-warn" : "text-bad";
  const percentages = history.map((item) => item.total ? Math.round((item.score / item.total) * 100) : 0);
  const average = percentages.length ? Math.round(percentages.reduce((sum, value) => sum + value, 0) / percentages.length) : 0;
  const trend = percentages.length > 1 ? percentages[percentages.length - 1] - percentages[percentages.length - 2] : null;
  const topics = Object.entries(result.graded.reduce<Record<string, { earned: number; count: number }>>((acc, item) => {
    const name = item.question.topic?.trim() || "موضوع عام";
    acc[name] ??= { earned: 0, count: 0 };
    acc[name].earned += item.points;
    acc[name].count += 1;
    return acc;
  }, {})).map(([name, topic]) => ({ name, ...topic })).sort((a, b) => a.earned / a.count - b.earned / b.count);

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

      {history.length > 0 && (\n        <section className="mt-5 grid grid-cols-3 gap-2 border-t border-line pt-4 text-center">\n          <div className="rounded-2xl bg-surface2 p-3"><p className="text-xl font-semibold tabular-nums">{history.length}</p><p className="text-xs text-muted">امتحانات مكتملة</p></div>\n          <div className="rounded-2xl bg-surface2 p-3"><p className="text-xl font-semibold tabular-nums">{average}%</p><p className="text-xs text-muted">متوسط الأداء</p></div>\n          <div className="rounded-2xl bg-surface2 p-3"><p className="text-xl font-semibold tabular-nums">{trend === null ? "—" : `${trend > 0 ? "+" : ""}${trend}%`}</p><p className="text-xs text-muted">التغير عن السابق</p></div>\n          <p className="col-span-3 text-start text-xs text-muted">التحليلات محسوبة محليًا من محاولات هذه الجلسة فقط.</p>\n        </section>\n      )}\n\n      {topics.length > 0 && (
        <section className="mt-5 border-t border-line pt-4" aria-labelledby="topic-analysis-title">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 id="topic-analysis-title" className="font-semibold">تحليل مستواك حسب الموضوع</h3>
              <p className="mt-1 text-xs text-muted">اعرف إيه اللي محتاج مراجعة قبل الامتحان الجاي.</p>
            </div>
            {result.weakTopics.length > 0 && <span className="rounded-full bg-warn-soft px-3 py-1 text-xs font-medium text-warn">{result.weakTopics.length} نقاط محتاجة تركيز</span>}
          </div>
          <div className="mt-3 grid gap-3">
            {topics.slice(0, 6).map((topic) => {
              const score = Math.round((topic.earned / topic.count) * 100);
              return <div key={topic.name}>
                <div className="mb-1 flex items-center justify-between gap-3 text-sm"><span className="min-w-0 truncate">{topic.name}</span><span className="shrink-0 text-muted tabular-nums">{score}%</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-surface2"><div className={`h-full rounded-full ${score >= 75 ? "bg-ok" : score >= 50 ? "bg-warn" : "bg-bad"}`} style={{ width: `${score}%` }} /></div>
              </div>;
            })}
          </div>
          {onPracticeWeak && result.weakTopics.length > 0 && <button type="button" onClick={onPracticeWeak} className="mt-4 w-full rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-hover">🎯 امتحنّي في نقاط ضعفي</button>}
        </section>
      )}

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
                {q.explanation && <p className="mt-1 text-muted">💡 {q.explanation}</p>}\n                {q.sourceExcerpt && <p className="mt-2 rounded-xl border border-line bg-surface p-3 text-xs leading-6 text-muted">📚 من المحاضرة: «{q.sourceExcerpt}»{q.sourceHeading ? ` · ${q.sourceHeading}` : ""}</p>}\n                {!q.sourceExcerpt && <p className="mt-2 text-xs text-muted">لم يتم التحقق من اقتباس داعم لهذا السؤال.</p>}
              </li>
            );
          })}
        </ol>
      </details>
    </div>
  );
}
