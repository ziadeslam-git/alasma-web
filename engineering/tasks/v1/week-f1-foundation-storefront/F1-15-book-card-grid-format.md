# F1-15 · كارت الكتاب وشبكة الكتب ودوال التنسيق

Status: Done
Depends on: F1-7
Track: Wave 5 · Antigravity (Gemini 4 Argon) · متوسطة

## Required

**الهدف:** بطاقة الكتاب بكل حالاتها.

**بيعتمد على:** F1.7a

**اللي هيتنفذ:** BookCard وBookGrid (متاح وكمية قليلة ونفد، شارة الخصم، سعر قبل وبعد)، ودوال `formatMoney` و`formatNumber`.

**خارج المهمة:** المعاينة السريعة (hidden في V1).

## Implemented

- `BookCard`, `BookGrid`, `BookMiniCard`; format helpers `formatNumber`, `formatYear`, `formatMoney`, `formatDiscountBadge` (Latin digits, `—` fallback, never compute prices).

## Where

- `src/modules/catalog/components/book-card.tsx` — card (+ test)
- `src/modules/catalog/components/book-grid.tsx` — grid (+ test)
- `src/modules/catalog/components/book-mini-card.tsx` — mini card (+ test)
- `src/shared/lib/format/format.ts` — formatters
- `src/shared/lib/format/format.test.ts` — formatter tests
- `src/app/(dev)/dev/books/page.tsx` — preview

## Acceptance

- [x] اختبارات المكوّنات وaxe، وتطابق مع الـ Canvas — evidence: `book-card.test.tsx`, `book-grid.test.tsx`, `format.test.ts`

## Notes

- Old name (Notion): F1.11a.
- Card design reworked later by F1-56-57 and F1-61 (cover is the card, `aspect-ratio: 2 / 3`).

Notion record:

**النتيجة:** اتنفذت. شارة الخصم شريط مائل بنفس أرقام التصميم بخاصية `inset-inline-end` (القيمة المقاسة `-33px`؛ تقرير قال `-29px` غلط). الـ DTO فيه `authors` بس (من غير مترجم ولا تصنيف ولا تقييم). **خطأ اتصلّح في F1.11d:** دوال التنسيق طلّعت أرقام عربية-هندية.

## Bugs

None recorded.
