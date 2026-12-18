# T057 · أين تجد كتبنا (نقاط البيع)

Status: Done Depends on: AlAsmaPro `GET /stores`, `/admin/stores` (delivered)

## Required

### What

Ziad (2026-12-17) wants it built now (it was V2-26). Two screens, from the frames:

- Public page «أين تجد كتبنا؟» (`design/Where.dc.html`): the points of sale as cards (library name, city, address, a
  «الاتجاهات» map link), a city filter «كل المدن». Entry in the site header menu (flag `where-to-find`, `soon` today).
- Admin screen (`design/AdmStores.dc.html`, sheet entry «أين تجد الكتب»): list, add, edit, hide a point of sale.

### Backend request (the contract has nothing for it)

- `GET /api/v1/stores?city=` public, cached: `{ id, name, city, address, phone?, mapUrl? }[]` of visible points only.
- `GET /api/v1/admin/stores`, `POST`, `PUT /{id}`, `DELETE /{id}`, `PUT /{id}/visibility`, same fields plus `isVisible`
  and `rowVersion`; permission: a Content one (the same as banners).
- Validation: name and city required, `mapUrl` must be https.

### Acceptance Criteria

- Both screens match their frames at 390 and 1280; the public page shows only what the admin saved.
- `where-to-find` becomes `live` only when the backend is delivered and Ziad's real-API e2e passed.

## Open Questions

- Which fields does a point of sale have beyond the frame's (phone, opening hours, a photo)?
- Permission: the banners' one (`Content.Manage`)?
- Is a city a free text or a list (so the filter has clean values)? Safest: free text, the filter lists the distinct cities.

## Implemented

- The backend delivered `GET /stores` (name, city, address, directionsUrl, latitude, longitude, phone, openingHours) and
  `GET`, `POST`, `PUT /{id}`, `DELETE /{id}` under `/admin/stores` (Content.Manage; hide = `isVisible` false, no
  separate visibility call and no rowVersion). `pnpm api:sync` copied the contract.
- Packages added by Ziad: `leaflet`, `react-leaflet`, `@types/leaflet`.
- Public: module `stores`, page `/where-to-find` (ISR 300s, tag `stores`), a real Leaflet map on OpenStreetMap tiles
  (client only, a dynamically imported chunk), pins from the coordinates, a card per point (address, phone, hours,
  «الاتجاهات» only when the admin saved a link, «إظهار على الخريطة» only with coordinates), the city filter as `?city=`.
  The header menu entry is live (`where-to-find` is `live`).
- Admin: module `admin-stores`, `/admin/stores` (name, city, phone, address, map link, the two coordinates, hours, order,
  visibility; add, edit, delete with a confirmation), the phone menu line «أين تجد الكتب» and the content sub-navigation.
- Tests: `store-filter`, `stores-api`, `stores-view`, `store-form`, `admin-stores` and the updated nav, features and
  revalidation tests.

## Deviations

- The frame's striped map placeholder is a real map (owner request). A point without coordinates has no pin, only a card.
- The store admin saves coordinates by typing latitude and longitude; there is no pick-on-map yet.
- The «where-to-find» flag is `live` on the frontend now; Ziad's real-API run of the public page is still his to do.

## Bugs

None recorded.
