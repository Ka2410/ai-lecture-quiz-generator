import { chatTurn, type ResultDigest } from "@/lib/ai";
import { sanitizeConfig } from "@/lib/config";
import { GeminiError } from "@/lib/gemini";
import { checkRateLimit } from "@/lib/rate-limit";
import { userKeyFrom } from "@/lib/api-key";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function POST(request: Request) {
  const limited = checkRateLimit(request, "chat");
  if (limited) return limited;
  try {
    const body = await request.json().catch(() => null);
    const phase = body?.phase === "review" ? "review" : "setup";
    const messages = Array.isArray(body?.messages)
      ? body.messages
          .filter((m: { role?: string; content?: unknown }) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
          .map((m: { role: "user" | "assistant"; content: string }) => ({ role: m.role, content: m.content.slice(0, 4000) }))
      : [];
    if (messages.length === 0) return Response.json({ error: "مفيش رسالة" }, { status: 400 });

    const reply = await chatTurn({
      phase,
      messages,
      config: sanitizeConfig(body?.config),
      lectureTitle: String(body?.lectureTitle ?? "").slice(0, 200),
      lectureContent: typeof body?.lectureContent === "string" ? body.lectureContent : "",
      digest: body?.digest as ResultDigest | undefined,
      apiKey: userKeyFrom(request),
    });
    return Response.json(reply);
  } catch (error) {
    console.error("[chat]", error instanceof Error ? error.message : "error");
    return Response.json({ error: error instanceof GeminiError ? error.message : "حصل خطأ في المحادثة" }, { status: 500 });
  }
}
