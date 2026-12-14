# V2-05 · RowVersion للباقات والعروض

Status: To Do Depends on: AlAsmaPro V2-05
Pair: AlAsmaPro V2-05

## What

From Notion "Version 2" (دين تقني مؤجّل): RowVersion للباقات والعروض (Bundles/Packages). Frontend side: the admin
bundle and package forms send `rowVersion` and handle a conflict.

## Why

- Week F3 مهمة 33: "خارج المهمة: RowVersion للباقات (دين V2)".
- Today two admins editing the same bundle or package overwrite each other.
- Main spec (V2 page, دين تقني مؤجّل): «RowVersion للباقات والعروض (Bundles/Packages).»
- Main spec (V1 page, ميزات V1): «أمان البيانات | Soft Delete، FK Restrict، RowVersion على المخزون، Audit Log …» (the
  rule V2 extends to bundles and packages).

## How

Not planned yet beyond the V1 rule for entities that have `rowVersion` (BRD business rules): admin edits send
`rowVersion`; a 409/412 opens the ConflictDialog.

From code (c225f6b):

- `src/modules/admin-bundles/api/bundles-api.ts`: `PUT /api/v1/admin/bundles/{id}` "(multipart, no rowVersion)".
- `src/modules/admin-packages/components/package-form.tsx`: "There is no rowVersion: the last write wins."
- `src/shared/ui/admin/conflict-dialog/conflict-dialog.tsx` is the dialog the books and settings forms use.
- Contract: `BundleAdminDetailsDto` and `PackageAdminDto` have no `rowVersion`.

### Screens and API

| Screen / route                 | Component(s)                                                 | Endpoint (METHOD path)                    | Fields shown (from the response)                                                                                                                                                               | States                                                                                                    |
| ------------------------------ | ------------------------------------------------------------ | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Bundle form · `/admin/bundles` | `bundles-page.tsx`, `bundle-form.tsx`, `conflict-dialog.tsx` | `GET /api/v1/admin/bundles/{id}`          | `BundleAdminDetailsDto`: `title`, `description`, `pricingType`, `fixedPrice`, `discountPercent`, `startsAt`, `endsAt`, `isActive`, `imageUrl`, `items`; `rowVersion` planned · AlAsmaPro V2-05 | loading; error; conflict: 409 opens ConflictDialog (reload or keep editing); permission: `Bundles.Manage` |
|                                |                                                              | `PUT /api/v1/admin/bundles/{id}`          | body `UpdateBundleForm` + `rowVersion` (planned · AlAsmaPro V2-05: base64 of 8 bytes; bad = 400, stale = 409 `bundle_concurrency_conflict`)                                                    |                                                                                                           |
|                                |                                                              | `PATCH /api/v1/admin/bundles/{id}/status` | body `SetBundleStatusRequest`; reply `BundleAdminDetailsDto` `isActive`                                                                                                                        |                                                                                                           |

| Screen / route                     | Component(s)                                                  | Endpoint (METHOD path)            | Fields shown (from the response)                                                                                                                                                                               | States                                                                            |
| ---------------------------------- | ------------------------------------------------------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Package editor · `/admin/packages` | `packages-view.tsx`, `package-editor.tsx`, `package-form.tsx` | `GET /api/v1/admin/packages/{id}` | `PackageAdminDto`: `title`, `sectionId`, `price`, `priceNote`, `durationText`, `intro`, `badgeText`, `ctaText`, `authorBoxTitle`, `authorBoxText`, `isActive`, `items`; `rowVersion` planned · AlAsmaPro V2-05 | loading; error; conflict: 409 opens ConflictDialog; permission: `Packages.Manage` |
|                                    |                                                               | `PUT /api/v1/admin/packages/{id}` | body `SavePackageRequest` + `rowVersion` (planned · AlAsmaPro V2-05)                                                                                                                                           |                                                                                   |

| Screen / route                                      | Component(s)                             | Endpoint (METHOD path)                    | Fields shown (from the response)                                                                               | States                                                                   |
| --------------------------------------------------- | ---------------------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Package sections · `/admin/packages` (sections tab) | `sections-view.tsx`, `section-modal.tsx` | `PUT /api/v1/admin/package-sections/{id}` | body `SavePackageSectionRequest`: `name`, `durationMonths`, `displayOrder`, `isActive`; `rowVersion` here = Q1 | loading; error; conflict only if Q1 = yes; permission: `Packages.Manage` |

## Acceptance Criteria

- [ ] Bundle and package edits send the `rowVersion` they loaded.
- [ ] A 409/412 opens the ConflictDialog.

## Blockers

- AlAsmaPro V2-05 not built: no `rowVersion` on the bundle and package DTOs in the synced `openapi.json`.

## Open Questions

- Q1: Do package sections (`/admin/package-sections`) get `rowVersion` too? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
