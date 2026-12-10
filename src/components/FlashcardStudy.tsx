"use client";

import { useEffect, useMemo, useState } from "react";
import type { Flashcard } from "@/lib/ai";

export default function FlashcardStudy({ cards, onClose }: { cards: Flashcard[]; onClose: () => void }) {
  const progressKey = useMemo(() => {
    const source = cards.map((item) => item.front).join("|");
    let hash = 2166136261;
    for (let i = 0; i < source.length; i++) hash = Math.imul(hash ^ source.charCodeAt(i), 16777619);
    return "mozaker:flashcard-progress:v1:" + (hash >>> 0).toString(36);
  }, [cards]);
  function loadProgress() {
    try {
      const raw = localStorage.getItem(progressKey);
      const saved = raw ? JSON.parse(raw) as { index?: number; known?: number[]; review?: number[]; completed?: boolean } : {};
      return {
        index: Math.max(0, Math.min(cards.length - 1, Number.isInteger(saved.index) ? saved.index as number : 0)),
        known: Array.isArray(saved.known) ? saved.known.filter((id) => cards.some((item) => item.id === id)) : [],
        review: Array.isArray(saved.review) ? saved.review.filter((id) => cards.some((item) => item.id === id)) : [],
        completed: saved.completed === true,
      };
    } catch {
      return { index: 0, known: [] as number[], review: [] as number[], completed: false };
    }
  }
  const [initialProgress] = useState(loadProgress);
  const [index, setIndex] = useState(initialProgress.index);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<number[]>(initialProgress.known);
  const [review, setReview] = useState<number[]>(initialProgress.review);
  const [completed, setCompleted] = useState(initialProgress.completed);
  const card = cards[index];

  useEffect(() => {
    try {
      localStorage.setItem(progressKey, JSON.stringify({ index, known, review, completed }));
    } catch {}
  }, [progressKey, index, known, review, completed]);
  const progress = useMemo(() => cards.length ? Math.round(((completed ? cards.length : index + 1) / cards.length) * 100) : 0, [index, cards.length, completed]);

  function move(next: number) {
    setIndex(Math.max(0, Math.min(cards.length - 1, next)));
    setFlipped(false);
  }
  function mark(kind: "known" | "review") {
    const setter = kind === "known" ? setKnown : setReview;
    const other = kind === "known" ? setReview : setKnown;
    setter((items) => items.includes(card.id) ? items : [...items, card.id]);
    other((items) => items.filter((id) => id !== card.id));
    if (index < cards.length - 1) move(index + 1);
    else setCompleted(true);
  }

  if (!cards.length) return null;

  return (
    <section className="fixed inset-0 z-50 flex flex-col bg-bg" dir="rtl" aria-label="جلسة البطاقات التعليمية">
      <header className="flex items-center justify-between border-b border-line px-4 py-3">
        <div>
          <p className="font-semibold">بطاقات المذاكرة</p>
          <p className="text-xs text-muted">{completed ? cards.length : index + 1} من {cards.length} • {known.length} عارفها • {review.length} للمراجعة</p>
        </div>
        <button type="button" onClick={onClose} className="rounded-full border border-line px-4 py-2 text-sm">إغلاق</button>
      </header>
      {completed ? (
        <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-5 text-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-3xl" aria-hidden>✓</div>
          <h2 className="text-2xl font-semibold">خلصت مجموعة البطاقات!</h2>
          <p className="mt-2 text-sm text-muted">راجعت {cards.length} بطاقة، وصنّفت {known.length} إنك عارفها و{review.length} محتاجة مراجعة.</p>
          <div className="mt-6 grid w-full grid-cols-2 gap-3">
            <div className="rounded-2xl bg-ok-soft p-4 text-ok"><p className="text-2xl font-semibold">{known.length}</p><p className="text-sm">عارفها</p></div>
            <div className="rounded-2xl bg-warn-soft p-4 text-warn"><p className="text-2xl font-semibold">{review.length}</p><p className="text-sm">راجعها تاني</p></div>
          </div>
          <button type="button" onClick={() => { setIndex(0); setFlipped(false); setCompleted(false); }} className="mt-6 w-full rounded-full bg-accent py-3 font-semibold text-white">راجع البطاقات مرة تانية</button>
          <button type="button" onClick={onClose} className="mt-3 w-full rounded-full border border-line py-3 text-sm">العودة للمحاضرة</button>
        </div>
      ) : (
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-8">
          <div className="mb-4 h-2 overflow-hidden rounded-full bg-surface2"><div className="h-full rounded-full bg-accent transition-all" style={{width: progress + "%"}} /></div>
          <button type="button" onClick={() => setFlipped((v) => !v)} aria-label={flipped ? "إظهار السؤال" : "إظهار الإجابة"} className="min-h-[300px] rounded-[2rem] border border-line bg-surface p-7 text-center shadow-sm transition hover:border-accent/50">
            <span className="text-xs font-semibold text-accent">{card.topic}</span>
            <p className="mt-7 text-xs text-muted">{flipped ? "الإجابة" : "السؤال"}</p>
            <p className="mt-4 whitespace-pre-wrap font-serif text-2xl font-semibold leading-relaxed">{flipped ? card.back : card.front}</p>
            <p className="mt-8 text-xs text-muted">اضغط على البطاقة لقلبها</p>
            {flipped && card.sourceExcerpt && <p className="mt-4 border-t border-line pt-3 text-xs leading-6 text-muted">من المحاضرة: «{card.sourceExcerpt}»</p>}
          </button>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button type="button" disabled={!flipped} onClick={() => mark("review")} className="rounded-full border border-line py-3 text-sm font-semibold disabled:opacity-40">راجعها تاني</button>
            <button type="button" disabled={!flipped} onClick={() => mark("known")} className="rounded-full bg-accent py-3 text-sm font-semibold text-white disabled:opacity-40">عارفها ✓</button>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <button type="button" onClick={() => move(index - 1)} disabled={index === 0} className="rounded-full border border-line px-5 py-2 text-sm disabled:opacity-40">السابق</button>
            <button type="button" onClick={() => move(index + 1)} disabled={index === cards.length - 1} className="rounded-full border border-line px-5 py-2 text-sm disabled:opacity-40">التالي</button>
          </div>
        </div>
      )}
    </section>
  );
}
