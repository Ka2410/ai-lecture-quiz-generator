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
