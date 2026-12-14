# Week F2 · Customer Flows (رحلة العميل: سلة وطلب وحساب)

Status: Done · 26/29 Done

## Goal

**هدف الأسبوع 2: رحلة العميل كاملة.** حساب وعناوين، سلة، checkout وإنشاء الطلب، طلباتي (تعديل وإلغاء)، رفع إيصال التحويل والإيصال والفاتورة المطبوعين، المفضلة والتقييمات، محتوى الرئيسية، النشر والمخطوطات، والعروض. كل رقم على الشاشة من الـ API، وأي حاجة مش متسلّمة تفضل «قريباً».

**شرط الخروج:** رحلة الشراء تشتغل على الـ API المعزول (Ziad هو اللي بيشغّلها). لوحة الأدمن = Week F3 وبتستنى قفل الأسبوع ده وموافقة Ziad.

**الحالة:** الأسبوع اتقفل 2026-11-22. الباك إند V1 كان مقفول بالكامل (الأسابيع 1 لـ 5)، فكل API هنا متسلّم. 25 من 28 بطاقة ✅ و3 🟡 (7 و8 و9: متنفذة وناقصها تحقق الـ API الحقيقي، فهي هنا In Progress والتشغيل في [F3-36](../week-f3-admin-launch/F3-36-real-api-smoke.md)). موجة الريستايل (F2-H) اتنفذت لحد 2026-11-27. آخر تشغيل محلي مسجّل (2026-11-27): 1447 اختبار وحدة / 196 ملف، و445 e2e نجحوا (422 متخطّى للـ real-API، 0 فشل).

## How this week ran

**Numbering:** كل بطاقة «أسبوع 2 · مهمة N» والـ ID هنا `F2-N`. موجة الريستايل ملهاش رقم في Notion، فهي `F2-H`. المهام اللي اتنقلت من خطة الأسبوع الأولى (مش بتتعدّ): 13 (تعديل البروفايل) ← 88 · 14 (المفضلة) ← 91 · 15 (رفع الإيصال) ← 89 · 16 (الفاتورة) ← 90 · 17 (التقييمات) ← 92 · 18 (العروض) ← 95 · 19 (النشر) ← 94 · 20 («أبلغني عند التوفر») ← V2 بقرار الباك إند 2026-11-06. أصل كروت الجولة الأولى (1 لـ 12 و86 و89 لـ 95) اتدمج في `## Required` بتاع كل مهمة.

**Waves:**

| Wave                                    | Tasks                        | Codex / Antigravity (قديماً) | Claude Code | الحالة                                 |
| --------------------------------------- | ---------------------------- | ---------------------------- | ----------- | -------------------------------------- |
| 🔵 A · الأساس والحساب                   | 1 · 2 · 3 · 88               | 3                            | 1           | 4 من 4 ✅                              |
| 🟠 B · السلة                            | 4 · 63 · 96                  | 1                            | 2           | 3 من 3 ✅                              |
| 🟣 C · الطلبات والدفع والفاتورة         | 5 · 6 · 89 · 90              | 2                            | 2           | 4 من 4 ✅                              |
| 🔴 D · Checkout وإنشاء الطلب            | 7 · 8 · 9                    | 3                            | 0           | 3 🟡 (ناقص الـ API الحقيقي)            |
| 🩷 E · ميزات العميل                     | 91 · 92 · 93 · 94 · 95       | 0                            | 5           | 5 من 5 ✅                              |
| 🟤 F · الجودة والأمان والاختبار الحقيقي | 10 · 11 · 12 · 12b · 86 · 87 | 3                            | 3           | 6 من 6 ✅ (11 مكتوبة ولسه ما اتشغّلتش) |
| ⬜ G · متابعات ومهام جديدة              | 97 · 98 · 99                 | 0                            | 3           | 3 من 3 ✅                              |
| 🎨 H · الريستايل                        | موجة واحدة                   | 0                            | موجة        | ✅ وفجوات API مفتوحة                   |

**Order:** كل المهام لحد 98 اتنفذت قبل قفل 2026-11-22، وبعدها الريستايل لحد 2026-11-27. مهمة واحدة في المرة على نفس الشجرة، وcommit لكل مهمة يعمله Ziad بمسارات صريحة (`git --literal-pathspecs add` ثم `git diff --cached --name-only` بعدد متوقع). الـ commits المذكورة في Notion مش موجودة في الريبو ده (التاريخ مضغوط في 3 commits).

**Roles:** Codex كان بيكتب جزء من B2 ووقف في نصها (انتهاء الحصة) واتسحب من المشروع. Claude Code بينفّذ ويتحقق ويصوّر. Ziad بيعمل commit وpush، وبيشغّل الـ real-API وحده. الـ Coordinator بيكتب البرومت ويحدّث Notion، ويبعت للثريد نص البرومت النهائي لما Ziad يقول «نفّذ».

