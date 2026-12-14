# Week F1 · Foundation + Public Storefront (الأساس والموقع العام)

Status: Done · 83/83 Done

## Goal

مشروع Next.js جاهز بالأساس، الدخول يعمل مع الباك إند الحقيقي، والموقع العام القابل للفهرسة (الرئيسية، المتجر، صفحة الكتاب، المؤلفون، الأقسام، المحتوى، البحث) مبني على بيانات Week 1–3 الحقيقية.

**شرط الخروج:** صفحة كتاب حقيقية تُفتح بـ SSR/ISR مع JSON-LD صحيح، وتسجيل دخول كامل مع refresh.

**خارج الأسبوع ده:** رحلة العميل (حساب وعناوين وسلة وطلبات وCheckout) = Week F2. لوحة الأدمن = Week F3. الفعاليات والنشرة والبنرات والاقتباسات = Soon لحد تسليم Week 5 في الباك إند.

**الحالة (2026-11-20): Week 1 اتقفل.** 82 بطاقة ✅ (مهام 1 إلى 85 ما عدا 63 و68 و77). Ziad جرّب الموقع بإيده على الموبايل والتابلت والديسكتوب باستخدام عدة التشغيل (F1-85) والنتيجة سليمة. آخر البوابات: 1068 اختبار وحدة، 442 e2e بدون API (0 فشل)، 519 e2e على API حقيقي (0 فشل)، Lighthouse SEO 96 إلى 100، CLS أقل من 0.1، axe نضيف. 63 (تنسيق السلة) و77 (فلاتر الطلبات وزر العنوان) و68 (سياسة الكاش) اتنقلوا لـ Week 2/3، واتنفذوا بعدين (63 في F2، 68 كـ «أسبوع 3 · مهمة 44» يوم 2026-12-07، و77 موجودة في الكود)، فالجدول تحت بيعدّهم Done حسب الكود.

## How this week ran

**Numbering:** يوم 2026-11-14 كل مهمة اترقّمت «أسبوع 1 · مهمة N»، والـ ID هنا `F1-N`. كل بطاقة فيها «الاسم القديم» لأن رسايل الـ commits بتذكر الأكواد القديمة؛ النصوص المنقولة في `## Required` و`## Notes` لسه بالأكواد القديمة. المطابقة:

| Old                               | New                                       |
| --------------------------------- | ----------------------------------------- |
| F1.1 … F1.6                       | F1-1 … F1-6                               |
| F1.7a · F1.7b · F1.7c             | F1-7 · F1-8 · F1-9                        |
| F1.8a · F1.8b                     | F1-10 · F1-11                             |
| F1.9                              | F1-12                                     |
| F1.10a · F1.10b                   | F1-13 · F1-14                             |
| F1.11a · F1.11b · F1.11c · F1.11d | F1-15 · F1-16 · F1-17 · F1-18             |
| F1.12                             | F1-19                                     |
| F1.13a · F1.13b                   | F1-20 · F1-21                             |
| F1.14a · F1.14b                   | F1-22 · F1-23                             |
| F1.15a · F1.15b                   | F1-24 · F1-25                             |
| F1.16a · F1.16b                   | F1-26 · F1-27                             |
| F1.17                             | F1-28                                     |
| T0 · T0b · T0c                    | F1-29 · F1-30 · F1-31                     |
| UI1 + SOON-LINKS                  | F1-32-33 (merged)                         |
| T1b · B1-fix · T-contract         | F1-34 · F1-35 · F1-36                     |
| CMS-HTML · T7 · LOGO              | F1-37 · F1-38 · F1-39                     |
| بنود (أ) إلى (و) في خطة إقفال F1  | F1-40 … F1-45                             |
| — (بطاقات جديدة)                  | F1-46 … F1-85 (56 و57 مدموجتين: F1-56-57) |

**Waves and order:**

