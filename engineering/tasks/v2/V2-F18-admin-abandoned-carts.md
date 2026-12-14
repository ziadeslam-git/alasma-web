# V2-F18 · السلات المتروكة في الداشبورد

Status: To Do Depends on: —

## What

The admin abandoned-carts screen of `design/AdmCarts.dc.html` (sheet entry `abandonedCarts`).

## Why

- Week F3: «بره الأسبوع (مفيش API → Soon أو V2): سلات العملاء `/admin/carts`».
- V1 Closing Plan, ملاحظات Ziad 2026-12-13: «⏸ محتاج باك: … السلات المتروكة»; V1 closing
  [T038](../v1/closing/phase-3-team-and-publisher-staff/T038-admin-screens-waiting-on-backend.md) lists it.
- Main spec (client document, استعادة سلات التسوق المتروكة): «إضافة نظام لحفظ سلات التسوق التي لم يُكمل العملاء شراءها،
  وإرسال تذكيرات عبر البريد الإلكتروني والرسائل النصية القصيرة (SMS) لمساعدتهم على استكمال الطلب».

## How

Not planned yet.

From code (c225f6b): `src/modules/admin-shell/nav/nav-config.ts` has `{ key: 'abandonedCarts', page: 'orders', soon:
true }`; a comment there says customer carts have no endpoint. No route under `admin/`.

### Screens and API

| Screen / route                                          | Component(s)                                    | Endpoint (METHOD path)                                                                  | Fields shown (from the response)                                                                                                    | States                                                             |
| ------------------------------------------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Abandoned carts · `/admin` sheet entry `abandonedCarts` | new admin page, frame `design/AdmCarts.dc.html` | list and counts, send reminder: no route, Q3 (AlAsmaPro V2-17 has no admin carts route) | frame fields: سلات متروكة (count), قيمتها, أُرسل لها تذكير, استعيدت; rows: العميل، القيمة، آخر نشاط، التذكير; action «أرسل تذكيرًا» | loading; empty; error; soon: nav item `soon: true`; permission: Q2 |

## Acceptance Criteria

- [ ] The screen matches `design/AdmCarts.dc.html` at 390 and 1280, behind its permission.

## Blockers

- No `/admin/carts` endpoint in the synced contract.

## Open Questions

- Q1: Which backend item adds the list? The backend V2-17 file says the reminder job exists (off while
  `Cart.ReminderHours` is 0) and no admin route lists carts; see [V2-17](V2-17-notify-me-and-cart-reminder.md). ->
  Answer: unanswered (Ziad)
- Q2: Which permission guards it? -> Answer: unanswered (Ziad)
- Q3: The contract (list with filters, the four counts, manual reminder). No AlAsmaPro V2 task names one. -> Answer:
  unanswered (Ziad)

## Bugs

None recorded.
