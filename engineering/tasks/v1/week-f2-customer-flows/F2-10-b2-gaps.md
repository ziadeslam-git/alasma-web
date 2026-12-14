# F2-10 · فجوات المرحلة السابقة (B2)

Status: Done Depends on: F2-2, F2-6 Track: 🟤 F · الجودة والأمان والاختبار الحقيقي

## Required

**الاسم القديم:** F2.15

**الهدف:** قفل الثغرات اللي كشفها تحقق B2 بدل مهمة منفصلة.

**بيعتمد على:** مهمتا 2 و6 · **بيأثر على:** الهيدر والموبايل ونافذتا التعديل والإلغاء وmetadata الصفحات الخاصة.

**اللي هيتنفذ:**

1. (المنسّق) مفتاح `account-area` يبقى live، وتحديث كل اختبار بيتوقعه خامل.
2. قايمة حساب في الهيدر للمستخدم المسجّل (الاسم أو الحرف الأول): حسابي وطلباتي وعناويني وتسجيل الخروج. الزائر يفضل عنده تسجيل الدخول والتسجيل. المدخل الحي في قايمة الموبايل وتنقل الموبايل السفلي. بالـ Drawer أو Modal الموجودين، ولوحة المفاتيح والفوكس زي باقي الـ overlays، واختبارات axe.
3. اختبارات تفاعل الطلبات: نافذة التعديل تبعت الحقول المتغيرة و`rowVersion` بس، والمحافظة معطّلة خارج `PendingPayment`، و422 `order_zone_change_locked` و`order_not_editable` مترجمين، و409 `order_concurrency_conflict` بيعيد تحميل الطلب، ونافذة الإلغاء بتأكيد و422 `order_not_cancellable`. واختبار فشل شبكة لكل نداء في الطلبات.
4. `noindex`: كل صفحة تحت `/account` و`/cart` ومسارات `/checkout` تصدّر `robots: { index: false, follow: false }`، واختبار بيقرا الـ metadata لكل المسارات دي.
5. تقرير بما يعدّه عدّاد MiniCart (أسطر ولا كميات) وهل `CartDto` بقى فيه حقل عدد.
6. لوجو الهيدر (من F1): `priority` (أو `loading="eager"`) لأنه صورة الـ LCP، و`inline-size: auto` في الـ CSS اللي بيغيّر الارتفاع بس، من غير تغيير قيم UI1، وفحص Console على `/dev/home` للتحذيرين.

**بوابة القبول:** الاختبارات وaxe، ومداخل الحساب شغالة بلوحة المفاتيح، وتحذيرا Console يختفوا.

**خارج المهمة:** تعديل البروفايل.

## Implemented

- `account-area` live، و`AccountMenu` في الهيدر (`SignedInMenuLinks` و`GuestMenuLinks` و`MenuLogout`) ومدخل الموبايل.
- `noindex` على صفحات الحساب والسلة والـ checkout، واختبار metadata.
- `CartCountBadge` = مجموع الكميات.
- لوجو الهيدر `priority` في `site-header.tsx`.
- اختبارات تفاعل الطلبات وفشل الشبكة لكل وحدة API (`*-network.test.ts`).

## Where

- `src/modules/account/components/account-menu.tsx` · `signed-in-menu-links.tsx` · `guest-menu-links.tsx` · `menu-logout.tsx`
- `src/app/(account)/metadata.test.ts` — اختبار noindex
- `src/modules/cart/components/cart-count-badge.tsx`
- `src/shared/layout/site-header/site-header.tsx` — `priority` على اللوجو
- `src/modules/orders/components/order-interactions.test.tsx` · `src/modules/orders/api/orders-documents-network.test.ts` · `src/modules/addresses/api/addresses-network.test.ts` — اختبارات التفاعل والشبكة

## Acceptance

- [x] الاختبارات وaxe — evidence: `account-menu.test.tsx`, `metadata.test.ts`
- [x] مداخل الحساب بلوحة المفاتيح — evidence: Notion (2026-11-22)؛ مفيش اختبار كيبورد في `account-menu.test.tsx`
- [ ] تحذيرا Console يختفوا — Notion: مش متكرّرين، ومستنيين نصهم من Ziad

## Notes

Restyle (صفحة Notion «Restyle»، اتنفذت بعد قفل الأسبوع ولحد 2026-11-27، قبل F3): الهيدر والـ app bar والـ MiniCart اتعمل لهم ريستايل.

**النتيجة (2026-11-22):** اتصلح فشل الـ build (revalidate حرفي في publish وbestsellers وoffers)، العداد بقى مجموع الكميات، قايمة الحساب والسلة في هيدر صفحات الدخول، واختبارات metadata وفشل الشبكة لكل وحدة API ناقصة. 17 مسار، 1406 اختبار / 190 ملف. تحذيرا الـ Console مش متكرّرين، بننتظر نصهم من Ziad. شكل زرار السلة وصفحات الدخول في صفحة Restyle.

## Bugs

None recorded.