| Wave                 | Tasks | Tool                              |
| -------------------- | ----- | --------------------------------- |
| 0 · Spike            | 1     | Claude Code مع Ziad               |
| 1 · التأسيس          | 2–6   | Claude Code                       |
| 2 · Primitives       | 7–9   | Codex ثم Claude Code للإصلاحات    |
| 3 · Layout           | 10–11 | Codex                             |
| 4 · الدخول           | 12–14 | Claude Code / Codex / Antigravity |
| 5 · مكوّنات الكتالوج | 15–18 | Antigravity                       |
| 6 · الصفحات          | 19–28 | Antigravity ثم Codex              |
| 7 · تثبيت وجودة      | 29–39 | Codex / Antigravity               |
| 8 · إقفال الأسبوع    | 40–85 | Claude Code وZiad                 |

Wave 0 ثم 1 لحد 6 بالترتيب (كل موجة بتعتمد على اللي قبلها). Wave 7 بتتحط بين الموجات حسب ما الاختبارات والمراجعات تكشف. Wave 8 اتضافت يوم 2026-11-14 من بنود التحقق الناقصة، وكبرت بالعيوب اللي طلعت من الجولات. مهمة واحدة في المرة على نفس الشجرة، وCommit لكل مهمة يعمله Ziad بعد التحقق. يوم 2026-11-15 الـ API المعزول اشتغل على 5198 (بروفايل FrontendDev وقاعدة منفصلة)، فمهام 42 و43 و44 رجعت للأسبوع 1.

**Roles:**

- Codex: الكتابة الكبيرة وحزم الـ umbrella، وبيشغّل الفحوص الأربعة الثابتة بس (الـ sandbox بيمنع الباقي: spawn EPERM)، وبيرفض يبدأ umbrella والشجرة مش نضيفة.
- Antigravity (Claude Sonnet 5.5): المنطق والأمان وإصلاح الاختبارات (جرّب وعدّل). Antigravity (Gemini 4 Argon): المكوّنات والصفحات البصرية.
- Claude Code: الـ Spike والتأسيس وتثبيت الحزم، وكل موجة الإقفال.
- Ziad: التحقق البصري واليدوي وكل أوامر git الكتابة (الوكلاء ما بيعملوش commit).

**Fixed rules (architecture and code):**

- Server Components هي الأصل، و`'use client'` بس لما تفاعل أو hook لازم (`scripts/check-use-client.mjs`).
- كل مديول بيتستورد من `index.ts` بتاعه بس (`no-restricted-paths`).
- CSS Modules + tokens بس؛ ممنوع hex و`!important`؛ خصائص منطقية فقط؛ نقاط الانهيار الوحيدة 760px و1000px.
- العربي في `src/i18n/messages/ar.json` فقط، بأداة تعديل الملفات؛ `ar.test.ts` بيفشل لو فيه `??` أو U+FFFD.
- أنواع الـ API مولّدة من `openapi.json` (`api:sync` ثم `api:types` ثم `api:check`) وعميل openapi-fetch.
- ممنوع Magic strings: الأسقف والمفاتيح والأعلام ثوابت مسمّاة في مكان واحد. `design/` للقراءة فقط. أي نقص API = طلب باك إند (إيه وليه والعقد والأولوية).

**Fixed rules (rendering, URL, SEO):**

