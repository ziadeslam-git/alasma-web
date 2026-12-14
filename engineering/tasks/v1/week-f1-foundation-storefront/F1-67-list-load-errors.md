# F1-67 · صفحات القوائم تعرض «فاضي» لما الـAPI يقع (الخطأ متخبّي)

Status: Done
Depends on: F1-65
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** `getAuthors()` (وأي دالة قوائم شبهها) بتلقط كل الأخطاء وترجّع null فتظهر حالة «لا يوجد مؤلفون». نخلي الصفحة تفرّق بين «فاضي فعلاً» و«فشل التحميل» وتعرض حالة خطأ عربية واضحة مع زر إعادة المحاولة، من غير ما نخفي أخطاء التحقق من الرد. نفحص كل قوائم الكتالوج (المؤلفون، الكتب، التصنيفات، الرئيسية) ونصلّح اللي بيبلع الخطأ.

**بيعتمد على:** مهمة 65.

**خارج المهمة:** سياسة الكاش (مهمة 68).

## Implemented

- `getAuthors` and `getCategoryTree` return `{ status: 'ok' | 'error' }`; home shelves show an error state; `EmptyState` error variant + `RetryButton` (`router.refresh()`).

## Where

- `src/modules/authors/api/authors.ts` — status result (+ test)
- `src/modules/catalog/api/get-category-tree.ts` — status result (+ test)
- `src/shared/ui/retry-button/retry-button.tsx` — retry
- `e2e/list-load-errors.spec.ts` — stops and restarts the API

## Acceptance

- [x] اختبار لكل قائمة: الـAPI واقف يعرض رسالة خطأ (مش «فاضي»)، والقائمة الفاضية فعلاً تعرض حالة فاضية — evidence: `e2e/list-load-errors.spec.ts`
- [x] ولقطات الحالتين — evidence: Notion result 2026-11-17

## Notes

- Old name (Notion): مفيش (اكتشفته مهمة 65)

Notion record:

**النتيجة (2026-11-17):** اتنفّذت (بانتظار كوميت Ziad). الكتب كانت سليمة أصلاً. `getAuthors` و`getCategoryTree` كانوا بيبلعوا الأخطاء ويرجّعوا null؛ دلوقتي بيرجّعوا `{status:'ok'|'error'}` و200 فاضي حقيقي يفضل «فاضي». رفوف الرئيسية وأقسامها كانت بتستلم 'error' وبتعرضه كفاضي؛ دلوقتي حالة خطأ. الحالة: `EmptyState` بنسخة الخطأ + `RetryButton` جديد (`router.refresh()` بدل لينك لنفس الـURL لأن الـrouter cache ممكن يرجّع الفشل). `e2e/list-load-errors.spec.ts` بيوقف الـAPI فعلاً ويشغّله تاني ويتأكد إن إعادة المحاولة بترجّع القائمة (4 صفحات). اتعدّل `home-dev.spec` (كان بيأكد السلوك القديم) و`overlays.spec` (توقيت 150ms هش؛ بقى بيقيس جوه الصفحة، 30/30). مش متغيّر: `getAuthorBooks` لسه بيبلع الأخطاء (قسم كتب المؤلف في صفحة تفاصيل). تنبيه لمهمة 68: الرئيسية وفهرس الأقسام static (ISR)، فصفحة فشل ممكن تتكاشّى لحد الـrevalidate في الإنتاج.

## Bugs

None recorded.
