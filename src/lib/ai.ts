import { shuffle } from "./utils.ts";
import { callGemini, GeminiError, parseModelJson, type GeminiPart } from "./gemini.ts";
import { sanitizeConfig, isCompleteConfig } from "./config.ts";
import type { Difficulty, ExamConfig, ExamQuestionType, PartialConfig, Question, QuestionType } from "./types.ts";

const MAX_CONTENT_CHARS = 700_000;

// ---------- 1) استخراج النص من PDF / صور ----------
function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export async function extractTextFromFile(data: ArrayBuffer, mimeType: string, apiKey?: string): Promise<string> {
  const prompt = `استخرج النص الكامل من هذا الملف (محاضرة) بالترتيب الذي يظهر فيه.
- احتفظ بالعناوين والتقسيمات بشكل واضح (مثلاً بعلامات # للعناوين الرئيسية).
- اكتب المعادلات والرموز بصيغة نصية واضحة.
- للصور والرسوم التوضيحية: اكتب وصفاً قصيراً لها بين قوسين [ ].
- لا تضف أي شرح أو تعليق من عندك، فقط محتوى الملف.`;
  const parts: GeminiPart[] = [{ text: prompt }, { inline_data: { mime_type: mimeType, data: toBase64(data) } }];
  return (await callGemini(parts, { temperature: 0, maxOutputTokens: 65536, apiKey })).trim();
}

// ---------- 2) توليد الأسئلة ----------
const TYPE_INSTRUCTIONS: Record<ExamQuestionType, string> = {
  mcq: 'كل الأسئلة اختيار من متعدد (type: "mcq").',
  tf: 'كل الأسئلة صح أو خطأ (type: "tf").',
  short: 'كل الأسئلة مقالية قصيرة (type: "short").',
  mixed:
    'وزّع الأسئلة تقريباً: 60% اختيار من متعدد ("mcq")، 25% صح أو خطأ ("tf")، 15% مقالي قصير ("short").',
};
const DIFFICULTY_INSTRUCTIONS: Record<Difficulty, string> = {
  easy: "سهل: فهم أساسي وتعريفات مباشرة.",
  medium: "متوسط: فهم العلاقات بين الأفكار وتطبيقها على أمثلة بسيطة.",
  hard: "صعب: أسئلة تحليلية وتطبيقية تربط عدة أجزاء من المحاضرة وتحتاج استنتاجاً.",
};

