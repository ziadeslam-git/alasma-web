# T014 · نافذة تفاصيل سجل التدقيق (F-B3)

Status: Done Depends on: — Track: V1 closing · المرحلة B

## Required

From the plan, المرحلة B, row B-3 ← F-B3: `GET /admin/audit-logs/{id}` بالقيم القديمة/الجديدة. Why: تفاصيل التدقيق
(مذكورة في V2 كدين). How: DTO للـ diff. Location: Audit. Validation: قرار Ziad: V1 ولا V2.

Question 1: ✅ B-3 تفاصيل التدقيق: V1 (قرار Ziad 2026-12-09). الفرونت (F-B3): ضغطة على سطر السجل تفتح Modal فيه
جدول «الحقل / القيمة القديمة / القيمة الجديدة» من `GET /admin/audit-logs/{id}`، مع حالات loading/404/error، وAudit.View.
يبدأ بعد ما الباك يسلّم الـ endpoint في openapi.json.

Backend Task 2 (Done): الصف + `changes: [{field, oldValue, newValue}]`؛ 404 `audit_log_not_found`؛ Audit.View.

## Implemented

A row click opens a dialog with field / old / new from `GET /admin/audit-logs/{id}`, with the 404 state.

## Where

- `src/modules/admin-audit-log/components/audit-details-dialog.tsx`.
- `src/modules/admin-audit-log/api/audit-api.ts` — `getAuditLog`.
- `src/modules/admin-audit-log/components/admin-audit-log.test.tsx` — "opens the old and new values of a row", "says
  so when the row is gone (404)", "shows the forbidden screen without Audit.View".

## Acceptance

- [x] The dialog shows the changes — evidence: "opens the old and new values of a row".
- [x] 404 handled — evidence: "says so when the row is gone (404)".

## Notes

None.

## Bugs

None recorded.
