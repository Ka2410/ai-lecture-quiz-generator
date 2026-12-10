// عميل بسيط لـ Gemini REST API (بدون مكتبات إضافية)
// المفتاح يُقرأ من GEMINI_API_KEY في ملف .env ولا يُرسل للمتصفح أبداً.

export type GeminiPart =
  | { text: string }
  | { inline_data: { mime_type: string; data: string } };

export class GeminiError extends Error {}

type CallOptions = {
  json?: boolean;
  temperature?: number;
  maxOutputTokens?: number;
  apiKey?: string; // مفتاح المستخدم لو حطه بنفسه
};

const DEFAULT_MODEL = "gemini-2.5-flash";

export async function callGemini(parts: GeminiPart[], options: CallOptions = {}): Promise<string> {
  const apiKey = options.apiKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new GeminiError(
      "مفيش مفتاح Gemini. حط مفتاحك من الإعدادات (احصل على واحد مجاني من aistudio.google.com/apikey).",
    );
  }

  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const base = process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta";
  const url = `${base}/models/${model}:generateContent`;

  const body = {
    contents: [{ role: "user", parts }],
    generationConfig: {
      temperature: options.temperature ?? 0.4,
      maxOutputTokens: options.maxOutputTokens ?? 32768,
      ...(options.json ? { responseMimeType: "application/json" } : {}),
    },
  };

  // إعادة المحاولة مرتين عند ضغط الحد المجاني (429) أو ضغط الخادم (503)
  let lastError = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(240_000),
    });

    const data = await res.json().catch(() => null);

    if (res.ok) {
      const text: string =
        data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
      if (!text.trim()) {
        const reason = data?.candidates?.[0]?.finishReason ?? data?.promptFeedback?.blockReason ?? "غير معروف";
        throw new GeminiError(`لم يرجع النموذج أي نص (السبب: ${reason}). جرّب مرة أخرى أو قلل حجم المحاضرة.`);
      }
      return text;
    }

    lastError = data?.error?.message ?? `Gemini error ${res.status}`;
    if (res.status === 429 && attempt === 3) {
      lastError = "الحد المجاني لـ Gemini خلص دلوقتي. استنى شوية أو حط مفتاحك الخاص من الإعدادات.";
    }
    if (res.status === 400 && /API key/i.test(lastError)) lastError = "مفتاح Gemini غير صالح. راجع المفتاح في الإعدادات.";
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
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1)) as T;
    }
    throw new GeminiError("تعذر قراءة رد الذكاء الاصطناعي كـ JSON");
  }
}
