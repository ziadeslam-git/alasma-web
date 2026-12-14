# V2-23 · صلاحيات لكل أدمن (UserPermissionOverrides) وأدوار مخصصة

Status: To Do Depends on: AlAsmaPro V2-23
Pair: AlAsmaPro V2-23

## What

From Notion "Version 2" (ميزات منتجية مؤجّلة): صلاحيات لكل أدمن على حدة (UserPermissionOverrides) وأدوار مخصصة
(API §19.5). Frontend side: the per-admin permissions page and a screen for custom roles. The per-admin part was
built in V1 (Notes); custom roles are what is left.

## Why

- Week F3: «⛔ بره الأسبوع: … تعديل صلاحيات لكل أدمن لوحده، أدوار مخصصة»؛ مهمة 24: «مفيش override لكل أدمن (⛔ V2).
  نكتب ملاحظة "التغيير بيسري على كل الأدمن"».
- V1 Closing Plan (2026-12-11، القرارات المعتمدة): «1. صلاحيات لكل أدمن لوحده (مش للدور كله بس)» → BE-1 + FE-2 in V1.
- Main spec (client document, أدوار وصلاحيات متعددة لموظفي الإدارة): «يدعم النظام أدوارًا وصلاحيات مختلفة لحسابات موظفي
  الإدارة، مع إمكانية تخصيص الصلاحيات حسب الدور والمسؤولية. … تُعد هذه الأدوار نقطة بداية قابلة للتعديل والتوسّع من قبل
  الإدارة.»

## How

Custom roles: not planned yet.

From code (c225f6b):

- `/admin/permissions` manages one role only: `MANAGED_ROLE = ROLES.admin`
  (`src/modules/admin-permissions/api/permissions-api.ts`); the API answers 403 `roles_role_not_manageable` («يمكن
  إدارة دور المدير فقط.») for any other role.
- Contract: `/api/v1/admin/roles/{role}/…` paths only; no create-role path.
- `design/AdmPermissions.dc.html` draws no add-role action.

### Screens and API

| Screen / route                               | Component(s)                                                      | Endpoint (METHOD path)                                    | Fields shown (from the response)                                                                                                      | States                                                                                                         |
| -------------------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| One admin's permissions · `/admin/team/[id]` | `user-permissions-page.tsx`, `permission-table.tsx`, `toggle.tsx` | `GET /api/v1/admin/users/{id}/permissions`                | `UserPermissionsResponse`: `role`, `permissions` (`UserPermissionItem`: `key`, `enabled`, `fromRole`, `override`, `blockedByFeature`) | loading; error; permission: `Roles.Manage` (owner or developer); `Roles.Manage` never switchable (built in V1) |
|                                              |                                                                   | `PATCH /api/v1/admin/users/{id}/permissions/{permission}` | body `SetEnabledRequest` `enabled`; reply `UserPermissionItem`                                                                        |                                                                                                                |
|                                              |                                                                   | `GET /api/v1/admin/permissions/catalog`                   | `PermissionCatalogItem`: `nameAr`, `descriptionAr`, `group`, `isGrantable`, `isSensitive`                                             |                                                                                                                |

| Screen / route                          | Component(s)                                                        | Endpoint (METHOD path)                               | Fields shown (from the response)                                                                                                  | States                                                                                               |
| --------------------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Role permissions · `/admin/permissions` | `permissions-page.tsx`, `feature-switches.tsx`, `history-panel.tsx` | `GET /api/v1/admin/roles/{role}/permissions`         | `RolePermissionsResponse`: `role`, `permissions` (`key`, `enabled`, `blockedByFeature`)                                           | loading; error; 403 `roles_role_not_manageable` for any role but `Admin`; permission: `Roles.Manage` |
|                                         |                                                                     | `GET /api/v1/admin/roles/{role}/features`            | `RoleFeaturesResponse` `features` (`FeatureSwitchItem`: `key`, `nameAr`, `state`, `blockedByDeveloperFlag`, `basic`, `sensitive`) |                                                                                                      |
|                                         |                                                                     | `GET /api/v1/admin/roles/{role}/permissions/history` | `RolePermissionChangeDto` rows                                                                                                    |                                                                                                      |

| Screen / route     | Component(s)  | Endpoint (METHOD path)                                  | Fields shown (from the response) | States           |
| ------------------ | ------------- | ------------------------------------------------------- | -------------------------------- | ---------------- |
| Custom roles (new) | no frame (Q2) | create, rename, delete role: no route, Open Question Q3 | —                                | only if Q1 = yes |

## Acceptance Criteria

- [x] One admin's permissions: each permission shows «من الدور» or «استثناء» and can be switched — evidence: "shows
      the account and, for each permission, whether it comes from the role or an override"
      (`user-permissions.test.tsx`).
- [x] `Roles.Manage` is never granted per user — evidence: "never lets Roles.Manage be switched on".
- [ ] Custom roles: screen and flow per AlAsmaPro V2-23 once planned.

## Blockers

- Custom roles: AlAsmaPro V2-23 not built and no frame.

## Open Questions

- Q1: Are custom roles still wanted now that per-admin overrides exist? -> Answer: unanswered (Ziad)
- Q2: If yes, which frame or screen holds them? -> Answer: unanswered (Ziad)
- Q3: If custom roles stay, the contract to create, list and delete a role (AlAsmaPro V2-23 has only the fixed roles and
  their permission routes). -> Answer: unanswered (Ziad)

## Notes

- Per-admin permissions delivered in V1 (V1 Closing Plan BE-1 2026-12-11, FE-2 in
  [T018](../v1/closing/phase-3-team-and-publisher-staff/T018-admin-permissions-and-request-review.md)). Code at c225f6b:
  `src/app/(admin)/admin/team/[id]/page.tsx` → `src/modules/admin-permissions/components/user-permissions-page.tsx`;
  `permissions-api.ts` calls `GET/PATCH /api/v1/admin/users/{id}/permissions…`; tests in
  `src/modules/admin-permissions/components/user-permissions.test.tsx`.
- BRD B14 records the rule: الفعّالة = الدور + المنح − السحب، وRoles.Manage عمره ما يتمنح.

## Bugs

None recorded.
