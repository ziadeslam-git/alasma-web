# F1-59 · اختبار e2e بيعتمد على API موجود على جهاز Ziad بس (raw-html.spec «real book page» بيفشل على CI)

Status: Done
Depends on: F1-58
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** اختبار raw-html «صفحة كتاب حقيقية فيها h1 واحد» بيكلم API على 5198 من غير ما يشغّله أو يعلن إنه محتاجه، فبيفشل على CI. الصح: نحطه تحت نفس قاعدة باقي اختبارات الـ API الحقيقي (E2E_REAL_API=1 مع API يشغّلها الاختبار نفسه)، من غير تخطّي مخفي ولا ضعف تغطية.

**بيعتمد على:** مهمة 58.

**خارج المهمة:** ملفات مهمة 55.

## Implemented

- «A real book page has exactly one h1» moved from `raw-html.spec.ts` to `real-seo.spec.ts` behind `E2E_REAL_API=1` (desktop-1280 only).

## Where

- `e2e/real-seo.spec.ts` — real-book h1 test
- `e2e/raw-html.spec.ts` — comment pointing to the move

## Acceptance

- [x] e2e أخضر على CI، والتغطية موجودة فعلاً في تشغيل E2E_REAL_API=1 محلياً — evidence: Notion result (15 passed, 6 skipped without API; passed with API)

## Notes

- Old name (Notion): مفيش (ظهر في e2e على GitHub Actions: 3 فشل ECONNREFUSED 127.0.0.1:5198، 362 نجح)

Notion record:

**النتيجة:** اتنفّذت. اختبار «real book page فيها h1 واحد» اتنقل من raw-html.spec لـ real-seo.spec (نفس قاعدة E2E_REAL_API=1 والـ API اللي بيشغّله الاختبار على 5391 وقاعدة FrontendDev)، الـ assertion مش متغيّر، ورسالة التخطّي بتظهر في لوج CI. الإثبات: تشغيل افتراضي من غير API = 15 نجح و 6 متخطّى بالتصميم و 0 فشل، ومع E2E_REAL_API=1 الاختبار نجح. انحراف: بيشتغل على desktop-1280 بس (زي أخيه في نفس الملف) لأن 3 workers هيحاولوا يشغّلوا نفس البورت. **اكتشافات:** (1) book-layout.spec بتاع مهمة 55 فيه نفس العيب (5198 من غير gate) ← لازم يتصلح قبل commit 55؛ (2) اختبار «unknown book 404» (test.fail) على CI بينجح لسبب غلط (500 ECONNREFUSED بدل 404) ← مهمة 60.

## Bugs

None recorded.