**Rules (ثابتة، مش بتتفاوض جوه المهام):**

- المعمارية: `app ← modules ← shared`، والمديول بيتستورد من `index.ts` بس. `cart` ممنوع يستورد `catalog`، و`checkout` بيستورد من `@/modules/orders` بس. TS strict وكل نداء typed من الـ OpenAPI و`pnpm api:check`. CSS Modules بالـ tokens بس (ممنوع hex و`rgb()` و`!important`)، breakpoints 760 و1000، لمس 44px. الملفات المشتركة (`ar.json` و`features.ts` و`routes.ts` و`src/mocks/handlers.ts`) بتتعدّل مرة واحدة في المهمة، و`ar.json` بأداة تعديل الملفات بس. مصدر الشكل فولدر `design/` (قراءة فقط).
- البيانات: صفحات العميل client بعميل المتصفح، `no-store` و`noindex`. فلاتر القوائم في الـ URL. ممنوع حساب أي سعر أو خصم أو شحن أو إجمالي في الواجهة. `id` الطلب يتفحص كـ GUID. قاعدة «قريباً» بـ `FeatureGate` و`FeatureLink` ومفتاح في `features.ts`، وMSW للاختبارات بس. مفيش سلة زائر (`/login?next=`). `dangerouslySetInnerHTML` في `cms-html.tsx` و`json-ld.tsx` بس.
- الأخطاء: أي 2xx نجاح. 401 refresh single-flight ثم خروج. 403 `email_not_confirmed` حالة «أكّد إيميلك». 404 من غير `code` على الفاتورة والإيصال = فلاج `Orders.InvoicePrint` مقفول. 409 `transient_conflict` إعادة واحدة. رسالة عربية لكل `code` تحت `apiErrors.codes`، و429 بـ `Retry-After`. التحديث المتفائل له تراجع.
- الأمان: مفيش أسرار في ملف أو لوج. الـ Bearer من عميل المتصفح بس. `sessionStorage` في `checkout/provider/attempt-storage.ts` بس، و`Idempotency-Key` في `checkout/api/create-order.ts` بس. المستندات المطبوعة بتتجاب بالـ Bearer وتتفتح بـ Blob URL. اختبارات `real-*` بـ `E2E_REAL_API=1 --workers=1` يشغّلها Ziad وحده على API معزول 5391 وقاعدة `AlAsmaPro_FrontendDev`، و5198 مرفوض دايماً.
- التشغيل: الـ gates `format:check` و`typecheck` و`lint` و`lint:css` و`test` و`api:check`، وبعدها `build` وe2e بدون API لو المهمة لمست routes. اختبار متخطّى ≠ نجاح، ومفيش «flaky» من غير baseline بـ `git archive`. لقطات 390 و1280 بتتقارن بفريم `design/` بحكم لكل صورة (قاعدة من 2026-11-22). بورتات: 3100 build، 3101 `next dev` (والـ specs الحقيقية)، 3105 لقطات. الثريد ما بيعملش git write.

**Decisions:**

