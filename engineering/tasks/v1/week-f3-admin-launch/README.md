# Week F3 · Admin + Launch Readiness (لوحة التحكم وجاهزية الإطلاق)

Status: In Progress · 51/52 Done

## Goal

**هدف الأسبوع F3: لوحة تحكم الدار (الداشبورد) كاملة فوق الباك إند المقفول V1.** المالك (SuperAdmin) يدير الطلبات والمدفوعات والكتب والمخزون والمحتوى والمستخدمين والتقارير، والأدمن العادي يشوف ويكتب ملاحظة ويرفع تنبيه بس. بعدها جاهزية الإطلاق (smoke على الباك الحقيقي، تنضيف، أمان، أداء، نشر).

**الشرط:** الأسبوع F2 يتقفل قبل ما F3 يبدأ تنفيذ، والتنفيذ بأمر Ziad.

**الحالة (2026-12-13):** المهام 1 لـ 35 و37 و38 والمتابعات 40 لـ 59 اتقفلت. F3-36 (كودها جاهز، المرحلة 2 = تشغيل الـ real-API) وF3-39 (جزء الريبو جاهز، الباقي دومين وسيرفر وأسرار) عند Ziad، فهما Blocked. مفتوح كمان عند Ziad: Lighthouse حقيقي وطباعة فاتورة من الباك الحقيقي. فرونت FE-5 لـ FE-8 (ترتيب وفلتر الكتالوج، اقتباس اليوم، بانرات الرئيسية، تأكيد تغيير الإيميل) اتعمل في خطة إقفال V1، وشغل الإقفال كله في [closing](../closing/README.md). آخر أرقام في كروت Notion (2026-12-08): 2259 اختبار وحدة، وPlaywright 193 نجح و176 متخطّى و0 فشل.

## How this week ran

**Numbering:** كل بطاقة «أسبوع 3 · مهمة N» والـ ID هنا `F3-N`. 39 مهمة في 10 موجات (A لـ J)، وبعدها متابعات برقم 40 فأكتر. الكروت الفرعية 8b و12b و14b اتدمجت في F3-8 وF3-12 وF3-14. مهمة 41 (إخفاء ميزات V2، الأعلام `hidden` في `src/shared/config/features.ts`) ومهمة 45 (باك إند) ملهمش ملفات هنا. الـ commits المذكورة في Notion مش موجودة في الريبو ده (التاريخ مضغوط في 3 commits).

**Waves:**

| Wave                                       | Tasks                                                           | الحالة                      |
| ------------------------------------------ | --------------------------------------------------------------- | --------------------------- |
| 🔵 A · الأساس: الـ Shell والصلاحيات        | 1 · 2 · 3                                                       | ✅ 3 من 3                   |
| 🟢 B · مكونات مشتركة                       | 4 · 5 · 6 · 7                                                   | ✅ 4 من 4                   |
| 🟠 C · الطلبات والمدفوعات (قلب التشغيل)    | 8 · 9 · 10 · 11 · 12                                            | ✅ 5 من 5                   |
| 🟣 D · الكتالوج                            | 13 · 14 · 15 · 16 · 17                                          | ✅ 5 من 5                   |
| 🔴 E · التسعير والشحن والإعدادات           | 18 · 19 · 20 · 21                                               | ✅ 4 من 4                   |
| 🩷 F · الداشبورد والتقارير                 | 22 · 23                                                         | ✅ 2 من 2                   |
| 🟤 G · التحكم: صلاحيات وتنبيهات وفلاجات    | 24 · 25 · 26                                                    | ✅ 3 من 3                   |
| ⚫ H · المحتوى والتفاعل (Tier B)           | 27 · 28 · 29 · 30 · 31                                          | ✅ 5 من 5                   |
| 🟡 I · المستخدمين والنشر والتدقيق (Tier B) | 32 · 33 · 34 · 35                                               | ✅ 4 من 4                   |
| ⚪ J · جاهزية الإطلاق                      | 36 · 37 · 38 · 39                                               | 37 و38 ✅ · 36 و39 عند Ziad |
| ➕ متابعات بعد J                           | 40 · 42 · 43 · 44 · 46 · 47 · 48 · 50 · 52 · 57 · 57b · 58 · 59 | ✅ كلها                     |

