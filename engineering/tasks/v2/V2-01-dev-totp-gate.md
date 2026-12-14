# V2-01 · FR-FF-04: كود TOTP لقسم /dev لدور Developer

Status: To Do Depends on: AlAsmaPro V2-01
Pair: AlAsmaPro V2-01

## What

From Notion "Version 2" (قرارات Ziad اللي اتأجّلت): FR-FF-04: كود تأكيد (TOTP من تطبيق Authenticator) لقسم /dev
لدور Developer فقط. Frontend side: the code gate in front of `/admin/dev`.

## Why

- قرار Ziad: مخاطرة مقبولة في V1 (دور Developer + كلمة المرور). OTP على الإيميل مش بديل لأن سرقة الإيميل تكسره.
- التصميم جاهز في الباك (مفتاح تفعيل، 10 recovery codes، إذن 15 دقيقة، حد 5 محاولات).
- Week F3 مهمة 26: "⚠️ TOTP لدخول القسم مؤجل V2 (قرار Ziad)"؛ النتيجة: "كود الدخول OTP اتشال (TOTP = V2)".

## How

Not planned yet on the frontend side: Notion gives the backend design only.

From code (c225f6b):

- `/admin/dev` renders `src/modules/admin-dev/components/dev-page.tsx` (role `Developer` only, `dev-sub-nav.tsx`);
  the module has no code gate.
- `design/AdmDev.dc.html` draws the gate: «لوحة المطوّر محمية · اكتب كود الدخول المكوّن من 6 أرقام لفتح الـ Feature
  Flags».
- `src/shared/lib/api/openapi.json` has no TOTP or OTP path.

## Acceptance Criteria

- [ ] `/admin/dev` opens only after the code check of AlAsmaPro V2-01.
- [ ] The gate matches `design/AdmDev.dc.html` at 390 and 1280.

## Blockers

- AlAsmaPro V2-01 not built: no TOTP endpoint in the synced `openapi.json`.

## Open Questions

- Q1: Where do the setup steps live (activation key, 10 recovery codes)? The frame draws only the 6-digit gate.
  -> Answer: unanswered (Ziad)
- Q2: What does the page show after 5 wrong tries and when the 15-minute grant ends? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
