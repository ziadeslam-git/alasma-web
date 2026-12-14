# F1-58 · تشخيص وإصلاح فشل CI في checkout-page.test (الزر معطّل وقت الفحص)

Status: Done
Depends on: F1-53
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** نعرف السبب الحقيقي للفشل (اختبار «checkout confirmation guard» بيلاقي زر «تأكيد الطلب» معطّل في CI ومفعّل عندنا محلياً)، ونصلّحه من جذره من غير تخفيف الاختبار ولا retry ولا تخطّي.

**بيعتمد على:** مهمة 53 (الـ commit فقط، الفشل مش من كودها حسب أول ملاحظة).

**خارج المهمة:** أي تغيير في صفحات تانية.

## Implemented

- Test-only fix: each stage awaited by its signal (button → radio → `waitFor(toBeEnabled)`), no longer timeouts or retries.

## Where

- `src/modules/checkout/components/checkout-page.test.tsx` — fixed test

## Acceptance

- [x] السبب مثبت بتجربة، الإصلاح في المكان الصح (اختبار أو منتج)، والاختبار يعدّي 30 مرة متتالية تحت ضغط، وCI أخضر — evidence: Notion result (0 of 30 failures under CPU load)

## Notes

- Old name (Notion): مفيش (ظهر في GitHub Actions بعد push مهمة 53: commit 4bbdca9، job اسمه verify)

Notion record:

**النتيجة:** اتنفّذت. السبب سباق توقيت في الاختبار مش عيب في المنتج: زر «تأكيد الطلب» بيتعطّل لحد ما العنوان يتحمّل ومعاينة الدفع ترجع، و findByRole كان بيرجع على الزر المعطّل؛ ونقطة ضعف تانية في أول findByRole('radio') بمهلة ثانية واحدة لسلسلة طلبات. الإثبات تحت ضغط CPU (24 thread على 12 نواة): الأصلي فشل 4/30 ثم 2/30، المصلّح 0/30. الإصلاح في checkout-page.test.tsx فقط: انتظار كل مرحلة بإشارتها (الزر ← الـ radio ← await waitFor(toBeEnabled))، من غير مهلة أطول ولا retry ولا skip ولا sleep، وكل الـ assertions بنفس الصرامة. مفيش حالات مماثلة في checkout. 997 اختبار نضيف. ملاحظة: gh مش منصّب فمقدرناش نقرا تاريخ تشغيلات CI.

## Bugs

None recorded.
