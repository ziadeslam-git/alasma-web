# V2-11 · GET /admin/audit-logs/{id} لتفاصيل التدقيق

Status: Done Depends on: AlAsmaPro V2-11
Pair: AlAsmaPro V2-11

## What

From Notion "Version 2" (دين تقني مؤجّل): `GET /admin/audit-logs/{id}` لتفاصيل التدقيق (القيم القديمة/الجديدة مخزنة
لكن الـ API ما بيرجعهاش). Frontend side (V1 Closing Plan F-B3): ضغطة على سطر السجل تفتح Modal فيه جدول «الحقل / القيمة
القديمة / القيمة الجديدة» من `GET /admin/audit-logs/{id}`، مع حالات loading/404/error، وAudit.View.

## Why

Week F3 مهمة 35: "خارج المهمة: تفاصيل التدقيق (V2)". V1 Closing Plan §6: «B-3 تفاصيل التدقيق: V1 (قرار Ziad
2026-12-09)», so the item moved out of V2.

- Main spec (client document, سجل شامل لتغييرات لوحة الإدارة): «يُضاف سجل تدقيق للتغييرات المهمة … ويشمل اسم الموظف،
  ونوع العملية أو التغيير، وتاريخ ووقت حدوثه، والقيمة قبل التعديل وبعده متى كان ذلك مناسبًا.»

## How

Built in V1 as [T014](../v1/closing/phase-2-api-gaps/T014-audit-details-modal.md), on backend Task 2 (B-3, Done
2026-12-09):
`GET /admin/audit-logs/{id}` → the row + `changes: [{field, oldValue, newValue}]`, 404 `audit_log_not_found`,
Audit.View.

### Screens and API

| Screen / route                 | Component(s)                                  | Endpoint (METHOD path)         | Fields shown (from the response)                                                                                                                      | States                                          |
| ------------------------------ | --------------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Audit log · `/admin/audit-log` | `admin-audit-log-page.tsx`, `log-columns.tsx` | `GET /api/v1/admin/audit-logs` | `AuditLogItemDto`: `createdAt`, `userName`, `userRole`, `action`, `entity`, `entityId`, `ip`; filters `userId`, `entity`, `action`, `from`, `to`, `q` | loading; empty; error; permission: `Audit.View` |

| Screen / route                           | Component(s)               | Endpoint (METHOD path)              | Fields shown (from the response)                                                     | States                                                                            |
| ---------------------------------------- | -------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| Audit details modal · `/admin/audit-log` | `audit-details-dialog.tsx` | `GET /api/v1/admin/audit-logs/{id}` | `AuditLogDetailsDto` + `changes` (`AuditChangeDto`: `field`, `oldValue`, `newValue`) | loading; 404 `audit_log_not_found`; error; permission: `Audit.View` (built in V1) |

## Acceptance Criteria

- [x] A row opens the old and new values — evidence: "opens the old and new values of a row"
      (`admin-audit-log.test.tsx`).
- [x] 404 and forbidden states — evidence: "says so when the row is gone (404)", "shows the forbidden screen without
      Audit.View".

## Blockers

None.

## Open Questions

None.

## Notes

- Delivered in V1, not V2: Ziad moved it on 2026-12-09 (V1 Closing Plan §6).
- Code at c225f6b: `src/modules/admin-audit-log/components/audit-details-dialog.tsx`,
  `src/modules/admin-audit-log/api/audit-api.ts` (`GET /api/v1/admin/audit-logs/{id}`),
  `src/modules/admin-audit-log/components/admin-audit-log.test.tsx`.

## Bugs

None recorded.
