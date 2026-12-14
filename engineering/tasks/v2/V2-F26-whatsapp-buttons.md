# V2-F26 · زر «اسأل عن الكتاب» وزر واتساب العائم

Status: To Do Depends on: —

## What

The «اسأل عن الكتاب» button on the book page and a floating WhatsApp button on every site page.

## Why

- Main spec (client document, زر «اسأل عن الكتاب» عبر واتساب): «تتضمن صفحة الكتاب زرًا بعنوان «اسأل عن الكتاب». عند
  الضغط عليه، يفتح واتساب الدار برسالة جاهزة تتضمن اسم الكتاب ورابط صفحة الكتاب».
- Main spec (client document, زر واتساب عائم في جميع صفحات الموقع): «يُضاف زر واتساب عائم يظهر في جميع صفحات الموقع،
  ليتمكن العميل من التواصل مباشرة مع دار الأسمى. يُضبط رقم واتساب الدار من إعدادات الموقع أو لوحة التحكم عند توافر
  الرقم.»
- Not on the V1 page; no frame draws either button.

## How

Not planned yet.

From code (5008625):

- The number exists: the owner sets `Store.ContactInfo` (`whatsapp`) on `/admin/settings` (`setting-rules.ts`), and
  `GET /api/v1/settings/public` returns it as `contactInfo.whatsapp`. No site module reads that endpoint yet.
- No flag in `features.ts`.

### Screens and API

| Screen / route                       | Component(s)                         | Endpoint (METHOD path)        | Fields shown (from the response)                              | States                                         |
| ------------------------------------ | ------------------------------------ | ----------------------------- | ------------------------------------------------------------- | ---------------------------------------------- |
| Ask about the book · `/books/[slug]` | `book-details-view.tsx` (new button) | `GET /api/v1/settings/public` | `PublicStoreSettings` `contactInfo` `whatsapp`                | hidden when `whatsapp` is empty; error: hidden |
|                                      |                                      | `GET /api/v1/books/{slug}`    | `BookDetailsDto` `title`, `slug` (message text and page link) |                                                |

| Screen / route                        | Component(s)                | Endpoint (METHOD path)        | Fields shown (from the response) | States                                                       |
| ------------------------------------- | --------------------------- | ----------------------------- | -------------------------------- | ------------------------------------------------------------ |
| Floating button · every `(site)` page | site layout (new component) | `GET /api/v1/settings/public` | `contactInfo` `whatsapp`         | hidden when empty; must not cover the mobile bottom bar (Q2) |

## Acceptance Criteria

- Both buttons open WhatsApp with the number from settings; the book button carries the title and page link.
- Neither shows when the owner left the number empty.

## Blockers

- None in the contract. No frame (Q1).

## Open Questions

- Q1: Which design for both buttons (no frame)? -> Answer: unanswered (Ziad)
- Q2: Where does the floating button sit on mobile next to the bottom bar? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