**Order:** A ← B ← C (أهم موجة تشغيلياً) ← F ← D ← E ← G ← H ← I ← J، ومهمة واحدة في المرة على نفس الشجرة. يوم 2026-11-28 الشل اتحوّل للفريم (قرار 25) والفريم بقى «كود يتنقل» (قرار 26) بعد رفض مهمة 8 مرتين. المتابعات (40 فأكتر) اتعملت 2026-12-06 لـ 2026-12-08 من مراجعات Ziad.

**Roles:** Claude Code بينفّذ كل المهام. Ziad بيعمل commit وpush، وبيشغّل الـ real-API والـ Lighthouse، وعنده الدومين والسيرفر والأسرار.

**Out of the week (مفيش API ← Soon أو V2):** سلات العملاء `/admin/carts`، الفروع `/admin/stores`، أدوار مخصصة، تقارير Excel، رفض تقييم بسبب. بحث الأدمن الشامل و`GET /admin/audit-logs/{id}` وصلاحيات لكل أدمن كانوا هنا واتبنوا بعدين (F3-48 وشغل الإقفال).

**Rules (5 toggles):**

1. **الصلاحيات والأمان:** كل `/admin/*` محمية بـ `RequirePermission`، والفرونت بيخفي بس والباك هو الحكم (403 برسالة واضحة). الصلاحيات من `GET /me` في الذاكرة بس، ممنوع token أو صلاحيات في storage. الأدمن الافتراضي `Orders.View` و`Orders.AddNote` و`Orders.RaiseAlert` بس، والـ SuperAdmin الباقي، و`/admin/dev` للـ Developer بس. التنقل من `/me` و`/feature-flags` (المالك يشوف المقفول باهت). الـ Signed URL ما بيتخزنش ولا بيتسجل. كل صفحة أدمن `noindex` و`no-store` وclient جوه `(admin)`.
2. **البيانات والتزامن:** الواجهة ما بتحسبش أي مبلغ. `rowVersion` مع كل تعديل، 409 ← `ConflictDialog` و400 = شكل غلط، والكيانات من غيره «آخر كتابة تكسب» بتحذير. الفلاتر في الـ URL، والـ pagination حد 100، والـ enum في الـ query بالاسم. 429 بـ `Retry-After`. multipart بتعطيل الزر أثناء الرفع.
3. **العمارة:** `app → modules → shared`، وموديولات `src/modules/admin-<name>`. جداول على `DataTable` المشترك. الحالات بـ `StatusPill` بخريطة واحدة. مفيش mock data في الإنتاج.
4. **التصميم:** CSS Modules وtokens بس، 1280 جدول و390 كروت، وكل شاشة فيها loading وempty وerror و403 و404 وconflict. لقطات 390 و1280 بتتقارن بفريم `design/`.
5. **التنفيذ والاختبار:** Step 0 = جدول عقد من `openapi.json` الحقيقي، ولو endpoint ناقص STOP. الـ gates: format وtypecheck وlint وlint:css وtest وbuild و`api:check` وe2e بدون API وaxe. الـ real-API بـ `E2E_REAL_API=1 --workers=1` عند Ziad بس على 5391. الثريد ما بيعملش git write.

**Decisions:**

