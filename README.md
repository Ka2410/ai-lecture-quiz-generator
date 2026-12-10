<!--
  Mozaker | AI Lecture Quiz Generator
  Keep this README accurate: only document features that exist in the code.
-->

<div align="center">

# 🎓 مُذاكِر | Mozaker

### Turn your lecture into a focused exam. Learn from every answer.

**Upload your lecture. Build your quiz. Beat your weak points.**

<p>
  <a href="https://ka2410.github.io/ai-lecture-quiz-generator/"><strong>🚀 Open the live app</strong></a>
  ·
  <a href="https://github.com/Ka2410/ai-lecture-quiz-generator/issues">Report a bug</a>
  ·
  <a href="https://github.com/Ka2410/ai-lecture-quiz-generator/discussions">Join the discussion</a>
</p>

<p>
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-black?logo=next.js">
  <img alt="React" src="https://img.shields.io/badge/React-19-149ECA?logo=react">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss">
  <img alt="AI" src="https://img.shields.io/badge/AI-Google_Gemini-8E75B2?logo=googlegemini">
  <img alt="Deploy" src="https://img.shields.io/badge/Deploy-GitHub_Pages-222?logo=github">
</p>

<p>
  <a href="#-why-mozaker">Why Mozaker</a> ·
  <a href="#-features">Features</a> ·
  <a href="#-quick-start">Quick start</a> ·
  <a href="#-how-it-works">How it works</a> ·
  <a href="#-documentation">Docs</a> ·
  <a href="#-contributing">Contributing</a>
</p>

</div>

---

## 💡 Why Mozaker?

Reading a lecture again and again does not always reveal what you actually understand. **Mozaker turns your own study material into an interactive practice session**, then helps you understand mistakes and focus on topics that need more work.

It is designed for students who want to move from passive reading to active practice, without manually writing every question.

## ✨ Features

| Feature | What you can do |
| --- | --- |
| 📄 Lecture input | Upload PDF, PNG, JPG, WEBP, TXT or MD files, or paste lecture text. |
| 💬 Conversational setup | Tell the AI what kind of exam you need, or use suggested prompts. |
| 🎛️ Exam customization | Choose question count, question type and difficulty. |
| ⏱️ Focus mode | Take the generated exam in a full-screen interface with a timer. |
| 🧠 Smart review | Get your result, explanations and feedback after submission. |
| 🎯 Weak-topic practice | Identify weaker topics and generate a focused follow-up exam. |
| 🔁 Keep learning | Ask questions about the lecture and request a harder practice round. |
| 🌗 Comfortable interface | Arabic RTL layout, responsive design and light/dark appearance. |

> Supported upload formats and limits are enforced by the app. The current README documents a maximum upload size of 15 MB.

## 🧭 How it works

```mermaid
flowchart TD
    A[Upload a lecture or paste text] --> B[Choose exam settings in chat]
    B --> C[Gemini generates questions]
    C --> D[Take the timed exam]
    D --> E[Submit answers]
    E --> F[Review score and explanations]
    F --> G[Practice weak topics or ask the AI]
    G --> B
```

## 🚀 Quick start

### Try it online

