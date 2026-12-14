# F1-60 · اختبار «unknown book 404» بينجح على CI لسبب غلط (مفيش API ← 500 بدل 404)

Status: Done
Depends on: F1-59
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** اختبار raw-html «unknown book» معلّم test.fail (عيب معروف مقبول: shell الـ 404 الفاضي) وعلى CI بدون API بيدي 500 فبيفشل assertion الـ 404 وبالتالي «ينجح» لسبب مش هو المقصود. نخليه يختبر العيب الحقيقي بس (تحت قاعدة E2E_REAL_API، أو نضمن 404 واضحة من الـ API) من غير نجاح بالغلط.

**بيعتمد على:** مهمة 59.

**خارج المهمة:** إصلاح عيب الـ 404 نفسه (مقبول وموثّق في AGENTS.md).

## Implemented

- `e2e/raw-html.spec.ts`: «unknown book slug (real API)» group gated by `E2E_REAL_API=1` with a precondition test (404 + HTML) and the defect kept as `test.fail`.

## Where

- `e2e/raw-html.spec.ts` — gated group

## Acceptance

- [x] الاختبار مش بينجح لسبب غلط على CI، وبيختبر الـ 404 الفعلي محلياً بالـ API الحقيقي — evidence: Notion result 2026-11-16

## Notes

- Old name (Notion): مفيش (اتكشف في تقرير مهمة 59)

Notion record:

**النتيجة (2026-11-16):** اتنفّذت (بانتظار كوميت Ziad). السبب: بدون API الصفحة بترجع 500 (ECONNREFUSED) ففشل تأكيد الـ 404 واختبار test.fail بيعد أي فشل «نجاحاً». الإصلاح في `e2e/raw-html.spec.ts` فقط: مجموعة «unknown book slug (real API)» مقفولة بـ `E2E_REAL_API=1` على مشروع desktop، مع اختبار شرط مسبق عادي (404 وHTML) يفشل بوضوح لو الـ API وقفت، واختبار العيب بقي test.fail بنفس التأكيدات. تم إثبات إنه ينقلب لفشل ظاهر («Expected to fail, but passed») لو العيب اتصلح. الإثبات: بدون API 359 ناجح/109 متخطّى/0 فاشل، مع الـ API: raw-html 14 ناجح/4 متخطّى/0 فاشل، ومفيش أي test.fail تاني في e2e.

## Bugs

None recorded.
