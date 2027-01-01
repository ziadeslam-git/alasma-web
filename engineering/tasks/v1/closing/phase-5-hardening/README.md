# Phase 5 · Hardening (تقوية المشروع بعد الإنجاز)

Status: In Progress · 11/13 Done (T073 installed by the owner, T079 is a plan only)

Source: the frontend audit of 2026-12-23 and the owner's go the same day. Order of the work list: T072 to T079.

| Task                                                | What                                                             | Status      |
| --------------------------------------------------- | ---------------------------------------------------------------- | ----------- |
| [T072](T072-auth-429-lock-and-refresh-timeout.md)   | Lock auth buttons on 429 with a countdown, refresh 30 s          | Done        |
| [T073](T073-dependency-advisories.md)               | sanitize-html upgrade and domutils override                      | In Progress |
| [T074](T074-csp-map-tiles.md)                       | CSP: OSM tiles in img-src, still Report-Only                     | Done        |
| [T075](T075-error-boundaries-and-correlation-id.md) | Admin and account error.tsx, customer correlation id             | Done        |
| [T076](T076-offline-bar.md)                         | Offline bar                                                      | Done        |
| [T077](T077-login-return-query-and-debounce.md)     | Keep the query string after login, one search debounce           | Done        |
| [T078](T078-download-timeout.md)                    | 60 s timeout for PDF and CSV downloads                           | Done        |
| [T079](T079-speed-measure-and-request-hook-plan.md) | Bundle numbers and the request-hook plan                         | Planned     |
| [T080](T080-neutral-register-reply.md)              | Neutral register reply (202)                                     | Done        |
| [T081](T081-checkout-cart-order-failures.md)        | Checkout, cart and customer orders: no dead button, real reasons | Done        |
| [T082](T082-admin-required-fields.md)               | Admin forms ask for everything the API requires                  | Done        |
| [T083](T083-real-error-reasons.md)                  | The real reason of a failure, in Arabic, everywhere              | Done        |
| [T084](T084-display-fixes.md)                       | Home background, medal under the ribbon, author cards            | Done        |
| [T086](T086-admin-orders-row-actions.md)            | أيقونات جدول الطلبات                                             | —           | Done |
| [T087](T087-add-admin-errors.md)                    | أسباب فشل إضافة أدمن                                             | —           | Done |
