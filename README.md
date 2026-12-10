<div align="center">

# 🎓 مُذاكِر | Mozaker

### حوّل محاضرتك إلى امتحان ذكي. افهم أخطاءك. وذاكر بتركيز.

<img src="./public/og-image.svg" alt="Mozaker social preview" width="100%">

**Upload a lecture. Generate a quiz. Learn from every answer.**

[🚀 جرّب التطبيق](https://ka2410.github.io/ai-lecture-quiz-generator/) · [🐛 بلّغ عن مشكلة](https://github.com/Ka2410/ai-lecture-quiz-generator/issues/new?template=bug_report.yml) · [💡 اقترح ميزة](https://github.com/Ka2410/ai-lecture-quiz-generator/issues/new?template=feature_request.yml)

<p>
  <a href="https://github.com/Ka2410/ai-lecture-quiz-generator/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/Ka2410/ai-lecture-quiz-generator?style=for-the-badge&logo=github&label=Stars"></a>
  <a href="https://github.com/Ka2410/ai-lecture-quiz-generator/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/Ka2410/ai-lecture-quiz-generator/ci.yml?branch=main&style=for-the-badge&label=CI"></a>
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript">
  <img alt="Gemini" src="https://img.shields.io/badge/AI-Gemini-8E75B2?style=for-the-badge&logo=googlegemini">
  <img alt="License" src="https://img.shields.io/badge/License-PolyForm_Noncommercial-blue">
</p>

[Features](#-what-mozaker-does) · [How it works](#-how-it-works) · [Run locally](#-run-locally) · [Privacy](#-privacy--api-keys) · [Roadmap](#-product-roadmap) · [Contributing](#-contributing)

</div>

---

## 💡 What Mozaker does

Studying a lecture is one thing. Knowing what you actually understood is another.

**Mozaker** is an Arabic-first study assistant that turns lecture material into timed practice exams. It helps learners move from passive reading to active recall, review mistakes, and focus on weaker topics.

## ✨ Features

| Feature | Details |
| --- | --- |
| 📚 Bring your material | Upload PDF, PNG, JPG, WEBP, TXT or Markdown, or paste lecture text. |
| 🤖 AI exam setup | Describe the exam you need in a conversational interface. |
| 🎚️ Choose your challenge | Configure question count, question type and difficulty. |
| ⏱️ Timed exam mode | Answer in a focused full-screen interface with a countdown. |
| 🧭 Question navigator | Jump between numbered questions and see which ones are answered. |
| 📊 Result breakdown | Review your score, correct answers, partial answers and mistakes. |
| 🎯 Weak-topic practice | See topic-level performance and generate a focused follow-up exam. |
| 🌍 Arabic-first UI | RTL layout with responsive screens and warm light/dark color tokens. |

## 🧭 How it works

```mermaid
flowchart TD
    A[Upload PDF, image or text] --> B[Set exam preferences]
    B --> C[Gemini generates questions]
    C --> D[Take the timed exam]
    D --> E[Submit answers]
    E --> F[Review score and explanations]
    F --> G[Practice weaker topics]
    G --> B
```

## 🚀 Try it

**[Open the live app →](https://ka2410.github.io/ai-lecture-quiz-generator/)**

The project is deployed as a static site using GitHub Pages. Depending on the deployment configuration, you can use a personal Gemini API key or the configured proxy.

## 🧑‍💻 Run locally

### Requirements

- Node.js 20 or newer
- npm

### Setup

```bash
git clone https://github.com/Ka2410/ai-lecture-quiz-generator.git
cd ai-lecture-quiz-generator
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Useful commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the static production site |
| `npm run preview` | Preview the generated `out` directory |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript checks |
| `npm test` | Run automated tests |

## 🔐 Privacy & API keys

Mozaker can connect to Gemini in two ways:

1. **Personal key:** the key is saved in the browser's `localStorage` and requests are sent to Google Gemini.
2. **Configured proxy:** the browser sends requests to the configured proxy endpoint, which is expected to keep its Gemini credential server-side.

A few important details:

- Lecture, chat, exam and result state are stored in the current browser tab's `sessionStorage`. This is not cloud sync or permanent account history.
- A personal API key remains in browser storage until removed or browser data is cleared. Avoid using this mode on shared devices.
- AI requests send the relevant lecture content and prompt to Google Gemini directly or through the configured proxy.
- A public proxy endpoint is not private merely because its API key is stored server-side. Apply usage limits, monitoring and abuse controls.
- Never commit API keys, tokens, credentials or private environment files.
- Do not upload confidential material unless you are comfortable with the AI provider's data handling.

See [SECURITY.md](SECURITY.md) and the [Cloudflare Worker guide](worker/README.md).

## 🧱 Built with

- **Next.js 16** and **React 19**
- **TypeScript 5.9**
- **Tailwind CSS 4**
- **Google Gemini API**
- **GitHub Pages** and **GitHub Actions**
- Optional **Cloudflare Workers** proxy

## 🗂️ Repository map

```text
src/
  app/          Next.js entry, metadata and global styles
  components/   Chat, composer, exam, results and dialogs
  lib/          Gemini, AI prompts, lecture parsing, scoring and types
tests/          Automated tests
worker/         Optional Cloudflare proxy
public/         App icon, crawler files and static assets
docs/           Architecture and growth documentation
.github/        CI, deployment and contribution templates
```

- [Project architecture guide](docs/PROJECT_GUIDE.md)
- [Discovery, SEO and launch playbook](docs/GROWTH_AND_DISCOVERY.md)
- [Launch kit: demo script, launch copy and community checklist](docs/LAUNCH_KIT.md)
- [Contributing guide](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [Changelog](CHANGELOG.md)

## 🧪 Quality checks

Run all checks before submitting changes:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

GitHub Actions runs the configured checks on pushes to `main` and pull requests. Check the [latest workflow runs](https://github.com/Ka2410/ai-lecture-quiz-generator/actions).

## 🤝 Contributing

Bug reports, accessibility improvements, tests, translations and thoughtful feature ideas are welcome.

1. Read [CONTRIBUTING.md](CONTRIBUTING.md).
2. Search [existing issues](https://github.com/Ka2410/ai-lecture-quiz-generator/issues).
3. Open a focused issue for larger changes before starting implementation.
4. Create a branch, make the change and run the quality checks.
5. Submit a pull request using the repository template.

Please never include private lecture content or credentials in issues and pull requests.

## 🧭 Product roadmap

The following are planned improvements, not features currently shipped:

- [ ] Flashcards generated from lecture content.
- [ ] Traceable question sources with validated excerpts.
- [ ] Privacy-conscious learning analytics.
- [ ] A connected weak-topic review flow using flashcards and focused exams.
- [ ] Real application screenshots and a recorded walkthrough.

See [docs/PRODUCT_ROADMAP.md](docs/PRODUCT_ROADMAP.md) for scope and acceptance criteria.

Have an idea? [Create a feature request →](https://github.com/Ka2410/ai-lecture-quiz-generator/issues/new?template=feature_request.yml)

## ⭐ Support Mozaker

If Mozaker helps you study, consider giving the repository a **Star**. It bookmarks the project and helps other learners discover it.

You can also:
- Report a reproducible bug.
- Suggest a useful learning feature.
- Improve docs, tests, accessibility or translations.
- Share the live app with classmates and educators who may benefit.

No pressure, and no fake star campaigns. Real users and useful feedback make the project stronger.

## 👨‍💻 Maintainer

Created by **[Karam Rabie](https://github.com/Ka2410)**.

- [GitHub profile](https://github.com/Ka2410)
- [Repository](https://github.com/Ka2410/ai-lecture-quiz-generator)

## 📄 License

The project code is licensed under [PolyForm Noncommercial License 1.0.0](LICENSE). You may use, modify, and redistribute the software for permitted noncommercial purposes. Commercial use is not granted by this license and requires separate permission from the maintainer. Read the complete license before using or redistributing the project.

---

<div align="center">

**Built to make studying more active, focused and understandable.** 🎓

</div>
