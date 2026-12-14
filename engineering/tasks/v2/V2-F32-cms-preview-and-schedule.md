# V2-F32 · معاينة وجدولة نشر صفحات المحتوى

Status: To Do Depends on: —

## What

Preview a page edit before publishing and schedule when it goes live.

## Why

- Main spec (client document, إدارة محتوى صفحات الموقع (CMS)): «اعتماد نظام متكامل لإدارة المحتوى من لوحة الإدارة، يتيح
  تعديل صفحات الموقع والنصوص والصور والأقسام، مع معاينة التعديلات قبل نشرها وإمكانية جدولة النشر.»
- Main spec (V1 page, 🟠 مهم): «CMS مبسّط | أقسام الصفحة الرئيسية، البنرات بتواريخ بدء وانتهاء» (sections are
  [V2-27](V2-27-home-sections-management.md)).

## How

Not planned yet.

From code (5008625): `page-editor.tsx` saves straight to the live page with `PUT /api/v1/admin/pages/{key}`; no draft or
publish date.

### Screens and API

| Screen / route               | Component(s)                        | Endpoint (METHOD path)                                           | Fields shown (from the response)                                                                                   | States                                                                                                          |
| ---------------------------- | ----------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Page editor · `/admin/pages` | `pages-page.tsx`, `page-editor.tsx` | `GET /api/v1/admin/pages`                                        | `StaticPageListItemDto`: `key`, `title`, `updatedAt`                                                               | saving; error; preview (Q1); permission: `Pages.Manage` (the `Cms.StaticPages` flag hides only the public page) |
|                              |                                     | `GET /api/v1/admin/pages/{key}`, `PUT /api/v1/admin/pages/{key}` | `StaticPageDto` `title`, `body`, `updatedAt`; body `UpdatePageRequest` `title`, `body`; draft and publish date: Q2 |                                                                                                                 |

| Screen / route               | Component(s)                          | Endpoint (METHOD path)    | Fields shown (from the response)              | States |
| ---------------------------- | ------------------------------------- | ------------------------- | --------------------------------------------- | ------ |
| Public page · `/pages/[key]` | `src/app/(site)/pages/[key]/page.tsx` | `GET /api/v1/pages/{key}` | `StaticPagePublicDto`: `key`, `title`, `body` | 404    |

## Acceptance Criteria

- An edit can be previewed before it goes live and published at a set time.

## Blockers

- No AlAsmaPro V2 task covers it, so the contract is an Open Question.

## Open Questions

- Q1: Preview on the real page (a draft token) or inside the editor? -> Answer: unanswered (Ziad)
- Q2: The contract (draft body, publish date, preview read). -> Answer: unanswered (Ziad)

## Bugs

None recorded.
