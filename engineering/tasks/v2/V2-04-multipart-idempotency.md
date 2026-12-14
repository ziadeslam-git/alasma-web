# V2-04 · Idempotency لمسارات multipart (صور، مخطوطات، إيصال)

Status: To Do Depends on: AlAsmaPro V2-04
Pair: AlAsmaPro V2-04

## What

From Notion "Version 2" (دين تقني مؤجّل): Idempotency لمسارات multipart (رفع الصور والمخطوطات وإيصال الدفع).
Frontend side: the upload calls send the key the backend asks for.

## Why

Deferred technical debt. Today only order creation is protected against a repeated submit.

- Main spec (V2 page, دين تقني مؤجّل): «Idempotency لمسارات multipart (رفع الصور والمخطوطات وإيصال الدفع).»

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

### Screens and API

| Screen / route                                                           | Component(s)                                                               | Endpoint (METHOD path)                                                                                             | Fields shown (from the response)                                                                                                                                                   | States                                                                                                                                |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Payment proof · `/account/orders/[id]` and `/checkout/success/[orderId]` | `payment-proof-section.tsx`, `payment-proof-form.tsx`, `order-success.tsx` | `POST /api/v1/orders/{id}/payment-proof` + header `Idempotency-Key` (planned · AlAsmaPro V2-04; which routes = Q1) | body `PaymentProofForm`: `screenshot`, `transactionReference`, `senderPhone`; reply `OrderDetailsDto`: `status`, `payments` (`status`, `amount`, `submittedAt`, `rejectionReason`) | uploading (progress); error: 400/413 shown on the form; a retry of the same attempt reuses the key; soon: none (`payment-proof` live) |

| Screen / route                  | Component(s)       | Endpoint (METHOD path)                                                          | Fields shown (from the response)                                                                                                                                          | States                                                                                     |
| ------------------------------- | ------------------ | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Manuscript request · `/publish` | `request-form.tsx` | `POST /api/v1/package-requests` + `Idempotency-Key` (planned · AlAsmaPro V2-04) | body `PackageRequestForm`: `packageId`, `authorName`, `phone`, `workTitle`, `manuscriptTypeId`, `synopsis`, `notes`, `file`; reply `MyPackageRequestDto` (`id`, `status`) | submitting (second submit blocked); success; error; soon: none (`manuscript-request` live) |

| Screen / route                                                                                                                          | Component(s)                                                                                                                                                                                     | Endpoint (METHOD path)                                                                         | Fields shown (from the response)                                                                           | States                                                                                                                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Admin uploads · `/admin/books/[id]`, `/admin/authors/[id]`, `/admin/events`, `/admin/banners`, `/admin/bundles`, `/admin/book-requests` | `admin-book-form-api.ts`, `admin-book-ops-api.ts`, `book-request-submit-api.ts`, `authors-api.ts`, `events-api.ts`, `banners-api.ts`, `bundles-api.ts` (all through `getAdminUploadApiClient()`) | `POST /api/v1/admin/books/{id}/images`                                                         | reply `BookAdminImageDto`: `imageUrl`, `altText`, `isPrimary`, `displayOrder`                              | uploading (progress and timeout, closing T033); error; permission: `Books.Edit`, `Authors.Manage`, `Content.Manage`, `Bundles.Manage`, `BookRequests.Submit`; key: planned · AlAsmaPro V2-04 |
|                                                                                                                                         |                                                                                                                                                                                                  | `POST /api/v1/admin/authors/{id}/photo`                                                        | reply `AuthorAdminDetailsDto` `photoUrl`                                                                   |                                                                                                                                                                                              |
|                                                                                                                                         |                                                                                                                                                                                                  | `POST /api/v1/admin/events`, `PUT /api/v1/admin/events/{id}`                                   | reply `EventAdminDetailsDto` `imageUrl`                                                                    |                                                                                                                                                                                              |
|                                                                                                                                         |                                                                                                                                                                                                  | `POST /api/v1/admin/banners`, `PUT /api/v1/admin/banners/{id}`                                 | reply `BannerAdminDto` `imageUrl`                                                                          |                                                                                                                                                                                              |
|                                                                                                                                         |                                                                                                                                                                                                  | `POST /api/v1/admin/bundles`, `PUT /api/v1/admin/bundles/{id}`                                 | reply `BundleAdminDetailsDto` `imageUrl`                                                                   |                                                                                                                                                                                              |
|                                                                                                                                         |                                                                                                                                                                                                  | `POST /api/v1/admin/books`, `PUT /api/v1/admin/books/{id}`, `POST /api/v1/admin/book-requests` | multipart book forms (`CreateBookForm`, `UpdateBookForm`): reply `BookAdminDetailsDto` or `BookRequestDto` |                                                                                                                                                                                              |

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
