# F1-8 · الإشعارات والنوافذ والدروار والترقيم ومسار التنقل

Status: Done
Depends on: F1-7
Track: Wave 2 · Codex · متوسطة

## Required

**الهدف:** طبقات الـ overlay والتنقل.

**بيعتمد على:** F1.7a

**اللي هيتنفذ:** Toast (مناطق حيّة polite وassertive)، Modal وDrawer (focus trap، قفل التمرير، Esc، رجوع الفوكس، تقليل الحركة)، Pagination، Breadcrumbs.

## Implemented

- Toast provider + viewport, `Modal`, `Drawer` on a shared overlay dialog with controllable open state and scroll lock, `Pagination`, `Breadcrumbs`.

## Where

- `src/shared/ui/toast` — toast provider/viewport + test
- `src/shared/ui/modal` — Modal
- `src/shared/ui/drawer` — Drawer
- `src/shared/ui/overlay` — overlay dialog + test
- `src/shared/ui/pagination` — Pagination + test
- `src/shared/ui/breadcrumbs` — Breadcrumbs + test
- `src/shared/lib/dom/scroll-lock.ts` — scroll lock + test
- `e2e/overlays.spec.ts` — overlays e2e

## Acceptance

- [x] اختبارات وحدة وe2e للـ overlays (`overlays.spec.ts`) وaxe — evidence: `e2e/overlays.spec.ts`, `src/shared/ui/overlay/overlay.test.tsx`

## Notes

- Old name (Notion): F1.7b.

Notion record:

**النتيجة:** اتنفذت. في F1.13a اتضاف `role="link"` لعناصر span المعطّلة في Pagination (يتراجع يدوياً بقارئ شاشة).

## Bugs

None recorded.
