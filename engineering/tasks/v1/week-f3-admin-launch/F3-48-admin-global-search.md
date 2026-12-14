# F3-48 · بحث الداشبورد الشامل

Status: Done Depends on: F3-8 Track: ➕ متابعات بعد J

## Required

بحث الداشبورد الشامل من فريم AdmSearch (العنوان من كارت Notion؛ الكارت فيه النتيجة بس).

## Implemented

- `AdminSearch` بيفتح من زرار الشريط أو Ctrl+K، وبيكلم `GET /admin/search` (من حرفين، 10 لكل مجموعة حسب الصلاحيات)، والصفحات والإعدادات من فهرس ثابت (`search-index.ts`).

## Where

- `src/modules/admin-shell/search/admin-search.tsx` · `admin-search-panel.tsx` · `search-api.ts` · `search-index.ts` · `search-results.tsx` · `search-rows.ts` · `use-admin-search.ts`
- `src/modules/admin-shell/search/admin-search.test.tsx` — الاختبارات
- `e2e/admin-search.spec.ts` — e2e

## Acceptance

- [x] البحث حسب الصلاحيات ومن حرفين — evidence: `admin-search.test.tsx`, `e2e/admin-search.spec.ts`

## Notes

كان ⛔ (قرار 21: مفيش API) واتبنى لما الباك سلّم `GET /admin/search`.

**النتيجة (2026-12-08):** البحث اتبنى من فريم AdmSearch على `GET /api/v1/admin/search`، ويفتح من زرار الشريط العلوي أو Ctrl+K. النتائج حسب صلاحيات المستخدم، من حرفين، بحد 10 لكل مجموعة، والصفحات والإعدادات من فهرس ثابت. «الأكثر بحثاً» مخفي (V2).
build ناجح، e2e للأدمن 510 passed / 12 skipped، `pnpm test` 2257/2257، سكرينات 390 و1280 اتقارنت بالفريم.
اتعمل لها commit بعد مهمة 58 (main مساوي origin).

## Bugs

None recorded.
