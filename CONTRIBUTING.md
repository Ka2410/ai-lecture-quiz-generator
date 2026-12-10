# Contributing to Mozaker

Thanks for considering a contribution to Mozaker. Contributions that improve learning quality, reliability, accessibility, security and documentation are welcome.

## Before you start

- Search [existing issues](https://github.com/Ka2410/ai-lecture-quiz-generator/issues) to avoid duplicate work.
- For a significant feature, open an issue first to discuss the user problem and proposed approach.
- Never include API keys, credentials, private lecture files or personal data in commits or screenshots.

## Development setup

Requirements: Node.js 20+ and npm.

```bash
git clone https://github.com/Ka2410/ai-lecture-quiz-generator.git
cd ai-lecture-quiz-generator
npm install
npm run dev
```

Open http://localhost:3000.

## Suggested workflow

1. Create a focused branch from `main`.
2. Make the smallest coherent change that solves the issue.
3. Add or update tests when behavior changes.
4. Run all checks:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

5. Open a pull request against `main`.

## Pull request checklist

- [ ] The change solves a clearly described problem.
- [ ] The UI remains usable on mobile and desktop.
- [ ] Arabic RTL layout has been considered where relevant.
- [ ] Keyboard accessibility and readable contrast are preserved.
- [ ] Tests were added or updated when appropriate.
- [ ] Lint, typecheck, tests and build pass.
- [ ] No secrets or private user data are included.
- [ ] Documentation is updated if behavior or setup changed.

## Code and UX guidelines

- Prefer clear, typed TypeScript.
- Keep components focused and avoid unnecessary dependencies.
- Preserve the project's Arabic-first, RTL-friendly experience.
- Make loading, empty, success and error states understandable.
- Do not claim AI output is always correct. Keep feedback transparent and encourage learners to verify important material against their lecture.
- Keep API keys out of browser bundles and source control.

## Reporting bugs

When opening an issue, include:
- What you expected to happen.
- What actually happened.
- Steps to reproduce.
- Browser and operating system.
- A screenshot or sanitized error message, if useful.

Remove API keys, private lecture content and personal information before sharing logs.

## Feature requests

Describe the student problem first, then the proposed solution. Explain who benefits and how success could be measured.

## Questions

Use [GitHub Issues](https://github.com/Ka2410/ai-lecture-quiz-generator/issues) for bugs and feature requests.
