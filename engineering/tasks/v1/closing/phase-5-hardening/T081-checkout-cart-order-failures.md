# T081 · الدفع والسلة وطلبات العميل: مفيش زرار ميت ولا سبب مخفي

Status: Done Depends on: none

## Required

### What

Owner report of 2026-12-28 (V1 screens that do not do their job) and the audit that followed. Customer side:

1. Checkout: a refused coupon removed the order summary and left the confirm button disabled.
2. Checkout: the confirm button was disabled without a reason; a failed summary or session check had no retry.
3. Cart: the coupon result stayed on screen after the cart changed, and was not carried to checkout.
4. Orders: a failed cancel wrote its reason behind the open dialog; an edit with no change did nothing; a refused field
   gave one generic sentence.
5. Addresses: every field had the same error; digits typed on an Arabic keyboard were refused as a phone.
6. Login and register refused an email with a space after it.

### Acceptance Criteria

- After a refused coupon the previous summary is back, the reason is beside the field and the order can be confirmed.
- A disabled confirm button names what is missing; a failed summary, cart or session check has a retry button.
- The API is asked for the coupon again after every cart change; the code goes to checkout as `?coupon=`.
- The reason of a failed cancel is inside the dialog.

## Implemented

- `checkout`: `retryPreview` / `previewAttempt` in the provider, `CouponBox`, `OrderSummary`, `PlaceOrderButton`,
  `CheckoutPage`. The only payment method available is selected by itself.
- `cart`: `CartView` keeps the coupon result together with the cart it was calculated for. `checkoutRoute(code)`.
- `orders`: `OrderDetails`, `OrderEditDialog`, `order-edit-fields.ts` (the limits of the API).
- `shared/lib/format/phone.ts`: `toLatinDigits`, `isEgyptianMobile`, used by the address, order, register, profile, receipt
  and publishing forms.
- Arabic texts for `addresses_zone_unavailable`, `addresses_limit_reached`, `addresses_busy`.

## Deviations

- The coupon travels in the query string, not in storage: storage is allowed only for the checkout attempt.

## Bugs

None recorded.
