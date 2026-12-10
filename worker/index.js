// Cloudflare Worker: وسيط بيخبّي مفتاح Gemini.
// المفتاح محفوظ كـ Secret اسمه GEMINI_API_KEY ومبيوصلش للمتصفح أبداً.
//
// Secrets / Vars:
//   GEMINI_API_KEY   (secret)  مفتاحك
//   ALLOWED_ORIGINS  (var)     دومينات الموقع مفصولة بفاصلة، مثال: https://ka2410.github.io
//   RATE_LIMIT       (var)     أقصى طلبات لكل IP في الدقيقة (الافتراضي 15)

const GOOGLE = "https://generativelanguage.googleapis.com/v1beta";
const MAX_BODY_BYTES = 25 * 1024 * 1024;
const buckets = new Map();

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function json(body, status, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

function allowedOrigins(env) {
  return String(env.ALLOWED_ORIGINS || "http://localhost:3000")
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

function limited(request, env) {
  const limit = Number(env.RATE_LIMIT) || 15;
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const now = Date.now();
  if (buckets.size > 5000) for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
  const b = buckets.get(ip);
  if (!b || b.resetAt <= now) {
    buckets.set(ip, { count: 1, resetAt: now + 60_000 });
    return 0;
  }
  b.count++;
  return b.count > limit ? Math.ceil((b.resetAt - now) / 1000) : 0;
}

const worker = {
  async fetch(request, env) {
    const origin = (request.headers.get("Origin") || "").replace(/\/+$/, "");
    if (!origin || !allowedOrigins(env).includes(origin)) {
      return json({ error: { message: "Origin not allowed" } }, 403);
    }
    const cors = corsHeaders(origin);

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return json({ error: { message: "Method not allowed" } }, 405, cors);

    // مسار مسموح فقط: /v1beta/models/<model>:generateContent
    const m = new URL(request.url).pathname.match(/^\/v1beta\/models\/(gemini-[A-Za-z0-9._-]+):generateContent$/);
    if (!m) return json({ error: { message: "Not found" } }, 404, cors);

    const len = Number(request.headers.get("Content-Length") || 0);
    if (len > MAX_BODY_BYTES) return json({ error: { message: "الطلب كبير جداً" } }, 413, cors);

    if (!env.GEMINI_API_KEY) return json({ error: { message: "Worker غير مضبوط: GEMINI_API_KEY ناقص" } }, 500, cors);

    const wait = limited(request, env);
    if (wait) {
      return json({ error: { message: `طلبات كتير. حاول بعد ${wait} ثانية.` } }, 429, { ...cors, "Retry-After": String(wait) });
    }

    const upstream = await fetch(`${GOOGLE}/models/${m[1]}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: request.body,
    });
    const headers = new Headers(cors);
    headers.set("Content-Type", upstream.headers.get("Content-Type") || "application/json");
    return new Response(upstream.body, { status: upstream.status, headers });
  },
};

export default worker;