export async function generateExamQuestions(params: {
  content: string;
  config: ExamConfig;
  focusTopics?: string[];
  avoidPrompts?: string[];
  apiKey?: string;
}): Promise<Question[]> {
  const { config } = params;
  const content =
    params.content.length > MAX_CONTENT_CHARS
      ? params.content.slice(0, MAX_CONTENT_CHARS) + "\n...[تم اقتطاع باقي المحاضرة بسبب الحجم]"
      : params.content;

  const focus = params.focusTopics?.length
    ? `\n- ركّز الأسئلة على هذه المواضيع تحديداً (نقاط ضعف الطالب): ${params.focusTopics.join("، ")}.`
    : "";
  const avoid = params.avoidPrompts?.length
    ? `\n- لا تكرر هذه الأسئلة السابقة ولا صيغتها:\n${params.avoidPrompts.slice(0, 40).map((p) => `  * ${p}`).join("\n")}`
    : "";

  const prompt = `أنت مدرس خبير ومصمم امتحانات دقيقة.
اعتمد فقط على محتوى المحاضرة المرفق ولا تستخدم معلومات من خارجها.

المطلوب:
- عدد الأسئلة: ${config.count} سؤال بالضبط.
- الأنواع: ${TYPE_INSTRUCTIONS[config.questionType]}
- الصعوبة: ${DIFFICULTY_INSTRUCTIONS[config.difficulty]}
- اللغة: نفس لغة المحاضرة.${focus}${avoid}

قواعد الجودة:
- غطِّ أجزاء مختلفة من المحاضرة ولا تكرر نفس الفكرة.
- اختيار من متعدد: 4 خيارات بالضبط، إجابة صحيحة واحدة، والخيارات الخاطئة معقولة.
- صح/خطأ: عبارة واضحة ومحددة، correctAnswer إما true أو false.
- مقالي: اطلب شرحاً أو تعريفاً أو مقارنة، واكتب modelAnswer مختصرة وصحيحة.
- topic: اسم الموضوع/الجزء الذي يتبعه السؤال في 2 إلى 4 كلمات (مثال: "الميتوكوندريا"). استخدم أسماء متسقة لنفس الموضوع.
- explanation: جملة أو جملتان توضح لماذا الإجابة صحيحة.
- sourceExcerpt: اقتباس قصير حرفي من نص المحاضرة يدعم الإجابة (من 8 إلى 30 كلمة). لا تخترع اقتباساً.
- sourceHeading: أقرب عنوان موجود حرفياً في المحاضرة، أو نص فارغ إذا لم يوجد.

أعد JSON فقط بهذا الشكل بدون أي نص إضافي:
{"questions":[
 {"type":"mcq","topic":"...","prompt":"...","options":["...","...","...","..."],"correctIndex":0,"explanation":"...","sourceExcerpt":"...","sourceHeading":"..."},
 {"type":"tf","topic":"...","prompt":"...","correctAnswer":true,"explanation":"..."},
 {"type":"short","topic":"...","prompt":"...","modelAnswer":"...","explanation":"..."}
]}

=== محتوى المحاضرة ===
${content}
=== نهاية المحاضرة ===`;

  const raw = await callGemini([{ text: prompt }], { json: true, temperature: 0.7, maxOutputTokens: 32768, apiKey: params.apiKey });
  const parsed = parseModelJson<{ questions?: Array<Record<string, unknown>> }>(raw);
  const list = Array.isArray(parsed.questions) ? parsed.questions : [];

  const out: Question[] = [];
  for (const q of list) {
    const type = q.type as QuestionType;
    const prompt = typeof q.prompt === "string" ? q.prompt.trim() : "";
    const explanation = typeof q.explanation === "string" ? q.explanation.trim() : "";
    const topic = typeof q.topic === "string" && q.topic.trim() ? q.topic.trim().slice(0, 40) : "عام";
    if (!prompt) continue;
    const excerptRaw = typeof q.sourceExcerpt === "string" ? q.sourceExcerpt.trim() : "";\n    const normalizedContent = content.toLocaleLowerCase();\n    const sourceExcerpt = excerptRaw.length >= 12 && normalizedContent.includes(excerptRaw.toLocaleLowerCase()) ? excerptRaw : undefined;\n    const sourceHeading = typeof q.sourceHeading === "string" && q.sourceHeading.trim() && content.includes(q.sourceHeading.trim()) ? q.sourceHeading.trim().slice(0, 120) : undefined;\n    const base = { id: out.length + 1, prompt, explanation, topic, sourceExcerpt, sourceHeading };

    if (type === "mcq") {
      const options = Array.isArray(q.options) ? q.options.map((o) => String(o).trim()).filter(Boolean) : [];
      const ci = Number(q.correctIndex);
      if (options.length !== 4 || !Number.isInteger(ci) || ci < 0 || ci > 3) continue;
      const order = shuffle([0, 1, 2, 3]);
      out.push({ ...base, type, options: order.map((i) => options[i]), correctAnswer: String(order.indexOf(ci)) });
    } else if (type === "tf") {
      const isTrue = q.correctAnswer === true || q.correctAnswer === "true";
      out.push({ ...base, type, options: null, correctAnswer: isTrue ? "true" : "false" });
    } else if (type === "short") {
      const modelAnswer = typeof q.modelAnswer === "string" ? q.modelAnswer.trim() : "";
      if (!modelAnswer) continue;
      out.push({ ...base, type, options: null, correctAnswer: modelAnswer });
    }
  }
  if (out.length === 0) throw new GeminiError("النموذج ماقدرش يولّد أسئلة صالحة. جرّب تاني.");
  return out.slice(0, config.count).map((q, i) => ({ ...q, id: i + 1 }));
}

// ---------- 3) تصحيح المقالي ----------
export type ShortItem = { id: number; question: string; modelAnswer: string; studentAnswer: string };

export async function gradeShortAnswers(items: ShortItem[], apiKey?: string): Promise<Record<number, { score: number; feedback: string }>> {
  if (items.length === 0) return {};
  const prompt = `أنت مصحح امتحانات عادل ودود. صحّح كل إجابة مقالية بالمقارنة مع الإجابة النموذجية.
- score بين 0 و 1 (1 كاملة، 0.5 جزئية، 0 خاطئة أو فارغة). اقبل الصياغات المختلفة إذا المعنى صحيح.
- feedback: جملة أو جملتان للطالب توضح ما ينقصه أو أخطأ فيه. اكتب بنفس لغة السؤال.

${JSON.stringify(items)}

أعد JSON فقط: {"results":[{"id":1,"score":1,"feedback":"..."}]}`;
  const raw = await callGemini([{ text: prompt }], { json: true, temperature: 0.2, maxOutputTokens: 8192, apiKey });
  const parsed = parseModelJson<{ results?: Array<{ id: number; score: number; feedback: string }> }>(raw);
  const res: Record<number, { score: number; feedback: string }> = {};
  for (const r of parsed.results ?? []) {
    res[Number(r.id)] = { score: Math.min(1, Math.max(0, Number(r.score) || 0)), feedback: String(r.feedback ?? "") };
  }
  return res;
}

