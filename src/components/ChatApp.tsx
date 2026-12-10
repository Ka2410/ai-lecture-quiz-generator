"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Composer from "./Composer";
import ExamRunner from "./ExamRunner";
import KeyDialog from "./KeyDialog";
import Markdown from "./Markdown";
import ResultCard from "./ResultCard";
import Sparkle from "./Sparkle";
import { isCompleteConfig } from "@/lib/config";
import { DIFFICULTY_LABELS, displayAnswer, QUESTION_TYPE_LABELS } from "@/lib/exam-shared";
import { gradeObjective, weakTopicsOf } from "@/lib/scoring";
import type {
  ActiveExam,
  ChatMessage,
  ExamConfig,
  ExamResult,
  GradedQuestion,
  Lecture,
  PartialConfig,
  Question,
} from "@/lib/types";

// كل الحالة بتتخزن في sessionStorage: بتفضل لحد ما التاب يتقفل وبعدها بتتمسح
const STORE_KEY = "mozaker:v1";
const KEY_STORE = "mozaker:gemini-key";

type S = {
  lecture: Lecture | null;
  messages: ChatMessage[];
  config: PartialConfig;
  showCard: boolean;
  phase: "setup" | "review";
  results: ExamResult[];
  exam: ActiveExam | null;
};

const EMPTY: S = { lecture: null, messages: [], config: {}, showCard: false, phase: "setup", results: [], exam: null };

function loadState(): S {
  try {
    const raw = sessionStorage.getItem(STORE_KEY);
    if (raw) return { ...EMPTY, ...(JSON.parse(raw) as Partial<S>) };
  } catch {}
  return EMPTY;
}
function loadKey(): string {
  try {
    return localStorage.getItem(KEY_STORE) ?? "";
  } catch {
    return "";
  }
}

const nowMs = () => Date.now();
const uid = () => Math.random().toString(36).slice(2, 10);
const msg = (role: ChatMessage["role"], content: string, extra: Partial<ChatMessage> = {}): ChatMessage => ({
  id: uid(),
  role,
  content,
  ...extra,
});

type Busy = "" | "extract" | "chat" | "generate" | "grade";
const BUSY_LABEL: Record<Exclude<Busy, "">, string> = {
  extract: "بقرا المحاضرة...",
  chat: "بكتب...",
  generate: "بجهّز أسئلة الامتحان، ثواني...",
  grade: "بصحّح إجاباتك...",
};

