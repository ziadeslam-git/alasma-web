# F1-68 · سياسة تحديث الكتالوج بعد تغييرات الداشبورد (nextFetch وrevalidate)

Status: Done
Depends on: —
Track: Wave 8 · Claude Code وZiad · متوسطة

## Required

**الهدف:** `nextFetch()` ملوش أثر، فمفيش revalidate ولا tags. ونحتاج سياسة: الرئيسية 300 ثانية، وصفحات تانية 300/600/3600. نختار: نصلّح `nextFetch` ونستخدم tags، ونعمل route محمي بسر يستدعي `revalidatePath` أو `revalidateTag` بعد كل تعديل من الداشبورد، والباك إند أو الداشبورد هو اللي يستدعيه بعد الإنشاء والتعديل والحذف والنشر. القرار النهائي مع Ziad قبل ما نبدأ الداشبورد.

**بيعتمد على:** بداية الأسبوع 3. **إضافة من مهمة 67:** الرئيسية وفهرس الأقسام ISR، فحالة «فشل التحميل» ممكن تتكاشّى لحد الـrevalidate في الإنتاج؛ السياسة لازم تغطي ده (مثلاً عدم كاش نتيجة فاشلة).

## Implemented

- `POST /revalidate` route protected by a Bearer secret; `getStorefrontTags` maps changes to storefront tags; `revalidateTag` with immediate expiry.

## Where

- `src/app/revalidate/route.ts` — revalidation endpoint
- `src/app/revalidate/route.test.ts` — tests
- `src/shared/lib/revalidation/storefront-tags.ts` — tag map
- `src/shared/lib/api/next-options.ts` — per-call `next` honoured

## Acceptance

- [x] بعد تعديل كتاب من الداشبورد يظهر التغيير في الواجهة خلال المدة المتفق عليها، وبدون كاش قديم على الصفحات اللي ما بتتغيّرش — evidence: `src/app/revalidate/route.test.ts`; done as Week 3 task 44 on 2026-12-07

## Notes

- Old name (Notion): مفيش (اكتشفتها مهمة 65)
- Card stayed 🔵 in Week 1 (planned for the start of Week 3). Implemented as «أسبوع 3 · مهمة 44» on 2026-12-07.

Notion record:

**النتيجة:** (بتتكتب بعد التنفيذ)

## Bugs

- 2026-12-07 · البطاقة اتنست (زرقا جوه صفحة F1 ومش في F3)، ومفيش `revalidateTag` ولا `revalidatePath`، فتعديلات الأدمن بتتأخر في الصفحات العامة (أهمية عالية) → cause: سياسة التحديث ما اتنفذتش → fix: أسبوع 3 · مهمة 44: route محمي بيعمل `revalidateTag` لتاجات الواجهة (`src/app/revalidate/route.ts`، `src/shared/lib/revalidation/storefront-tags.ts`) · status: Fixed
