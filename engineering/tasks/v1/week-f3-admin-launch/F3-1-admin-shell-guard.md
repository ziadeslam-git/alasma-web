# F3-1 · إطار الأدمن وحارس الصلاحيات (AdminShell + RequirePermission)

Status: Done Depends on: — Track: 🔵 A · الأساس: الـ Shell والصلاحيات

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة

**الهدف:** أي مستخدم يدخل `/admin/*` يلاقي إطار ثابت، ولو ما عندوش الصلاحية يشوف شاشة 403 واضحة (مش صفحة بيضا ولا redirect صامت).

**العائد:** كل مهمة بعدها بتركب جوه الإطار وبتورث الحماية.

**بتعتمد على:** F2 مقفول (Auth + `/me` شغالين) · **بتكلّم:** `GET /me` (الصلاحيات والدور) · **بتأثر على:** كل صفحات `/admin`.

**المدخلات:** المستخدم الحالي من `AuthProvider` (user + permissions + role). مسار الصفحة.

**المخرجات:** `AdminShell` (Header + شريط التنقل (Pills + Rail) + Main)، `RequirePermission` (children أو `ForbiddenState`)، `useCan(permission)`، صفحات `403` و`401` و`not-found` للأدمن.

**أماكن الملفات:** `src/app/(admin)/layout.tsx` (غير مفهرس، client) · `src/modules/admin-shell/{components,hooks,index.ts}` · `src/shared/config/admin-permissions.ts` (ثوابت أسماء الصلاحيات من الكتالوج).

**المعالجة (خطوات):**

1. Step 0: اقرأ `/me` من openapi وسجّل شكل الصلاحيات (قائمة نصوص؟ كائن؟). لو الدور بس بدون صلاحيات: STOP وبلّغ.
2. `layout.tsx`: لو مفيش جلسة ← redirect لـ `/login?next=` مع حفظ المسار. لو الجلسة بتتحمّل ← skeleton للإطار (مش وميض).
3. دور Customer بيدخل `/admin` ← شاشة 403 مخصصة (مش بتكشف إن الصفحة موجودة؟ قرار: بتظهر 403 عادي لأنها داخل محمي).
4. `RequirePermission` بياخد permission واحدة أو `anyOf`. غياب الصلاحية ← `ForbiddenState` (أيقونة + "ماعندكش صلاحية الصفحة دي" + زر "رجوع للرئيسية").
5. `useCan` للأزرار الفردية (إخفاء، وليس تعطيل، إلا لو الإخفاء بيربّك فنستخدم disabled + tooltip).
6. معالج عام: أي استدعاء بيرجع 401 بعد فشل الـ refresh ← تسجيل خروج + redirect. أي 403 من الباك على فعل ← toast "ماعندكش صلاحية" وبيحدّث `/me` (احتمال الصلاحيات اتغيّرت).
7. الـ Header: اسم المستخدم والدور، زر خروج، رابط "رجوع للموقع". على 390: زر قايمة (drawer).

**أفضل الممارسات:** الصلاحيات من `/me` مش من تخمين الدور. ما تحفظش حاجة في storage. الـ guard بيشتغل client-side لكن مفيش بيانات حساسة بتتحمّل قبل ما يعدّي.

**الاختبارات:** وحدة: `useCan` بكل التركيبات (واحدة/anyOf/فاضي). مكون: Customer ← 403، Admin بدون صلاحية صفحة ← 403، Admin بصلاحية ← الصفحة. MSW: `/me` بـ 401 ثم refresh فاشل ← redirect. e2e: دخول SuperAdmin يظهر الإطار.

**خارج المهمة:** الـ Sidebar نفسه (2)، شاشات الصفحات.

**سكرينات (390 + 1280 مقارنة بـ `design/`):** الإطار الفاضي، شاشة 403، حالة التحميل، drawer على 390.

## Implemented

- مجموعة `(admin)`: layout بـ `robots` noindex و`dynamic = 'force-dynamic'` بيلف كل الصفحات بـ `AdminGate` (client).
- `AdminGate`: skeleton للإطار أثناء الجلسة، والزائر لـ `/login?next=`، وغير الـ staff ← `ForbiddenState`.
- `RequirePermission` (permission أو `anyOf`) و`useCan`، و`useForbiddenHandler` لـ 403 من الباك.
- `AdminShell` (الهيدر والتنقل والمحتوى) و`AdminNotFoundState` و`src/app/(admin)/admin/not-found.tsx`.
- ثوابت الصلاحيات والفلاجات والأدوار و`hasStaffRole` في `src/shared/config/admin-permissions.ts`.

## Where

- `src/app/(admin)/layout.tsx` — noindex و`force-dynamic` و`AdminGate`
- `src/modules/admin-shell/components/admin-gate.tsx` · `admin-shell.tsx` · `require-permission.tsx` · `forbidden-state.tsx` · `admin-frame-skeleton.tsx` · `admin-not-found-state.tsx`
- `src/modules/admin-shell/hooks/use-can.ts` · `use-forbidden-handler.ts` · `src/modules/admin-shell/permissions.ts`
- `src/shared/config/admin-permissions.ts` — `ADMIN_PERMISSIONS` و`ADMIN_FLAGS` و`ROLES` و`hasStaffRole`
- `src/modules/admin-shell/components/admin-gate.test.tsx` · `admin-gate-session.test.tsx` · `admin-shell.test.tsx` · `hooks/use-can.test.tsx` · `use-forbidden-handler.test.tsx` · `permissions.test.ts` — الاختبارات
- `e2e/admin-shell.spec.ts` — e2e

## Acceptance

- [x] `useCan` بكل التركيبات — evidence: `use-can.test.tsx`
- [x] Customer ← 403، وAdmin من غير صلاحية ← 403، وبصلاحية ← الصفحة — evidence: `admin-gate.test.tsx`
- [x] `/me` بـ 401 ثم refresh فاشل ← redirect — evidence: `admin-gate-session.test.tsx`
- [x] دخول SuperAdmin يظهر الإطار — evidence: `e2e/admin-shell.spec.ts`

## Notes

الملفات اتحطت في `src/modules/admin-shell/components` مش `src/shared/config/admin-permissions.ts` لوحده؛ ثوابت الصلاحيات في الأخير زي الكارت.

**النتيجة (2026-11-27):** ✅ تم وتمت المراجعة. AdminShell + RequirePermission + شاشة 403 جاهزين.

## Bugs

None recorded.
