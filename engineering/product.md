# Product - Al-Asma Pro web V1

Source of truth: the Notion Frontend pages. Open them for detail.

- Overview & Decisions: https://app.notion.com/p/3fdd82e86428813e967cf1b8bb2e4103
- Routes & Pages Map: https://app.notion.com/p/3fdd82e864288167b4f6dcfe30e40c5d
- Roadmap: https://app.notion.com/p/40cd82e8642881e2a6f2d2758d2f61d3
- V1 closing plan: https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f
- Backend PRD: https://app.notion.com/p/3f3d82e8642880de9b03d2ae3f2fce70

## What it is

One Next.js app for an Arabic publishing house, RTL first:

| Area          | Route group     | Who                                                                     |
| ------------- | --------------- | ----------------------------------------------------------------------- |
| Storefront    | `(site)`        | Visitors: catalog, search, book, author, category, offers, static pages |
| Sign-in       | `(auth)`        | Login, register, password recovery, email confirmation                  |
| Customer area | `(account)`     | Cart, checkout, orders, addresses, wishlist, profile                    |
| Dashboard     | `(admin)/admin` | Admins by permission, SuperAdmin, publisher staff                       |
| Dev pages     | `(dev)`         | Development only, 404 in production                                     |

## Rules that shape the product

- The UI never computes prices, discounts, shipping or totals: it shows what the API returns.
- Anything in the design that V1 does not support is shown dimmed with "قريباً" through `features.ts` (`soon`).
- The design frames in `design/` are the final design (see [design-system/README.md](design-system/README.md)).

## Where V1 stands

Weeks F1 and F2 are done. Week F3 is in progress (real-API smoke and deploy wait on the owner). Closing work is in
[tasks/v1/closing/](tasks/v1/closing/README.md).
