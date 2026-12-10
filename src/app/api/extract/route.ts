import { extractTextFromFile } from "@/lib/ai";
import { GeminiError } from "@/lib/gemini";
import { checkRateLimit } from "@/lib/rate-limit";
import { userKeyFrom } from "@/lib/api-key";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const TEXT_EXT = /\.(txt|md|markdown)$/i;
const MIME_BY_EXT: Array<[RegExp, string]> = [
  [/\.pdf$/i, "application/pdf"],
  [/\.png$/i, "image/png"],
  [/\.jpe?g$/i, "image/jpeg"],
  [/\.webp$/i, "image/webp"],
];

// بيستخرج نص المحاضرة ويرجّعه. مفيش حاجة بتتخزن على السيرفر.
export async function POST(request: Request) {
  const limited = checkRateLimit(request, "extract");
  if (limited) return limited;
  try {
    const form = await request.formData();
    const file = form.get("file");
    const text = String(form.get("text") ?? "").trim();
    let content = "";
    let fileName = "";

    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_FILE_BYTES) return Response.json({ error: "الملف أكبر من 25 ميجا" }, { status: 400 });
      fileName = file.name;
      if (file.type.startsWith("text/") || TEXT_EXT.test(file.name)) {
        content = (await file.text()).trim();
      } else {
        const mime =
          MIME_BY_EXT.find(([re]) => re.test(file.name))?.[1] ??
          (file.type.startsWith("image/") || file.type === "application/pdf" ? file.type : "");
        if (!mime) return Response.json({ error: "النوع ده مش مدعوم. استخدم PDF أو صورة أو TXT/MD" }, { status: 400 });
        content = await extractTextFromFile(Buffer.from(await file.arrayBuffer()), mime, userKeyFrom(request));
      }
    } else if (text) {
      content = text;
      fileName = "نص ملصوق";
    }

    if (content.length < 50) {
      return Response.json({ error: "المحتوى قصير أو فاضي. ارفع ملف محاضرة أو الصق نصها." }, { status: 400 });
    }
    const title = fileName && fileName !== "نص ملصوق" ? fileName.replace(/\.[^.]+$/, "") : "محاضرتي";
    return Response.json({ title, fileName, content });
  } catch (error) {
    console.error("[extract]", error instanceof Error ? error.message : "error");
    return Response.json({ error: error instanceof GeminiError ? error.message : "حصل خطأ وأنا بقرا الملف" }, { status: 500 });
  }
}
