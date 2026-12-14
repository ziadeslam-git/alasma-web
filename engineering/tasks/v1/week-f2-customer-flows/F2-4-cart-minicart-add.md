# F2-4 · السلة وMiniCart وزر الإضافة

Status: Done Depends on: F2-1, F2-2 Track: 🟠 B · السلة

## Required

**المنفّذ والحجم (Notion):** Codex (B2) · كبيرة

**الاسم القديم:** F2.4

**الهدف:** السلة بأسعار لحظية من الـ API وتحذيرات المخزون، من غير أي حساب محلي.

**بيعتمد على:** مهمتا 1 و2 · **بيأثر على:** BookCard وصفحة الكتاب والهيدر (أيقونة السلة) والـ checkout.

**بيكلم:** `/cart` و`/cart/items` و`/coupons/validate`.

**المدخلات:** `bookId` أو `bundleId` والكمية. **المخرجات:** `/cart` وMiniCart وAddToCartButton ومربع الكوبون.

**الأماكن والملفات:** `src/modules/cart` · `book-card.tsx` و`book-details-view.tsx` · `site-header/**` · `/dev/cart` · `e2e/cart-dev.spec.ts`.

**اللي هيتنفذ:**

1. `src/modules/cart` وصفحة `/cart`: أسطر السلة بأسعار الـ API وتحذيرات كل سطر (`unavailable` و`insufficient_stock` و`out_of_stock`)، وستيبر الكمية (حدود الـ schema)، وحذف سطر، وتفريغ السلة بتأكيد.
2. مربع الكوبون: `POST /coupons/validate` وعرض نتيجة الـ API وأكواد `coupon_*` (المبالغ النهائية من الـ preview في F2.5، فهنا بنعرض اللي `GET /cart` بيرجّعه بس).
3. رابط «إتمام الشراء» FeatureLink بمفتاح `checkout-flow` (Soon لحد F2.5).
4. `AddToCartButton` (client) في BookCard وصفحة الكتاب: الزائر يروح `/login?next=...`، ونجاح بـ toast ويحدّث الـ MiniCart، و409 `stock_insufficient` بيعرض `availableQuantity`، و422 `bundle_unavailable` و`cart_quantity_limit`، و403 `email_not_confirmed`. `POST /cart/items` ردّه 201 أو 200: الاتنين نجاح.
5. **MiniCart:** drawer من أيقونة السلة في الهيدر بالأسطر ورابط `/cart`، والعدّاد = عدد الأسطر المرجّعة (قرار 2).
6. مفتاح `cart-page` بقى live. الحزمة C هي الوحيدة اللي بتعدّل `book-card.tsx` و`book-details-view.tsx` واختباراتهم و`site-header/**` (لأيقونة السلة فقط).
7. `/dev/cart` (فاضية وعادية وتحذيرات وباقة وعناوين طويلة)، وe2e `cart-dev.spec.ts`.

**بوابة القبول:** لا حساب محلي لأي مبلغ، واختبار MSW لكل endpoint بنجاحه وأخطائه، وaxe.

**خارج المهمة:** الـ checkout.

**المراجع:** Week 3 مهام 12 و13 في الباك إند، وقرار 2.

## Implemented

- `/cart` بأسعار وتحذيرات من `GET /cart`، ستيبر كمية، حذف سطر، تفريغ بتأكيد.
- API: `GET/DELETE /cart` · `POST /cart/items` · `PUT/DELETE /cart/items/{itemId}` · `POST /coupons/validate`.
- `AddToCartButton`: الزائر لـ `/login?next=`، و409 `stock_insufficient` بـ `availableQuantity`.
- `MiniCart` (drawer) و`CartCountBadge` وحدث `notifyCartChanged`.
- مفتاح `cart-page` live.

## Where

- `src/modules/cart/api/cart-api.ts` — النداءات
- `src/modules/cart/components/cart-view.tsx` · `cart-page-client.tsx` · `mini-cart.tsx` · `add-to-cart-button.tsx` · `cart-count-badge.tsx` · `use-cart.ts`
- `src/app/(site)/cart/page.tsx` — الصفحة (`force-dynamic`)
- `src/modules/cart/api/cart-api.test.ts` · `components/add-to-cart-button.test.tsx` · `cart-view.test.tsx` · `mini-cart.test.tsx` · `use-cart.test.tsx` — الاختبارات
- `e2e/cart-dev.spec.ts` — e2e

## Acceptance

- [x] لا حساب محلي لأي مبلغ — evidence: `cart-view.test.tsx`
- [x] اختبار MSW لكل endpoint — evidence: `cart-api.test.ts`
- [x] axe — evidence: `e2e/cart-dev.spec.ts`

## Notes

- قرار 2 (العدّاد = عدد الأسطر) اتعكس في F2-10: `CartCountBadge` بيعرض مجموع الكميات (تعليق في الكود: الـ API ما بيبعتش حقل عدد).

**النتيجة (2026-11-03):** اتنفذت. الاختبارات: `cart-api.test.ts` (34) و`add-to-cart-button.test.tsx` (4) و`cart-view.test.tsx` (2). الباك إند بيجمّع الكمية لو الكتاب موجود (200) وبيرفض تجميع فوق 100 (`cart_quantity_limit`)، والـ Subtotal بيحتسب كل سطر عدا `unavailable`. **تعديلات على اختبارات قديمة (13 ملف)** لأن الزر بقى live وبيحتاج AuthProvider وToast: dev-routes وrelated-books وbooks/page وbook-card وbook-details-view وbook-grid وcatalog-view وhome-view وfeatures وmobile-nav وsite-header وbrowser-client وerror-message؛ اتعزل الزر فيها ولسه مفيش assertion اتشال. **خطأ اتكشف بعد التحقق:** اختبار `books/[slug]/page.test.tsx` فشل (`useAuth must be used inside <AuthProvider>`) لأن عزل الزر نُسي فيه؛ اتصلح بعزل الزر. الـ build: `○ /cart`.

**النتيجة (2026-11-03) ✅:** `cart-api.test.ts` (34) و`add-to-cart-button.test.tsx` (4) و`cart-view.test.tsx` (2). اتعدّل 13 ملف اختبار قديم لعزل الزر (من غير حذف assertion). خطأ بعد التحقق: `books/[slug]/page.test.tsx` فشل بسبب `useAuth` فاتعزل الزر. الـ build `○ /cart`.

## Bugs

None recorded.
