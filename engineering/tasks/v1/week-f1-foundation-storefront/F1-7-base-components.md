# F1-7 · المكوّنات الأساسية

Status: Done
Depends on: F1-4
Track: Wave 2 · Codex ثم Claude Code للإصلاحات · متوسطة

## Required

**الهدف:** مكتبة المكوّنات اللي كل الصفحات بتتبني منها.

**بيعتمد على:** F1.4

**اللي هيتنفذ:** Icon وButton وField وInput وSkeleton وEmptyState وSafeImage وBookCover (غلاف مرسوم بـ CSS أو صورة حقيقية)، كلها في `src/shared/ui` بـ tokens وخصائص منطقية.

## Implemented

- `Icon`, `Button` + `ButtonLink`, `Field` (+ `FieldProvider` context), `Input`/`Select`/`Textarea`, `Skeleton`, `EmptyState`, `SafeImage`, `BookCover`.

## Where

- `src/shared/ui/icon` — Icon + test
- `src/shared/ui/button` — Button, ButtonLink + tests
- `src/shared/ui/field` — Field, field-context + test
- `src/shared/ui/input` — Input, Select, Textarea
- `src/shared/ui/skeleton` — Skeleton + test
- `src/shared/ui/empty-state` — EmptyState + test
- `src/shared/ui/safe-image` — SafeImage + test
- `src/shared/ui/book-cover` — BookCover + test
- `src/app/(dev)/dev/components/page.tsx` — component gallery

## Acceptance

- [x] اختبار مكوّنات وaxe لكل واحد — evidence: `*.test.tsx` next to each component in `src/shared/ui`

## Notes

- Old name (Notion): F1.7a.

Notion record:

**النتيجة:** اتنفذت. ملاحظة: الـ wrapper `FieldProvider` في `field-context.tsx` مقصود (بيخلّي Server Component يعرض Field)؛ تعديل غير مقصود شاله اتعمله `git restore` قبل commit F1.13a.

## Bugs

None recorded.
