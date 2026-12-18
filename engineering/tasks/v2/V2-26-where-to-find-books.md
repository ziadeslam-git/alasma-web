# V2-26 · أين تجد كتبنا (نقاط البيع، FR-CMS-03)

Status: Done (built as T057) Depends on: AlAsmaPro V2-26
Pair: AlAsmaPro V2-26

> 2026-12-17: Ziad asked to build it now; planned as [T057](../v1/closing/phase-2-api-gaps/T057-where-to-find-books.md) (delivered 2026-12-18).

## What

Backend item: «أين تجد الكتب» (نقاط البيع، FR-CMS-03), deferred in Week 5 (قرار Ziad، 2026-11-06). Frontend side: the
public «أين تجد كتبنا؟» page (`design/Where.dc.html`) with its menu entry (flag `where-to-find`), and the admin screen
that manages it (`design/AdmStores.dc.html`, sheet entry `whereToFind`).

## Why

- Open Questions §3: «نقاط البيع (للعميل والأدمن)» has no endpoint.
- Week F3: «بره الأسبوع (مفيش API → Soon أو V2): … الفروع `/admin/stores`».
- V1 Closing Plan, ملاحظات Ziad 2026-12-13: «⏸ محتاج باك: … أين تجد الكتب»; V1 closing
  T038 (moved to V2) lists the same screen.
- Main spec (V1 page, 🟡 متوسط): ««أين تجد الكتب» | قائمة نقاط بيع ثابتة تُدار من الداشبورد».

## How

Not planned yet.

From code (c225f6b):

- `src/shared/layout/site-header/site-header.tsx`: mobile menu entry under
  `FeatureGate badge="inline" feature="where-to-find"`; no route.
- `src/modules/admin-shell/nav/nav-config.ts`: `{ key: 'whereToFind', page: 'pages', soon: true }`.
- Frames: Where «نقاط البيع المعتمدة. تُدار من لوحة التحكم»; AdmStores «لوحة التحكم: أين تجد الكتب».

### Screens and API

| Screen / route                                         | Component(s)                                                                                               | Endpoint (METHOD path)                          | Fields shown (from the response)                                                    | States                                                                         |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Where to find our books · new public route (name = Q4) | new page, frame `design/Where.dc.html`; entry in `site-header.tsx` (`FeatureGate feature="where-to-find"`) | list points of sale: no route, Open Question Q4 | frame fields: library name, city (filter «كل المدن»), address, «الاتجاهات» map link | loading; empty; error; soon: `where-to-find` (inline badge in the header menu) |

| Screen / route                                            | Component(s)                                     | Endpoint (METHOD path)                               | Fields shown (from the response)                                           | States                                                                                              |
| --------------------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Admin points of sale · `/admin` sheet entry `whereToFind` | new admin page, frame `design/AdmStores.dc.html` | list, create, edit, hide: no route, Open Question Q4 | frame fields: الاسم، المدينة، العنوان، الهاتف، رابط الخريطة، الحالة (ظاهر) | loading; empty; error; soon: nav item `soon: true`; permission: Q4 (`Content.Manage` like banners?) |

## Acceptance Criteria

- [ ] Both screens match their frames at 390 and 1280; the public page reads only what the admin saved.
- [ ] `where-to-find` turns `live` only after AlAsmaPro V2-26 is Done and the real-API e2e passed on Ziad's machine.

## Blockers

- AlAsmaPro V2-26 not built: no endpoint in the synced `openapi.json`.

## Open Questions

- Q1: What does a point of sale show (the fields of AlAsmaPro V2-26 Q1)? -> Answer: V2 (AlAsmaPro decision 011, 2026-12-14)
- Q2: Is this part of [V2-25](V2-25-languages-and-branches.md) (multi-branch)? -> Answer: V2 (AlAsmaPro decision 011, 2026-12-14)
- Q3: T038 lists the same screen; does V1 closing or V2 own it? -> Answer: V2 (AlAsmaPro decision 011, 2026-12-14)
- Q4: The contract (public list, admin CRUD, permission). AlAsmaPro V2-26 has no route; its Q1 lists the candidate
  fields. -> Answer: V2 (AlAsmaPro decision 011, 2026-12-14)

## Bugs

None recorded.
