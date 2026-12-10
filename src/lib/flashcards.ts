export type Flashcard = { id: number; front: string; back: string; topic: string; sourceExcerpt?: string };

export function normalizeFlashcards(
  input: unknown,
  sourceText: string,
  requestedCount: number,
): Flashcard[] {
  const safeCount = Number.isFinite(requestedCount) ? Math.round(requestedCount) : 12;
  const count = Math.max(5, Math.min(30, safeCount));
  const items = Array.isArray(input) ? input : [];
  const cards: Flashcard[] = [];

  for (const value of items) {
    if (!value || typeof value !== "object") continue;
    const item = value as Record<string, unknown>;
    const front = typeof item.front === "string" ? item.front.trim() : "";
    const back = typeof item.back === "string" ? item.back.trim() : "";
    const topic = typeof item.topic === "string" && item.topic.trim()
      ? item.topic.trim().slice(0, 40)
      : "عام";
    const excerpt = typeof item.sourceExcerpt === "string" ? item.sourceExcerpt.trim() : "";
    const sourceExcerpt = excerpt.length >= 12 && sourceText.toLocaleLowerCase().includes(excerpt.toLocaleLowerCase())
      ? excerpt
      : undefined;

    if (!front || !back || front.length > 500 || back.length > 1200) continue;
    if (cards.some((card) => card.front.toLocaleLowerCase() === front.toLocaleLowerCase())) continue;
    cards.push({ id: cards.length + 1, front, back, topic, sourceExcerpt });
    if (cards.length === count) break;
  }

  return cards;
}
