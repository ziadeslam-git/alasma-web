# F1-10 · الهيدر والفوتر وتنقل الموبايل

Status: Done
Depends on: F1-8
Track: Wave 3 · Codex · متوسطة

## Required

**الهدف:** هيكل الموقع.

**بيعتمد على:** F1.7b

**اللي هيتنفذ:** SiteHeader (لوجو، بحث GET، قائمة، روابط الحساب للزائر) وSiteFooter (سنة حقوق من السيرفر) وMobileNav (قائمة drawer وتنقل سفلي).

## Implemented

- `SiteHeader` (logo with `priority`, nav via `HeaderLink`/`FeatureLink`, GET search form `role="search"` to the store), `SiteFooter`, `MobileNav` (bottom tab bar + menu), `SiteShell`.

## Where

- `src/shared/layout/site-header` — header, header-link, menu-link + tests
- `src/shared/layout/site-footer` — footer + test
- `src/shared/layout/mobile-nav` — mobile nav, menu, quick tiles + tests
- `src/shared/layout/site-shell` — shell + test
- `e2e/header-dev.spec.ts` — header e2e

## Acceptance

- [x] مقارنة بالـ Canvas عند 360 و768 و1280، وaxe — evidence: component tests with axe; header restyled later in F1-56-57 and F1-62

## Notes

- Old name (Notion): F1.8a.
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة:** اتنفذت، وتصقيل UI1 بعدها (اتعمل commit `3e630a4`): لوجو الهيدر 42px (34px موبايل) وارتفاع أدنى 68px (60px موبايل)، الأزرار `white-space: nowrap`، بادجات «قريباً» مضمّنة، وروابط الصفحات اللي ما اتبنتش خاملة. الهيدر اتفحص بعين Ziad وطلع مظبوط.

## Bugs

None recorded.
