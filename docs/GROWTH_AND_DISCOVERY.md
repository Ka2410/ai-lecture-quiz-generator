# Mozaker: discovery, SEO and sustainable growth

This playbook focuses on genuine discovery and repeat usage. Stars are a signal of interest, not a metric to manufacture. Never buy stars, run star exchanges, create fake accounts, spam comments, or ask for stars in exchange for access.

## 1. Repository discoverability

- Keep the repository description specific: "Turn lecture PDFs, images and text into AI-generated practice exams with explanations and weak-topic review."
- Add accurate GitHub Topics: `ai`, `education`, `quiz-generator`, `study-tool`, `gemini`, `nextjs`, `typescript`, `arabic`, `students`.
- Keep the README opening focused on the user problem, a working live demo, feature summary and setup.
- Add real screenshots from the current deployed app. Do not publish mockups as product screenshots.
- Keep CI green and link the workflow status badge from the README.
- Add releases and a changelog for meaningful user-visible milestones.
- Enable GitHub Discussions if the maintainer can moderate questions and feedback.

## 2. Search visibility

- Use the product name consistently: Mozaker / مُذاكِر.
- Use natural phrases students search for: AI quiz generator, lecture to quiz, PDF quiz generator, study assistant, Arabic study tool.
- Keep title and description accurate and distinct. Avoid keyword stuffing.
- Publish a crawlable landing page with a concise explanation, feature details, privacy notes and links to the app and source.
- Keep `robots.txt` and `sitemap.xml` accurate when the deployment URL changes.
- Add real Open Graph artwork after producing a branded image asset; do not reference a missing image.
- Search engines may take days or weeks to crawl updates. Metadata is not a ranking guarantee.

## 3. Product-led growth

Prioritize the moments that create a reason to return:
1. First successful lecture upload with clear supported formats and size limits.
2. First generated quiz without confusing setup.
3. A transparent result with explanations and weak-topic feedback.
4. A one-click practice round focused on weak topics.
5. A simple way to report incorrect questions or confusing explanations.

Track privacy-conscious, aggregate product events only if analytics are deliberately added and disclosed. Useful events include upload success/failure, quiz generated, quiz completed, result viewed and weak-topic practice started. Do not collect lecture contents, API keys or answer text for analytics.

## 4. Launch channels

- Share a short screen recording that shows a real lecture being uploaded and a real quiz being completed.
- Ask a small group of students to test the product and report where they get stuck.
- Share in relevant student communities only when self-promotion is allowed; follow each community's rules.
- Write a short build-in-public post explaining the problem, what is working, known limitations and what feedback is needed.
- Invite educators to test content quality and flag hallucinated or ambiguous questions.
- Reply to feedback with fixes and release notes, not generic promotional comments.

## 5. Suggested 30-day plan

### Week 1: Reliability
- Test the full learner journey on mobile and desktop.
- Verify personal-key and proxy modes.
- Add clear privacy and data handling copy.
- Fix the highest-impact upload, generation and grading failures.

### Week 2: Proof
- Capture real screenshots and a 30–60 second demo.
- Publish a tagged release and concise changelog.
- Ask 5–10 target learners to complete a usability test.

### Week 3: Distribution
- Publish one useful tutorial: turning lecture notes into a practice exam.
- Share in two or three relevant communities where promotion is permitted.
- Collect feedback and publish what changed.

### Week 4: Retention
- Measure where learners abandon the flow.
- Improve the weakest step.
- Publish a second release with fixes driven by real feedback.

## 6. Metrics that matter

| Metric | What it tells you |
| --- | --- |
| First-quiz completion rate | Whether onboarding delivers value |
| Upload-to-quiz time | How quickly a learner reaches the core benefit |
| Quiz completion rate | Whether the exam flow is usable |
| Weak-topic practice rate | Whether feedback creates a next action |
| 7-day return rate | Whether learners find repeat value |
| Issue response time | Whether the project earns contributor trust |
| Stars and forks | Public interest, not product quality by themselves |

## 7. Before promoting publicly

- [ ] The live demo works from a clean browser session.
- [ ] No secret is present in repository history or client bundles.
- [ ] The privacy explanation matches actual data flows.
- [ ] The app works on a small mobile viewport.
- [ ] Real product screenshots are current.
- [ ] The README setup steps are reproducible.
- [ ] CI passes on the latest commit.
- [ ] Known limitations are documented.