export default function ChatApp() {
  const [s, setS] = useState<S>(loadState);
  const sRef = useRef<S>(s);
  const [busy, setBusy] = useState<Busy>("");
  const [error, setError] = useState("");
  const [userKey, setUserKey] = useState<string>(loadKey);
  const [hasServerKey, setHasServerKey] = useState<boolean | null>(null);
  const [showKey, setShowKey] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const gradingRef = useRef(false);

  const update = useCallback((fn: (prev: S) => S) => {
    sRef.current = fn(sRef.current);
    setS(sRef.current);
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(s));
    } catch {}
  }, [s]);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((d) => setHasServerKey(Boolean(d.hasServerKey)))
      .catch(() => setHasServerKey(true));
  }, []);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [s.messages.length, busy, s.showCard]);

  async function post<T>(url: string, body: BodyInit, json: boolean): Promise<T> {
    const headers: Record<string, string> = {};
    if (json) headers["Content-Type"] = "application/json";
    if (userKey) headers["x-gemini-key"] = userKey;
    const res = await fetch(url, { method: "POST", headers, body });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "حصل خطأ غير متوقع");
    return data as T;
  }

  const needsKey = hasServerKey === false && !userKey;

  // ---------- الشات ----------
  async function callChat(phase: S["phase"]) {
    const cur = sRef.current;
    if (!cur.lecture) return;
    setBusy("chat");
    setError("");
    try {
      const last = cur.results[cur.results.length - 1];
      const data = await post<{
        reply: string;
        suggestions: string[];
        updates: PartialConfig;
        config: PartialConfig;
        action: "none" | "generate";
        focus: "all" | "weak";
      }>(
        "/api/chat",
        JSON.stringify({
          phase,
          messages: cur.messages.filter((m) => m.resultIndex === undefined).map(({ role, content }) => ({ role, content })),
          config: cur.config,
          lectureTitle: cur.lecture.title,
          lectureContent: cur.lecture.content.slice(0, phase === "review" ? 120_000 : 5_000),
          digest: phase === "review" && last ? buildDigest(last) : undefined,
        }),
        true,
      );
      update((p) => ({
        ...p,
        messages: [...p.messages, msg("assistant", data.reply, { suggestions: data.suggestions })],
        config: data.config,
        showCard: p.showCard || Object.keys(data.updates).length > 0,
      }));
      if (data.action === "generate" && isCompleteConfig(data.config)) {
        await generate(data.config, data.focus);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "حصل خطأ");
    } finally {
      setBusy((b) => (b === "chat" ? "" : b));
    }
  }

  // ---------- إرسال رسالة ----------
  async function handleSend(text: string, file: File | null) {
    if (busy) return;
    setError("");
    const cur = sRef.current;

    // لسه مفيش محاضرة: لازم ملف أو نص طويل
    if (!cur.lecture) {
      const looksLikeLecture = !file && text.length >= 300;
      if (!file && !looksLikeLecture) {
        update((p) => ({
          ...p,
          messages: [
            ...p.messages,
            msg("user", text),
            msg("assistant", "أهلاً! ابعتلي المحاضرة الأول: اضغط على **+** وارفع ملف PDF أو صورة أو نص، أو الصق نص المحاضرة هنا مباشرة."),
          ],
        }));
        return;
      }
      setBusy("extract");
      try {
        const form = new FormData();
        if (file) form.append("file", file);
        else form.append("text", text);
        const lecture = await post<Lecture>("/api/extract", form, false);
        const userText = file && text ? text : "";
        update((p) => ({
          ...p,
          lecture,
          phase: "setup",
          config: {},
          showCard: false,
          messages: [
            ...p.messages,
            msg("user", userText || (file ? `رفعت: ${file.name}` : "الصقت نص المحاضرة"), { attachment: file?.name }),
          ],
        }));
        await callChat("setup");
      } catch (e) {
        setError(e instanceof Error ? e.message : "حصل خطأ");
        setBusy("");
      }
      return;
    }

    // فيه محاضرة: رسالة عادية للـ AI
    if (file) {
      setError("عشان ترفع محاضرة جديدة اضغط «محاضرة جديدة» من فوق.");
      return;
    }
    update((p) => ({ ...p, messages: [...p.messages, msg("user", text)] }));
    await callChat(cur.phase);
  }

  function pickSuggestion(text: string) {
    if (busy) return;
    void handleSend(text, null);
  }

  // ---------- توليد الامتحان ----------
  async function generate(config: ExamConfig, focus: "all" | "weak" = "all") {
    const cur = sRef.current;
    if (!cur.lecture) return;
    setBusy("generate");
    setError("");
    try {
      const lastWeak = cur.results[cur.results.length - 1]?.weakTopics ?? [];
      const avoid = cur.results.flatMap((r) => r.graded.map((g) => g.question.prompt)).slice(-40);
      const data = await post<{ questions: Question[] }>(
        "/api/generate",
        JSON.stringify({
          content: cur.lecture.content,
          config,
          focusTopics: focus === "weak" && lastWeak.length ? lastWeak.slice(0, 5) : undefined,
          avoidPrompts: avoid,
        }),
        true,
      );
      const startedAt = nowMs();
      gradingRef.current = false;
      update((p) => ({
        ...p,
        showCard: false,
        exam: {
          questions: data.questions,
          config: { ...config, count: data.questions.length },
          startedAt,
          deadline: startedAt + config.minutes * 60_000,
          answers: {},
          current: 0,
        },
        messages: [...p.messages, msg("assistant", `جهّزت ${data.questions.length} سؤال. الوقت ${config.minutes} دقيقة، والتايمر بيبدأ دلوقتي. بالتوفيق! 🍀`)],
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر توليد الامتحان");
    } finally {
      setBusy("");
    }
  }

  // ---------- تسليم وتصحيح ----------
  const submitExam = useCallback(async () => {
    const exam = sRef.current.exam;
    if (!exam || gradingRef.current) return;
    gradingRef.current = true;
    setBusy("grade");
    setError("");

    const shortItems = exam.questions
      .filter((q) => q.type === "short" && (exam.answers[q.id] ?? "").trim() !== "")
      .map((q) => ({ id: q.id, question: q.prompt, modelAnswer: q.correctAnswer, studentAnswer: exam.answers[q.id] }));

    let shortResults: Record<number, { score: number; feedback: string }> = {};
    let aiFailed = false;
    if (shortItems.length) {
      try {
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (userKey) headers["x-gemini-key"] = userKey;
        const res = await fetch("/api/grade", { method: "POST", headers, body: JSON.stringify({ items: shortItems }) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        shortResults = data.results;
      } catch {
        aiFailed = true;
      }
    }

    const graded: GradedQuestion[] = exam.questions.map((q) => {
      const userAnswer = exam.answers[q.id] ?? "";
      if (q.type === "short") {
        const r = shortResults[q.id];
        return {
          question: q,
          userAnswer,
          points: r?.score ?? 0,
          feedback: r?.feedback ?? (userAnswer.trim() ? (aiFailed ? "تعذر التصحيح الذكي، قارن إجابتك بالنموذجية." : "") : "من غير إجابة."),
        };
      }
      return { question: q, userAnswer, points: gradeObjective(q, userAnswer), feedback: "" };
    });
    const score = Math.round(graded.reduce((a, g) => a + g.points, 0) * 100) / 100;
    const result: ExamResult = {
      config: exam.config,
      graded,
      score,
      total: graded.length,
      weakTopics: weakTopicsOf(graded.map((g) => ({ topic: g.question.topic, points: g.points }))),
      timeUsedSec: Math.min(exam.config.minutes * 60, Math.round((nowMs() - exam.startedAt) / 1000)),
    };

    update((p) => {
      const idx = p.results.length;
      return {
        ...p,
        exam: null,
        phase: "review",
        config: exam.config,
        showCard: false,
        results: [...p.results, result],
        messages: [
          ...p.messages,
          msg("assistant", "", { resultIndex: idx }),
          msg("user", "حلّل نتيجتي وقولي غلطت في إيه وإزاي أحسّن", { hidden: true }),
        ],
      };
    });
    setBusy("");
    await callChat("review");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userKey]);

  function newLecture() {
    if (!window.confirm("هتبدأ من الأول وكل اللي فات هيتمسح. متأكد؟")) return;
    gradingRef.current = false;
    update(() => EMPTY);
    setError("");
  }

  function saveKey(key: string) {
    try {
      if (key) localStorage.setItem(KEY_STORE, key);
      else localStorage.removeItem(KEY_STORE);
    } catch {}
    setUserKey(key);
    setShowKey(false);
  }

  // ---------- العرض ----------
  const empty = s.messages.length === 0 && !s.lecture;
  const lastVisibleIdx = (() => {
    for (let i = s.messages.length - 1; i >= 0; i--) if (!s.messages[i].hidden) return i;
    return -1;
  })();
  const canStart = isCompleteConfig(s.config);
  const placeholder = !s.lecture
    ? "الصق نص المحاضرة هنا أو اضغط + وارفع ملف..."
    : s.phase === "review"
      ? "اسأل عن غلطك أو اطلب امتحان جديد..."
      : "اكتب ردك...";

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-line/60 bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkle size={22} />
            <span className="font-serif text-xl font-semibold">مذاكر</span>
            {s.lecture && <span className="hidden max-w-[40vw] truncate text-sm text-muted sm:inline">• {s.lecture.title}</span>}
          </div>
          <div className="flex items-center gap-1">
            {s.lecture && (
              <button type="button" onClick={newLecture} className="rounded-full px-3 py-1.5 text-sm text-muted hover:bg-surface2 hover:text-fg">
                محاضرة جديدة
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowKey(true)}
              aria-label="الإعدادات"
              title="مفتاح Gemini"
              className="rounded-full px-3 py-1.5 text-sm text-muted hover:bg-surface2 hover:text-fg"
            >
              ⚙ {userKey ? "مفتاحي" : "الإعدادات"}
            </button>
          </div>
        </div>
      </header>

      {needsKey && (
        <div className="mx-auto mt-3 w-full max-w-3xl px-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-warn-soft px-4 py-3 text-sm text-warn">
            <span>محتاج مفتاح Gemini عشان التطبيق يشتغل.</span>
            <button type="button" onClick={() => setShowKey(true)} className="rounded-full bg-accent px-4 py-1.5 font-medium text-white hover:bg-accent-hover">
              حط المفتاح
            </button>
          </div>
        </div>
      )}

      {empty ? (
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 pb-24">
          <Sparkle size={44} />
          <h1 className="mt-5 text-center font-serif text-4xl font-semibold leading-snug">عايز تذاكر إيه النهارده؟</h1>
          <p className="mt-3 max-w-md text-center leading-8 text-muted">
            ارفع محاضرتك وأنا أعملك امتحان على مقاسك، وبعد ما تخلّصه أشرحلك غلطت فين.
          </p>
          <div className="mt-8 w-full">
            <Composer disabled={Boolean(busy)} allowAttach placeholder={placeholder} onSend={handleSend} />
          </div>
          {busy && <Typing label={BUSY_LABEL[busy]} />}
          {error && <ErrorBox text={error} />}
          <p className="mt-6 text-center text-xs text-muted">
            مفيش أي حاجة بتتحفظ على السيرفر. كل شيء بيتمسح لما تقفل التاب.
          </p>
        </main>
      ) : (
        <>
          <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-6 pt-6">
            <div className="grid gap-5">
              {s.messages.map((m, i) => {
                if (m.hidden) return null;
                if (m.resultIndex !== undefined) {
                  const r = s.results[m.resultIndex];
                  return r ? <ResultCard key={m.id} result={r} /> : null;
                }
                if (m.role === "user") {
                  return (
                    <div key={m.id} className="fade-up flex justify-start">
                      <div className="max-w-[85%] whitespace-pre-wrap rounded-3xl bg-surface2 px-5 py-3 leading-8">
                        {m.attachment && <p className="mb-1 text-sm text-muted">📎 {m.attachment}</p>}
                        {m.content}
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={m.id} className="fade-up flex gap-3">
                    <div className="mt-1.5 shrink-0"><Sparkle size={20} /></div>
                    <div className="min-w-0 flex-1">
                      <Markdown text={m.content} />
                      {i === lastVisibleIdx && !busy && !s.exam && m.suggestions && m.suggestions.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {m.suggestions.map((sg) => (
                            <button
                              key={sg}
                              type="button"
                              onClick={() => pickSuggestion(sg)}
                              className="rounded-full border border-line bg-surface px-4 py-1.5 text-sm transition hover:border-accent hover:text-accent"
                            >
                              {sg}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {s.showCard && !busy && !s.exam && (
                <ConfigCard
                  config={s.config}
                  canStart={canStart}
                  onStart={() => canStart && generate(s.config as ExamConfig, "all")}
                />
              )}
              {busy && <Typing label={BUSY_LABEL[busy]} />}
              {error && <ErrorBox text={error} />}
              <div ref={bottom} />
            </div>
          </main>

          <div className="sticky bottom-0 bg-gradient-to-t from-bg via-bg to-transparent pb-4 pt-2">
            <div className="mx-auto w-full max-w-3xl px-4">
              <Composer disabled={Boolean(busy)} allowAttach={!s.lecture} placeholder={placeholder} onSend={handleSend} />
            </div>
          </div>
        </>
      )}

      {s.exam && (
        <ExamRunner
          exam={s.exam}
          submitting={busy === "grade"}
          onAnswer={(id, v) => update((p) => (p.exam ? { ...p, exam: { ...p.exam, answers: { ...p.exam.answers, [id]: v } } } : p))}
          onGo={(i) => update((p) => (p.exam ? { ...p, exam: { ...p.exam, current: Math.max(0, Math.min(p.exam.questions.length - 1, i)) } } : p))}
          onSubmit={submitExam}
        />
      )}

      {showKey && <KeyDialog initial={userKey} hasServerKey={hasServerKey !== false} onSave={saveKey} onClose={() => setShowKey(false)} />}
    </div>
  );
}

function Typing({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 text-sm text-muted" role="status" aria-live="polite">
      <span className="flex gap-1" aria-hidden>
        <span className="dot h-1.5 w-1.5 rounded-full bg-accent" />
        <span className="dot h-1.5 w-1.5 rounded-full bg-accent" />
        <span className="dot h-1.5 w-1.5 rounded-full bg-accent" />
      </span>
      {label}
    </div>
  );
}

function ErrorBox({ text }: { text: string }) {
  return (
    <div role="alert" className="rounded-2xl bg-bad-soft px-4 py-3 text-sm text-bad">
      {text}
    </div>
  );
}

function ConfigCard({ config, canStart, onStart }: { config: PartialConfig; canStart: boolean; onStart: () => void }) {
  const chips: Array<[string, string | undefined]> = [
    ["عدد الأسئلة", config.count !== undefined ? String(config.count) : undefined],
    ["النوع", config.questionType ? QUESTION_TYPE_LABELS[config.questionType] : undefined],
    ["الصعوبة", config.difficulty ? DIFFICULTY_LABELS[config.difficulty] : undefined],
    ["الوقت", config.minutes !== undefined ? `${config.minutes} دقيقة` : undefined],
  ];
  return (
    <div className="fade-up rounded-3xl border border-line bg-surface p-5">
      <p className="mb-3 text-sm font-medium text-muted">إعدادات الامتحان</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {chips.map(([label, value]) => (
          <div key={label} className={`rounded-2xl px-3 py-2.5 ${value ? "bg-accent-soft" : "bg-surface2"}`}>
            <p className="text-xs text-muted">{label}</p>
            <p className="font-medium">{value ?? "—"}</p>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={onStart}
        disabled={!canStart}
        className="mt-4 w-full rounded-full bg-accent py-3 font-medium text-white transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40"
      >
        {canStart ? "ولّد الامتحان وابدأ" : "كمّل الإعدادات في الشات"}
      </button>
    </div>
  );
}

function buildDigest(r: ExamResult) {
  return {
    score: Number(r.score.toFixed(2)),
    total: r.total,
    percent: r.total ? Math.round((r.score / r.total) * 100) : 0,
    timeUsedMin: Math.max(1, Math.round(r.timeUsedSec / 60)),
    weakTopics: r.weakTopics,
    items: r.graded.map((g, i) => ({
      n: i + 1,
      topic: g.question.topic,
      type: g.question.type,
      prompt: g.question.prompt,
      yourAnswer: displayAnswer(g.question, g.userAnswer),
      correctAnswer: displayAnswer(g.question, g.question.correctAnswer),
      points: g.points,
      feedback: g.feedback,
      explanation: g.question.explanation,
    })),
  };
}
