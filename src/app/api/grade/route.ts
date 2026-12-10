import { gradeShortAnswers, type ShortItem } from "@/lib/ai";
import { GeminiError } from "@/lib/gemini";
import { checkRateLimit } from "@/lib/rate-limit";
import { userKeyFrom } from "@/lib/api-key";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function POST(request: Request) {
  const limited = checkRateLimit(request, "grade");
  if (limited) return limited;
  try {
    const body = await request.json().catch(() => null);
    const items: ShortItem[] = Array.isArray(body?.items)
      ? body.items.slice(0, 50).map((i: Record<string, unknown>) => ({
          id: Number(i.id),
          question: String(i.question ?? "").slice(0, 2000),
          modelAnswer: String(i.modelAnswer ?? "").slice(0, 3000),
          studentAnswer: String(i.studentAnswer ?? "").slice(0, 5000),
        }))
      : [];
    const results = await gradeShortAnswers(items, userKeyFrom(request));
    return Response.json({ results });
  } catch (error) {
    console.error("[grade]", error instanceof Error ? error.message : "error");
    return Response.json({ error: error instanceof GeminiError ? error.message : "تعذر التصحيح الذكي" }, { status: 500 });
  }
}
