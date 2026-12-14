# F2-2 · الحساب: هيكل الحساب وحماية الدخول

Status: Done Depends on: F2-1 Track: 🔵 A · الأساس والحساب

## Required

**المنفّذ والحجم (Notion):** Codex (B2) · متوسطة

**الاسم القديم:** F2.1

**الهدف:** منطقة الحساب بتحميها RequireAuth وتتنقل بين أقسامها.

**بيعتمد على:** مهمة 1 · **بيأثر على:** العناوين والطلبات والمفضلة وتعديل البروفايل (كلها بتتحط تحت الـ shell).

**بيكلم:** `GET /me` (قراءة فقط).

**المدخلات:** بيانات `/me`. **المخرجات:** `/account` بنظرة عامة، وAccountShell (شريط جانبي أو تبويبات موبايل)، و`UnconfirmedEmailBanner`.

**الأماكن والملفات:** `src/modules/account` · `src/app/(account)/layout.tsx` · `/dev/account` · `e2e/account-dev.spec.ts`.

**اللي هيتنفذ:**

1. `src/modules/account` وlayout المجموعة `src/app/(account)/layout.tsx` (RequireAuth + AccountShell) وصفحة `/account`.
2. AccountShell: شريط جانبي (ديسكتوب) وdrawer أو تبويبات (موبايل): نظرة عامة وعناويني وطلباتي، والمفضلة وتعديل البروفايل Soon.
3. نظرة عامة: `GET /me` للقراءة فقط (الاسم والإيميل والهاتف وحالة التأكيد) وتسجيل الخروج بإجراء الـ auth الموجود. تعديل البروفايل Soon.
4. `UnconfirmedEmailBanner` (بيتصدّر من index الحساب وبتستخدمه باقي الحزم) و«إعادة الإرسال» Soon.
5. `/dev/account` بحالات (مؤكد وغير مؤكد وأسماء طويلة)، وe2e `account-dev.spec.ts` على 360 و768 و1280.

**بوابة القبول:** الزائر يتحوّل لـ `/login?next=` ويرجع للصفحة بعد الدخول، واختبارات axe، وlayout بدون overflow.

**خارج المهمة:** تعديل البروفايل (F2.2b).

## Implemented

- مجموعة `(account)` بـ layout: `RequireAuth` + `AccountShell`، و`robots` noindex و`dynamic = 'force-dynamic'`، وهيدر الموقع بـ `AccountMenu` و`MiniCart`.
- `/account`: `AccountOverview` من `GET /me` (قراءة)، و`AccountNav` (سايدبار ديسكتوب وتبويبات موبايل).
- `UnconfirmedEmailBanner` مصدّر من `@/modules/account`.
- صفحة `/dev/account` وe2e `account-dev.spec.ts`.

## Where

- `src/app/(account)/layout.tsx` — الحارس والـ shell وnoindex
- `src/app/(account)/account/page.tsx` — النظرة العامة
- `src/modules/account/components/account-shell.tsx` · `account-nav.tsx` · `account-overview.tsx` · `unconfirmed-email-banner.tsx`
- `src/modules/account/api/profile-api.ts` — `GET /me`
- `src/app/(dev)/dev/account/` — صفحة الحالات
- `src/modules/account/components/account-overview.test.tsx` · `account-nav.test.tsx` · `account-profile-api.test.ts` · `e2e/account-dev.spec.ts` — الاختبارات

## Acceptance

- [x] الزائر يتحوّل لـ `/login?next=` ويرجع بعد الدخول — evidence: `require-auth.test.tsx`
- [x] axe وlayout من غير overflow — evidence: `e2e/account-dev.spec.ts`

## Notes

فجوة `account-area` (soon) اتقفلت في F2-10: المفتاح live في `src/shared/config/features.ts`. شكل السايدبار اتغيّر في F2-98.

**النتيجة (2026-11-03):** اتنفذت. الـ build: `○ /account`. الاختبارات: `account-profile` (2) و`account-overview` (1) و`account-profile-api` (3). **فجوة معروفة (F2.15):** مفتاح `account-area` لسه soon، فمداخل الحساب في الهيدر والموبايل خاملة رغم إن الصفحات اتبنت، ومفيش قايمة حساب في الهيدر للمستخدم المسجّل.

**النتيجة (2026-11-03) ✅:** الـ build `○ /account`. فجوة معروفة اتنقلت لمهمة 10: `account-area` لسه soon فمداخل الحساب في الهيدر خاملة.

## Bugs

None recorded.
