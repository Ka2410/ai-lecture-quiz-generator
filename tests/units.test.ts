import test from "node:test";
import assert from "node:assert/strict";
import { shuffle } from "../src/lib/utils.ts";
import { parseModelJson } from "../src/lib/gemini.ts";
import { displayAnswer, formatSeconds } from "../src/lib/exam-shared.ts";
import { isCompleteConfig, sanitizeConfig } from "../src/lib/config.ts";
import type { Question } from "../src/lib/types.ts";
import { gradeObjective, weakTopicsOf } from "../src/lib/scoring.ts";

test("shuffle keeps all items", () => {
  assert.deepEqual([...shuffle([0, 1, 2, 3])].sort(), [0, 1, 2, 3]);
});

test("parseModelJson handles fenced json", () => {
  assert.deepEqual(parseModelJson('```json\n{"a":1}\n```'), { a: 1 });
  assert.deepEqual(parseModelJson('نص قبل {"a":2} نص بعد'), { a: 2 });
});

test("formatSeconds / displayAnswer", () => {
  assert.equal(formatSeconds(65), "01:05");
  assert.equal(formatSeconds(-5), "00:00");
  assert.equal(displayAnswer({ type: "tf", options: null }, "true"), "صح");
  assert.match(displayAnswer({ type: "short", options: null }, ""), /لم تُجب/);
});

test("sanitizeConfig drops invalid values", () => {
  assert.deepEqual(sanitizeConfig({ count: 10, minutes: 30, questionType: "mixed", difficulty: "hard" }), {
    count: 10, minutes: 30, questionType: "mixed", difficulty: "hard",
  });
  assert.deepEqual(sanitizeConfig({ count: 999, minutes: 0, questionType: "x", difficulty: "insane" }), {});
  assert.deepEqual(sanitizeConfig(null), {});
});

test("isCompleteConfig", () => {
  assert.equal(isCompleteConfig({ count: 5 }), false);
  assert.equal(isCompleteConfig({ count: 5, minutes: 10, questionType: "tf", difficulty: "easy" }), true);
});

test("gradeObjective + weakTopicsOf", () => {
  const q = { id: 1, type: "mcq", prompt: "p", options: ["a", "b", "c", "d"], correctAnswer: "2", explanation: "", topic: "t" } satisfies Question;
  assert.equal(gradeObjective(q, "2"), 1);
  assert.equal(gradeObjective(q, "1"), 0);
  assert.equal(gradeObjective(q, ""), 0);
  assert.deepEqual(weakTopicsOf([{ topic: "أ", points: 0 }, { topic: "ب", points: 1 }, { topic: "أ", points: 0.5 }]), ["أ"]);
});

import worker from "../worker/index.js";

test("worker: blocks unknown origin, proxies with secret key", async () => {
  const env = { GEMINI_API_KEY: "SECRET", ALLOWED_ORIGINS: "https://ok.example", RATE_LIMIT: "2" };
  const url = "https://w.example/v1beta/models/gemini-3.5-flash-lite:generateContent";
  const req = (origin: string) => new Request(url, { method: "POST", headers: { Origin: origin, "Content-Type": "application/json" }, body: "{}" });

  assert.equal((await worker.fetch(req("https://evil.example"), env)).status, 403);
  assert.equal((await worker.fetch(new Request(url, { method: "POST", body: "{}" }), env)).status, 403);

  const realFetch = globalThis.fetch;
  let seenKey = "";
  globalThis.fetch = (async (_u: unknown, init: RequestInit) => {
    seenKey = (init.headers as Record<string, string>)["x-goog-api-key"];
    return new Response('{"ok":true}', { status: 200, headers: { "Content-Type": "application/json" } });
  }) as typeof fetch;
  try {
    const ok = await worker.fetch(req("https://ok.example"), env);
    assert.equal(ok.status, 200);
    assert.equal(ok.headers.get("Access-Control-Allow-Origin"), "https://ok.example");
    assert.equal(seenKey, "SECRET");
    const bad = await worker.fetch(new Request("https://w.example/v1beta/other", { method: "POST", headers: { Origin: "https://ok.example" }, body: "{}" }), env);
    assert.equal(bad.status, 404);
    await worker.fetch(req("https://ok.example"), env);
    assert.equal((await worker.fetch(req("https://ok.example"), env)).status, 429);
  } finally {
    globalThis.fetch = realFetch;
  }
});

import { normalizeFlashcards } from "../src/lib/flashcards.ts";

test("normalizeFlashcards validates fields, deduplicates, and assigns stable ids", () => {
  const source = "Recursion repeats a process until a base case is reached.";
  const cards = normalizeFlashcards([
    { front: " What is recursion? ", back: "A process that repeats.", topic: "Recursion", sourceExcerpt: "Recursion repeats a process" },
    { front: "what is recursion?", back: "Duplicate card", topic: "Recursion" },
    { front: "Bad card", back: "", topic: "Invalid" },
    { front: "What is the base case?", back: "The stopping condition.", topic: "Recursion", sourceExcerpt: "This quote is not in the lecture." },
  ], source, 10);

  assert.equal(cards.length, 2);
  assert.equal(cards[0].id, 1);
  assert.equal(cards[0].front, "What is recursion?");
  assert.equal(cards[0].sourceExcerpt, "Recursion repeats a process");
  assert.equal(cards[1].id, 2);
  assert.equal(cards[1].sourceExcerpt, undefined);
});

test("normalizeFlashcards clamps count and rejects malformed input", () => {
  assert.deepEqual(normalizeFlashcards(null, "Lecture text", 10), []);
  const tooMany = Array.from({ length: 35 }, (_, i) => ({
    front: `Question ${i}`,
    back: "Answer",
    topic: "Topic",
  }));
  assert.equal(normalizeFlashcards(tooMany, "Lecture text", 99).length, 30);
  assert.equal(normalizeFlashcards(tooMany, "Lecture text", 1).length, 5);
  assert.equal(normalizeFlashcards(tooMany, "Lecture text", Number.NaN).length, 12);
  assert.equal(normalizeFlashcards(tooMany, "Lecture text", Number.POSITIVE_INFINITY).length, 12);
});
