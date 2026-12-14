# F3-57b · شيل رف إصدارات مميزة من الرئيسية

Status: Done Depends on: F3-57 Track: ➕ متابعات بعد J

## Required

الرف مش في الفريم، فاتشال لحد ما يبقى فيه API لكتاب الشهر.

## Implemented

- `HomeView` ما بيعرضش رف «إصدارات مميزة» (المعروض: الجديد بس في `HomeBooksShelf`).

## Where

- `src/modules/home/components/home-view.tsx`
- `src/modules/home/components/home-view.test.tsx` — الاختبارات

## Acceptance

- [x] الرف اتشال — evidence: `home-view.tsx`

## Notes

`getHomeData` لسه بيجيب `/books/featured` (البيانات موجودة ومش معروضة).

النتيجة (2026-12-07): typecheck وlint وlint:css وformat نجحوا، واختبارات الرئيسية 14 نجحت. spec صفحة `home-dev` اتشغّل ونجح. كان فيه contract test قديم لسه بيدوّر على الرف واتصلّح. اتعمل لها commit (main مساوي origin).

## Bugs

None recorded.
