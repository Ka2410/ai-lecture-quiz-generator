// تحديد معدل بسيط في الذاكرة لحماية رصيد Gemini من الاستهلاك الزائد.
// مناسب لنسخة واحدة من السيرفر. لو هتشغل أكتر من نسخة استخدم Redis بدله.
type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function checkRateLimit(request: Request, scope: string): Response | null {
  const limit = Number(process.env.AI_RATE_LIMIT_PER_MIN) || 10;
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";
  const key = `${scope}:${ip}`;
  const now = Date.now();

  if (buckets.size > 5000) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
  }

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + 60_000 });
    return null;
  }
  bucket.count++;
  if (bucket.count > limit) {
    const retry = Math.ceil((bucket.resetAt - now) / 1000);
    return Response.json(
      { error: `طلبات كتير في وقت قصير. حاول تاني بعد ${retry} ثانية.` },
      { status: 429, headers: { "Retry-After": String(retry) } },
    );
  }
  return null;
}
