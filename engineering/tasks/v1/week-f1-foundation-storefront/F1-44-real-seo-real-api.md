# F1-44 · اختبار real-seo على الـ API الحقيقي

Status: Done
Depends on: F1-42
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** تشغيل اختبار SEO الحقيقي المكتوب والمتخطّي.

**بيعتمد على:** مهمة 42.

**اللي هيتنفذ:**

1. ضبط `$env:E2E_REAL_API = '1'` و`$env:API_ORIGIN = 'http://127.0.0.1:5080'` (من غير كتابتهم في ملف).
2. `pnpm exec playwright test e2e/real-seo.spec.ts --project=desktop-1280 --workers=1`.
3. إزالة المتغيرات بعد التشغيل.

**خارج المهمة:** أي تعديل كود.

**المراجع:** ملف `e2e/real-seo.spec.ts`، Runbook.

**تحديث الطريقة (2026-11-15):** الخطوات القديمة (API على 5080) مش بتنطبق، لأن الـ spec بيشغّل API بتاعه على 5391 (من `../AlAsmaPro`). المتغيرات بتتمرّر inline في نفس أمر التشغيل (من غير ملف): `ConnectionStrings__Default` لقاعدة `AlAsmaPro_FrontendDev`، و`Smtp__*` فاضية، و`E2E_REAL_API=1`.

## Implemented

- No code change besides one `AGENTS.md` line (404 shell note, see F1-51); ran `e2e/real-seo.spec.ts` on the real API.

## Where

- `e2e/real-seo.spec.ts` — spec run
- `AGENTS.md` — 404 shell note

## Acceptance

- [x] كل الاختبارات نجحت ومفيش skipped بسبب نقص المتغيرات — evidence: Notion result 2026-11-15 (passed on desktop-1280; other sizes skipped by design)

## Notes

- Old name (Notion): بند (هـ) في خطة إقفال F1
- Old name: item (هـ) of the F1 closing plan.

Notion record:

**النتيجة (2026-11-15):** `real-seo.spec.ts` نجح على desktop-1280 (1 ✅، المقاسان التانيان skipped بتصميم الـ spec). بيتحقق: الـ sitemap فيه chunk واحد على الأقل، وصفحة الكتاب بتعرض JSON-LD صالح (Book) وcanonical مطلق. أول محاولة فشلت لأن الـ API بتاع Ziad كان شغّال على 5198 (المرجح: ماسك ملفات البناء، استنتاج مش مؤكد)، ونجحت بعد إيقافه. ملاحظة تشغيلية: أي spec حقيقي لازم يتشغّل والـ API اليدوي موقوف. سطر ملاحظة الـ 404 shell (مهمة 51) اتضاف في `AGENTS.md` (سطر واحد). الفحوص: format:check وtypecheck وlint و956 اختبار خضر.

## Bugs

None recorded.