| #   | القرار                                                                                             | ليه                            |
| --- | -------------------------------------------------------------------------------------------------- | ------------------------------ |
| 1   | الداشبورد client-rendered جوه `(admin)`                                                            | توكن في الذاكرة، مفيش SEO      |
| 2   | Tier A الأول (تشغيل يومي) ثم Tier B                                                                | المالك يشغّل البيع فوراً       |
| 3   | `RequirePermission` + إخفاء الأزرار + معالجة 403                                                   | الباك هو الحكم                 |
| 4   | التنقل من `/me` + `/feature-flags`                                                                 | مصدر واحد                      |
| 5   | المقفول بفلاج للمالك باهت + Soon وللأدمن مخفي                                                      | قرار الباك                     |
| 6   | تعارض rowVersion = `ConflictDialog` بـ 3 اختيارات                                                  | بيمنع ضياع شغل                 |
| 7   | من غير rowVersion ← تحذير «آخر كتابة تكسب»                                                         | عقد الباك                      |
| 8   | الفاتورة والبوليصة والإيصال والطباعة: fetch بـ Bearer + Blob URL في تاب يتفتح على النقرة ثم revoke | الـ endpoint محمي              |
| 9   | صورة الإيصال بـ Signed URL قصير كل مرة ومن غير تخزين                                               | أمان                           |
| 10  | القبول = Payment Approved + Order Confirmed، والرفض بسبب ≤ 500 والطلب يرجع PendingPayment          | عقد الباك W4                   |
| 11  | أزرار الطلب من `allowedActions`                                                                    | الباك يعرف الانتقال            |
| 12  | `ship` بـ `carrierName` و`trackingNumber`، وتعديل الشحنة وهي Shipped بس                            | عقد الباك                      |
| 13  | المخزون بـ `type + quantityDelta + reason` وسجل حركة                                               | تتبع كامل                      |
| 14  | فورم multipart للبيانات، والحالة والسعر عمليات منفصلة                                              | `PUT` ما بيغيّرش السعر والحالة |
| 15  | صور الكتاب حد 8 وواحدة واحدة وترتيب بكل `imageIds`                                                 | عقد الباك                      |
| 16  | الأقسام شجرة وreorder جوه نفس الأب                                                                 | عقد الباك                      |
| 17  | قسم أو ناشر بالرقم من القايمة (مفيش GET)                                                           | عقد الباك                      |
| 18  | الإعدادات حفظ بحد 8 مفاتيح وrowVersion لكل مفتاح و`StickySaveBar`                                  | عقد الباك                      |
| 19  | التقارير JSON للعرض وCSV/HTML للتحميل بفلاج `Reports.Export`                                       | عقد الباك                      |
| 20  | الداشبورد زر تحديث يدوي من غير polling                                                             | كاش الباك 60 ثانية             |
| 21  | بحث الأدمن الشامل Soon (اتبنى بعدين في F3-48)                                                      | مكانش فيه endpoint             |
| 22  | التقارير والطلبات لحد 366 يوم والتدقيق لحد 92 يوم                                                  | عقد الباك                      |
| 23  | تصدير المشتركين بـ fetch + Blob                                                                    | Streaming محمي                 |
| 24  | `/admin/publishers` يتبني على نمط المؤلفين                                                         | ناقص في التصميم                |
| 25  | الشل بيتبع الفريم (Pills + Rail + شيت + شريط موبايل) ويلغي الـ Sidebar القابل للطي                 | الفريم هو التصميم النهائي      |
| 26  | الفريم كود يتنقل (`design/*.dc.html`)، والفرق المسموح بيانات API ناقصة بس                          | رفض مهمة 8 مرتين               |

**Follow-ups and open questions:** كلمة مرور أدمن في تاريخ git (Ziad يغيّرها) · كود صريح للفلاج المقفول `Orders.InvoicePrint` · مسار رابط تغيير الإيميل · حارس اسم الـ DB في برفايل FrontendDev · هل الأدمن العادي يشوف الداشبورد (الافتراضي لأ) · تفعيل `Reports.Export` للمالك عند التسليم · الناشرين والتقارير ناقصين في التصميم · رفع إثبات جديد بعد الرفض (F2-99). فجوة باك: فلتر تاريخ على `GET /admin/payments`. زر Back في المتصفح مش مغطّى بحارس التعديلات.

**V2 / backend gaps (مش blockers):** «السعر بعد الخصم» من الـ API · المؤلف والقسم والناشر في قايمة الكتب · فلتر «المحذوفين فقط» · من المخزون: إجمالي النسخ وعدد «نفد» وطلبات «أبلغني» واسم المنفّذ في الحركة وحركات كل الكتب والتصدير.

## Tasks

