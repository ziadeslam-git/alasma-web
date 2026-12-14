# V2-05 · RowVersion للباقات والعروض

Status: To Do Depends on: AlAsmaPro V2-05
Pair: AlAsmaPro V2-05

## What

From Notion "Version 2" (دين تقني مؤجّل): RowVersion للباقات والعروض (Bundles/Packages). Frontend side: the admin
bundle and package forms send `rowVersion` and handle a conflict.

## Why

- Week F3 مهمة 33: "خارج المهمة: RowVersion للباقات (دين V2)".
- Today two admins editing the same bundle or package overwrite each other.

## How

Not planned yet beyond the V1 rule for entities that have `rowVersion` (BRD business rules): admin edits send
`rowVersion`; a 409/412 opens the ConflictDialog.

From code (c225f6b):

- `src/modules/admin-bundles/api/bundles-api.ts`: `PUT /api/v1/admin/bundles/{id}` "(multipart, no rowVersion)".
- `src/modules/admin-packages/components/package-form.tsx`: "There is no rowVersion: the last write wins."
- `src/shared/ui/admin/conflict-dialog/conflict-dialog.tsx` is the dialog the books and settings forms use.
- Contract: `BundleAdminDetailsDto` and `PackageAdminDto` have no `rowVersion`.

## Acceptance Criteria

- [ ] Bundle and package edits send the `rowVersion` they loaded.
- [ ] A 409/412 opens the ConflictDialog.

## Blockers

- AlAsmaPro V2-05 not built: no `rowVersion` on the bundle and package DTOs in the synced `openapi.json`.

## Open Questions

- Q1: Do package sections (`/admin/package-sections`) get `rowVersion` too? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
