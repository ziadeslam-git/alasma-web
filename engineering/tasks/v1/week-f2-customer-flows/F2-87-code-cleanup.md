# F2-87 · تنظيف

Status: Done Depends on: — Track: 🟤 F · الجودة والأمان والاختبار الحقيقي

## Required

**المنفّذ والحجم (Notion):** Claude Code · صغيرة

**الهدف:** تنضيف الديون الصغيرة من جرد الكود.

**النطاق:** `rgb()` في 3 ملفات CSS، وبايباسين `catalog/index.ts`، وملف `tration screens"` الدخيل، و`.env.example`، وAGENTS.md.

**اللي اتنفذ:**

1. `rgb()` في `book-card.module.css` و`search-overlay.module.css` و`mobile-nav.module.css` ← `color-mix()` على tokens.
2. بايباس الكتالوج: `related-books-section.tsx` جديد ومصدّر من `catalog/index.ts`، و`(site)/books/[slug]/{related-books.tsx, page.tsx}`.
3. إزالة الملف الدخيل، وتحديث `.env.example` و`AGENTS.md`.

## Implemented

- `RelatedBooksSection` جديد ومصدّر من `@/modules/catalog` بدل البايباس.
- `rgb()` في CSS الكتالوج والبحث والموبايل اتحوّل لـ `color-mix()` على tokens.

## Where

- `src/modules/catalog/components/related-books-section.tsx` · `src/modules/catalog/index.ts`
- `src/app/(site)/books/[slug]/`

## Acceptance

- [x] تنضيف الديون الصغيرة — evidence: `related-books-section.tsx`, `catalog/index.ts`

## Notes

commits Notion (2e7c852 وغيرها) مش موجودة في الريبو (التاريخ متضغوط في 3 commits).

**النتيجة (2026-11-21):** تنظيف وتدقيق الـ specs العادية مفيهاش كتابة على الباك الرئيسي؛ الملف الدخيل اتشال بـ commit منفصل. commits: `2e7c852` · `c2d0e10` · `f222368` · `36b4f75`.
\

**النتيجة (2026-11-21) ✅:** commits `2e7c852` · `c2d0e10` · `f222368` · `36b4f75`.

## Bugs

None recorded.
