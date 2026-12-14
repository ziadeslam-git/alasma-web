# V2-04 · Idempotency لمسارات multipart (صور، مخطوطات، إيصال)

Status: To Do Depends on: AlAsmaPro V2-04
Pair: AlAsmaPro V2-04

## What

From Notion "Version 2" (دين تقني مؤجّل): Idempotency لمسارات multipart (رفع الصور والمخطوطات وإيصال الدفع).
Frontend side: the upload calls send the key the backend asks for.

## Why

Deferred technical debt. Today only order creation is protected against a repeated submit.

## How

Not planned yet: Notion gives no approach.

From code (c225f6b):

- `Idempotency-Key` is sent only by `src/modules/checkout/api/create-order.ts` (`POST /orders`), with the attempt
  record in `src/modules/checkout/provider/attempt-storage.ts` (D-IDEM, 30 minutes in `sessionStorage`).
- Manuscript: `src/modules/publishing/api/publishing-api.ts` `submitPackageRequest`: "The API does not support an
  Idempotency-Key here, so none is sent; the form blocks a second submit while one is running."
- Payment proof: `src/modules/orders/api/payment-proof-api.ts` (`getUploadApiClient()`,
  `POST /orders/{id}/payment-proof`).
- Admin images through `getAdminUploadApiClient()`: `admin-books/api/admin-book-ops-api.ts` (book images),
  `admin-taxonomy/api/authors-api.ts` (author photo), `admin-events/api/events-api.ts`,
  `admin-banners/api/banners-api.ts`, `admin-bundles/api/bundles-api.ts`.

## Acceptance Criteria

- [ ] Every upload route that AlAsmaPro V2-04 protects is called with the key, and a retry of the same attempt
      reuses it.

## Blockers

- AlAsmaPro V2-04 not built: the multipart routes take no `Idempotency-Key` in the synced `openapi.json`.

## Open Questions

- Q1: Which upload routes take the key? -> Answer: unanswered (Ziad)
- Q2: Where does the key of an upload attempt live: in memory, or in `sessionStorage` like D-IDEM (the only allowed
  `sessionStorage` file today)? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
