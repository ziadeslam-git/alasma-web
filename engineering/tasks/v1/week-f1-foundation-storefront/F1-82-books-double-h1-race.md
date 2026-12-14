# F1-82 · تحقيق h1 المزدوج المتقطّع على /books + لقطات ناقصة

Status: Done
Depends on: —
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** إثبات إن فشل `real-checks B1` (h1 اتنين مرة واحدة) مش عيب حقيقي متقطّع: تكراره 20 مرة على الكود الحالي وعلى baseline من آخر كوميت (git archive)، والتقاط الـDOM لحظة الفشل. وتصوير «اشترِ الآن» المخفي وfavicon.

## Implemented

- Test race, not an app defect: the check waits until `div[id^="S:"]` count is 0, then counts `getByRole('heading', { level: 1 })`.

## Where

- `e2e/real-checks.spec.ts` — atomic h1 count

## Acceptance

- [x] 0 فشل في 20 تكرار، أو سبب جذري مصلّح باختبار — evidence: `e2e/real-checks.spec.ts` (20 of 20 passed per Notion)

## Notes

- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة (2026-11-19):** اتنفّذت (بانتظار كوميت Ziad). الحكم: **سباق في الاختبار مش عيب في التطبيق**. عند الـload بيفضل نسخة React المخفية `div#S:0[hidden]` فيها h1 تاني لحظة، والـ`locator('h1')` بيعدّها. اتلقط بقراءة atomic (العدّ مع الـDOM كامل في خطوة واحدة)، الـHTML الخام فيه h1 واحد، والـbaseline قبل مهمة 81 (`8c6104c`) فشل بنفس النمط (1 من 100 على الطرفين). الإصلاح: الاختبار بيستنى اختفاء `div[id^="S:"]` وبيعدّ `getByRole('heading', {level: 1})` بدون sleeps (20 من 20 نجح). لقطات «اشترِ الآن» قبل/بعد وfavicon (200، `image/x-icon`) اتعملوا. gates: 1056 unit، e2e بدون API 441/0 فشل، بالـAPI الحقيقي 516/0 فشل.

## Bugs

None recorded.
