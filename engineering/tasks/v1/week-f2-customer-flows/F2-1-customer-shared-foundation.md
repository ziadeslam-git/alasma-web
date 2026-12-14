# F2-1 · الأساس المشترك للعميل

Status: Done Depends on: — Track: 🔵 A · الأساس والحساب

## Required

**المنفّذ والحجم (Notion):** Codex (B2، استُكملت بعد وقف الحصة) · متوسطة

**الاسم القديم:** F2.0

**الهدف:** مكوّنات مشتركة لكل شاشات العميل قبل بناء الحزم.

**بيعتمد على:** F1.9 وF1.5 · **بيأثر على:** كل شاشات العميل (حماية الدخول، التواريخ، رسائل الأخطاء، إعادة المحاولة).

**بيكلم:** `browser-client.ts` (إعادة محاولة `transient_conflict` وrefresh عند 401).

**المدخلات:** قرارات 6 و15 وصفحة Week 3 بالباك إند. **المخرجات:** `RequireAuth` و`formatDate` و`formatDateTime` وخريطة أخطاء العميل و`routes.ts` ومفتاح `profile-edit`.

**الأماكن والملفات:** `src/modules/auth/require-auth.tsx` · `src/shared/lib/format/date.ts` · `browser-client.ts` · `routes.ts` · رسائل `ar.json`.

**اللي هيتنفذ:**

1. `RequireAuth` (client) في `src/modules/auth` (بيتصدّر من index): skeleton أثناء استعادة الجلسة، تحويل الزائر لـ `/login?next=<المسار>` (بنفس منطق الـ next الآمن)، وعرض الأبناء لو مسجّل. المكان: `require-auth.tsx` واختباره.
2. `formatDate` و`formatDateTime` في `src/shared/lib/format/date.ts`: `Intl.DateTimeFormat` بـ `Africa/Cairo` لقراءة الأجزاء بس، ثم بناء النص يدوياً (أرقام Latin، شهور عربية، ص/م)، وغير الصالح `—`. اختبارات بلحظات UTC ثابتة.
3. خريطة أخطاء العميل: `stock_insufficient` و`bundle_unavailable` و`cart_quantity_limit` و`cart_has_unavailable_items` و`order_not_found` و`order_not_editable` و`order_not_cancellable` و`order_zone_change_locked` و`order_concurrency_conflict` و`shipping_zone_unavailable` و`shipping_zone_not_found` و`addresses_*` و`email_not_confirmed` و`transient_conflict` و`coupon_*`، و`ApiError.availableQuantity`.
4. إعادة محاولة `transient_conflict` مرة واحدة في `browser-client.ts`: نفس الجسم والهيدرز، تأخير بحد أقصى 2 ثانية، مع الحفاظ على مسار refresh عند 401 (اختبار MSW للإعادة ثم 401).
5. `routes.ts` (مسارات الحساب والعناوين والطلبات والـ checkout)، ومفتاح `profile-edit`، وتسجيل صفحات الـ dev.

**بوابة القبول:** اختبارات الوحدة (RequireAuth 3، التواريخ 2، error-message، browser-client 14).

**خارج المهمة:** أي شاشة.

**المراجع:** قرارات 6 و15، صفحة Week 3 في الباك إند (409 `transient_conflict`).

## Implemented

- `RequireAuth` (client): skeleton أثناء استعادة الجلسة، والزائر يتحوّل لـ `/login?next=<المسار>`.
- تنسيق التواريخ بتوقيت `Africa/Cairo`: `formatDate` و`formatDateTime` و`formatDayMonth` و`formatWeekdayDate` و`formatTime`.
- `browser-client`: 409 `transient_conflict` بيتعاد مرة واحدة بتأخير `Math.min(Retry-After, 2)` ثانية، ومسار refresh عند 401 محفوظ.
- رسائل الأخطاء بالـ `code` (`getApiErrorMessage`)، و`ApiError.availableQuantity` من جسم `stock_insufficient`.
- `routes.ts`: مسارات الحساب والعناوين والطلبات والـ checkout (`orderRoute` و`checkoutSuccessRoute`).

## Where

- `src/modules/auth/components/require-auth.tsx` — `RequireAuth`
- `src/shared/lib/format/date.ts` — دوال التاريخ
- `src/shared/lib/api/browser-client.ts` — إعادة محاولة `transient_conflict` وrefresh
- `src/shared/lib/api/error-message.ts` · `parse-error.ts` · `api-error.ts` — خريطة الأخطاء و`availableQuantity`
- `src/shared/config/routes.ts` — المسارات
- `src/modules/auth/components/require-auth.test.tsx` · `src/shared/lib/format/date.test.ts` · `src/shared/lib/api/browser-client.test.ts` · `browser-client-refresh.test.ts` · `error-message.test.ts` — الاختبارات

## Acceptance

- [x] اختبارات RequireAuth — evidence: `require-auth.test.tsx`
- [x] اختبارات التواريخ — evidence: `date.test.ts`
- [x] error-message — evidence: `error-message.test.ts`
- [x] browser-client (إعادة `transient_conflict` ثم 401) — evidence: `browser-client.test.ts`, `browser-client-refresh.test.ts`

## Notes

مفتاح `profile-edit` اتعمل هنا soon واتقلب live في F2-88.

**النتيجة (2026-11-03):** اتنفذت ضمن B2. الـ run الأول وقف في النص بسبب حصة Codex، وبعد الاستئناف (RESUME NOTICE) اتكمّلت. جرد وقت الاستئناف: كل بنود Phase 0 كانت PARTIAL (الكود موجود والتكامل ناقص: رسائل مشتركة وroutes ومفتاح الميزة)، وأخطاء `typecheck` وقتها كلها تعريفات مشتركة ناقصة (`messages.account` و`messages.addresses` و`messages.cart` و`routes.checkout`...)، و9 أخطاء `lint` (تسمية boolean، و`setState` متزامن في effect) واتصلحوا.

**النتيجة (2026-11-03) ✅:** اتنفذت ضمن B2. الـ run الأول وقف بسبب حصة Codex، وبعد الاستئناف اتكمّلت بجرد DONE/PARTIAL/NOT STARTED. اتصلحوا 9 أخطاء lint وتعريفات مشتركة ناقصة.

## Bugs

None recorded.
