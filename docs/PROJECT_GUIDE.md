# Mozaker | Project Guide

This document explains the current repository structure and the responsibilities of its main parts. It describes the implementation visible in the repository, not an aspirational architecture.

## 1. Product overview

Mozaker is a browser-based AI lecture quiz generator. A learner provides lecture material, configures an exam through a chat-style interface, takes a timed quiz, reviews feedback and can request focused practice on weaker topics.

**Primary repository:** https://github.com/Ka2410/ai-lecture-quiz-generator  
**Live app:** https://ka2410.github.io/ai-lecture-quiz-generator/

## 2. User journey

1. The learner opens the app.
2. The learner uploads a supported lecture file or pastes text.
3. The chat flow gathers exam preferences such as question count, format and difficulty.
4. The app sends the relevant prompt and lecture context to Gemini.
5. The learner answers questions in the exam runner.
6. The app evaluates the submission and presents results and explanations.
7. The learner can continue with questions about the lecture or practice focused on weak topics.

## 3. Repository map

| Path | Responsibility |
| --- | --- |
| `src/app/page.tsx` | Next.js page entry |
| `src/app/layout.tsx` | Root document layout and metadata |
| `src/app/globals.css` | Global styles and design foundation |
| `src/components/ClientRoot.tsx` | Client-side application entry |
| `src/components/ChatApp.tsx` | Main chat experience and application flow |
| `src/components/Composer.tsx` | Message/input composer |
| `src/components/ExamRunner.tsx` | Timed exam experience |
| `src/components/ResultCard.tsx` | Exam result presentation |
| `src/components/KeyDialog.tsx` | API-key configuration UI |
| `src/components/Markdown.tsx` | Markdown rendering |
| `src/components/Sparkle.tsx` | Small visual effect component |
| `src/lib/ai.ts` | AI orchestration and prompt logic |
| `src/lib/gemini.ts` | Gemini API integration |
| `src/lib/lecture.ts` | Lecture input and processing helpers |
| `src/lib/scoring.ts` | Scoring helpers |
| `src/lib/exam-shared.ts` | Shared exam utilities |
| `src/lib/config.ts` | Runtime/build configuration |
| `src/lib/types.ts` | Shared TypeScript types |
| `src/lib/utils.ts` | General utilities |
| `tests/` | Automated tests |
| `worker/` | Optional Cloudflare Worker proxy |
| `.github/workflows/ci.yml` | Continuous integration checks |
| `.github/workflows/pages.yml` | GitHub Pages deployment |
| `.github/ISSUE_TEMPLATE/` | Structured bug and feature reports |
| `SECURITY.md` | Responsible vulnerability reporting |
| `docs/GROWTH_AND_DISCOVERY.md` | Ethical discovery, SEO and launch playbook |

## 4. Architecture at a glance

```mermaid
flowchart LR
    U[Student] --> UI[Next.js / React UI]
    UI --> L[Lecture and exam logic]
    L --> AI[Gemini integration]
    AI --> G[Google Gemini API]
    UI --> S[sessionStorage]
    UI -. optional proxy .-> W[Cloudflare Worker]
    W --> G
    CI[GitHub Actions] --> P[GitHub Pages]
```

### Hosting model

The deployed application is a static site on GitHub Pages. The browser runs the application logic. There is no application database or account system described by the current repository documentation.

### State and storage

The current README describes lecture, conversation, exam and result state as being stored in browser `sessionStorage`. This means the data is scoped to the browser tab/session and is not a permanent, cross-device account history.

### AI request paths

- **Personal-key mode:** the browser sends requests to Google using the user's own key.
- **Proxy mode:** the browser sends requests to the optional Cloudflare Worker, which attaches the server-side Gemini Secret before forwarding the request.

## 5. Environment configuration

Use `.env.example` as the reference for supported variables. Never copy real secrets into source control.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_PROXY_URL` | Optional proxy endpoint exposed to the browser |
| `NEXT_PUBLIC_GEMINI_MODEL` | Gemini model selection; the documented default is `gemini-3.5-flash-lite` |

A `NEXT_PUBLIC_` variable is public in a client-side Next.js application. It must never contain a private API key.

For the shared proxy setup, see [worker/README.md](../worker/README.md). That guide covers the Worker Secret and the GitHub Actions repository variable.

## 6. Local development

Requirements:
- Node.js 20 or newer
- npm

Commands:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Before submitting a change:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## 7. Deployment procedure

1. Confirm GitHub Pages is configured to use **GitHub Actions**.
2. Confirm required repository variables are configured if proxy mode is enabled.
3. Push the intended changes to `main`, or manually run the Pages workflow.
4. Inspect the workflow run and wait for successful completion.
5. Open the deployed URL and smoke-test upload, setup, quiz generation and result review.

Workflow files:
- [CI workflow](../.github/workflows/ci.yml)
- [Pages deployment workflow](../.github/workflows/pages.yml)

## 8. Security and privacy checklist

- Never commit `.env.local`, real API keys, tokens or credentials.
- Keep secrets in the appropriate provider's Secret store.
- Treat the proxy endpoint as public. CORS/origin restrictions are not authentication.
- Apply usage controls and monitor provider costs when operating a shared proxy.
- Do not upload confidential lecture material unless the user understands the external AI provider's data handling.
- Keep dependencies updated and review security alerts.
- Avoid claiming that browser storage is encrypted or that a public proxy is abuse-proof unless those properties are independently implemented and verified.

## 9. Current limitations to communicate clearly

- The documented deployment is a static GitHub Pages app.
- The app does not currently document user accounts or cloud-synced history.
- Session data is stored in browser session storage.
- A shared proxy can protect the Gemini key from the client bundle, but does not make the public endpoint private.
- No repository license file was visible when this guide was prepared. Reuse rights should not be assumed.

## 10. Suggested maintenance routine

For each release:
1. Run lint, typecheck, tests and production build.
2. Test the full learner journey in a browser.
3. Verify the personal-key flow.
4. If proxy mode is enabled, verify allowed-origin behavior and usage limits.
5. Check the Pages workflow and deployed site.
6. Update the README and changelog when user-visible behavior changes.
7. Review open issues and security alerts.

## 11. Discovery and search metadata

The app defines Arabic-first page metadata, canonical URL, Open Graph and Twitter summary metadata, crawler directives and a sitemap. Search engines decide when and how to index the site; these files improve clarity but do not guarantee rankings. Keep the canonical URL, sitemap and GitHub Pages URL synchronized if the repository is renamed.

## 12. Project links

- [Live app](https://ka2410.github.io/ai-lecture-quiz-generator/)
- [Repository](https://github.com/Ka2410/ai-lecture-quiz-generator)
- [Issues](https://github.com/Ka2410/ai-lecture-quiz-generator/issues)
- [New bug report](https://github.com/Ka2410/ai-lecture-quiz-generator/issues/new)
- [Contributing guide](../CONTRIBUTING.md)
- [Cloudflare Worker guide](../worker/README.md)
