# Product Differentiation Roadmap

This document describes proposed product work. Items below are planned, not claims that they are already available in the live application.

## 1. Flashcards

**Goal:** turn the same lecture into active-recall cards, not only an exam.

- Generate a deck from lecture content with a front (question or concept) and back (answer or concise explanation).
- Support flip, next/previous, shuffle, and mark as “Know it” / “Review again”.
- Keep cards grounded in the uploaded lecture. If a concept cannot be supported by the source, do not invent a card.
- MVP acceptance: a user can generate, study, shuffle, and revisit a deck during the current browser session.

## 2. Question sources and traceability

**Goal:** make every generated question auditable against the lecture.

- Add optional sourceExcerpt and sourceHeading fields to generated questions.
- Ask the model to quote a short supporting passage or identify a heading from the supplied lecture.
- Validate that the excerpt is present in the extracted lecture text; mark unmatched evidence as “needs verification” rather than presenting it as a citation.
- Show the source beneath the explanation in the result review.
- Never fabricate page numbers. Add page-level citations only when the extraction pipeline preserves reliable page boundaries.

## 3. Learning analytics

**Goal:** show progress without collecting unnecessary personal data.

- Track completed exams, average score, accuracy by topic, question-type accuracy, and recent trend.
- Start with local, session/browser storage and clearly explain retention. Do not introduce third-party analytics by default.
- Distinguish “not enough data” from zero performance.
- MVP acceptance: a dashboard summarizes available attempts and labels the time range and data source.

## 4. Weak-topic review

**Goal:** convert mistakes into a practical next study session.

- Rank topics by incorrect/partial answers and number of attempts, not by a single mistake alone.
- Offer a focused mini-exam and a flashcard deck for the selected weak topics.
- Preserve prior questions as exclusions to reduce repetition.
- Show why a topic was flagged and let the learner dismiss an incorrectly classified topic.

## Suggested implementation order

1. Question evidence fields and validation, because trust is foundational.
2. Flashcards generated from the same normalized lecture representation.
3. Topic analytics from validated exam results.
4. A unified weak-topic review flow connecting analytics, flashcards, and focused exams.

## Quality and privacy gates

- Keep all features usable without creating an account.
- Do not send analytics to an external service without explicit opt-in.
- Validate AI output at runtime and handle partial/invalid responses visibly.
- Add unit tests for parsing, evidence matching, scoring, and topic aggregation.
- Add an end-to-end test for lecture upload → generation → answering → review.
