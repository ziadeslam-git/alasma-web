# F1-2 · إنشاء المشروع

Status: Done
Depends on: —
Track: Wave 1 · Claude Code · متوسطة

## Required

**الهدف:** مشروع Next.js جاهز بأدوات الجودة.

**بيعتمد على:** أسئلة 1 و2 و4 (محسومة).

**اللي هيتنفذ:**

1. Next.js (App Router) + TypeScript strict + pnpm.
2. ESLint وPrettier وStylelint، و`design/**` في ملفات الـ ignore كلها (فيه `SHA256SUMS`).
3. أمر لكل بوابة: typecheck وlint وlint:css وformat:check وtest وbuild.

**خارج المهمة:** أي مكوّن أو صفحة.

## Implemented

- Next.js App Router + TypeScript strict, pnpm (engines: node 22, pnpm 10).
- Scripts: `dev`, `build`, `start`, `typecheck`, `lint` (eslint + `check-use-client`), `lint:css` (stylelint), `format:check`, `test` (vitest), `test:e2e` (playwright), `api:sync`, `api:types`, `api:check`.
- `.env.example` (API*ORIGIN, SITE_URL, DEV_ALLOWED_ORIGINS, E2E*_); `.env` and `.env_.local` ignored.
- `design/` excluded from eslint and prettier; CI workflow runs the gates.

## Where

- `package.json` — scripts, engines, dependencies
- `.env.example` — documented env keys, no values
- `.gitignore` — ignores `.env`, `.env*.local`
- `eslint.config.mjs` — ignores `design/**`
- `.prettierignore` — ignores `design/` and API samples
- `.github/workflows/ci.yml` — CI gates

## Acceptance

- [x] البوابات الأربع الثابتة خضرا على مشروع فاضي — evidence: `package.json` scripts + `.github/workflows/ci.yml`

## Notes

- Old name (Notion): F1.2.
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة:** اتنفذت. ملف `.env`: محتوى commit `9d012ae` كان تعليقاً وسطر `NEXT_TELEMETRY_DISABLED` بس، ومفيش سر في الـ history؛ اتشال من Git (commit `08bb5c9`) ومتغطّي في `.gitignore`، و`.env.example` فيه `API_ORIGIN` بس. الأسرار تروح `.env.local` (غير متتبّع). `pnpm audit --prod` (2026-10-23): لا ثغرات معروفة.

## Bugs

None recorded.