// ---------- 4) الشات ----------
export type ResultDigest = {
  score: number;
  total: number;
  percent: number;
  timeUsedMin: number;
  weakTopics: string[];
  items: Array<{ n: number; topic: string; type: string; prompt: string; yourAnswer: string; correctAnswer: string; points: number; feedback: string; explanation: string }>;
};

export type ChatReply = {
  reply: string;
  suggestions: string[];
  updates: PartialConfig;
  config: PartialConfig;
  action: "none" | "generate";
  focus: "all" | "weak";
};

const MAX_HISTORY = 24;

export async function chatTurn(p: {
  phase: "setup" | "review";
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  config: PartialConfig;
  lectureTitle: string;
  lectureContent: string;
  digest?: ResultDigest;
  apiKey?: string;
}): Promise<ChatReply> {
  const baseConfig = sanitizeConfig(p.config);
  const transcript = p.messages
    .slice(-MAX_HISTORY)
    .map((m) => `${m.role === "user" ? "المستخدم" : "المساعد"}: ${m.content}`)
    .join("\n");

  const persona = `أنت "مذاكر"، مساعد مذاكرة ودود وذكي. بتتكلم باللهجة المصرية العامية بشكل طبيعي وقصير (لو المستخدم كتب بلغة تانية رد بلغته). مفيش إيموجي كتير (واحد أحياناً). ممنوع تخترع معلومات خارج المحاضرة.`;

  const outputFormat = `أعد JSON فقط بهذا الشكل:
{"reply":"...","suggestions":["..."],"config":{"count":10,"questionType":"mcq|tf|short|mixed","difficulty":"easy|medium|hard","minutes":20},"action":"none|generate","focus":"all|weak"}
- config: ضع فيها فقط القيم التي ذكرها المستخدم أو وافق عليها في هذه الرسالة (أو {} لو مفيش). "نص ساعة" = 30 دقيقة.
- suggestions: من 2 إلى 4 اختيارات قصيرة جداً يقدر المستخدم يضغط عليها وتتبعت كما هي كرسالة منه (مثلاً "10 أسئلة"، "مستوى متوسط"، "30 دقيقة"). اجعلها إجابات على سؤالك الحالي.
- action = "generate" فقط لو المستخدم وافق صراحة على بدء الامتحان وكل القيم الأربعة (count, questionType, difficulty, minutes) موجودة. غير كده "none".
- focus = "weak" لو المستخدم عايز امتحان على نقاط ضعفه تحديداً، غير كده "all".`;

  let prompt: string;
  if (p.phase === "setup") {
    prompt = `${persona}

المستخدم رفع محاضرة اسمها "${p.lectureTitle}". بداية المحاضرة:
"""${p.lectureContent.slice(0, 4000)}"""

مهمتك: تعرف منه 4 حاجات قبل توليد الامتحان: عدد الأسئلة (1-50)، نوع الأسئلة (mcq اختيار من متعدد / tf صح وخطأ / short مقالي قصير / mixed مختلط)، مستوى الصعوبة (easy سهل / medium متوسط / hard صعب)، ومدة الامتحان بالدقائق.
القيم المعروفة حالياً: ${JSON.stringify(baseConfig)}
- اسأل عن الناقص فقط، سؤال أو اتنين في الرسالة، بشكل ودود ومختصر.
- لو أول رسالة، رحّب بسطر واحد وقول إنك قريت المحاضرة (اذكر موضوعها باختصار) وابدأ بالأسئلة.
- لما كل القيم تكتمل: لخّصها في جملة واسأله يبدأ (suggestions: ["ابدأ الامتحان","عدّل الإعدادات"]).

${outputFormat}

المحادثة:
${transcript}`;
  } else {
    const d = p.digest;
    prompt = `${persona}

المستخدم خلّص امتحان على محاضرة "${p.lectureTitle}". نتيجته:
${d ? JSON.stringify(d) : "غير متاحة"}

نص المحاضرة (للرجوع إليه عند الشرح أو الأسئلة الحرة):
"""${p.lectureContent.slice(0, 120_000)}"""

مهمتك:
- لو الرسالة الأخيرة طلب تحليل النتيجة: قوله درجته بجملة، وبعدين اشرح غلطاته: لكل سؤال غلط أو جزئي اذكر رقمه، ليه غلط، وإيه الفكرة الصح من المحاضرة، باختصار. جمّعهم حسب الموضوع لو ينفع، ووضّح نقاط ضعفه. لو درجته ممتازة اشكره وقترح تحدي أصعب. اختم بعرض الخطوة الجاية.
- لو سأل أي سؤال عن المحاضرة أو عن غلطه: جاوب من المحاضرة بوضوح.
- لو عايز امتحان تاني (أصعب، على نقاط ضعفه، نفس المستوى...): اسأله عن الصعوبة والوقت وعدد الأسئلة لو مقالهمش (اقترح قيم مناسبة لأدائه)، وحط القيم في config. لو عايز "نقاط ضعفي" خلّي focus="weak". لما القيم الأربعة تكتمل واتفقتوا، اسأله يبدأ.
- القيم الحالية (من آخر امتحان): ${JSON.stringify(baseConfig)}
- في suggestions اقترح الخطوات المفيدة: مثلاً "اشرحلي غلطي أكتر"، "امتحان أصعب"، "امتحان على نقاط ضعفي"، "عندي سؤال عن المحاضرة".

${outputFormat}

المحادثة:
${transcript}`;
  }

  const raw = await callGemini([{ text: prompt }], { json: true, temperature: 0.5, maxOutputTokens: 8192, apiKey: p.apiKey });
  const parsed = parseModelJson<Record<string, unknown>>(raw);

  const updates = sanitizeConfig(parsed.config);
  const merged: PartialConfig = { ...baseConfig, ...updates };
  const wantsGenerate = parsed.action === "generate" && isCompleteConfig(merged);
  const suggestions = Array.isArray(parsed.suggestions)
    ? parsed.suggestions.map((s) => String(s).trim()).filter((s) => s && s.length <= 60).slice(0, 4)
    : [];

  return {
    reply: typeof parsed.reply === "string" && parsed.reply.trim() ? parsed.reply.trim() : "تمام، كمّل معايا.",
    suggestions,
    updates,
    config: merged,
    action: wantsGenerate ? "generate" : "none",
    focus: parsed.focus === "weak" ? "weak" : "all",
  };
}


