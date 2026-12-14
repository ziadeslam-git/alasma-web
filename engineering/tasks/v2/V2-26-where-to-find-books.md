# V2-26 · أين تجد كتبنا (نقاط البيع، FR-CMS-03)

Status: To Do Depends on: AlAsmaPro V2-26
Pair: AlAsmaPro V2-26

## What

Backend item: «أين تجد الكتب» (نقاط البيع، FR-CMS-03), deferred in Week 5 (قرار Ziad، 2026-11-06). Frontend side: the
public «أين تجد كتبنا؟» page (`design/Where.dc.html`) with its menu entry (flag `where-to-find`), and the admin screen
that manages it (`design/AdmStores.dc.html`, sheet entry `whereToFind`).

## Why

- Open Questions §3: «نقاط البيع (للعميل والأدمن)» has no endpoint.
- Week F3: «بره الأسبوع (مفيش API → Soon أو V2): … الفروع `/admin/stores`».
- V1 Closing Plan, ملاحظات Ziad 2026-12-13: «⏸ محتاج باك: … أين تجد الكتب»; V1 closing
  [T038](../v1/closing/T038-admin-screens-waiting-on-backend.md) lists the same screen.

## How

Not planned yet.

From code (c225f6b):

- `src/shared/layout/site-header/site-header.tsx`: mobile menu entry under
  `FeatureGate badge="inline" feature="where-to-find"`; no route.
- `src/modules/admin-shell/nav/nav-config.ts`: `{ key: 'whereToFind', page: 'pages', soon: true }`.
- Frames: Where «نقاط البيع المعتمدة. تُدار من لوحة التحكم»; AdmStores «لوحة التحكم: أين تجد الكتب».

## Acceptance Criteria

- [ ] Both screens match their frames at 390 and 1280; the public page reads only what the admin saved.
- [ ] `where-to-find` turns `live` only after AlAsmaPro V2-26 is Done and the real-API e2e passed on Ziad's machine.

## Blockers

- AlAsmaPro V2-26 not built: no endpoint in the synced `openapi.json`.

## Open Questions

- Q1: What does a point of sale show (the fields of AlAsmaPro V2-26 Q1)? -> Answer: unanswered (Ziad)
- Q2: Is this part of [V2-25](V2-25-languages-and-branches.md) (multi-branch)? -> Answer: unanswered (Ziad)
- Q3: T038 lists the same screen; does V1 closing or V2 own it? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
