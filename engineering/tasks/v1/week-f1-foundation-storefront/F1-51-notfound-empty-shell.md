# F1-51 · تشخيص سبب shell الـ 404 الفاضي لأي صفحة تفاصيل (notFound() من صفحة)

Status: Done
Depends on: F1-49, F1-50
Track: Wave 8 · Claude Code · متوسطة

## Required

**الهدف:** نعرف ليه `notFound()` المرمي من صفحة (كتاب أو مؤلف أو قسم أو صفحة محتوى غير موجودة) بيرجّع حالة 404 صح لكن بجسم shell فاضي (`__next_error__`، من غير lang ولا dir ولا h1)، بينما `/_not-found` بيشتغل. تشخيص فقط بحد أقصى جلسة واحدة.

**بيعتمد على:** مهمتا 49 و50.

**اللي هيتنفذ:**

1. تجارب مضبوطة (route تجريبي مؤقت يتشال) تعزل السبب: layout الجذر أو `(site)/layout.tsx` أو providers أو إعدادات `next.config.ts` أو CSP أو أي حاجة بتحوّل الـ render لـ client.
2. قراءة الـ SSR error الحقيقي في وضع dev وتحديد السبب.
3. اقتراح أصغر إصلاح مع مقايضاته، من غير تطبيقه قبل موافقة Ziad. لو السبب سلوك Next نفسه ومفيش حل نضيف، يتسجّل كخطر مقبول.

**خارج المهمة:** أي تطبيق للإصلاح، وتغيير منطق 404 أو الـ SEO.

**المراجع:** مهام 29 و31 و43 و49 و50.

## Implemented

- Diagnosis: Next 16.4 returns a recovery shell when a page throws `notFound()`; accepted for unknown valid slugs, documented in `AGENTS.md`; the expected defect is pinned with `test.fail` in the real-API group.

## Where

- `AGENTS.md` — 404 note (Task 51)
- `e2e/raw-html.spec.ts` — `test.fail` for the shell, gated by `E2E_REAL_API`

## Acceptance

- [x] سبب جذري موثّق بالدليل وإصلاح مقترح (أو توثيق إن مفيش) — evidence: Notion result 2026-11-15; `AGENTS.md` note

## Notes

- Old name (Notion): مفيش (عيب اتلاقى في مهمة 49)
- Diagnosis task; no product fix by design.

Notion record:

**النتيجة (2026-11-15):** **السبب الجذري:** سلوك Next 16.4.2 نفسه، مش كود المشروع. لما صفحة بترمي `notFound()` قبل بداية الـ response، Next بيدّي حالة 404 وبيرندر «قشرة استرجاع» (`<html id="__next_error__">` فاضي ومعاه بيانات Flight)، والمتصفح بيرندر الـ layout وصفحة الـ 404 العربي بعد الـ hydration. الدليل: `app-render.js` (`errorShell` سطر 1321، `ErrorApp` حوالي 2542، تعليق «recovery shell» حوالي 6135)، وbisect على تطبيق مجرّد من كل الـ providers والـ proxy والـ error pages: نفس النتيجة. الـ URL اللي مش مطابق لأي route بيرجع صفحة 404 كاملة لأن Next بيعملها prerender. مفيش flag بيقفل السلوك ده، وملقيناش issue مطابق في البحث. **القرار (Claude Team Lead): نقبله كخطر موثّق.** المتأثر: الـ slugs الصالحة اللي مش موجودة في `/books` و`/authors` و`/categories` و`/pages`. اللي بيفضل صح: حالة 404، و`noindex`، والصفحة العربية بعد الـ hydration، وGooglebot بيشغّل JS. اللي ناقص: عملاء ما بيشغّلوش JS (scrapers ومعاينات روابط) بيشوفوا body فاضي لروابط مش موجودة أصلاً. **البدايل المرفوضة:** Suspense أو `loading.tsx` (404 مش حقيقي، حالة 200)، عرض الـ UI من غير رمي (حالة 200)، فحص وجود من الـ proxy (نداء API إضافي لكل طلب وبيكسر ISR)، `global-not-found` (تجريبي وللـ URL غير المطابق بس). **المتابعة:** تضاف ملاحظة قصيرة في `AGENTS.md` (ضمن مهمة 44)، واختبار `test.fail` فضل موجود عشان يتنبّه لما ترقية Next تصلّحه. الـ working tree نضيف ومفيش probes متبقية.

## Bugs

None recorded.
