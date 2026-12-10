"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  disabled?: boolean;
  placeholder: string;
  allowAttach: boolean;
  onSend: (text: string, file: File | null) => void;
};

const ACCEPT = ".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,application/pdf,image/*,text/plain,text/markdown";

export default function Composer({ disabled, placeholder, allowAttach, onSend }: Props) {
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [text]);

  const canSend = !disabled && (text.trim().length > 0 || file !== null);

  function send() {
    if (!canSend) return;
    onSend(text.trim(), file);
    setText("");
    setFile(null);
  }

  return (
    <div className="rounded-3xl border border-line bg-surface p-3 shadow-[0_2px_12px_rgba(0,0,0,0.05)] focus-within:border-accent/60">
      {file && (
        <div className="mb-2 flex w-fit max-w-full items-center gap-2 rounded-xl bg-surface2 px-3 py-1.5 text-sm">
          <span aria-hidden>📎</span>
          <span className="truncate">{file.name}</span>
          <button type="button" aria-label="شيل الملف" onClick={() => setFile(null)} className="text-muted hover:text-fg">✕</button>
        </div>
      )}
      <textarea
        ref={area}
        value={text}
        rows={1}
        disabled={disabled}
        placeholder={placeholder}
        aria-label="اكتب رسالتك"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            send();
          }
        }}
        className="block w-full resize-none bg-transparent px-2 py-1 text-base leading-7 outline-none placeholder:text-muted disabled:opacity-60"
      />
      <div className="mt-1 flex items-center justify-between">
        {allowAttach ? (
          <>
            <button
              type="button"
              onClick={() => picker.current?.click()}
              disabled={disabled}
              aria-label="ارفع ملف محاضرة"
              title="ارفع PDF أو صورة أو نص"
              className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-muted transition hover:bg-surface2 hover:text-fg disabled:opacity-50"
            >
              +
            </button>
            <input
              ref={picker}
              type="file"
              accept={ACCEPT}
              hidden
              onChange={(e) => {
                setFile(e.target.files?.[0] ?? null);
                e.target.value = "";
              }}
            />
          </>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={send}
          disabled={!canSend}
          aria-label="إرسال"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-white transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="-scale-x-100">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
