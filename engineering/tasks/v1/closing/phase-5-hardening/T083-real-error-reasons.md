# T083 · السبب الحقيقي للخطأ بدل الجملة العامة

Status: Done
Depends on: T082

## Required

### What

1. The confirm dialog dropped the reason of the API and always showed one general sentence.
2. Admin forms: a failed check was silent when the field was off screen, and field errors of the API appeared in English.
3. Bundle and coupon forms called every 409 "name taken".
4. Admin order page: a failed shipment edit or first note showed nothing.
5. The "book is back" email link opened the cart without saying why the book was not added.
6. Many API codes had no Arabic text.

### Acceptance Criteria

- No failed action is silent, and no English text of the API reaches the screen.

## Implemented

- `ConfirmDialog` maps an `ApiError` itself; the callers rethrow the error as it is.
- `useAdminForm`: banner for every refusal, focus on the first wrong field, Arabic text in place of an English one.
- `ShipmentForm`, `OrderNotes`, `useAddFromLink`: the reason next to the action.
- Arabic texts for the missing codes in `ar.json` (`apiErrors.codes` and `apiErrors.adminCodes`).

## Deviations

- For a field error the form shows «القيمة دي مش مقبولة» and not the rule that failed: the API explains it in English only.

## Bugs

None recorded.
