import { generateExamQuestions } from "@/lib/ai";
import { isCompleteConfig, sanitizeConfig } from "@/lib/config";
import { GeminiError } from "@/lib/gemini";
import { checkRateLimit } from "@/lib/rate-limit";
import { userKeyFrom } from "@/lib/api-key";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(request: Request) {
  const limited = checkRateLimit(request, "generate");
  if (limited) return limited;
  try {
    const body = await request.json().catch(() => null);
    const content = typeof body?.content === "string" ? body.content : "";
    const config = sanitizeConfig(body?.config);
    if (content.length < 50) return Response.json({ error: "المحاضرة فاضية" }, { status: 400 });
    if (!isCompleteConfig(config)) return Response.json({ error: "إعدادات الامتحان ناقصة" }, { status: 400 });

    const strList = (v: unknown, max: number) =>
      Array.isArray(v) ? v.map((x) => String(x).slice(0, 300)).slice(0, max) : undefined;

    const questions = await generateExamQuestions({
      content,
      config,
      focusTopics: strList(body?.focusTopics, 10),
      avoidPrompts: strList(body?.avoidPrompts, 40),
      apiKey: userKeyFrom(request),
    });
    return Response.json({ questions });
  } catch (error) {
    console.error("[generate]", error instanceof Error ? error.message : "error");
    return Response.json({ error: error instanceof GeminiError ? error.message : "حصل خطأ وأنا بولّد الامتحان" }, { status: 500 });
  }
}
