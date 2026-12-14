# F1-47 · مزامنة OpenAPI النهائية وإعادة تسجيل عينة sitemap وتحديث قاعدة الـ ISR

Status: Done
Depends on: F1-40, F1-41
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** مزامنة `openapi.json` مع آخر نسخة من الباك إند (عملية واحدة زيادة وتوثيق)، وإعادة تسجيل عينة `sitemap-trimmed-3.json` من الـ API الحقيقي بدل الاستثناء اليدوي، وتحديث صياغة قاعدة «مفيش ƒ على صفحات عامة».

**بيعتمد على:** مهام 40 و41 والـ API شغال.

**اللي هيتنفذ:**

1. `pnpm api:sync` ثم `api:types` ثم `api:check` وقراءة الـ diff.
2. إعادة تسجيل عينة sitemap من الـ API الحي بالمسار الموثّق في المشروع.
3. تشغيل اختبار العقد على كل العينات والتبليغ عن أي عينة قديمة.
4. تحديث نص القاعدة: صفحات المتجر العامة static/ISR ما عدا قوائم بتقرا searchParams.

**خارج المهمة:** أي ميزة جديدة، تعديل باقي العينات يدوياً.

**المراجع:** مهمة 46، نتيجة مهمة 40.

## Implemented

- Sync only: `openapi.json` and `schema.d.ts` (one new admin endpoint, no production effect).

## Where

- `src/shared/lib/api/openapi.json` — synced
- `src/shared/lib/api/schema.d.ts` — regenerated

## Acceptance

- [x] typecheck وlint وtest خضرا — evidence: Notion result 2026-11-15
- [ ] عينة sitemap مسجّلة من الـ API الحي — deferred: backend sample is old; kept the manual `"events": []` edit

## Notes

- Old name (Notion): مفيش (بطاقة جديدة)
- New card (no old code). The ƒ rule line moved to F1-48.
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة (2026-11-15):** commit `d6343b7` (مزامنة فقط: openapi.json وschema.d.ts). عملية واحدة زيادة `GET /api/v1/admin/roles/{role}/permissions/history` وثلاث schemas جديدة (`PagedResultOfRolePermissionChangeDto` و`RolePermissionChangeDto` و`RolePermissionChangeKind`)، ولا حاجة اتشالت أو اتغيرت، فمفيش تأثير على كود الإنتاج. typecheck = 0، lint نضيف، 956 من 956 اختبار. **اتأجّل منها:** (1) إعادة تسجيل عينة sitemap: الـ README بيقول العينات تتنسخ من `AlAsmaPro/docs/samples/` وعينة الباك إند قديمة ومفيهاش `events`، فالعينة هتفضل بتعديل يدوي (`"events": []`) لحد ما الباك إند يرد. (2) سطر قاعدة الـ ƒ مفيش ملف في الريبو بيذكرها، فاتنقل لمهمة 48 (`AGENTS.md`). **طلب للباك إند (أولوية منخفضة، مش مانع):** إعادة توليد `docs/samples/sitemap-trimmed-3.json` من الـ API الحالي بحيث يشمل `events`، لأن العينة الحالية مش متوافقة مع `SitemapDto` الجديد. العقد: نفس شكل الـ response الحي مقلّم لـ 3 عناصر لكل قائمة.

## Bugs

None recorded.