| #   | القرار                                                                                                                                            | ليه                                  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| 1   | صفحات العميل client من غير ISR و`no-store`                                                                                                        | بيانات شخصية، والباك بيحط `no-store` |
| 2   | عدّاد MiniCart = عدد الأسطر                                                                                                                       | `CartDto` مفيهوش حقل عدد             |
| 3   | تعديل الطلب بيبعت المتغيّر بس، و`""` بيمسح                                                                                                        | الباك بيغيّر المبعوت بس              |
| 4   | تغيير المحافظة في `PendingPayment` بس                                                                                                             | `order_zone_change_locked`           |
| 5   | أزرار الطلب من `canEdit` و`canCancel` بس                                                                                                          | السياسة في Domain الباك              |
| 6   | `transient_conflict` إعادة واحدة (≤ 2 ثانية)                                                                                                      | العملية اتلغت بالـ rollback          |
| 7   | `Idempotency-Key` وقت التأكيد في `sessionStorage` مربوط بـ fingerprint                                                                            | الريفريش ما يعملش طلب تاني           |
| 8   | الكوبون: `/coupons/validate` للرسالة، والمبالغ من `/checkout/preview`                                                                             | الـ preview هو مسار التسعير          |
| 9   | الحجز للأدمن بس                                                                                                                                   | قرار الباك (FR-ENG-03)               |
| 10  | التحويل من `GET /payment-methods` و`details ?? null`                                                                                              | عينة COD بلا `details`               |
| 11  | `account-area` soon لحد قايمة الحساب في الهيدر (اتقلب live)                                                                                       | مدخل ناقص                            |
| 12  | (اتلغى بمهمة 88) تغيير الإيميل soon لحد مسار اللينك                                                                                               | الـ API اتسلّم والمسار لأ            |
| 13  | `real-*` من متغيرات بيئة ومتقفلة بـ `E2E_REAL_API`                                                                                                | العميل التجريبي حقيقي                |
| 14  | المحافظات من `GET /shipping/zones`                                                                                                                | الباك بيقفل على المحافظة النشطة      |
| 15  | رقم الطلب والتاريخ كما هم (القاهرة)                                                                                                               | قرار الباك 9                         |
| 16  | 5 عناوين، كمية 1 لـ 100، ملاحظات 1000                                                                                                             | قواعد الباك                          |
| 17  | الإيصال والفاتورة بـ Blob URL في تبويب يتفتح مع الضغطة                                                                                            | الطلب محتاج Bearer                   |
| 18  | 404 من غير `code` على الفاتورة = «غير متاح الآن»                                                                                                  | `Orders.InvoicePrint` بيرد 404       |
| 19  | الفاتورة من Confirmed لـ Delivered بس                                                                                                             | `422 invoice_not_available`          |
| 20  | بعد الرفض `rejectionReason` بس ومن غير رفع تاني (اتغيّر بمهمة 99)                                                                                 | العقد ما أكدش وقتها                  |
| 21  | مهلة 60 ثانية لنداء رفع الإيصال بس                                                                                                                | 5MB على شبكة بطيئة                   |
| 22  | الـ real-API على `next dev` 3101 مش الـ build                                                                                                     | الـ build كاش صفحة الخطأ 300 ثانية   |
| 23  | `wishlist-heart` و`reviews-section` و`home-event-card` و`home-newsletter` و`publish-packages` و`manuscript-request` live، والباقي من غير API soon | قاعدة «قريباً»                       |
| 24  | كل لقطة تتقارن بفريم `design/`                                                                                                                    | اللقطات طلعت مختلفة عن التصميم       |

**Incidents → rules:** وقفة Codex في B2 ← استئناف بجرد قراءة فقط. فشل typecheck بعد حزم موازية ← الملفات المشتركة مرة واحدة. تشخيص غلط لـ `no-store` ← التشخيص بعد التشغيل. ادعاء سلوك من غير تشغيل ← ما نقبلش إلا بعد اختبار. `real-catalog` اتخطّى صامتاً ← المتخطّى فشل والـ spec بيرمي خطأ (مهمة 86). سيرفر فاضل شغال ← فحص البورت قبل وبعد. الـ build كاش صفحة الخطأ ← الـ specs الحقيقية على 3101. لقطات 63 و87 و88 و89 و90 مختلفة عن التصميم ← قرار 24. شغل غير معروف المؤلف في الشجرة ← `git log` و`git status` قبل الـ commit.

**Follow-ups (outside the cards):** طلبات للباك (حقل محذوف مقابل null في `PUT /orders/{id}`، `itemsCount` و`totalQuantity` في `CartDto`، `details` اختياري، `traceId` في `ProblemDetails`، كود صريح للفلاج المقفول، مسار تأكيد تغيير الإيميل، حارس اسم قاعدة FrontendDev). ديون صغيرة: token لارتفاع الهيدر، زر إغلاق المودال 44px، لون نص 429، بانر إعادة إرسال التأكيد. `useAuth().user.emailConfirmed` ممكن يفضل قديم بعد الـ refresh. أسعار الباقات ممكن تتغيّر في نافذة صغيرة (`expectedTotal` و409 `price_changed` مقترح). كلمة سر أدمن ظهرت في تاريخ git لازم Ziad يغيّرها.

**Carried to Ziad:** (أ) تشغيل حزمة real-API e2e (catalog وbestsellers-offers وseo وchecks، ثم addresses وwishlist وcart-checkout وorders-edit وorder-details وpayment-proof) بالأوامر في `docs/real-api-runbook.md`. (ب) Lighthouse حقيقي للرئيسية وصفحة كتاب والسلة والـ checkout. الاتنين اتنقلوا لـ F3-36.

## Tasks

