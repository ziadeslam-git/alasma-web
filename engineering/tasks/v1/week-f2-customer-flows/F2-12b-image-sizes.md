# F2-12b · الصور

Status: Done Depends on: F2-12 Track: 🟤 F · الجودة والأمان والاختبار الحقيقي

## Required

**المنفّذ والحجم (Notion):** Claude Code · صغيرة

**الهدف:** صور الأغلفة والأفاتار بأحجام صحيحة وتحميل أخف.

**بيعتمد على:** مهمة 12 · **بيأثر على:** `/books` وكروت الكتب والأفاتار.

**اللي اتنفذ:** `sizes` على الأغلفة والأفاتار، AVIF وWebP، أول 4 أغلفة في `/books` بـ `priority` والباقي native lazy.

**بوابة القبول:** قياس حجم الصور في أول تحميل لـ `/books`.

**خارج المهمة:** تغيير تصميم.

## Implemented

- `next.config.ts`: `images.formats = ['image/avif', 'image/webp']`.
- `BookGrid`: أول `FIRST_ROW_PRIORITY_COUNT = 4` أغلفة بـ `priority` والباقي lazy، و`BookCard` بياخد `priority`.

## Where

- `next.config.ts` — الصيغ
- `src/modules/catalog/components/book-grid.tsx` · `book-card.tsx`
- `src/modules/catalog/components/book-grid.test.tsx` · `book-card.test.tsx` — الاختبارات

## Acceptance

- [x] قياس حجم الصور في أول تحميل لـ `/books` — evidence: Notion (943 ← 264 KB موبايل، على stub مؤقت)

## Notes

**النتيجة (2026-11-22) ✅:** صور `/books` في أول تحميل: 943 ← 264 KB على الموبايل، و1051 ← 162 KB على الديسكتوب. القياس على stub مؤقت (مش API حقيقي).

## Bugs

None recorded.
