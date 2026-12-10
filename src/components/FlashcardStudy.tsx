"use client";

import { useMemo, useState } from "react";
import type { Flashcard } from "@/lib/ai";

export default function FlashcardStudy({ cards, onClose }: { cards: Flashcard[]; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<number[]>([]);
  const [review, setReview] = useState<number[]>([]);
  const card = cards[index];
  const progress = useMemo(() => Math.round(((index + 1) / cards.length) * 100), [index, cards.length]);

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
  }

  return (
    <section className="fixed inset-0 z-50 flex flex-col bg-bg" dir="rtl" aria-label="جلسة البطاقات التعليمية">
      <header className="flex items-center justify-between border-b border-line px-4 py-3">
        <div>
          <p className="font-semibold">بطاقات المذاكرة</p>
          <p className="text-xs text-muted">{index + 1} من {cards.length} • {known.length} عارفها • {review.length} للمراجعة</p>
        </div>
        <button type="button" onClick={onClose} className="rounded-full border border-line px-4 py-2 text-sm">إغلاق</button>
      </header>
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
    </section>
  );
}
