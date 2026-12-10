import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const siteUrl = "https://ka2410.github.io/ai-lecture-quiz-generator/";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "مُذاكِر | حوّل محاضرتك إلى امتحان ذكي",
    template: "%s | مُذاكِر",
  },
  applicationName: "مُذاكِر",
  description:
    "ارفع محاضرتك PDF أو صورة أو نص، وأنشئ امتحانًا تفاعليًا بالذكاء الاصطناعي مع مؤقت وتصحيح وشرح للأخطاء وتحليل نقاط الضعف.",
  keywords: [
    "مذاكر", "امتحانات بالذكاء الاصطناعي", "تحويل PDF إلى امتحان",
    "AI quiz generator", "lecture quiz", "study assistant", "Gemini",
    "طلاب", "مذاكرة", "اختبارات تفاعلية",
  ],
  authors: [{ name: "Karam Rabie", url: "https://github.com/Ka2410" }],
  creator: "Karam Rabie",
  publisher: "Mozaker",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ar_EG",
    url: siteUrl,
    siteName: "مُذاكِر",
    images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "مُذاكِر: حوّل محاضرتك إلى امتحان ذكي" }],
    title: "مُذاكِر | حوّل محاضرتك إلى امتحان ذكي",
    description: "ارفع محاضرتك، ولّد امتحانك، واكتشف نقاط ضعفك بمساعدة الذكاء الاصطناعي.",
  },
  twitter: {
    card: "summary_large_image",
    title: "مُذاكِر | امتحانات ذكية من محاضراتك",
    description: "حوّل محاضرتك إلى امتحان تفاعلي مع تصحيح وتحليل لمستواك.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  icons: { icon: "/mozaker.svg", shortcut: "/mozaker.svg" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f5" },
    { media: "(prefers-color-scheme: dark)", color: "#262624" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- app router: الخط في الـ root layout */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@500;600;700&display=swap"
        />
      </head>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
