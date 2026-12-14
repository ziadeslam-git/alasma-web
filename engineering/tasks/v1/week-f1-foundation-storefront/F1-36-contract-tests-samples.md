# F1-36 · اختبارات العقد على عينات الباك إند الحقيقية

Status: Done
Depends on: —
Track: Wave 7 · Antigravity (Claude Sonnet 5.5) · متوسطة

## Required

**الهدف:** نصطاد أي اختلاف بين الأنواع اللي بنفترضها والردود الحقيقية.

**اللي هيتنفذ:** نسخ 22 عينة من `docs/samples/` بدون تعديل لـ `src/test/fixtures/api-samples/`، واختبار لكل عينة عبر دوال البيانات الحقيقية ثم المكوّن (بدون `undefined` ولا `NaN`، أرقام Latin، axe)، وفحص runtime للعينة مقابل schema الـ OpenAPI.

**خارج المهمة:** تعديل أي عينة.

## Implemented

- Contract tests that parse real backend samples against the OpenAPI schema and render pages with them.

## Where

- `src/test/contract/contract-helpers.ts` — helpers
- `src/test/contract/schema.contract.test.ts` — schema checks
- `src/test/contract/catalog.contract.test.tsx` — catalog
- `src/test/contract/authors-pages.contract.test.tsx` — authors and pages
- `src/test/contract/private-and-misc.contract.test.tsx` — private and misc
- `src/test/fixtures/api-samples` — recorded samples + README

## Acceptance

- [x] كل العينات تعدّي، وأي اختلاف يتسجّل (إصلاح فرونت بسيط أو طلب باك إند) — evidence: `src/test/contract/*`

## Notes

- Old name (Notion): T-contract.
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة:** التقرير اتسلّم: 4 ملفات اختبار جديدة، 48 من 48 ✅، والـ suite الكامل 734 من 734 (106 ملف) وبوابات الـ static نضيفة. اختلافين، وكلاهما طلب باك إند (مفيش تغيير في كود الفرونت): `PaymentMethodDto.details` غايب في `CashOnDelivery` رغم إنه required، و`ProblemDetails` مفيهوش `traceId` و`correlationId` في الـ OpenAPI (الردود فيها). اتضاف `.prettierignore` للعينات. **الـ commit (2026-11-03):** جزئي. العينات والـ helper (نسخة أولى) في HEAD (`b64b959`)، و7 ملفات (4 اختبارات وREADME وتعديل helper و`.prettierignore`) لسه متنفذين من غير commit. القرار: commit بمسارات صريحة، وبعده المهمة ✅.

## Bugs

None recorded.