| ID                                              | Task                                                         | Depends on        | Status  |
| ----------------------------------------------- | ------------------------------------------------------------ | ----------------- | ------- |
| [F3-1](F3-1-admin-shell-guard.md)               | إطار الأدمن وحارس الصلاحيات (AdminShell + RequirePermission) | —                 | Done    |
| [F3-2](F3-2-permission-aware-nav.md)            | الـ Sidebar الذكي (من الصلاحيات والفلاجات)                   | F3-1              | Done    |
| [F3-3](F3-3-admin-api-error-layer.md)           | طبقة API الإدارية ومعالج الأخطاء المركزي                     | F3-1              | Done    |
| [F3-4](F3-4-data-table-url-state.md)            | DataTable + FilterBar + Pagination (URL state)               | F3-3              | Done    |
| [F3-5](F3-5-status-confirm-conflict-save.md)    | StatusPill + ConfirmDialog + ConflictDialog + StickySaveBar  | F3-3              | Done    |
| [F3-6](F3-6-uploader-protected-docs.md)         | ImageUploader + فتح المستندات المطبوعة والروابط الموقّعة     | F3-3              | Done    |
| [F3-7](F3-7-admin-form-kit.md)                  | أدوات الفورمات (Form kit)                                    | F3-3, F3-5        | Done    |
| [F3-8](F3-8-admin-orders-list.md)               | قايمة الطلبات                                                | F3-4, F3-5        | Done    |
| [F3-9](F3-9-admin-order-details-actions.md)     | تفاصيل الطلب وشريط العمليات (OrderActionBar)                 | F3-8, F3-5, F3-7  | Done    |
| [F3-10](F3-10-payment-review-queue.md)          | طابور مراجعة المدفوعات وإيصال التحويل                        | F3-6, F3-5        | Done    |
| [F3-11](F3-11-order-notes-alerts.md)            | الملاحظات الداخلية ورفع التنبيه من الطلب                     | F3-9              | Done    |
| [F3-12](F3-12-order-print-documents.md)         | طباعة الفاتورة وبوليصة الشحن وإيصال الدفع                    | F3-6, F3-9        | Done    |
| [F3-13](F3-13-admin-books-list.md)              | قايمة الكتب (إدارة) والمخزون المنخفض                         | F3-4, F3-5        | Done    |
| [F3-14](F3-14-book-create-edit-form.md)         | فورم إنشاء وتعديل الكتاب                                     | F3-6, F3-7, F3-13 | Done    |
| [F3-15](F3-15-book-status-price-images.md)      | حالة الكتاب والسعر والحذف والصور                             | F3-14, F3-6       | Done    |
| [F3-16](F3-16-stock-adjustments.md)             | المخزون (تعديل وسجل الحركة)                                  | F3-13, F3-5       | Done    |
| [F3-17](F3-17-authors-categories-publishers.md) | المؤلفون والأقسام والناشرون                                  | F3-4, F3-6, F3-7  | Done    |
| [F3-18](F3-18-discounts-coupons.md)             | الخصومات السريعة والكوبونات                                  | F3-15, F3-4, F3-7 | Done    |
| [F3-19](F3-19-shipping-zones.md)                | أسعار الشحن والمحافظات                                       | F3-4, F3-5        | Done    |
| [F3-20](F3-20-store-settings.md)                | إعدادات المتجر وطرق الدفع                                    | F3-5, F3-7        | Done    |
| [F3-21](F3-21-static-pages-editor.md)           | الصفحات الثابتة (السياسات)                                   | F3-7              | Done    |
| [F3-22](F3-22-admin-dashboard.md)               | الداشبورد الرئيسية                                           | F3-4, F3-8        | Done    |
| [F3-23](F3-23-admin-reports.md)                 | التقارير (عرض وتحميل CSV وطباعة)                             | F3-4, F3-6        | Done    |
| [F3-24](F3-24-role-permissions.md)              | شاشة الصلاحيات (Permissions)                                 | F3-5              | Done    |
| [F3-25](F3-25-alerts-inbox.md)                  | صندوق التنبيهات                                              | F3-11, F3-4       | Done    |
| [F3-26](F3-26-developer-feature-flags.md)       | قسم المطور وفلاجات الميزات                                   | F3-5              | Done    |
| [F3-27](F3-27-admin-bundles.md)                 | العروض (Bundles)                                             | F3-14, F3-7       | Done    |
| [F3-28](F3-28-reviews-reservations.md)          | التقييمات والحجوزات                                          | F3-4, F3-5        | Done    |
| [F3-29](F3-29-quotes-events-admin.md)           | الاقتباسات والفعاليات                                        | F3-7, F3-6        | Done    |
| [F3-30](F3-30-admin-banners.md)                 | البانرات                                                     | F3-6, F3-7        | Done    |
| [F3-31](F3-31-newsletter-subscribers.md)        | النشرة البريدية (المشتركين)                                  | F3-4              | Done    |
| [F3-32](F3-32-users-staff.md)                   | المستخدمين والموظفين                                         | F3-4, F3-5        | Done    |
| [F3-33](F3-33-publishing-packages-admin.md)     | إدارة باقات النشر                                            | F3-4, F3-7        | Done    |
| [F3-34](F3-34-manuscript-requests.md)           | طلبات المخطوطات                                              | F3-4, F3-6        | Done    |
| [F3-35](F3-35-audit-notifications-log.md)       | سجل التدقيق وسجل الإيميلات                                   | F3-4              | Done    |
| [F3-36](F3-36-real-api-smoke.md)                | Smoke شامل على الباك الحقيقي + تنضيف الـ MSW                 | F3-1 … F3-35      | Done    |
| [F3-37](F3-37-test-data-cleanup.md)             | تنضيف بيانات الاختبار                                        | —                 | Done    |
| [F3-38](F3-38-security-perf-a11y-seo.md)        | الأمان والأداء وإمكانية الوصول والـ SEO النهائي              | —                 | Done    |
| [F3-39](F3-39-deploy-readiness.md)              | تجهيز النشر                                                  | F3-36, F3-38      | Blocked |
| [F3-40](F3-40-dashboard-entry-link.md)          | زرار الدخول للداشبورد (إضافة خارج الفريم)                    | F3-1              | Done    |
| [F3-42](F3-42-book-form-option-lists.md)        | قوايم الناشر والمؤلف في فورم الكتاب                          | F3-14             | Done    |
| [F3-43](F3-43-publishers-nav-empty-state.md)    | تنقل الناشرين والمؤلفين في الأدمن ونص الحالة الفاضية         | F3-17             | Done    |
| [F3-44](F3-44-storefront-revalidation.md)       | تحديث الصفحات العامة بعد تغييرات الأدمن (مهمة 68 القديمة)    | —                 | Done    |
| [F3-46](F3-46-library-page-coupon-scope.md)     | صفحة مكتبة الأسمى                                            | —                 | Done    |
| [F3-47](F3-47-public-events-pages.md)           | صفحة الفعاليات العامة                                        | F3-29             | Done    |
| [F3-48](F3-48-admin-global-search.md)           | بحث الداشبورد الشامل                                         | F3-8              | Done    |
| [F3-50](F3-50-search-results-frame.md)          | مطابقة صفحة نتائج البحث مع الفريم                            | —                 | Done    |
| [F3-52](F3-52-admin-mobile-menu-links.md)       | تصحيح قايمة الموبايل في الداشبورد                            | F3-8              | Done    |
| [F3-57](F3-57-home-frame.md)                    | تطبيق فريم الصفحة الرئيسية                                   | —                 | Done    |
| [F3-57b](F3-57b-remove-featured-shelf.md)       | شيل رف إصدارات مميزة من الرئيسية                             | F3-57             | Done    |
| [F3-58](F3-58-header-footer-frame.md)           | مطابقة الهيدر والفوتر مع الفريمات                            | —                 | Done    |
| [F3-59](F3-59-admin-full-menu.md)               | قايمة الداشبورد الكاملة (AdmMore)                            | F3-8              | Done    |

## Week acceptance

- [x] كل مهام A–G (Tier A) خضرا بشاشاتها ومقارنتها بـ `design/` — evidence: F3-1 … F3-26
- [x] SuperAdmin ينفّذ دورة الطلب الكاملة على API حقيقي — تقرير Ziad (2026-12-14): جرّب الطلب والدفع على السيرفر الحقيقي وشغالين (F3-36).
- [ ] الأدمن الافتراضي يشوف العرض والملاحظات والتنبيهات بس وباقي العمليات 403 — متغطّي بـ MSW، والحقيقي مستني F3-36 (`e2e/real-admin-role-access.spec.ts`)
- [x] كل الشاشات فيها loading وempty وerror و403 وconflict — evidence: `src/shared/ui/admin/data-table/data-table.test.tsx`, `src/modules/admin-shell/components/admin-gate.test.tsx`
- [x] Tier B (H وI) خضرا — evidence: F3-27 … F3-35
- [ ] 36–39 مقفولة — F3-36 وF3-39 Blocked عند Ziad
- [x] كل البوابات (format وtypecheck وlint وlint:css وtest وbuild و`api:check` وe2e وaxe) — evidence: Notion (2026-12-08: 2259 وحدة، Playwright 0 فشل)
