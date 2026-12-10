"use client";

import { useState } from "react";

type Props = {
  initial: string;
  hasServerKey: boolean;
  onSave: (key: string) => void;
  onClose: () => void;
};

export default function KeyDialog({ initial, hasServerKey, onSave, onClose }: Props) {
  const [value, setValue] = useState(initial);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label="الإعدادات">
      <div className="w-full max-w-md rounded-3xl border border-line bg-bg p-6 shadow-xl">
        <h2 className="font-serif text-2xl font-semibold">مفتاح Gemini الخاص بيك</h2>
        <p className="mt-2 text-sm leading-7 text-muted">
          {hasServerKey
            ? "التطبيق شغال بمفتاح مشترك محدود. لو حطيت مفتاحك هيتستخدم هو بدله، وبيفضل ليك أنت بس."
            : <>محتاج مفتاح Gemini عشان التطبيق يشتغل. أنشئ مفتاحك من <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="font-semibold text-accent underline underline-offset-4">Google AI Studio</a>.</>}{" "}
          المفتاح بيتخزن في متصفحك بس وبيتبعت مباشرة لـ Google، ومش بنشوفه.
        </p>
        <input
          type="password"
          dir="ltr"
          autoComplete="off"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="AIza... / AQ...."
          className="mt-4 w-full rounded-xl border border-line bg-surface px-4 py-3 text-start outline-none focus:border-accent"
        />
        <div className="mt-5 flex flex-wrap justify-between gap-2">
          <button type="button" onClick={() => onSave("")} className="rounded-full px-4 py-2 text-sm text-muted hover:bg-surface2">
            مسح المفتاح
          </button>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-full border border-line px-5 py-2 text-sm hover:bg-surface2">
              إلغاء
            </button>
            <button type="button" onClick={() => onSave(value.trim())} className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white hover:bg-accent-hover">
              حفظ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
