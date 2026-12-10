export const dynamic = "force-dynamic";

// بيقول للواجهة هل في مفتاح Gemini على السيرفر (مش بيرجّع المفتاح نفسه)
export async function GET() {
  return Response.json({ hasServerKey: Boolean(process.env.GEMINI_API_KEY) });
}