- الـ URL هو الحالة لفلاتر المتجر (`parseCatalogParams` و`buildCatalogHref` و`toApiQuery`)؛ تغيير الفلتر أو الترتيب بيصفّر الصفحة.
- وصفة صفحات التفاصيل (ISR): من غير `loading.tsx` على المسار، await للبيانات الأساسية، `generateStaticParams` بترجّع `[]`، `revalidate`، 404 و400 = `notFound()`، 5xx والشبكة = throw، الـ slug يتفحص قبل أي نداء API، وسم كاش واحد لكل عائلة كيان.
- أسقف الـ URL: slug الكتاب 350، المؤلف والقسم وفلتر الناشر 200، البحث 200، السعر 999,999.99، الصفحة 10,000، مفتاح CMS 50 (`^[a-z0-9-]+$`). القيمة خارج السقف بتتشال، و`/` و`\` بعد فك الترميز = رفض.
- الأرقام Latin دايماً؛ ممنوع حساب أي سعر في الواجهة. صفحة واحدة = `main` واحد و`h1` واحد؛ الحساب والأدمن noindex؛ الصور عبر `SafeImage`.

**Fixed rules (errors, Soon, tests):**

- أي 2xx = نجاح؛ خريطة code إلى رسالة عربية في مكان واحد؛ 400 من `/books` = حالة «فلتر غير صالح»؛ 401 = refresh single-flight ثم الخروج.
- قاعدة «قريباً»: أي حاجة مش متسلّمة تظهر مطفية (`FeatureGate` و`FeatureLink` من `features.ts`) من غير بيانات وهمية ولا نداء API ولا رابط شغال.
- MSW للاختبارات فقط. البوابات: typecheck وlint وlint:css وformat:check وtest وbuild وtest:e2e.
- تقرير الوكيل بأقسام A إلى G، وأي رقم لازم يطلع من أمر اتشغّل. لا `pnpm dev` من الوكيل ولا أوامر git كتابة.

**Key decisions (21 on the week page, short):** الفرونت على Vercel مع rewrite لـ `/api/v1` عشان الـ refresh cookie تفضل same-origin؛ التوكن في الذاكرة والـ refresh في cookie `alasma_rt` HttpOnly مع single-flight بـ Web Locks وBroadcastChannel؛ قاعدة «قريباً» بقايمة `features.ts`؛ MSW أداة اختبار بس؛ حالة المتجر في الـ URL؛ نقطة انهيار الفلتر 1000px؛ أسقف الـ URL؛ أرقام Latin؛ `formatMoney` (صحيح من غير كسور، وبكسر خانتين، وغير الصالح —)؛ وصفة ISR؛ حارس `src/proxy.ts` بـ rewrite لصفحة 404 عربية؛ CSP Report-Only وHSTS وCOOP؛ صور picsum للتطوير بس؛ الـ API الافتراضي `127.0.0.1:5198`؛ البحث = `/books?q=` + اقتراحات؛ فلتر المؤلف والناشر اختيار واحد؛ الكتب المشابهة في Suspense؛ رابط لصفحة ما اتبنتش = `FeatureLink` خامل؛ HTML صفحات CMS منقّى مرتين؛ قواعد SEO للمتجر (noindex للفلاتر، canonical، sitemap بحد 50,000)؛ توزيع الأدوات.

**Learned rules:** العربي بأداة تعديل الملفات بس؛ أي رقم في تقرير من أمر؛ صفحات التفاصيل من غير `loading.tsx`؛ `127.0.0.1` بدل localhost؛ 404 الـ proxy لازم يبقى بجسم؛ فشل e2e على 1280 تحت حمل ما يتصنّفش flake قبل إعادة التشغيل بـ `--workers=2`؛ الأوامر تتشغّل واحد واحد؛ فحص الـ diff قبل أي commit؛ أي أسبوع بيتقفل قبل ما يبدأ اللي بعده.

**Open follow-ups at close (from the week page):** rewrite `/api/v1` و`API_ORIGIN` على Vercel، تحويل CSP لـ Enforcing، قرار HSTS، طول اسم ملف كاش ISR، الـ build من غير API، `emailConfirmed` القديم بعد الـ refresh، `/book-cover.jpg` 404 في لوج الـ e2e، صور Cloudinary، طلبات باك إند (S4 إعادة إرسال التأكيد، S6 جاهزية الإنتاج). خارج الكود: Search Console، Business Profile، GA4، متغيرات Vercel.

**Repo note:** النسخة المحلية shallow فيها 3 commits بس (HEAD `3410f14`)، فأي commit hash منقول من Notion ما اتحققش منه محلياً. كل سطر في `## Implemented` و`## Where` جاي من الكود عند HEAD.

## Tasks

