import { extractTextFromFile } from "./ai.ts";
import type { Lecture } from "./types.ts";

// حد الملف 15MB لأن Gemini بيقبل حوالي 20MB كطلب كامل (والـ base64 بيكبّره)
const MAX_FILE_BYTES = 15 * 1024 * 1024;
const TEXT_EXT = /\.(txt|md|markdown)$/i;
const MIME_BY_EXT: Array<[RegExp, string]> = [
  [/\.pdf$/i, "application/pdf"],
  [/\.png$/i, "image/png"],
  [/\.jpe?g$/i, "image/jpeg"],
  [/\.webp$/i, "image/webp"],
];

// بيستخرج نص المحاضرة في المتصفح. مفيش حاجة بتتحفظ في أي مكان.
export async function extractLecture(p: { file: File | null; text: string; apiKey?: string }): Promise<Lecture> {
  let content = "";
  let fileName = "";
  if (p.file && p.file.size > 0) {
    const file = p.file;
    if (file.size > MAX_FILE_BYTES) throw new Error("الملف أكبر من 15 ميجا");
    fileName = file.name;
    if (file.type.startsWith("text/") || TEXT_EXT.test(file.name)) {
      content = (await file.text()).trim();
    } else {
      const mime =
        MIME_BY_EXT.find(([re]) => re.test(file.name))?.[1] ??
        (file.type.startsWith("image/") || file.type === "application/pdf" ? file.type : "");
      if (!mime) throw new Error("النوع ده مش مدعوم. استخدم PDF أو صورة أو TXT/MD");
      content = await extractTextFromFile(await file.arrayBuffer(), mime, p.apiKey);
    }
  } else if (p.text.trim()) {
    content = p.text.trim();
    fileName = "نص ملصوق";
  }
  if (content.length < 50) throw new Error("المحتوى قصير أو فاضي. ارفع ملف محاضرة أو الصق نصها.");
  const title = fileName && fileName !== "نص ملصوق" ? fileName.replace(/\.[^.]+$/, "") : "محاضرتي";
  return { title, fileName, content };
}
