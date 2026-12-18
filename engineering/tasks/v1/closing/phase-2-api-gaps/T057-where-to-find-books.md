# T057 · أين تجد كتبنا (نقاط البيع)

Status: Blocked Depends on: AlAsmaPro endpoints (below)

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

## Bugs

None recorded.
