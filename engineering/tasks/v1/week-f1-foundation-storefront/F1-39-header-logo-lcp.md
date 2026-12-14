# F1-39 · لوجو الهيدر: LCP وأبعاد next/image

Status: Done
Depends on: —
Track: Wave 7 · Codex أو Antigravity · صغيرة

## Required

**الهدف:** إزالة تحذيرين في Console ظهروا في الـ e2e.

**اللي هيتنفذ:** `priority` (أو `loading="eager"`) على لوجو الهيدر لأنه أول صورة فوق الـ fold (LCP)، و`inline-size: auto` في الـ CSS اللي بيغيّر الارتفاع بس (بدون تغيير قيم UI1)، وفحص Console على `/dev/home`.

## Implemented

- `SafeImage` takes `aspectRatio` and `priority`; header logo, category tiles, author image and splash logo use `priority`; one `ToastProvider` in the root layout.

## Where

- `src/shared/ui/safe-image/safe-image.tsx` — aspectRatio, priority
- `src/shared/layout/site-header/site-header.tsx` — logo `priority`
- `src/app/layout.tsx` — single ToastProvider

## Acceptance

- [x] التحذيران يختفوا — evidence: closed by the E2E-fix result recorded on the week page

## Notes

- Old name (Notion): LOGO.
- Old name LOGO. No result block on the card; the week page records it as closed by the e2e-fix work.

## Bugs

None recorded.