**[Open Mozaker](https://ka2410.github.io/ai-lecture-quiz-generator/)**

The app is published through GitHub Pages. On first use, configure your Gemini API key if you are using the personal-key mode. Never share your API key or commit it to this repository.

### Run locally

**Requirements:** Node.js 20 or newer and npm.

```bash
# 1. Clone the repository
git clone https://github.com/Ka2410/ai-lecture-quiz-generator.git

# 2. Enter the project
cd ai-lecture-quiz-generator

# 3. Install dependencies
npm install

# 4. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create the production static export |
| `npm run preview` | Preview the generated `out` directory |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript checks |
| `npm test` | Run the Node.js test suite |

## 🔐 API key and privacy model

Mozaker supports two ways to connect to Gemini:

### 1. Personal API key

You provide your own Gemini API key in the app. The key is stored in your browser and requests are sent to Google directly.

### 2. Optional Cloudflare Worker proxy

A Cloudflare Worker can hold the Gemini key as a server-side Secret and forward requests. This avoids placing the shared key in the static website bundle.

**Important security notes**
- Never commit a real API key, token, password or private environment file.
- Do not put secrets in `NEXT_PUBLIC_*` variables. These values are exposed to the browser.
- A public proxy URL can still be abused. Origin checks and rate limits reduce risk but are not a complete abuse-prevention system.
- The current app stores lecture, chat, exam and result state in the browser's `sessionStorage`; this is session-scoped browser storage, not a cloud account or permanent database.
- Review Google's Gemini API terms and data handling before uploading confidential or sensitive material.

See the [Cloudflare Worker setup guide](worker/README.md) for deployment instructions.

## 🧱 Technology

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 |
| UI | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| AI | Google Gemini API |
| Static hosting | GitHub Pages |
| Optional API proxy | Cloudflare Workers |
| Automation | GitHub Actions |

## 🗂️ Project structure

```text
.
├── .github/
│   └── workflows/       # CI and GitHub Pages deployment
├── public/              # Static public assets
├── src/
│   ├── app/             # Next.js app entry, layout and global styles
│   ├── components/      # Chat, composer, exam, result and UI components
│   └── lib/             # AI, Gemini, lecture, scoring, config and types
├── tests/               # Automated tests
├── worker/              # Optional Cloudflare Gemini proxy
├── .env.example         # Safe environment variable template
├── package.json
└── README.md
```

For a deeper explanation of the app flow, modules, deployment and maintenance, read **[Project Guide](docs/PROJECT_GUIDE.md)**.

## 🛠️ Deployment

### GitHub Pages

1. Open the repository's **Settings → Pages**.
2. Set the source to **GitHub Actions**.
3. Push to `main` or run the **Deploy Pages** workflow manually.
4. Wait for the workflow to finish, then open the live app.

The deployment workflow is defined in [`.github/workflows/pages.yml`](.github/workflows/pages.yml).

### Optional shared proxy

Follow [`worker/README.md`](worker/README.md) to deploy the Cloudflare Worker, configure its Secrets and Variables, and add the `PROXY_URL` repository variable in GitHub Actions.

## 🧪 Quality checks

Before opening a pull request, run:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

The repository also contains a GitHub Actions CI workflow. A green workflow is useful evidence that its configured checks passed; it is not a guarantee that every user scenario is bug-free.

## 🧩 Contributing

Contributions are welcome: bug reports, documentation improvements, accessibility fixes, thoughtful UI polish and tested feature ideas.

1. Read [CONTRIBUTING.md](CONTRIBUTING.md).
2. Search existing [issues](https://github.com/Ka2410/ai-lecture-quiz-generator/issues) before opening a new one.
3. Create a focused branch and make a small, reviewable change.
4. Run the quality checks listed above.
5. Open a pull request with a clear summary and test notes.

## 🗺️ Roadmap

Ideas under consideration, not promises or claims that these features already exist:

- [ ] Add polished product screenshots and a short demo GIF.
- [ ] Expand automated tests around lecture parsing and exam flows.
- [ ] Improve accessibility and keyboard navigation.
- [ ] Add clearer onboarding for personal-key and proxy modes.
- [ ] Publish a release checklist and versioned changelog.

Have an idea? [Open a feature request](https://github.com/Ka2410/ai-lecture-quiz-generator/issues/new).

## 🙌 Support the project

If Mozaker helps you study, here are meaningful ways to help it grow:

- ⭐ **Star this repository** to bookmark it and help others discover it.
- 🐛 Report reproducible bugs with steps and screenshots.
- 💡 Suggest improvements that solve a real student problem.
- 🧑‍💻 Contribute code, tests, translations or documentation.
- 📣 Share the live app with classmates, students and educators who may find it useful.

A star is appreciated. A useful issue or contribution makes the project better.

## 👨‍💻 Maintainer

Created and maintained by **[Karam Rabie](https://github.com/Ka2410)**.

- GitHub: [@Ka2410](https://github.com/Ka2410)
- Repository: [ai-lecture-quiz-generator](https://github.com/Ka2410/ai-lecture-quiz-generator)

## 📄 License

No license file is currently present in this repository. Until a license is added, do not assume that the code is open for reuse, redistribution or commercial use. A repository owner should choose and add an appropriate license before advertising the project as open source.

---

<div align="center">

**Made for better studying. Built in public.** 🎓

If you find Mozaker useful, consider giving it a ⭐

</div>