| ID                                               | Task                                                                                       | Depends on              | Status      |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------ | ----------------------- | ----------- |
| [F2-1](F2-1-customer-shared-foundation.md)       | الأساس المشترك للعميل                                                                      | —                       | Done        |
| [F2-2](F2-2-account-shell-guard.md)              | الحساب: هيكل الحساب وحماية الدخول                                                          | F2-1                    | Done        |
| [F2-3](F2-3-customer-addresses.md)               | العناوين                                                                                   | F2-2                    | Done        |
| [F2-88](F2-88-profile-password-email.md)         | الحساب: تعديل البروفايل وتغيير الإيميل وكلمة السر وlogout-all وإعادة إرسال التأكيد (+ 88b) | F2-2                    | Done        |
| [F2-4](F2-4-cart-minicart-add.md)                | السلة وMiniCart وزر الإضافة                                                                | F2-1, F2-2              | Done        |
| [F2-63](F2-63-cart-drawer-page-design.md)        | السلة: درج وصفحة بتصميم                                                                    | F2-4                    | Done        |
| [F2-96](F2-96-cart-design-followup.md)           | السلة (متابعة 63)                                                                          | F2-63                   | Done        |
| [F2-5](F2-5-orders-list-details.md)              | الطلبات: القائمة والتفاصيل                                                                 | F2-1, F2-2              | Done        |
| [F2-6](F2-6-order-edit-cancel.md)                | الطلبات: التعديل والإلغاء                                                                  | F2-5                    | Done        |
| [F2-89](F2-89-payment-proof-receipt.md)          | رفع إيصال التحويل وإيصال الدفع المطبوع                                                     | F2-5, F2-9              | Done        |
| [F2-90](F2-90-order-invoice.md)                  | فاتورة الطلب                                                                               | F2-5, F2-89             | Done        |
| [F2-7](F2-7-checkout-page-summary.md)            | الـ Checkout: الصفحة والعنوان والملخص والكوبون والدفع                                      | F2-3, F2-4              | In Progress |
| [F2-8](F2-8-create-order-idempotency.md)         | إنشاء الطلب بمفتاح تكرار (Idempotency-Key)                                                 | F2-7                    | In Progress |
| [F2-9](F2-9-order-success-page.md)               | صفحة نجاح الطلب                                                                            | F2-8                    | In Progress |
| [F2-91](F2-91-wishlist.md)                       | المفضلة                                                                                    | F2-2                    | Done        |
| [F2-92](F2-92-book-reviews.md)                   | التقييمات                                                                                  | F2-2                    | Done        |
| [F2-93](F2-93-home-content.md)                   | محتوى الرئيسية (بانرات واقتباسات وفعاليات ونشرة)                                           | —                       | Done        |
| [F2-94](F2-94-publishing-packages-manuscript.md) | الباقات وتقديم المخطوطة                                                                    | —                       | Done        |
| [F2-95](F2-95-offers-bestsellers.md)             | العروض (Bundles) وأكثر مبيعاً                                                              | —                       | Done        |
| [F2-10](F2-10-b2-gaps.md)                        | فجوات المرحلة السابقة (B2)                                                                 | F2-2, F2-6              | Done        |
| [F2-11](F2-11-real-api-e2e.md)                   | اختبارات الـ API الحقيقي (real-API)                                                        | F2-7, F2-8, F2-9, F2-86 | Done        |
| [F2-12](F2-12-performance-split.md)              | الأداء                                                                                     | F2-11                   | Done        |
| [F2-12b](F2-12b-image-sizes.md)                  | الصور                                                                                      | F2-12                   | Done        |
| [F2-86](F2-86-real-api-reuse-guard.md)           | سد ثغرة الـ reuse في اختبارات real-API (+ 86b + 86c)                                       | —                       | Done        |
| [F2-87](F2-87-code-cleanup.md)                   | تنظيف                                                                                      | —                       | Done        |
| [F2-97](F2-97-orders-restyle.md)                 | ريستايل تفاصيل الطلب وقائمة الطلبات                                                        | F2-5, F2-89, F2-90      | Done        |
| [F2-98](F2-98-account-sidebar-header.md)         | سايدبار وهيدر الحساب بالتصميم                                                              | F2-2, F2-91             | Done        |
| [F2-99](F2-99-proof-reupload-after-reject.md)    | إعادة رفع الإيصال بعد الرفض                                                                | F2-89                   | Done        |
| [F2-H](F2-H-restyle-wave.md)                     | موجة الريستايل: الشاشات بتتطابق مع design/                                                 | —                       | Done        |

## Week acceptance

- [ ] كل البطاقات ✅ أو مؤجّلة بقرار صريح من Ziad — F2-7 وF2-8 وF2-9 🟡 لحد تشغيل الـ real-API (F3-36)
- [ ] `real-catalog` و`real-cart-checkout` و`real-orders-edit` نجحوا على API معزول — ما اتشغّلوش (عند Ziad)
- [x] الـ gates الستة خضرا ومعاها `build` وe2e بدون API — evidence: Notion (2026-11-27: 1447 وحدة، 445 e2e، 0 فشل)
- [x] لقطات المهام الأخيرة اتقارنت بـ `design/` — evidence: Notion (موجة الريستايل F2-H)
- [x] Notion اتحدّث — evidence: صفحة الأسبوع (2026-11-27)؛ خريطة المسارات والـ Runbook مش متحقق منهم من الريبو
- [x] موافقة Ziad على بدء Week F3 — evidence: [Week F3](../week-f3-admin-launch/README.md) اتنفذ بعد القفل