| ID                                               | Task                                                                                           | Depends on                        | Status |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------- | --------------------------------- | ------ |
| [F1-1](F1-1-auth-cookie-spike.md)                | تجربة الدخول والتجديد والخروج على الـ API الحقيقي (Spike)                                      | —                                 | Done   |
| [F1-2](F1-2-project-setup.md)                    | إنشاء المشروع                                                                                  | —                                 | Done   |
| [F1-3](F1-3-folders-import-rules.md)             | هيكل المجلدات وقواعد الاستيراد                                                                 | F1-2                              | Done   |
| [F1-4](F1-4-tokens-fonts-rtl.md)                 | الألوان (tokens) والخطوط واتجاه RTL                                                            | F1-2                              | Done   |
| [F1-5](F1-5-api-types-client.md)                 | أنواع الـ API والعميل                                                                          | F1-2                              | Done   |
| [F1-6](F1-6-test-tooling.md)                     | أدوات الاختبار                                                                                 | F1-2                              | Done   |
| [F1-7](F1-7-base-components.md)                  | المكوّنات الأساسية                                                                             | F1-4                              | Done   |
| [F1-8](F1-8-overlays-pagination.md)              | الإشعارات والنوافذ والدروار والترقيم ومسار التنقل                                              | F1-7                              | Done   |
| [F1-9](F1-9-features-soon.md)                    | ملف features.ts ومكوّن «قريباً»                                                                | F1-7                              | Done   |
| [F1-10](F1-10-header-footer-mobile-nav.md)       | الهيدر والفوتر وتنقل الموبايل                                                                  | F1-8                              | Done   |
| [F1-11](F1-11-splash-404-error.md)               | شاشة البداية وصفحتا «غير موجود» و«خطأ»                                                         | F1-10                             | Done   |
| [F1-12](F1-12-auth-provider.md)                  | مزوّد الجلسة (AuthProvider)                                                                    | F1-1, F1-5                        | Done   |
| [F1-13](F1-13-login-register-screens.md)         | شاشتا الدخول والتسجيل                                                                          | F1-12                             | Done   |
| [F1-14](F1-14-password-reset-confirm-email.md)   | نسيت كلمة المرور وإعادة التعيين وتأكيد الإيميل                                                 | F1-13                             | Done   |
| [F1-15](F1-15-book-card-grid-format.md)          | كارت الكتاب وشبكة الكتب ودوال التنسيق                                                          | F1-7                              | Done   |
| [F1-16](F1-16-filters-sort-url-state.md)         | الفلاتر والترتيب (الـ URL هو الحالة)                                                           | F1-15                             | Done   |
| [F1-17](F1-17-breakpoint-caps-security.md)       | تصحيح نقطة الانهيار والأسقف والأمان                                                            | F1-16                             | Done   |
| [F1-18](F1-18-latin-digits.md)                   | توحيد الأرقام Latin                                                                            | F1-15                             | Done   |
| [F1-19](F1-19-home-page.md)                      | الصفحة الرئيسية                                                                                | F1-10, F1-15                      | Done   |
| [F1-20](F1-20-store-page.md)                     | المتجر                                                                                         | F1-16                             | Done   |
| [F1-21](F1-21-quick-search-tabs.md)              | البحث السريع وتبويبات البحث                                                                    | F1-20                             | Done   |
| [F1-22](F1-22-book-page.md)                      | صفحة الكتاب (المحتوى والحالات)                                                                 | F1-19                             | Done   |
| [F1-23](F1-23-book-seo-jsonld.md)                | بيانات SEO وJSON-LD والـ canonical لصفحة الكتاب                                                | F1-22                             | Done   |
| [F1-24](F1-24-authors-pages.md)                  | المؤلفون وصفحة المؤلف                                                                          | F1-20                             | Done   |
| [F1-25](F1-25-categories-pages.md)               | الأقسام وفهرس الأقسام                                                                          | F1-24                             | Done   |
| [F1-26](F1-26-cms-pages.md)                      | صفحات المحتوى (CMS)                                                                            | F1-10                             | Done   |
| [F1-27](F1-27-events-newsletter-soon.md)         | الفعاليات والنشرة («قريباً»)                                                                   | F1-10                             | Done   |
| [F1-28](F1-28-site-seo-sitemap-robots.md)        | SEO العام: metadata وsitemap وrobots وJSON-LD                                                  | F1-23                             | Done   |
| [F1-29](F1-29-slug-guard-proxy.md)               | حارس الـ slug والـ proxy وفصل المشابهة                                                         | F1-22                             | Done   |
| [F1-30](F1-30-dev-images-picsum.md)              | صور التطوير (picsum)                                                                           | —                                 | Done   |
| [F1-31](F1-31-friendly-404-rejected-slug.md)     | صفحة 404 ودّية للـ slug المرفوض                                                                | F1-29                             | Done   |
| [F1-32-33](F1-32-33-header-polish-soon-links.md) | تصقيل الهيدر والروابط الخاملة                                                                  | —                                 | Done   |
| [F1-34](F1-34-sync-cleanup-e2e-stability.md)     | تنظيف المزامنة واستقرار الـ e2e                                                                | —                                 | Done   |
| [F1-35](F1-35-axe-fixes-previews.md)             | إصلاح فشل axe في المعاينات والفهرس                                                             | —                                 | Done   |
| [F1-36](F1-36-contract-tests-samples.md)         | اختبارات العقد على عينات الباك إند الحقيقية                                                    | —                                 | Done   |
| [F1-37](F1-37-cms-html-sanitize.md)              | عرض HTML صفحات CMS بتنقية ثانية                                                                | F1-26                             | Done   |
| [F1-38](F1-38-visitor-feature-flags.md)          | ربط أعلام الزوار بـ /feature-flags/enabled                                                     | F1-9                              | Done   |
| [F1-39](F1-39-header-logo-lcp.md)                | لوجو الهيدر: LCP وأبعاد next/image                                                             | —                                 | Done   |
| [F1-40](F1-40-production-build-routes.md)        | بناء الإنتاج وفحص جدول المسارات                                                                | —                                 | Done   |
| [F1-41](F1-41-full-e2e-run.md)                   | تشغيل اختبارات e2e الكاملة                                                                     | F1-40                             | Done   |
| [F1-42](F1-42-robots-sitemap-jsonld-check.md)    | فحص robots وsitemap وJSON-LD على الـ API المعزول                                               | F1-40                             | Done   |
| [F1-43](F1-43-rejected-slug-curl.md)             | قياس curl للـ slug المرفوض                                                                     | F1-42                             | Done   |
| [F1-44](F1-44-real-seo-real-api.md)              | اختبار real-seo على الـ API الحقيقي                                                            | F1-42                             | Done   |
| [F1-45](F1-45-real-data-walkthrough.md)          | جولة فحص شاملة ببيانات حقيقية (Claude Code ينفّذ، Ziad يعتمد باللقطات)                         | F1-40, F1-41, F1-42, F1-43, F1-44 | Done   |
| [F1-46](F1-46-openapi-sync-week4-5.md)           | مزامنة الـ OpenAPI مع الباك إند (Week 4 و5) وتصحيح الأنواع والاختبارات                         | —                                 | Done   |
| [F1-47](F1-47-final-openapi-sync.md)             | مزامنة OpenAPI النهائية وإعادة تسجيل عينة sitemap وتحديث قاعدة الـ ISR                         | F1-40, F1-41                      | Done   |
| [F1-48](F1-48-seo-spec-failures.md)              | تشخيص وإصلاح فشلي seo.spec في الـ e2e                                                          | F1-41                             | Done   |
| [F1-49](F1-49-book-duplicate-h1-loading.md)      | إصلاح h1 المكرر في صفحة الكتاب (نطاق loading.tsx)                                              | F1-42                             | Done   |
| [F1-50](F1-50-arabic-404-rejected-slug.md)       | صفحة 404 عربية لـ slug المرفوض                                                                 | F1-43                             | Done   |
| [F1-51](F1-51-notfound-empty-shell.md)           | تشخيص سبب shell الـ 404 الفاضي لأي صفحة تفاصيل (notFound() من صفحة)                            | F1-49, F1-50                      | Done   |
| [F1-52](F1-52-auth-buttons-real-api.md)          | تشخيص إن زرار إنشاء الحساب وتسجيل الدخول مش بيعملوا حاجة على الـ API الحقيقي                   | F1-44                             | Done   |
| [F1-53](F1-53-password-toggle-rules.md)          | زر إظهار كلمة المرور وقائمة شروطها الحية                                                       | F1-52                             | Done   |
| [F1-54](F1-54-empty-states-review.md)            | مراجعة حالات «مفيش بيانات» في كل الصفحات العامة على قاعدة فاضية                                | F1-52                             | Done   |
| [F1-55](F1-55-book-page-design-match.md)         | صفحة الكتاب: مطابقة التصميم وإزالة البيانات المخترعة                                           | F1-52                             | Done   |
| [F1-56-57](F1-56-57-store-home-header-design.md) | المتجر وبطاقة الكتاب، ثم الرئيسية والهيدر والفوتر وصندوق البحث: مطابقة التصميم                 | F1-55                             | Done   |
| [F1-58](F1-58-checkout-test-ci-race.md)          | تشخيص وإصلاح فشل CI في checkout-page.test (الزر معطّل وقت الفحص)                               | F1-53                             | Done   |
| [F1-59](F1-59-raw-html-real-api-gate.md)         | اختبار e2e بيعتمد على API موجود على جهاز Ziad بس (raw-html.spec «real book page» بيفشل على CI) | F1-58                             | Done   |
| [F1-60](F1-60-unknown-book-404-test.md)          | اختبار «unknown book 404» بينجح على CI لسبب غلط (مفيش API ← 500 بدل 404)                       | F1-59                             | Done   |
| [F1-61](F1-61-cover-is-card.md)                  | غلاف الكتاب هو البطاقة نفسها: الصورة بحجمها الكامل والشارات والخصم عليها                       | F1-56-57                          | Done   |
| [F1-62](F1-62-header-soon-links-search.md)       | الهيدر: روابط «قريباً» وقطع نص البحث                                                           | —                                 | Done   |
| [F1-63](F1-63-cart-drawer-page-design.md)        | السلة: درج السلة وصفحة السلة بتصميم الموقع                                                     | —                                 | Done   |
| [F1-64](F1-64-mobile-lan-dev-origins.md)         | التجربة على الموبايل من الشبكة المحلية: allowedDevOrigins وعدم القدرة على الكتابة              | —                                 | Done   |
| [F1-65](F1-65-authors-stale-diagnosis.md)        | صفحة المؤلفين ظهرت فاضية بعد إضافة مؤلفين (بيانات قديمة)                                       | —                                 | Done   |
| [F1-66](F1-66-home-hero-360-tabbar.md)           | الرئيسية والتبويب السفلي على 360: قوس الهيرو والتداخل                                          | F1-61                             | Done   |
| [F1-67](F1-67-list-load-errors.md)               | صفحات القوائم تعرض «فاضي» لما الـAPI يقع (الخطأ متخبّي)                                        | F1-65                             | Done   |
| [F1-68](F1-68-catalog-revalidation-policy.md)    | سياسة تحديث الكتالوج بعد تغييرات الداشبورد (nextFetch وrevalidate)                             | —                                 | Done   |
| [F1-69](F1-69-real-api-port-flake.md)            | اختبارات real-api بتفشل أحياناً لما spec بيبدأ والـAPI اللي قبله لسه بيتقفل                    | F1-59                             | Done   |
| [F1-70](F1-70-book-cover-remove-deferred.md)     | صفحة تفاصيل الكتاب: الغلاف بحجم الكارت وإزالة الأزرار المؤجلة                                  | F1-61                             | Done   |
| [F1-71](F1-71-home-wave-wide-screens.md)         | موجة الرئيسية على الشاشات العريضة: خطوة غامقة عند الحافة الشمال                                | F1-66                             | Done   |
| [F1-72](F1-72-real-api-failures-heart.md)        | فحص فشلين في real-API e2e مقابل نسخة HEAD نضيفة وإخفاء قلب الهيدر                              | F1-62, F1-70, F1-71               | Done   |
| [F1-73](F1-73-account-overview-polish.md)        | صفحة الحساب (نظرة عامة): محاذاة الحقول وحقل «مؤكد» الفاضي وإخفاء العناصر المؤجلة               | F1-72                             | Done   |
| [F1-74](F1-74-nextjs-patch-upgrade.md)           | ترقية Next.js لآخر patch من 16.4 (تنبيه SecurityFatalError)                                    | F1-73, F1-67                      | Done   |
| [F1-75](F1-75-shell-error-pages.md)              | الهيكل وصفحات الخطأ: 404 و500 والفوتر وحواف الكارت ودرج الموبايل                               | F1-45                             | Done   |
| [F1-76](F1-76-catalog-home-search-polish.md)     | الكتالوج والرئيسية والبحث: مسافات ومحاذاة وحالات وإخفاء المؤجّل                                | F1-45                             | Done   |
| [F1-77](F1-77-orders-filter-address-button.md)   | الطلبات والعناوين: فلتر الحالة وزر إضافة عنوان                                                 | —                                 | Done   |
| [F1-78](F1-78-closing-hide-heart-resend.md)      | جولة إغلاق: إخفاء القلب وإعادة الإرسال + axe                                                   | —                                 | Done   |
| [F1-79](F1-79-closing-isolated-api-round.md)     | جولة إغلاق بالـAPI المعزول: عناوين وh1 وJSON-LD وLighthouse                                    | —                                 | Done   |
| [F1-80](F1-80-fonts-cls-lcp.md)                  | الخطوط: تقليل الملفات والـCLS والـLCP                                                          | —                                 | Done   |
| [F1-81](F1-81-small-fixes-buy-now-favicon.md)    | إصلاحات صغيرة: اشترِ الآن وfavicon وصور المؤلفين وbreadcrumb وعناوين الـauth                   | —                                 | Done   |
| [F1-82](F1-82-books-double-h1-race.md)           | تحقيق h1 المزدوج المتقطّع على /books + لقطات ناقصة                                             | —                                 | Done   |
| [F1-83](F1-83-final-capture-round.md)            | جولة التصوير النهائية لقفل الأسبوع الأول                                                       | —                                 | Done   |
| [F1-84](F1-84-mobile-drawer-final-touches.md)    | درج الموبايل ولمسات أخيرة قبل قفل الأسبوع الأول                                                | —                                 | Done   |
| [F1-85](F1-85-manual-test-kit.md)                | عُدّة اختبار يدوي لـZiad (تشغيل API معزول + الواجهة + مستخدم تجريبي)                           | —                                 | Done   |