export type Flashcard = { id: number; front: string; back: string; topic: string; sourceExcerpt?: string };

export async function generateFlashcards(params: { content: string; count?: number; apiKey?: string }): Promise<Flashcard[]> {
  const content = params.content.length > MAX_CONTENT_CHARS
    ? params.content.slice(0, MAX_CONTENT_CHARS) + "\\n...[تم اقتطاع باقي المحاضرة بسبب الحجم]"
    : params.content;
  const count = Math.max(5, Math.min(30, Math.round(params.count ?? 12)));
  const prompt = `حوّل المحاضرة التالية إلى بطاقات مذاكرة للاسترجاع النشط.
- أنشئ ${count} بطاقة بالضبط إن أمكن، وكل بطاقة تختبر فكرة واحدة فقط.
- front سؤال أو مصطلح واضح، وback إجابة موجزة من المحاضرة.
- topic اسم موضوع ثابت وقصير.
- sourceExcerpt اقتباس حرفي قصير من نص المحاضرة يدعم الإجابة. لا تخترع اقتباساً.
- لا تستخدم أي معرفة خارج المحاضرة.
أعد JSON فقط: {"cards":[{"front":"...","back":"...","topic":"...","sourceExcerpt":"..."}]}
=== المحاضرة ===
${content}
=== نهاية المحاضرة ===`;
  const raw = await callGemini([{ text: prompt }], { json: true, temperature: 0.4, maxOutputTokens: 16384, apiKey: params.apiKey });
  const parsed = parseModelJson<{ cards?: Array<Record<string, unknown>> }>(raw);
  const cards: Flashcard[] = [];
  for (const item of Array.isArray(parsed.cards) ? parsed.cards : []) {
    const front = typeof item.front === "string" ? item.front.trim() : "";
    const back = typeof item.back === "string" ? item.back.trim() : "";
    const topic = typeof item.topic === "string" && item.topic.trim() ? item.topic.trim().slice(0, 40) : "عام";
    const rawExcerpt = typeof item.sourceExcerpt === "string" ? item.sourceExcerpt.trim() : "";
    const sourceExcerpt = rawExcerpt.length >= 12 && content.toLocaleLowerCase().includes(rawExcerpt.toLocaleLowerCase()) ? rawExcerpt : undefined;
    if (!front || !back || front.length > 500 || back.length > 1200) continue;
    cards.push({ id: cards.length + 1, front, back, topic, sourceExcerpt });
  }
  if (!cards.length) throw new GeminiError("ماقدرتش أجهّز بطاقات موثوقة من المحاضرة. جرّب تاني.");
  return cards.slice(0, count).map((card, index) => ({ ...card, id: index + 1 }));
}
