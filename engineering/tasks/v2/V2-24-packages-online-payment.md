# V2-24 · دفع إلكتروني للباقات (FR-PKG-08)

Status: To Do Depends on: AlAsmaPro V2-24
Pair: AlAsmaPro V2-24

## What

From Notion "Version 2" (ميزات منتجية مؤجّلة): دفع إلكتروني للباقات (FR-PKG-08). Frontend side: paying for a
publishing package online from `/publish`.

## Why

Deferred with the other online payment work (V1 Closing Plan §5: «الدفع الإلكتروني (Visa/Fawry) والباقات أونلاين»).

- Main spec (client document, نقاط يجب ألا تُفترض تلقائيًا): «لا يُفترض أن الدفع الإلكتروني للباقات أو توقيع العقود
  إلكترونيًا جزء من الإصدار الأول إلا بعد الاتفاق عليه صراحةً.»
- Main spec (V2 page): «دفع إلكتروني للباقات (FR-PKG-08).»

## How

Not planned yet.

From code (c225f6b):

- `/publish` = `src/modules/publishing/components/publish-view.tsx` (packages from `GET /packages`, `package-card.tsx`,
  `package-cta.tsx`) and `request-form.tsx` (manuscript request, `POST /package-requests` multipart through
  `publishing-api.ts`). There is no payment step.
- Frame `design/Packages.dc.html`.

### Screens and API

| Screen / route        | Component(s)                                                                               | Endpoint (METHOD path) | Fields shown (from the response)                                                                                                                                                                      | States                                                      |
| --------------------- | ------------------------------------------------------------------------------------------ | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Packages · `/publish` | `publish-view.tsx`, `package-card.tsx`, `package-cta.tsx`, frame `design/Packages.dc.html` | `GET /api/v1/packages` | `PackageGroupDto`: `section` (`name`, `durationMonths`), `packages` (`PackageDto`: `title`, `price`, `priceNote`, `durationText`, `features`, `conditions`, `steps`, `authorBox`, `badge`, `ctaText`) | loading; empty; error; soon: none (`publish-packages` live) |

| Screen / route                              | Component(s)       | Endpoint (METHOD path)                      | Fields shown (from the response)                                                     | States                                                  |
| ------------------------------------------- | ------------------ | ------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| Manuscript request and payment · `/publish` | `request-form.tsx` | `POST /api/v1/package-requests`             | body `PackageRequestForm`; reply `MyPackageRequestDto` (`status`, `package` `price`) | submitting; success; payment pending/failed (Q3); error |
|                                             |                    | package payment: no route, Open Question Q3 | —                                                                                    |                                                         |

## Acceptance Criteria

- [ ] The package payment follows AlAsmaPro V2-24 and computes no amount in the UI.

## Blockers

- AlAsmaPro V2-24 not built.

## Open Questions

- Q1: Is a package paid before or after the owner accepts the manuscript request? -> Answer: unanswered (Ziad)
- Q2: Does it reuse the provider of V2-19? -> Answer: unanswered (Ziad)
- Q3: The payment contract for a package (start payment, return page, status on `MyPackageRequestDto`)? AlAsmaPro V2-24
  waits on V2-19 and names no route. -> Answer: unanswered (Ziad)

## Bugs

None recorded.