## Week acceptance

- [x] صفحة كتاب حقيقية تُفتح بـ SSR/ISR مع JSON-LD صحيح — evidence: [F1-22](F1-22-book-page.md), [F1-23](F1-23-book-seo-jsonld.md), [F1-42](F1-42-robots-sitemap-jsonld-check.md)
- [x] تسجيل دخول كامل مع refresh — evidence: [F1-12](F1-12-auth-provider.md), [F1-52](F1-52-auth-buttons-real-api.md)
- [x] آخر البوابات: 1068 unit، 442 e2e بدون API و519 على API حقيقي بـ 0 فشل، Lighthouse SEO 96–100، CLS < 0.1، axe نضيف (2026-11-20)
- [x] typecheck وlint وlint:css وformat:check خضرا
- [x] test وbuild خضرا، والـ e2e المتأثر (`--workers=2` عند الشك في حمل الجهاز)
- [x] صفحة جديدة: `main` واحد و`h1` واحد، axe نضيف، لا overflow أفقي على 360 و768 و1280، RTL وخصائص منطقية، ولقطات
- [x] كل نداء API typed من الـ OpenAPI، والأخطاء بتتحوّل لحالات واضحة (404 و400 = `notFound()`، 5xx = throw أو EmptyState)
- [x] أي حاجة مش متسلّمة = «قريباً» من غير بيانات وهمية
- [x] نصوص عربية في `ar.json` و`ar.test.ts` أخضر
- [x] تقرير الوكيل بالأقسام A إلى G، وكل رقم من أمر اتشغّل
- [x] Commit واحد لكل مهمة بعد ما Ziad يتحقق
- [x] Ziad جرّب الموقع بإيده على الموبايل والتابلت والديسكتوب (F1-85)
