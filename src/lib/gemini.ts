// عميل Gemini بيشتغل في المتصفح.
// الأولوية: مفتاح المستخدم (مباشرة لـ Google) ← وإلا Cloudflare Worker (بيحمل مفتاح السيرفر كـ Secret).
export type GeminiPart = { text: string } | { inline_data: { mime_type: string; data: string } };

export class GeminiError extends Error {}

type CallOptions = {
  json?: boolean;
  temperature?: number;
  maxOutputTokens?: number;
  apiKey?: string; // مفتاح المستخدم
};

const GOOGLE_BASE = "https://generativelanguage.googleapis.com/v1beta";
const DEFAULT_MODEL = "gemini-3.5-flash-lite";

// NEXT_PUBLIC_* بتتثبّت وقت البناء (مش أسرار: رابط الـ Worker عام)
export const PROXY_URL: string = (process.env.NEXT_PUBLIC_PROXY_URL ?? "").replace(/\/+$/, "");
export const HAS_PROXY = PROXY_URL !== "";
const MODEL = process.env.NEXT_PUBLIC_GEMINI_MODEL || DEFAULT_MODEL;

export async function callGemini(parts: GeminiPart[], options: CallOptions = {}): Promise<string> {
  const userKey = options.apiKey?.trim();
  if (!userKey && !HAS_PROXY) {
    throw new GeminiError("مفيش مفتاح Gemini. حط مفتاحك من الإعدادات (واحد مجاني من aistudio.google.com/apikey).");
  }

  const base = userKey ? GOOGLE_BASE : PROXY_URL;
  const url = `${base}/models/${MODEL}:generateContent`;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (userKey) headers["x-goog-api-key"] = userKey;

  const body = JSON.stringify({
    contents: [{ role: "user", parts }],
    generationConfig: {
      temperature: options.temperature ?? 0.4,
      maxOutputTokens: options.maxOutputTokens ?? 32768,
      ...(options.json ? { responseMimeType: "application/json" } : {}),
    },
  });

  let lastError = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    let res: Response;
    try {
      res = await fetch(url, { method: "POST", headers, body, signal: AbortSignal.timeout(240_000) });
    } catch {
      throw new GeminiError("تعذر الاتصال بالخدمة. راجع النت وحاول تاني.");
    }
    const data = await res.json().catch(() => null);

    if (res.ok) {
      const text: string =
        data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
      if (!text.trim()) {
        const reason = data?.candidates?.[0]?.finishReason ?? data?.promptFeedback?.blockReason ?? "غير معروف";
        throw new GeminiError(`النموذج مرجّعش نص (السبب: ${reason}). جرّب تاني أو قلل حجم المحاضرة.`);
      }
      return text;
    }

    lastError = data?.error?.message ?? `Gemini error ${res.status}`;
    if (res.status === 429 && attempt === 3) {
      lastError = "الحد المجاني خلص دلوقتي. استنى شوية أو حط مفتاحك الخاص من الإعدادات.";
    }
    if (res.status === 400 && /API key/i.test(lastError)) lastError = "مفتاح Gemini غير صالح. راجع المفتاح في الإعدادات.";
    if (res.status === 403 && userKey) lastError = "المفتاح مرفوض. تأكد إنه صحيح ومفعّل.";

    if ((res.status === 429 || res.status === 503) && attempt < 3) {
      await new Promise((r) => setTimeout(r, 2500 * attempt));
      continue;
    }
    throw new GeminiError(lastError);
  }
  throw new GeminiError(lastError || "فشل الاتصال بـ Gemini");
}

// تحويل رد النموذج إلى JSON حتى لو جاء داخل ```json
export function parseModelJson<T>(raw: string): T {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) return JSON.parse(cleaned.slice(start, end + 1)) as T;
    throw new GeminiError("تعذر قراءة رد الذكاء الاصطناعي كـ JSON");
  }
}
