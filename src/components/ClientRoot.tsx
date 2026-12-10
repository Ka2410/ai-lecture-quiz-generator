"use client";

import dynamic from "next/dynamic";

// الحالة بتتحمّل من sessionStorage، فمفيش رندر على السيرفر
const ChatApp = dynamic(() => import("./ChatApp"), {
  ssr: false,
  loading: () => <div className="min-h-dvh" />,
});

export default function ClientRoot() {
  return <ChatApp />;
}
